import { Archivo, Martian_Mono } from "next/font/google";

/*
 * Both faces are loaded with their width axis, not just weight: the design sets them
 * apart by width (display 106%, mono 87.5%), which the font-* utilities apply through
 * font-variation-settings. See the faces block in globals.css.
 */
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const martianMono = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-martian-mono",
  display: "swap",
});

/** For <html>, in the root layout and in global-error, which replaces it. */
export const fontVariables = `${archivo.variable} ${martianMono.variable}`;
