import { cva, type VariantProps } from "class-variance-authority";

/**
 * The site's own button, shared by every <a> and <button> that looks like one.
 *
 * Separate from components/ui/button.tsx: that one is the shadcn primitive with its
 * own scale, this one carries the Voxel design.
 *
 * Two heights, by role, and nothing below a 44px touch target:
 *   md  52px  primary actions
 *   sm  44px  secondary controls
 * Icons inherit <Icon>'s 20px default.
 *
 * Each variant names its own border colour. A shared one in the base would sit in the
 * same class list as ghost's, where the stylesheet's order picks the winner, and the
 * outline was the one that lost.
 */
export const btn = cva(
  [
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md",
    "border font-body font-semibold whitespace-nowrap no-underline",
    // the duration and curve come from the theme's transition defaults
    "transition-[background-color,border-color,color,transform,filter]",
    "active:translate-y-px",
  ],
  {
    variants: {
      variant: {
        primary: "border-transparent bg-mat text-on-mat hover:bg-mat-hover active:brightness-95",
        ghost:
          "border-line-2 bg-transparent text-ink hover:border-ink hover:bg-bg-2 active:bg-line",
        cta: "border-transparent bg-cta text-on-cta hover:bg-cta-hover active:brightness-95",
      },
      size: {
        // text-[size]/[leading] as one token: cn() drops a separate leading-* when a
        // later arbitrary text-[…] overrides the size.
        md: "min-h-13 px-6 text-[1rem]/[1.1]",
        sm: "min-h-11 px-4 text-ui",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type BtnProps = VariantProps<typeof btn>;
