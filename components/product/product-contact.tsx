"use client";

import type { Product } from "@/lib/products";
import { formatPrice, instagramDmUrl } from "@/lib/format";
import { useContact, useWaLink } from "@/components/contact-provider";
import { useIsTouch } from "@/hooks/use-media-query";
import { useCopy } from "@/hooks/use-copy";
import { Icon } from "@/components/icons";
import { CopyField } from "@/components/copy-field";
import { LikeButton } from "@/components/shelf/like-button";
import { btn } from "@/lib/button";

/**
 * How a visitor asks about one piece: WhatsApp with the message already written, the
 * like button, then Instagram (which copies the message, since ig.me cannot pre-fill)
 * and the email address. Shared by the quick-view sheet and the product page.
 */
export function ProductContact({
  product,
  idPrefix,
}: {
  product: Product;
  /** Keeps the note's id unique when the sheet and the page are both in the DOM. */
  idPrefix: string;
}) {
  const isTouch = useIsTouch();
  const copy = useCopy();
  const waLink = useWaLink();
  const { instagram } = useContact();
  const noteId = `${idPrefix}-ig-note`;

  const ask = `Hi! I'm interested in No. ${product.no}, ${product.title} (${formatPrice(
    product.price,
  )}). Is it available?`;

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <a className={btn()} href={waLink(ask)} target="_blank" rel="noopener">
          <Icon name="i-wa" />
          Ask about this piece
        </a>
        <LikeButton product={product} variant="plain" />
      </div>

      <div className="grid gap-2">
        <p className="text-mini text-ink-3">Prefer Instagram or email?</p>
        <div className="flex flex-wrap items-center gap-3">
          <a
            className={btn({ variant: "ghost" })}
            href={instagramDmUrl(instagram, isTouch)}
            target="_blank"
            rel="noopener"
            aria-describedby={noteId}
            onClick={() => {
              void copy(ask, null, "Message copied. Paste it in the Instagram chat.");
            }}
          >
            <Icon name="i-ig" />
            Instagram
          </a>
          <CopyField />
        </div>
        <p className="max-w-measure text-mini text-ink-3" id={noteId}>
          Instagram can&apos;t fill in a message, so the button copies yours. Just paste
          it in the chat.
        </p>
      </div>
    </>
  );
}
