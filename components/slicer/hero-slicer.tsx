"use client";

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import {
  PRODUCTS,
  sqSrc,
  sqSrcSet,
  wideSrcSet,
  type Box,
  type Product,
} from "@/lib/products";
import { clamp, formatNumber, formatPrice, formatTime } from "@/lib/format";
import { useIsWide, usePrefersReducedMotion } from "@/hooks/use-media-query";
import { useProductSheet } from "@/components/product-sheet-provider";
import { Icon } from "@/components/icons";
import { Ruler } from "./ruler";
import { cn } from "@/lib/utils";
import { WIDE_MQ, WIDE_SIZES, SQUARE_SIZES } from "@/lib/breakpoints";

type Mode = "finished" | "printing" | "slicing" | "preview";

/** A new piece goes on the plate every four seconds. */
const CYCLE = 4000;

/* The reference's easings, kept exactly: cubic in-out for the slice, sine in-out
   for the print, so the nozzle eases away from the plate and settles at the top. */
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

function boxFor(p: Product, isWide: boolean): Box {
  return isWide ? p.wide : p.sq;
}

const PLATE_LINK =
  "group/link inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 border-0 bg-none p-0 font-mono font-stretch-[87.5%] text-[0.7rem] tracking-[0.07em] whitespace-nowrap text-mat-ink uppercase hover:underline hover:underline-offset-4";

