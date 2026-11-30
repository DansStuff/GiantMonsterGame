/** Text of the title card shown once when the game first loads. Timings below apply to every title card. */
export const INTRO_TITLE_TEXT = 'You Are The Last Of Us'

/** Seconds after load before the title starts fading in (lets the scene settle). */
export const INTRO_TITLE_DELAY = 1
/** Seconds to fade in (quick). */
export const INTRO_TITLE_FADE_IN = 0.8
/** Seconds held at full opacity. */
export const INTRO_TITLE_HOLD = 2
/** Seconds to fade out (slow). */
export const INTRO_TITLE_FADE_OUT = 5

/** Custom font (Cinzel Bold, Roman inscriptional capitals, SIL OFL) and its built-in fallback (mobile / before bundle is ready). */
export const INTRO_TITLE_FONT_SRC = 'assets/fonts/Cinzel-Bold.ttf'
export const INTRO_TITLE_FONT_FALLBACK = 'serif'
export const INTRO_TITLE_FONT_SIZE = 64
/** Weathered sandstone tint. */
export const INTRO_TITLE_COLOR = { r: 0.93, g: 0.86, b: 0.72 }
/** Distance of the title from the top of the screen, as a fraction of screen height (upper middle). */
export const INTRO_TITLE_TOP = '22%'
