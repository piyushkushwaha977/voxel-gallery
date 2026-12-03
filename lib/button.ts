import { cva, type VariantProps } from "class-variance-authority";

/**
 * The site's own button, shared by every <a> and <button> that looks like one.
 *
 * Separate from components/ui/button.tsx: that one is the shadcn primitive with its
 * own scale, this one carries the Voxel design (50px tall, mat green, 19px icons).
 * Note text-[1rem] rather than text-base — --text-base is the fluid body size.
 */
export const btn = cva(
  [
    "inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-md",
    // text-[size]/[leading] as one token: cn() drops a separate leading-* when a
    // later arbitrary text-[…] overrides the size.
    "border border-transparent font-body text-[1rem]/[1.1] font-semibold",
    "tracking-[-0.005em] whitespace-nowrap no-underline",
    "transition-[background-color,border-color,color,transform] duration-[180ms]",
    "active:translate-y-px [&_svg]:size-[19px]",
  ],
  {
    variants: {
      variant: {
        primary: "bg-mat text-on-mat hover:bg-mat-hover",
        ghost: "border-line-2 bg-transparent text-ink hover:border-ink",
        cta: "bg-cta text-on-cta hover:bg-cta-hover",
      },
      size: {
        md: "min-h-12.5 px-5.5",
        sm: "min-h-10.5 px-4 text-[0.94rem]/[1.1]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type BtnProps = VariantProps<typeof btn>;
