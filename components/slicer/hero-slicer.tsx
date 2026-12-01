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
    const iw = isWideRef.current ? (sh * 4) / 3 : sw;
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
      im.sizes = "(min-width:1280px) 700px, 56vw";
      im.srcset = wideSrcSet(n);
    } else {
      im.sizes = "100vw";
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
      <span className="spec-mat"> · {product.material}</span> ·{" "}
      {product.layer.toFixed(2)} mm layers
    </>
  );

  return (
    <>
      <figure
        className="slicer"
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
        <div className="slicer-bar slicer-bar--top">
          <span>{specLabel}</span>
          <span className="hint">
            <Icon name="i-updown" className="" />
            Drag to slice
          </span>
        </div>

        <div className="slicer-body" ref={bodyRef}>
          <Ruler product={product} box={box} />

          <div className="stage" ref={stageRef}>
            {/* the un-printed remainder, tinted like a slicer preview */}
            <picture className="ghost">
              <source
                media="(min-width:1100px)"
                srcSet={wideSrcSet(product)}
                sizes="(min-width:1280px) 700px, 56vw"
              />
              <img
                src={sqSrc(product, 560)}
                srcSet={sqSrcSet(product)}
                sizes="100vw"
                width={896}
                height={896}
                alt=""
              />
            </picture>
            {/* what has been printed so far, clipped at the cut */}
            <picture className="solid">
              <source
                media="(min-width:1100px)"
                srcSet={wideSrcSet(product)}
                sizes="(min-width:1280px) 700px, 56vw"
              />
              <img
                ref={solidImgRef}
                src={sqSrc(product, 560)}
                srcSet={sqSrcSet(product)}
                sizes="100vw"
                width={896}
                height={896}
                fetchPriority="high"
                alt={product.alt}
              />
            </picture>
            <div className="cutline" aria-hidden="true">
              <svg className="nozzle" viewBox="0 0 20 18">
                <path d="M3 0h14v6H3z" fill="currentColor" />
                <path d="M6.5 6.5h7L11.6 13H8.4z" fill="currentColor" />
                <path d="M9 13h2v3H9z" fill="currentColor" />
              </svg>
            </div>
          </div>

          <div
            className={dragging ? "layer-slider is-dragging" : "layer-slider"}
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

        <figcaption className="slicer-bar slicer-bar--foot">
          <span className="status" ref={statusRef} data-state="finished">
            <i aria-hidden="true" />
            <span ref={statusTextRef}>Finished</span>
          </span>
          <span>
            Layer <b ref={roLayer}>{formatNumber(product.layers)}</b>/
            <span>{formatNumber(product.layers)}</span>
          </span>
          <span>
            Z <b ref={roZ}>{(product.layers * product.layer).toFixed(2)}</b> mm
          </span>
          <span>
            <b ref={roTime}>{formatTime(product.mins)}</b>
          </span>
        </figcaption>
      </figure>

      <div className="plate">
        <div className="plate-top">
          <p className="eyebrow">On the build plate</p>
          <button
            className={autoOn ? "plate-link auto-btn" : "plate-link auto-btn is-paused"}
            type="button"
            onClick={() => setAuto(!autoRef.current.on)}
          >
            <Icon name="i-pause" className="i-pause" />
            <Icon name="i-play" className="i-play" />
            <span className="auto-label">{autoOn ? "Pause" : "Play"}</span>
            <span className="vh"> the piece rotation</span>
          </button>
        </div>
        <div className="plate-head">
          <p className="plate-title" id="plate-title">
            {product.title}
          </p>
          <span className="price">{formatPrice(product.price)}</span>
        </div>
        <div className="plate-row">
          <p className="plate-meta mono">
            {product.kind} · H {product.h} mm
          </p>
          <button
            className="plate-link"
            type="button"
            aria-describedby="plate-title"
            onClick={() => sheet.open(product.id)}
          >
            View details
            <Icon name="i-arrow" className="" />
          </button>
        </div>
        <div
          className={autoOn ? "plate-thumbs is-auto" : "plate-thumbs"}
          ref={thumbsRef}
          role="group"
          aria-label="Print another piece"
        >
          {PRODUCTS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="thumb"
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
              />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