export function HeroSlicer() {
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

  const product = PRODUCTS[idx];
  const box = boxFor(product, isWide);

  /* ---------- element handles ---------- */
  const figureRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const solidImgRef = useRef<HTMLImageElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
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
    const prod = PRODUCTS[idxRef.current];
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
    const prod = PRODUCTS[idxRef.current];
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
   * Holds while the pointer is over the vitrine, the slider has keyboard focus, the
   * hero is off screen, the tab is hidden or the product sheet is open. Picking a
   * piece or scrubbing stops it for good; the Pause/Play control toggles it.
   */
  const autoRef = useRef({
    on: true,
    started: false,
    visible: true,
    hover: false,
    focus: false,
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
      !a.hover &&
      !a.focus &&
      !draggingRef.current &&
      !document.hidden &&
      !sheetOpenRef.current
    );
  }, []);

  /** Warms the next piece's photo so the swap does not flash. */
  const preloadNext = useCallback(() => {
    const n = PRODUCTS[(idxRef.current + 1) % PRODUCTS.length];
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
        loadPieceRef.current((idxRef.current + 1) % PRODUCTS.length, true);
        preloadNext();
      }
      thumbsRef.current?.style.setProperty(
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
      thumbsRef.current?.style.setProperty("--prog", "0");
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

  const stopAutoForGood = useCallback(() => {
    if (autoRef.current.on) setAuto(false);
  }, [setAuto]);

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
    const go = () => tween(0, 1, 2400, "printing", easeInOutSine, finish);
    const img = solidImgRef.current;
    if (img?.decode) img.decode().then(go, go);
    else go();
  }, [idx, isWide, applyBox, finish, reduced, tween]);

  const pickPiece = useCallback(
    (i: number) => {
      touchedRef.current = true;
      stopAutoForGood();
      loadPiece(i, true);
    },
    [loadPiece, stopAutoForGood],
  );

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
      { threshold: 0.6 },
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
      const b = boxFor(PRODUCTS[idxRef.current], isWideRef.current);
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
    stopAutoForGood();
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
    stopAutoForGood();
    p = clamp(p);
    setP(p, p >= 1 ? "finished" : "preview");
  };

  /* ---------- render ---------- */
  const specLabel = (
    <>
      No. {product.no}
      <span className="max-sm:hidden"> · {product.material}</span> ·{" "}
      {product.layer.toFixed(2)} mm layers
    </>
  );

  return (
    <>
      <figure
        className="slicer flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-vitrine-line bg-vitrine-shell text-on-vitrine shadow-[0_40px_90px_-50px_var(--shadow)] wide:col-start-2 wide:row-span-2 wide:row-start-1 wide:min-h-[clamp(420px,calc(100svh-342px),580px)]"
        id="slicer"
        ref={figureRef}
        style={{ "--vbg": product.bg } as React.CSSProperties}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") {
            autoRef.current.hover = true;
            autoUpdate();
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") {
            autoRef.current.hover = false;
            autoUpdate();
          }
        }}
      >
        <div className="flex items-center justify-between gap-x-4 gap-y-2 px-4 py-[11px] font-mono text-[0.68rem] font-stretch-[87.5%] leading-[1.3] tracking-[0.07em] text-on-vitrine-2 uppercase max-sm:px-3 max-sm:py-2.5 border-b border-vitrine-line">
          <span>{specLabel}</span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Icon name="i-updown" className="size-3.5" />
            Drag to slice
          </span>
        </div>

        <div
          className="grid grid-cols-[32px_minmax(0,1fr)_46px] bg-[var(--vbg,#070c10)] transition-[background-color] duration-500 sm:grid-cols-[44px_minmax(0,1fr)_58px] wide:min-h-0 wide:flex-auto wide:grid-rows-[minmax(0,1fr)]"
          ref={bodyRef}
        >
          <Ruler
            product={product}
            box={box}
            className="border-r border-vitrine-line"
          />

          <div
            className="stage relative aspect-square overflow-hidden wide:aspect-auto"
            ref={stageRef}
          >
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
                className="art-ghost-film absolute inset-0 size-full object-cover wide:inset-y-0 wide:left-1/2 wide:right-auto wide:h-full wide:w-auto wide:max-w-none wide:-translate-x-1/2 wide:[mask-image:linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)]"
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
                className="absolute inset-0 size-full object-cover wide:inset-y-0 wide:left-1/2 wide:right-auto wide:h-full wide:w-auto wide:max-w-none wide:-translate-x-1/2 wide:[mask-image:linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)]"
              />
            </picture>
            <div className="cutline" aria-hidden="true">
              <svg
                className="nozzle absolute bottom-[3px] left-0 -ml-2.5 h-[18px] w-5 text-on-vitrine opacity-0"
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
              "layer-slider relative cursor-ns-resize touch-none border-l border-vitrine-line select-none focus-visible:shadow-[inset_0_0_0_2px_var(--layer)] focus-visible:outline-none",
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
            onFocus={() => {
              autoRef.current.focus = true;
              autoUpdate();
            }}
            onBlur={() => {
              autoRef.current.focus = false;
              autoUpdate();
            }}
          >
            <span className="ls-track">
              <span className="ls-fill" />
            </span>
            <span className="ls-thumb" />
          </div>
        </div>

        <figcaption className="grid grid-cols-[repeat(2,auto)] items-center justify-between gap-x-4 gap-y-2 px-4 py-[11px] font-mono text-[0.68rem] font-stretch-[87.5%] leading-[1.3] tracking-[0.07em] text-on-vitrine-2 uppercase max-sm:px-3 max-sm:py-2.5 border-t border-vitrine-line tabular-nums sm:grid-cols-[repeat(4,auto)]">
          <span
            className="group inline-flex items-center gap-2 text-on-vitrine"
            ref={statusRef}
            data-state="finished"
          >
            <i className="size-[7px] rounded-full bg-ok shadow-[0_0_0_3px_color-mix(in_srgb,var(--ok)_25%,transparent)] group-data-[state=printing]:animate-blink group-data-[state=printing]:bg-layer group-data-[state=printing]:shadow-[0_0_0_3px_color-mix(in_srgb,var(--layer)_25%,transparent)] group-data-[state=slicing]:animate-blink group-data-[state=slicing]:bg-layer group-data-[state=slicing]:shadow-[0_0_0_3px_color-mix(in_srgb,var(--layer)_25%,transparent)] group-data-[state=preview]:bg-on-vitrine-2 group-data-[state=preview]:shadow-none" aria-hidden="true" />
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

      <div className="@container grid min-w-0 grid-cols-1 gap-2.5 self-end border-t border-line pt-5 wide:col-start-1 wide:row-start-2">
        <div className="flex min-h-10 items-center justify-between gap-3">
          <p className="font-mono text-micro font-medium font-stretch-[87.5%] tracking-[0.09em] text-brass uppercase">On the build plate</p>
          <button
            className={cn(PLATE_LINK, "text-ink-3 hover:text-ink hover:no-underline")}
            type="button"
            onClick={() => setAuto(!autoRef.current.on)}
          >
            {/* React already knows which state we are in, so render one icon
                rather than toggling two with CSS. */}
            <Icon name={autoOn ? "i-pause" : "i-play"} className="size-3.5" />
            <span>{autoOn ? "Pause" : "Play"}</span>
            <span className="sr-only"> the piece rotation</span>
          </button>
        </div>
        <div className="flex items-baseline justify-between gap-x-4 gap-y-1.5">
          <p
            className="min-w-0 flex-auto overflow-hidden font-display text-[min(var(--text-title),calc((100cqi-96px)/11.6))] leading-[1.12] font-[720] font-stretch-104% tracking-[-0.025em] text-ellipsis whitespace-nowrap"
            id="plate-title"
          >
            {product.title}
          </p>
          <span className="shrink-0 font-display leading-none font-[760] font-stretch-110% tracking-[-0.025em] tabular-nums text-[1.4rem]">
            {formatPrice(product.price)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 overflow-hidden font-mono font-stretch-[87.5%] text-micro tracking-[0.04em] text-ellipsis whitespace-nowrap text-ink-3 uppercase">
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
              className="size-4 transition-transform duration-200 group-hover/link:translate-x-[3px]"
            />
          </button>
        </div>
        <div
          className={cn("mt-0.5 flex flex-wrap gap-2", autoOn && "is-auto")}
          ref={thumbsRef}
          role="group"
          aria-label="Print another piece"
        >
          {PRODUCTS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="thumb relative size-13 cursor-pointer overflow-hidden rounded-md border border-line-2 bg-vitrine p-0 transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 aria-pressed:shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--ink)] after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-0 after:bg-cta after:content-['']"
              aria-pressed={i === idx}
              aria-label={`Print ${p.title}`}
              title={p.title}
              style={{ background: p.bg }}
              onClick={() => pickPiece(i)}
            >
              <img
                src={sqSrc(p, 560)}
                alt=""
                width={52}
                height={52}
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
