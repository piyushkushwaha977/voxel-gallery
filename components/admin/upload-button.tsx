"use client";

import { Suspense } from "react";
import { CldUploadWidget } from "next-cloudinary";
import { btn } from "@/lib/button";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/icons";

/*
 * Every upload in the admin goes through this one button. The file goes straight from
 * the browser to Cloudinary, signed by /api/sign-cloudinary-params (admins only, and
 * only into UPLOAD_FOLDERS). Nothing is cropped in the widget: the shop crops on
 * delivery.
 */

const KINDS = {
  image: {
    clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
    maxImageFileSize: 10_000_000, // the most Cloudinary's free plan takes
  },
  video: {
    resourceType: "video",
    clientAllowedFormats: ["mp4", "mov", "webm"],
    maxVideoFileSize: 50_000_000,
  },
} as const;

type Props = {
  label: string;
  kind: "image" | "video";
  /** One of UPLOAD_FOLDERS. */
  folder: string;
  /** Images narrower than this are refused. */
  minWidth?: number;
  /** Whether several files can be chosen at once, and how many there is room for. */
  multiple?: boolean;
  maxFiles?: number;
  disabled?: boolean;
  /**
   * Called once per finished file. The widget keeps the function it was first given,
   * so set state from the previous state in it, never from a value it closed over.
   */
  onUploaded: (publicId: string) => void;
};

export function UploadButton(props: Props) {
  return (
    // The widget calls Math.random() while rendering, which Cache Components refuses in
    // a prerender (the new-piece page is otherwise static), so it renders per request
    // behind this boundary.
    <Suspense fallback={<Trigger label={props.label} disabled />}>
      <Widget {...props} />
    </Suspense>
  );
}

function Widget({
  label,
  kind,
  folder,
  minWidth,
  multiple = false,
  maxFiles = 1,
  disabled,
  onUploaded,
}: Props) {
  const conf = KINDS[kind];
  return (
    <CldUploadWidget
      signatureEndpoint="/api/sign-cloudinary-params"
      options={{
        ...conf,
        clientAllowedFormats: [...conf.clientAllowedFormats],
        sources: ["local", "url"],
        multiple,
        maxFiles,
        folder,
        ...(minWidth ? { minImageWidth: minWidth } : {}),
      }}
      // the widget is made once, so the room left in a list has to be told to it again
      onOpen={(widget) => widget?.update?.({ maxFiles })}
      onSuccess={(result) => {
        const info = result.info;
        if (typeof info === "object" && info && typeof info.public_id === "string") {
          onUploaded(info.public_id);
        }
      }}
      onQueuesEnd={(result, { widget }) => {
        // Done when every file arrived. A refused file, or too many at once (an empty
        // queue), leaves the widget open with its reason on screen. The wait is for the
        // widget's sake: closed from inside this event, it throws on its own queue.
        const files = (result.info as { files?: { status?: string }[] } | undefined)?.files ?? [];
        if (files.length && files.every((f) => f?.status === "success")) {
          setTimeout(() => widget.close(), 300);
        }
      }}
    >
      {({ open, isLoading }) => (
        <Trigger label={label} disabled={disabled || isLoading} onClick={() => open()} />
      )}
    </CldUploadWidget>
  );
}

function Trigger({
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
