import { createCn } from "cn/config";

/**
 * `cn` with the site's own type scale registered.
 *
 * Out of the box, the merger reads any `text-<word>` it does not recognise as a
 * colour, so a named step like `text-micro` would be dropped as soon as a text colour
 * appeared after it: cn("text-micro text-ink-3") came back as "text-ink-3". Keep this
 * list in step with the --text-* steps in app/globals.css.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: [
        "tick",
        "micro",
        "mini",
        "ui",
        "body",
        "lede",
        "title",
        "numeral",
        "h3",
        "h2",
        "h1",
      ],
    },
  },
});
