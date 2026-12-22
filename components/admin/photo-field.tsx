"use client";

import { Suspense, useState } from "react";
import { CldUploadWidget } from "next-cloudinary";
import type { Box } from "@/lib/products";
import { squareImage, wideImage } from "@/lib/images";
import { UPLOAD_FOLDERS } from "@/lib/validation";
import { BoxEditor } from "./box-editor";
import { ERROR, HINT, INPUT, LABEL } from "./styles";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/icons";

/*
 * A photo with everything that belongs to it: the upload, where the piece sits in it
 * (the box) and the backdrop sampled from its edge. Used by the product form (square)
 * and by each hero slide (wide, 4:3).
 *
 * The upload goes straight from the browser to Cloudinary, signed by
 * /api/sign-cloudinary-params (admins only). Nothing is cropped in the widget: the
 * shop crops on delivery (c_fill, g_auto), and the preview here is that same crop.
 *
 * It submits hidden inputs: imageId (empty = keep the photo there is), bg and
 * boxTop/boxBottom/boxLeft/boxRight.
 */

const SHAPES = {
  square: {
    folder: UPLOAD_FOLDERS.products,
    minWidth: 896,
    preview: (img: string | null, id: string | null) => squareImage(img, id).w896,
    hint: "JPG, PNG or WebP, at least 896px wide. It is cropped square on the shop.",
  },
  wide: {
    folder: UPLOAD_FOLDERS.hero,
    minWidth: 1200,
    preview: (img: string | null, id: string | null) => wideImage(img, id).w1200,
    hint: "JPG, PNG or WebP, at least 1200px wide. It is cropped to 4:3 on the hero.",
  },
} as const;

/** A colour taken from the photo's edge: the average of its outer 2px ring. */
async function sampleEdge(src: string): Promise<string> {
  const img = new Image();
  img.crossOrigin = "anonymous"; // Cloudinary serves CORS headers; local files are same-origin
  img.src = src;
  await img.decode();
  const w = 200;
  const h = Math.max(4, Math.round((w * img.naturalHeight) / img.naturalWidth));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("No canvas");
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x >= 2 && x < w - 2 && y >= 2 && y < h - 2) continue;
      const i = (y * w + x) * 4;
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      n++;
    }
  }
  const hex = (v: number) => Math.round(v / n).toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v);

export function PhotoField({
  shape,
  img,
  imageId,
  box: initialBox,
  bg: initialBg,
  alt,
  errors,
}: {
  shape: "square" | "wide";
  /** The current photo: a local basename (seeded pieces) or a Cloudinary id. */
  img: string | null;
  imageId: string | null;
  box: Box;
  bg: string;
  alt: string;
  errors?: { imageId?: string; box?: string; bg?: string };
}) {
  const conf = SHAPES[shape];
  /** A photo uploaded in this visit, not saved yet. */
  const [uploaded, setUploaded] = useState<string | null>(null);
  const [box, setBox] = useState(initialBox);
  const [bg, setBg] = useState(initialBg);
  const [sampleNote, setSampleNote] = useState<string | null>(null);

  const hasPhoto = Boolean(uploaded || imageId || img);
  const src = hasPhoto ? conf.preview(uploaded ? null : img, uploaded ?? imageId) : null;

  const takeFromPhoto = async (from: string | null = src) => {
    if (!from) return;
    setSampleNote("Reading the photo's edge…");
    try {
      setBg(await sampleEdge(from));
      setSampleNote("Taken from the photo's edge. Adjust it if the frame still shows.");
    } catch {
      setSampleNote("Could not read the photo. Pick the colour by hand.");
    }
  };

  return (
    <div className="grid gap-5">
      <input type="hidden" name="imageId" value={uploaded ?? ""} />
      <input type="hidden" name="bg" value={bg} />
      <input type="hidden" name="boxTop" value={box.top} />
      <input type="hidden" name="boxBottom" value={box.bottom} />
      <input type="hidden" name="boxLeft" value={box.left} />
      <input type="hidden" name="boxRight" value={box.right} />

      <BoxEditor src={src} alt={alt} shape={shape} box={box} bg={bg} onChange={setBox} />
      {errors?.box ? <p className={ERROR}>{errors.box}</p> : null}

      <div className="grid gap-2">
        {/* The widget calls Math.random() while rendering, which Cache Components
            refuses in a prerender (the new-piece page is otherwise static), so it
            renders per request behind this boundary. */}
        <Suspense fallback={<UploadButton label={hasPhoto ? "Replace the photo" : "Upload a photo"} disabled />}>
        <CldUploadWidget
          signatureEndpoint="/api/sign-cloudinary-params"
          options={{
            sources: ["local", "url"],
            multiple: false,
            maxFiles: 1,
            folder: conf.folder,
            clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
            maxImageFileSize: 15_000_000,
            minImageWidth: conf.minWidth,
          }}
          onSuccess={(result, { widget }) => {
            const info = result.info;
            if (typeof info === "object" && info && typeof info.public_id === "string") {
              setUploaded(info.public_id);
              // the backdrop has to match the new photo's edge, so offer it at once
              void takeFromPhoto(conf.preview(null, info.public_id));
            }
            widget.close();
          }}
        >
          {({ open, isLoading }) => (
            <UploadButton
              label={hasPhoto ? "Replace the photo" : "Upload a photo"}
              disabled={isLoading}
              onClick={() => open()}
            />
          )}
        </CldUploadWidget>
        </Suspense>
        <p className={HINT}>
          {uploaded ? "New photo uploaded. It goes live when you save." : conf.hint}
        </p>
        {errors?.imageId ? <p className={ERROR}>{errors.imageId}</p> : null}
      </div>

      <div className="grid gap-2">
        <span className={LABEL} id={`${shape}-bg-label`}>
          Backdrop, behind the photo
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="color"
            aria-labelledby={`${shape}-bg-label`}
            value={isHex(bg) ? bg : "#000000"}
            onChange={(e) => setBg(e.currentTarget.value)}
            className="size-11 cursor-pointer rounded-md border border-line-2 bg-surface p-1 transition-[border-color] hover:border-ink"
          />
          <input
            type="text"
            aria-labelledby={`${shape}-bg-label`}
            value={bg}
            maxLength={7}
            spellCheck={false}
            aria-invalid={errors?.bg || !isHex(bg) ? true : undefined}
            onChange={(e) => setBg(e.currentTarget.value.trim())}
            className={cn(INPUT, "w-32 font-mono tracking-mini")}
          />
          <button
            type="button"
            className={btn({ variant: "ghost", size: "sm" })}
            disabled={!src}
            onClick={() => void takeFromPhoto()}
          >
            Take from the photo
          </button>
        </div>
        {sampleNote ? (
          <p className={HINT} role="status">
            {sampleNote}
          </p>
        ) : null}
        {errors?.bg ? <p className={ERROR}>{errors.bg}</p> : null}
      </div>
    </div>
  );
}

function UploadButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={cn(btn({ variant: "ghost", size: "sm" }), "justify-self-start")}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name="i-arrow" className="-rotate-90" />
      {label}
    </button>
  );
}
