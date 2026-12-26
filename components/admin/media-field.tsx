"use client";

/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";
import { galleryImage, videoClip } from "@/lib/images";
import { MAX_GALLERY_PHOTOS, MIN_MEDIA_ALT, UPLOAD_FOLDERS } from "@/lib/validation";
import { UploadButton } from "./upload-button";
import { ERROR, HINT, INPUT, LABEL } from "./styles";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "@/components/icons";

/*
 * Everything the product page shows after the main photo: up to eight more photos, in
 * order, and at most one clip.
 *
 * It submits two hidden inputs as JSON, `photos` and `video`. Each entry names what it
 * points at, an upload (`imageId`, `videoId`) or a file the piece came with (`file`),
 * so the same form can be saved again and again. Nothing reaches the shop before Save.
 */

/** Exactly one of the two is set, as in the database. */
export type PhotoValue = { file: string | null; imageId: string | null; alt: string };
export type VideoValue = {
  file: string | null;
  poster: string | null;
  videoId: string | null;
  alt: string;
};

const keyOf = (ph: PhotoValue) => ph.imageId ?? `file:${ph.file}`;

const ICON_BTN = cn(btn({ variant: "ghost", size: "sm" }), "size-11 px-0 disabled:opacity-40");

function IconButton({
  icon,
  iconClass,
  label,
  ...rest
}: { icon: IconName; iconClass?: string; label: string } & React.ComponentProps<"button">) {
  return (
    <button type="button" aria-label={label} title={label} className={ICON_BTN} {...rest}>
      <Icon name={icon} className={iconClass} />
    </button>
  );
}

