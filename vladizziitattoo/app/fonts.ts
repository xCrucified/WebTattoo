import { Montserrat, Outfit } from "next/font/google";

/** Main font. latin-ext covers Polish letters (ą, ę, ł, ż…). */
export const outfit = Outfit({ subsets: ["latin", "latin-ext"] });

/**
 * Outfit has no Cyrillic, so Ukrainian pages use this similar geometric font.
 * If you change it, check that it has і, ї, є and ґ: many Cyrillic fonts don't.
 */
export const montserrat = Montserrat({ subsets: ["cyrillic", "latin"], preload: false });
