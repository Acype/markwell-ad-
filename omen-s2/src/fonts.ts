import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadSilkscreen } from "@remotion/google-fonts/Silkscreen";

const mont = loadMontserrat("normal", {
  weights: ["800", "900"],
  subsets: ["latin"],
});
const grotesk = loadSpaceGrotesk("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});
const pixel = loadSilkscreen("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

export const FONT_DISPLAY = mont.fontFamily;
export const FONT_SANS = grotesk.fontFamily;
export const FONT_PIXEL = pixel.fontFamily;

export const FONTS_WAIT = [mont.waitUntilDone(), grotesk.waitUntilDone(), pixel.waitUntilDone()];
