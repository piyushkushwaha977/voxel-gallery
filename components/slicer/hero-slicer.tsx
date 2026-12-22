"use client";

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import {
  sqSrc,
  sqSrcSet,
  wideSrcSet,
  type Box,
  type HeroPiece,
} from "@/lib/products";
import { clamp, formatNumber, formatPrice, formatTime } from "@/lib/format";
import { useIsWide, usePrefersReducedMotion } from "@/hooks/use-media-query";
import { useProductSheet } from "@/components/product-sheet-provider";
import { Icon } from "@/components/icons";
import { Ruler } from "./ruler";
import { cn } from "@/lib/utils";
import { WIDE_MQ, WIDE_SIZES, SQUARE_SIZES } from "@/lib/breakpoints";

type Mode = "finished" | "printing" | "slicing" | "preview";

/**
 * A new piece goes on the plate every 3.5 seconds. Picking a piece or scrubbing
 * restarts this clock from zero; it never stops the rotation.
 */
const CYCLE = 3500;

/** The print-in after a swap: finishes well inside CYCLE so each piece is seen whole. */
const PRINT_IN = 2200;

/* The reference's easings, kept exactly: cubic in-out for the slice, sine in-out
   for the print, so the nozzle eases away from the plate and settles at the top. */
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

function boxFor(p: HeroPiece, isWide: boolean): Box {
  return isWide ? p.wide : p.sq;
}

/** The vitrine's two mono bars, above and below the piece. */
const BAR =
  "border-vitrine-line px-3 py-3 font-mono text-micro text-on-vitrine-2 uppercase sm:px-4";

/** Quiet text buttons on the plate strip: Pause/Play and View details. */
const PLATE_LINK =
  "group/link inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-sm border-0 bg-transparent p-0 font-mono text-micro whitespace-nowrap text-mat-ink uppercase transition-colors hover:underline hover:underline-offset-4";

/**
 * `pieces` are the hero's six slides in rotation order (lib/catalog-data.ts), read
 * on the server and passed in by the hero.
 */
