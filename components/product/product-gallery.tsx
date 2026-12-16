"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import type { Gallery } from "@/lib/catalog";
import { Ruler } from "@/components/slicer/ruler";
import { Icon } from "@/components/icons";

/** Which item fills the vitrine: a photo by its index, or the clip. */
type Selected = number | "video";

/** Shared by the clip card and the photo thumbs, as in the hero slicer's thumbnails. */
const THUMB =
  "relative cursor-pointer overflow-hidden rounded-md border border-line-2 p-0 transition-[transform,box-shadow] duration-240 hover:not-aria-pressed:shadow-e1 active:translate-y-px aria-pressed:shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--piece)]";

/**
 * The product page's vitrine: the photo on its sampled backdrop with the millimetre
 * ruler beside it, as in the quick-view sheet. Underneath sit the clip (if the piece
 * has one) and a strip of every photo; choosing either puts it in the vitrine. The
 * clip plays there, with sound, straight from the click that chose it.
 */
export function ProductGallery({
  product,
  gallery,
}: {
  product: Product;
  gallery: Gallery;
}) {
  const { images, video } = gallery;
  const [selected, setSelected] = useState<Selected>(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const showVideo = selected === "video" && video !== null;
  const current = typeof selected === "number" ? (images[selected] ?? images[0]) : images[0];

  // The click that chose the clip is still a user gesture when this runs, so the
  // browser lets it start with sound. If it refuses anyway, the controls stay up.
  useEffect(() => {
    if (showVideo) videoRef.current?.play().catch(() => {});
  }, [showVideo]);

  const hasStrip = video !== null || images.length > 1;
  const vbg = { "--vbg": product.bg } as React.CSSProperties;

  return (
    <div className="grid gap-3">
      <div
        className="grid grid-cols-[40px_minmax(0,1fr)] overflow-hidden rounded-xl text-on-vitrine shadow-e3 [background:linear-gradient(90deg,transparent_39px,var(--vitrine-line)_39px_40px,transparent_40px)_no-repeat,var(--vbg,var(--vitrine))]"
        style={vbg}
      >
        {/* The ruler is mapped to the main photo's crop, so it only shows for that one. */}
        {selected === 0 ? <Ruler product={product} box={product.sq} /> : <span />}
        {showVideo ? (
          // Unmounting it (by choosing a photo) stops the clip.
          <div key={video.src} className="relative aspect-square motion-safe:animate-fade-in">
            <video
              ref={videoRef}
              src={video.src}
              poster={video.poster ?? undefined}
              aria-label={video.alt}
              controls
              playsInline
              preload="metadata"
              className="size-full object-cover"
            />
          </div>
        ) : (
          /* keyed by photo, so switching photos prints the new one in too */
          <div key={current.src} className="relative aspect-square motion-safe:animate-print-in">
            <img
              src={current.src}
              srcSet={current.srcSet}
              sizes="(min-width:960px) 50vw, 100vw"
              alt={current.alt}
              width={current.width}
              height={current.height}
              fetchPriority={selected === 0 ? "high" : "auto"}
              className="size-full object-cover"
            />
            <span className="absolute top-4 left-4 font-mono text-micro text-on-vitrine-2 uppercase">
              No. {product.no}
            </span>
          </div>
        )}
      </div>

      {hasStrip && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          {video && (
            <button
              type="button"
              aria-pressed={showVideo}
              onClick={() => setSelected("video")}
              className={`${THUMB} flex min-h-13 shrink-0 items-center gap-3 self-start bg-bg-2 py-1 pr-4 pl-1 text-ink-2 wide:min-h-16`}
            >
              <span
                className="relative block h-11 aspect-video overflow-hidden rounded-sm bg-(--vbg) wide:h-14"
                style={vbg}
              >
                {video.poster ? (
                  <img
                    src={video.poster}
                    alt=""
                    width={112}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                ) : (
                  // no still: the fragment asks for a frame just past the start
                  <video
                    src={`${video.src}#t=0.5`}
                    muted
                    playsInline
                    preload="metadata"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="pointer-events-none size-full object-cover"
                  />
                )}
                <span className="absolute inset-0 grid place-items-center text-on-vitrine">
                  <Icon name="i-play" className="size-4 drop-shadow-sm" />
                </span>
              </span>
              <span className="font-mono text-micro uppercase">Watch video</span>
            </button>
          )}

          {images.length > 1 && (
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Photos">
              {images.map((img, i) => (
                <li key={img.src}>
                  <button
                    type="button"
                    aria-pressed={selected === i}
                    aria-label={`Photo ${i + 1}`}
                    onClick={() => setSelected(i)}
                    className={`${THUMB} block size-13 bg-(--vbg) wide:size-16`}
                    style={vbg}
                  >
                    <img
                      src={img.thumb}
                      alt=""
                      width={64}
                      height={64}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