export function MediaField({
  photos: initialPhotos,
  video: initialVideo,
  errors,
}: {
  photos: PhotoValue[];
  video: VideoValue | null;
  errors?: { photos?: string; video?: string };
}) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [video, setVideo] = useState(initialVideo);
  const [note, setNote] = useState("");
  const listRef = useRef<HTMLUListElement>(null);
  const room = MAX_GALLERY_PHOTOS - photos.length;
  const clip = video ? videoClip(video.file, video.poster, video.videoId) : null;

  const move = (index: number, by: -1 | 1) => {
    const to = index + by;
    if (to < 0 || to >= photos.length) return;
    const next = [...photos];
    [next[index], next[to]] = [next[to], next[index]];
    setPhotos(next);
    setNote(`Photo ${index + 1} is now photo ${to + 1}.`);
    // The row moved, which drops the focus; put it back on the same button.
    const key = keyOf(photos[index]);
    requestAnimationFrame(() => {
      const row = listRef.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`);
      const wanted = row?.querySelector<HTMLButtonElement>(`[data-move="${by}"]`);
      (wanted?.disabled ? row?.querySelector<HTMLButtonElement>(`[data-move="${-by}"]`) : wanted)?.focus();
    });
  };

  return (
    <div className="grid gap-8">
      <input
        type="hidden"
        name="photos"
        value={JSON.stringify(
          photos.map((ph) => (ph.imageId ? { imageId: ph.imageId, alt: ph.alt } : { file: ph.file, alt: ph.alt })),
        )}
      />
      <input
        type="hidden"
        name="video"
        value={JSON.stringify(
          video && (video.videoId ? { videoId: video.videoId, alt: video.alt } : { file: video.file, alt: video.alt }),
        )}
      />

      <div className="grid gap-3" role="group" aria-labelledby="gallery-label">
        <p className={LABEL} id="gallery-label">
          More photos · {photos.length} of {MAX_GALLERY_PHOTOS}
        </p>
        {photos.length ? (
          <ul ref={listRef} className="m-0 grid list-none gap-3 p-0">
            {photos.map((ph, i) => {
              const n = i + 1;
              const id = `gallery-alt-${n}`;
              const tooShort = Boolean(errors?.photos) && ph.alt.trim().length < MIN_MEDIA_ALT;
              return (
                <li
                  key={keyOf(ph)}
                  data-key={keyOf(ph)}
                  className="grid grid-cols-[80px_minmax(0,1fr)] items-start gap-x-4 gap-y-3 rounded-lg border border-line p-3"
                >
                  <img
                    src={galleryImage(ph.file, ph.imageId).w560}
                    alt=""
                    width={80}
                    height={80}
                    decoding="async"
                    className="size-20 rounded-md bg-bg-2 object-cover"
                  />
                  <div className="grid gap-2">
                    <label htmlFor={id} className={LABEL}>
                      Photo {n}, what it shows
                    </label>
                    <input
                      id={id}
                      type="text"
                      value={ph.alt}
                      maxLength={200}
                      placeholder="e.g. The back of the figure, showing the base"
                      aria-invalid={tooShort || undefined}
                      onChange={(e) => {
                        const alt = e.currentTarget.value;
                        setPhotos((prev) => prev.map((p) => (keyOf(p) === keyOf(ph) ? { ...p, alt } : p)));
                      }}
                      className={INPUT}
                    />
                  </div>
                  <div className="col-start-2 flex gap-2">
                    <IconButton icon="i-arrow" iconClass="-rotate-90" label={`Move photo ${n} up`} data-move="-1" disabled={i === 0} onClick={() => move(i, -1)} />
                    <IconButton icon="i-arrow" iconClass="rotate-90" label={`Move photo ${n} down`} data-move="1" disabled={i === photos.length - 1} onClick={() => move(i, 1)} />
                    <IconButton
                      icon="i-trash"
                      label={`Remove photo ${n}`}
                      onClick={() => {
                        setPhotos((prev) => prev.filter((p) => keyOf(p) !== keyOf(ph)));
                        setNote(`Photo ${n} removed. It leaves the shop when you save.`);
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}
        <UploadButton
          kind="image"
          label={photos.length ? "Add more photos" : "Add photos"}
          folder={UPLOAD_FOLDERS.gallery}
          minWidth={896}
          multiple
          maxFiles={room}
          disabled={room <= 0}
          onUploaded={(imageId) =>
            setPhotos((prev) =>
              prev.length >= MAX_GALLERY_PHOTOS ? prev : [...prev, { file: null, imageId, alt: "" }],
            )
          }
        />
        <p className={HINT}>
          {room > 0
            ? "JPG, PNG or WebP, at least 896px wide, up to 10 MB each. You can choose several at once. They are cropped square and shown after the main photo, in this order."
            : "That is all eight. Remove one to add another."}
        </p>
        {errors?.photos ? <p className={ERROR}>{errors.photos}</p> : null}
      </div>

      <div className="grid gap-3 border-t border-line pt-6" role="group" aria-labelledby="clip-label">
        <p className={LABEL} id="clip-label">
          Video · {video ? "1" : "none"}
        </p>
        {video && clip ? (
          <div className="grid gap-3 rounded-lg border border-line p-3">
            {/* the same file and still the product page uses, so this is what visitors get */}
            <video
              key={clip.src}
              src={clip.src}
              poster={clip.poster ?? undefined}
              controls
              playsInline
              preload="none"
              aria-label="The video, as the product page plays it"
              className="aspect-video w-full rounded-md bg-vitrine object-contain"
            />
            <div className="grid gap-2">
              <label htmlFor="clip-alt" className={LABEL}>
                What the video shows
              </label>
              <input
                id="clip-alt"
                type="text"
                value={video.alt}
                maxLength={200}
                placeholder="e.g. The figure turning on a stand"
                aria-invalid={(errors?.video && video.alt.trim().length < MIN_MEDIA_ALT) || undefined}
                onChange={(e) => {
                  const alt = e.currentTarget.value;
                  setVideo((prev) => prev && { ...prev, alt });
                }}
                className={INPUT}
              />
            </div>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <UploadButton
            kind="video"
            label={video ? "Replace the video" : "Add a video"}
            folder={UPLOAD_FOLDERS.videos}
            onUploaded={(videoId) => setVideo({ file: null, poster: null, videoId, alt: "" })}
          />
          {video ? (
            <button
              type="button"
              className={cn(btn({ variant: "ghost", size: "sm" }))}
              onClick={() => {
                setVideo(null);
                setNote("Video removed. It leaves the shop when you save.");
              }}
            >
              <Icon name="i-trash" />
              Remove the video
            </button>
          ) : null}
        </div>
        <p className={HINT}>
          MP4, MOV or WebM, up to 50 MB. Visitors get a “Watch video” button under the photos. Its
          first frame is the cover.
        </p>
        {errors?.video ? <p className={ERROR}>{errors.video}</p> : null}
      </div>

      <p role="status" className="sr-only">
        {note}
      </p>
    </div>
  );
}