export function HeroSlicer({ pieces }: { pieces: HeroPiece[] }) {
  const reduced = usePrefersReducedMotion();
  const isWide = useIsWide();
  const sheet = useProductSheet();

  const [idx, setIdx] = useState(0);
  const [dragging, setDragging] = useState(false);
  /**
   * null means the visitor has not touched the control yet, so the rotation follows
   * their motion preference: on normally, paused when they ask for reduced motion.
   */
  const [autoChoice, setAutoChoice] = useState<boolean | null>(null);
  const autoOn = autoChoice ?? !reduced;

  const product = pieces[idx];

  /* The slides for the callbacks below, which are created once and must read the
     current list without being re-created when it changes. */
  const piecesRef = useRef(pieces);
  useEffect(() => {
    piecesRef.current = pieces;
  }, [pieces]);
  const box = boxFor(product, isWide);

  /* ---------- element handles ---------- */
  const figureRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const solidImgRef = useRef<HTMLImageElement>(null);
  /** The plate strip: carries --prog for the rotation's progress segments. */
  const progRef = useRef<HTMLDivElement>(null);
  const roLayer = useRef<HTMLElement>(null);
  const roZ = useRef<HTMLElement>(null);
  const roTime = useRef<HTMLElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const statusTextRef = useRef<HTMLSpanElement>(null);

  /*
   * Print progress lives in a ref, not in state: it is written up to 60 times a
   * second and only ever drives CSS custom properties and four readouts, so pushing
   * it through React would re-render the whole hero for every frame.
   */
  const pRef = useRef(1);
  const modeRef = useRef<Mode>("finished");
  const animRef = useRef<{ stop: () => void } | null>(null);
  /** Set once the visitor scrubs or picks a piece, which cancels the intro for good. */
  const touchedRef = useRef(false);
  const idxRef = useRef(0);
  const isWideRef = useRef(false);
  const draggingRef = useRef(false);
  /** Set just before a piece swap, so the effect after it prints the new piece in. */
  const printOnNextPaintRef = useRef(false);

  const stopAnim = useCallback(() => {
    animRef.current?.stop();
    animRef.current = null;
  }, []);

  /** Writes one slice position to the DOM. Mirrors the reference's setP(). */
  const setP = useCallback((value: number, mode: Mode) => {
    const prod = piecesRef.current[idxRef.current];
    const b = boxFor(prod, isWideRef.current);
    const stage = stageRef.current;
    const body = bodyRef.current;
    if (!stage || !body) return;

    const span = b.bottom - b.top;
    const stageH = stage.clientHeight || 400;
    /* quantise to something close to real layers, so the cut visibly steps */
    const steps = Math.max(24, Math.round((stageH * span) / 100 / 2.5));

    const p = clamp(value);
    const q = p >= 1 ? 1 : Math.round(p * steps) / steps;
    pRef.current = p;
    modeRef.current = mode;

    const cutLine = b.bottom - q * span;
    stage.style.setProperty("--cut", `${q >= 1 ? 0 : cutLine}%`);
    stage.style.setProperty("--cutline", `${cutLine}%`);
    body.style.setProperty("--cutline", `${cutLine}%`);
    body.style.setProperty("--fill", `${q * 100}%`);
    stage.classList.toggle("has-cut", q < 1);
    stage.classList.toggle("is-printing", mode === "printing");

    const layer = Math.round(q * prod.layers);
    if (roLayer.current) roLayer.current.textContent = formatNumber(layer);
    if (roZ.current) roZ.current.textContent = (layer * prod.layer).toFixed(2);
    if (roTime.current) {
      roTime.current.textContent =
        mode === "printing"
          ? `${formatTime(q * prod.mins)} / ${formatTime(prod.mins)}`
          : formatTime(prod.mins);
    }

    const state: Mode =
      mode === "printing"
        ? "printing"
        : mode === "slicing"
          ? "slicing"
          : q >= 1
            ? "finished"
            : "preview";
    statusRef.current?.setAttribute("data-state", state);
    if (statusTextRef.current) {
      statusTextRef.current.textContent =
        state === "printing"
          ? `Printing ${Math.round(q * 100)}%`
          : state === "slicing"
            ? "Slicing"
            : state === "finished"
              ? "Finished"
              : "Layer preview";
    }

    const slider = sliderRef.current;
    if (slider) {
      slider.setAttribute("aria-valuenow", String(layer));
      slider.setAttribute(
        "aria-valuetext",
        `Layer ${formatNumber(layer)} of ${formatNumber(prod.layers)}, ${(
          layer * prod.layer
        ).toFixed(1)} millimetres`,
      );
    }
  }, []);

  /**
   * Maps the subject's horizontal edges onto the stage so the cut line spans the
   * piece and not the whole frame. On wide screens the 4:3 photo is centred at full
   * height and overflows the sides, so the overflow has to be accounted for.
   */
  const applyBox = useCallback(() => {
    const stage = stageRef.current;
    const body = bodyRef.current;
    if (!stage || !body) return;
    const prod = piecesRef.current[idxRef.current];
    const b = boxFor(prod, isWideRef.current);

    const sw = stage.clientWidth || 1;
    const sh = stage.clientHeight || 1;
    /*
     * Measure the photo rather than recomputing what CSS already did. The wide
     * crops are 1200x896, not a true 4:3, so the old (sh * 4) / 3 put the cut
     * line about three pixels off the subject's edges; measuring also means a
     * change to the crop or the layout cannot silently desync this.
     */
    const rendered = solidImgRef.current?.offsetWidth ?? 0;
    const iw = rendered > 0 ? rendered : isWideRef.current ? (sh * 4) / 3 : sw;
    const ox = (sw - iw) / 2;
    const l = ((ox + (b.left / 100) * iw) / sw) * 100;
    const r = ((ox + (b.right / 100) * iw) / sw) * 100;

    body.style.setProperty("--bt", `${b.top}%`);
    body.style.setProperty("--bb", `${b.bottom}%`);
    stage.style.setProperty("--bl", `${l.toFixed(2)}%`);
    stage.style.setProperty("--br", `${(100 - r).toFixed(2)}%`);

    setP(pRef.current, modeRef.current);
  }, [setP]);

  const finish = useCallback(() => setP(1, "finished"), [setP]);

  const tween = useCallback(
    (
      from: number,
      to: number,
      durationMs: number,
      mode: Mode,
      ease: (t: number) => number,
      onDone?: () => void,
    ) => {
      stopAnim();
      animRef.current = animate(from, to, {
        duration: durationMs / 1000,
        ease,
        onUpdate: (v) => setP(v, mode),
        onComplete: () => {
          animRef.current = null;
          onDone?.();
        },
      });
    },
    [setP, stopAnim],
  );

  /* ---------- auto rotation ---------- */
  /*
   * The rotation never stops on its own. Picking a piece or scrubbing restarts the
   * 3.5s clock; it only holds while nobody can see it (the hero is off screen, the
   * tab is hidden, the product sheet covers it) or while a finger or mouse is
   * actually dragging the slider. The one way to stop it is the Pause control,
   * which is kept because moving content needs a pause for accessibility (WCAG
   * 2.2.2), and it stays off for visitors who ask for reduced motion.
   */
  const autoRef = useRef({
    on: true,
    started: false,
    visible: true,
    elapsed: 0,
    last: 0,
    raf: 0,
  });
  const sheetOpenRef = useRef(false);
  const loadPieceRef = useRef<(i: number, animateIn: boolean) => void>(() => {});

  const autoRunning = useCallback(() => {
    const a = autoRef.current;
    return (
      a.on &&
      a.started &&
      a.visible &&
      !draggingRef.current &&
      !document.hidden &&
      !sheetOpenRef.current
    );
  }, []);

  /** Warms the next piece's photo so the swap does not flash. */
  const preloadNext = useCallback(() => {
    const list = piecesRef.current;
    const n = list[(idxRef.current + 1) % list.length];
    const im = new Image();
    if (isWideRef.current) {
      im.sizes = WIDE_SIZES;
      im.srcset = wideSrcSet(n);
    } else {
      im.sizes = SQUARE_SIZES;
      im.srcset = sqSrcSet(n);
    }
  }, []);

  const autoUpdate = useCallback(() => {
    const a = autoRef.current;
    const tick = (now: number) => {
      a.raf = 0;
      if (!autoRunning()) return;
      a.elapsed += Math.min(100, Math.max(0, now - a.last));
      a.last = now;
      if (a.elapsed >= CYCLE) {
        a.elapsed = 0;
        loadPieceRef.current((idxRef.current + 1) % piecesRef.current.length, true);
        preloadNext();
      }
      progRef.current?.style.setProperty(
        "--prog",
        (a.elapsed / CYCLE).toFixed(4),
      );
      a.raf = requestAnimationFrame(tick);
    };

    if (autoRunning()) {
      if (!a.raf) {
        a.last = performance.now();
        a.raf = requestAnimationFrame(tick);
      }
    } else if (a.raf) {
      cancelAnimationFrame(a.raf);
      a.raf = 0;
    }
  }, [autoRunning, preloadNext]);

  const setAuto = useCallback(
    (on: boolean) => {
      autoRef.current.on = on;
      autoRef.current.elapsed = 0;
      progRef.current?.style.setProperty("--prog", "0");
      if (on) {
        autoRef.current.started = true;
        preloadNext();
      }
      setAutoChoice(on);
    },
    [preloadNext],
  );

  const startAuto = useCallback(() => {
    const a = autoRef.current;
    if (a.started) return;
    a.started = true;
    a.elapsed = 0;
    if (a.on) preloadNext();
    autoUpdate();
  }, [autoUpdate, preloadNext]);

  /**
   * The visitor did something with the plate: start the next 3.5s from now, and
   * start the rotation if the intro had not handed over to it yet.
   */
  const restartClock = useCallback(() => {
    const a = autoRef.current;
    a.elapsed = 0;
    a.last = performance.now();
    a.started = true;
    progRef.current?.style.setProperty("--prog", "0");
    if (a.on) preloadNext();
    autoUpdate();
  }, [autoUpdate, preloadNext]);

  /* ---------- piece changes ---------- */
  const loadPiece = useCallback(
    (i: number, animateIn: boolean) => {
      stopAnim();
      if (animateIn) printOnNextPaintRef.current = true;
      idxRef.current = i;
      setIdx(i);
      pRef.current = animateIn ? 0 : 1;
      modeRef.current = animateIn ? "printing" : "finished";
    },
    [stopAnim],
  );

  /*
   * Mirrors render values into the refs the animation loop and pointer handlers read.
   * Declared before the effects that depend on them, so it runs first and they see
   * fresh values.
   */
  useEffect(() => {
    idxRef.current = idx;
    isWideRef.current = isWide;
    sheetOpenRef.current = sheet.openId !== null;
    loadPieceRef.current = loadPiece;
    autoRef.current.on = autoOn;
    autoUpdate();
  }, [idx, isWide, sheet.openId, loadPiece, autoOn, autoUpdate]);

  /* Re-measure and, when the piece just changed, print it in. React has already
     swapped the <picture> sources by the time this runs. */
  useEffect(() => {
    applyBox();
    if (!printOnNextPaintRef.current) return;
    printOnNextPaintRef.current = false;
    if (reduced) {
      finish();
      return;
    }
    const go = () => tween(0, 1, PRINT_IN, "printing", easeInOutSine, finish);
    const img = solidImgRef.current;
    if (img?.decode) img.decode().then(go, go);
    else go();
  }, [idx, isWide, applyBox, finish, reduced, tween]);

  const pickPiece = useCallback(
    (i: number) => {
      touchedRef.current = true;
      loadPiece(i, true);
      restartClock();
    },
    [loadPiece, restartClock],
  );

  /*
   * The page takes the piece's colour. Written on <html> rather than the hero so the
   * closing wordmark, far down the page, follows it too; @property --stage-accent in
   * globals.css makes the change a cross-fade.
   */
  useEffect(() => {
    document.documentElement.style.setProperty("--stage-accent", product.accent);
  }, [product.accent]);

  /* ---------- resize ---------- */
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        applyBox();
      });
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [applyBox]);

  /* ---------- the slice-and-print intro, once ---------- */
  useEffect(() => {
    if (reduced) return;
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === "undefined") {
      startAuto();
      return;
    }
    let timer = 0;
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        seen.disconnect();
        timer = window.setTimeout(() => {
          if (touchedRef.current) return;
          tween(1, 0, 1000, "slicing", easeInOutCubic, () => {
            if (touchedRef.current) return;
            tween(0, 1, 2600, "printing", easeInOutSine, () => {
              finish();
              startAuto();
            });
          });
        }, 350);
      },
      /* the same threshold the hold uses, so the intro (and the rotation it hands
         over to) cannot be stuck waiting on a stage that is visible but not 60% so */
      { threshold: 0.3 },
    );
    seen.observe(stage);
    return () => {
      seen.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [reduced, finish, startAuto, tween]);

  /* ---------- hold conditions ---------- */
  useEffect(() => {
    const onVis = () => autoUpdate();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [autoUpdate]);

  useEffect(() => {
    const fig = figureRef.current;
    if (!fig || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        autoRef.current.visible = entries[0].isIntersecting;
        autoUpdate();
      },
      { threshold: 0.3 },
    );
    io.observe(fig);
    return () => io.disconnect();
  }, [autoUpdate]);

  /* ---------- dragging the slider ---------- */
  const fromPointer = useCallback(
    (clientY: number) => {
      const slider = sliderRef.current;
      if (!slider) return;
      const r = slider.getBoundingClientRect();
      const b = boxFor(piecesRef.current[idxRef.current], isWideRef.current);
      const yT = r.top + (r.height * b.top) / 100;
      const yB = r.top + (r.height * b.bottom) / 100;
      setP((yB - clientY) / (yB - yT), "preview");
    },
    [setP],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    touchedRef.current = true;
    stopAnim();
    draggingRef.current = true;
    setDragging(true);
    autoUpdate();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture unavailable: pointermove on the element still tracks */
    }
    fromPointer(e.clientY);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) fromPointer(e.clientY);
  };

  const endDrag = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    if (pRef.current >= 1) finish();
    restartClock();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let p = pRef.current;
    switch (e.key) {
      case "ArrowUp":
      case "ArrowRight":
        p += 0.01;
        break;
      case "ArrowDown":
      case "ArrowLeft":
        p -= 0.01;
        break;
      case "PageUp":
        p += 0.1;
        break;
      case "PageDown":
        p -= 0.1;
        break;
      case "Home":
        p = 0;
        break;
      case "End":
        p = 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    touchedRef.current = true;
    stopAnim();
    restartClock();
    p = clamp(p);
    setP(p, p >= 1 ? "finished" : "preview");
  };

  /* ---------- render ---------- */
  const specLabel = (
    <>
      No. {product.no}
      <span className="max-sm:hidden"> · {product.material}</span> ·{" "}
      {product.layer.toFixed(2)} mm<span className="max-sm:hidden"> layers</span>
    </>
  );

  /* The pieces either side of this one in the queue, shown as slicer ghosts at the
     edges of the wide vitrine. Decoration only: applyBox() never measures them. */
  const queued = [
    pieces[(idx + pieces.length - 1) % pieces.length],
    pieces[(idx + 1) % pieces.length],
  ];

  return (
    <>
      <figure
        className="slicer flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-vitrine-line bg-vitrine-shell text-on-vitrine shadow-e3 max-wide:max-w-2xl wide:col-span-2 wide:row-start-1"
        id="slicer"
        ref={figureRef}
        /* each photo carries its own backdrop: the slide's 4:3 one from `wide` up,
           the product's square one below */
        style={{ "--vbg": isWide ? product.wideBg : product.bg } as React.CSSProperties}
      >
        <div className={cn(BAR, "flex items-center justify-between gap-4 border-b")}>
          <span>{specLabel}</span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap text-on-vitrine">
            <Icon name="i-updown" className="size-4 text-stage-accent" />
            Drag to slice
          </span>
        </div>

        <div
          className="grid grid-cols-[32px_minmax(0,1fr)_48px] bg-(--vbg,var(--vitrine)) transition-[background-color] duration-520 sm:grid-cols-[44px_minmax(0,1fr)_56px] wide:h-[clamp(360px,calc(100svh-480px),540px)] wide:grid-rows-[minmax(0,1fr)]"
          ref={bodyRef}
        >
          <Ruler
            product={product}
            box={box}
            className="border-r border-vitrine-line [--ruler-mark:var(--stage-accent)]"
          />

          <div
            className="stage relative aspect-square overflow-hidden wide:aspect-auto"
            ref={stageRef}
          >
            {/* next and previous in the queue, at the wide vitrine's edges */}
            <div className="pointer-events-none absolute inset-0 hidden wide:block" aria-hidden="true">
              {queued.map((p, k) => (
                <img
                  key={`${k}-${p.id}`}
                  src={sqSrc(p, 560)}
                  alt=""
                  width={560}
                  height={560}
                  loading="lazy"
                  decoding="async"
                  className={cn(
                    "art-ghost-film art-soft-edge absolute top-1/2 w-[15%] -translate-y-1/2 opacity-45",
                    k === 0 ? "left-[2%]" : "right-[2%]",
                  )}
                />
              ))}
            </div>
            {/* the un-printed remainder, tinted like a slicer preview */}
            <picture className="ghost absolute inset-0">
              <source
                media={WIDE_MQ}
                srcSet={wideSrcSet(product)}
                sizes={WIDE_SIZES}
              />
              <img
                src={sqSrc(product, 560)}
                srcSet={sqSrcSet(product)}
                sizes={SQUARE_SIZES}
                width={896}
                height={896}
                alt=""
                className="art-ghost-film absolute inset-0 size-full object-cover wide:inset-y-0 wide:left-1/2 wide:right-auto wide:h-full wide:w-auto wide:max-w-none wide:-translate-x-1/2 wide:art-vitrine-fade"
              />
            </picture>
            {/* what has been printed so far, clipped at the cut */}
            <picture className="solid absolute inset-0">
              <source
                media={WIDE_MQ}
                srcSet={wideSrcSet(product)}
                sizes={WIDE_SIZES}
              />
              <img
                ref={solidImgRef}
                src={sqSrc(product, 560)}
                srcSet={sqSrcSet(product)}
                sizes={SQUARE_SIZES}
                width={896}
                height={896}
                fetchPriority="high"
                alt={product.alt}
                className="absolute inset-0 size-full object-cover wide:inset-y-0 wide:left-1/2 wide:right-auto wide:h-full wide:w-auto wide:max-w-none wide:-translate-x-1/2 wide:art-vitrine-fade"
              />
            </picture>
            {/* The piece lit in its own colour: a pool of light on the plate under it
                and a faint fill behind, screened so it lights the dark backdrop and
                barely touches the piece. */}
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_26%_at_50%_92%,color-mix(in_srgb,var(--stage-accent)_42%,transparent),transparent_72%),radial-gradient(55%_60%_at_50%_45%,color-mix(in_srgb,var(--stage-accent)_12%,transparent),transparent_75%)] mix-blend-screen"
              aria-hidden="true"
            />
            <div className="cutline" aria-hidden="true">
              <svg
                className="nozzle absolute bottom-1 left-0 -ml-2.5 h-4.5 w-5 text-on-vitrine opacity-0"
                viewBox="0 0 20 18"
              >
                <path d="M3 0h14v6H3z" fill="currentColor" />
                <path d="M6.5 6.5h7L11.6 13H8.4z" fill="currentColor" />
                <path d="M9 13h2v3H9z" fill="currentColor" />
              </svg>
            </div>
          </div>

          <div
            className={cn(
              "layer-slider relative cursor-ns-resize touch-none border-l border-vitrine-line select-none focus-visible:shadow-[inset_0_0_0_2px_var(--focus-on-dark)] focus-visible:outline-none",
              dragging && "is-dragging",
            )}
            ref={sliderRef}
            role="slider"
            tabIndex={0}
            aria-label="Print layer"
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={product.layers}
            aria-valuenow={product.layers}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onLostPointerCapture={endDrag}
            onKeyDown={onKeyDown}
          >
            <span className="ls-track">
              <span className="ls-fill" />
            </span>
            <span className="ls-thumb" />
          </div>
        </div>

        <figcaption
          className={cn(
            BAR,
            "grid grid-cols-[repeat(2,auto)] items-center justify-between gap-x-4 gap-y-2 border-t tabular-nums sm:grid-cols-[repeat(4,auto)]",
          )}
        >
          <span
            className="group inline-flex items-center gap-2 text-on-vitrine"
            ref={statusRef}
            data-state="finished"
          >
            <i
              className="size-2 rounded-full bg-cta shadow-[0_0_0_3px_color-mix(in_srgb,var(--cta)_22%,transparent)] group-data-[state=preview]:bg-on-vitrine-2 group-data-[state=preview]:shadow-none group-data-[state=printing]:animate-blink group-data-[state=printing]:bg-stage-accent group-data-[state=printing]:shadow-[0_0_0_3px_color-mix(in_srgb,var(--stage-accent)_22%,transparent)] group-data-[state=slicing]:animate-blink group-data-[state=slicing]:bg-stage-accent group-data-[state=slicing]:shadow-[0_0_0_3px_color-mix(in_srgb,var(--stage-accent)_22%,transparent)]"
              aria-hidden="true"
            />
            <span ref={statusTextRef}>Finished</span>
          </span>
          <span>
            Layer <b className="font-semibold text-on-vitrine" ref={roLayer}>{formatNumber(product.layers)}</b>/
            <span>{formatNumber(product.layers)}</span>
          </span>
          <span>
            Z <b className="font-semibold text-on-vitrine" ref={roZ}>{(product.layers * product.layer).toFixed(2)}</b> mm
          </span>
          <span>
            <b className="font-semibold text-on-vitrine" ref={roTime}>{formatTime(product.mins)}</b>
          </span>
        </figcaption>
      </figure>

      <div
        className={cn(
          "grid w-full min-w-0 grid-cols-1 gap-4 border-t border-line pt-5 max-wide:max-w-2xl wide:col-start-1 wide:row-start-2",
          autoOn && "is-auto",
        )}
        ref={progRef}
      >
        <div className="flex min-h-11 items-center justify-between gap-4">
          <p className="font-mono text-micro font-medium text-brass uppercase">On the build plate</p>
          <div className="flex items-center gap-4">
            {/* Six pieces, 3.5 seconds each: the current segment fills with --prog.
                The thumbnails below carry the same information for assistive tech. */}
            <span className="flex gap-1" aria-hidden="true">
              {pieces.map((p, i) => (
                <span
                  key={p.id}
                  className="seg relative h-1 w-4 overflow-hidden rounded-full bg-line-2"
                  data-current={i === idx ? "" : undefined}
                >
                  <i
                    className={cn(
                      "absolute inset-y-0 left-0 bg-stage-accent",
                      i < idx ? "w-full opacity-50" : "w-0",
                    )}
                  />
                </span>
              ))}
            </span>
            <button
              className={cn(PLATE_LINK, "text-ink-3 hover:text-ink hover:no-underline")}
              type="button"
              onClick={() => setAuto(!autoRef.current.on)}
            >
              {/* React already knows which state we are in, so render one icon
                  rather than toggling two with CSS. */}
              <Icon name={autoOn ? "i-pause" : "i-play"} className="size-4" />
              <span>{autoOn ? "Pause" : "Play"}</span>
              <span className="sr-only"> the piece rotation</span>
            </button>
          </div>
        </div>
        <div className="flex items-baseline justify-between gap-x-4 gap-y-2">
          <p
            className="min-w-0 flex-auto truncate font-display text-title"
            id="plate-title"
          >
            {product.title}
          </p>
          <span className="shrink-0 font-display text-numeral tabular-nums">
            {formatPrice(product.price)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate font-mono text-micro text-ink-3 uppercase">
            {product.kind} · H {product.h} mm
          </p>
          <button
            className={PLATE_LINK}
            type="button"
            aria-describedby="plate-title"
            onClick={() => sheet.open(product.id)}
          >
            View details
            <Icon
              name="i-arrow"
              className="size-4 transition-transform duration-240 group-hover/link:translate-x-1"
            />
          </button>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Print another piece"
        >
          {pieces.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="thumb relative size-13 cursor-pointer overflow-hidden rounded-md border border-line-2 p-0 transition-[transform,box-shadow] duration-240 hover:-translate-y-0.5 hover:shadow-e1 active:translate-y-0 aria-pressed:shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--piece)] wide:size-16"
              aria-pressed={i === idx}
              aria-label={`Print ${p.title}`}
              title={p.title}
              style={{ background: p.bg, "--piece": p.accent } as React.CSSProperties}
              onClick={() => pickPiece(i)}
            >
              <img
                src={sqSrc(p, 560)}
                alt=""
                width={64}
                height={64}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
