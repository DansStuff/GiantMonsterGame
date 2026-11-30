// Constants for the Reveal stage (positions, sizes, timings, asset paths).
import { INTRO_TITLE_FADE_IN } from '../../intro'
import { COLOSSUS_CLIP_RAISE_FIST, COLOSSUS_CLIP_WALK, COLOSSUS_CLIP_WALK_STOP } from '../../monster'

/**
 * The colossus walks in place twice as the stage starts, easing to a stop in the second cycle (WalkStop), then holds
 * its last frame (RaiseFist's first pose) until the player is inside the fist ring.
 */
export const REVEAL_WALK_SEQUENCE = [COLOSSUS_CLIP_WALK, COLOSSUS_CLIP_WALK_STOP]

/**
 * Played once the walk is done and the player is inside the fist ring: raises the fist straight out of the walk and
 * holds RaiseFist's last frame, the raised-fist pose Fist Slamming starts from.
 */
export const REVEAL_RAISE_FIST_SEQUENCE = [COLOSSUS_CLIP_RAISE_FIST]

/**
 * Reveal walks the colossus in only when entered from this stage (or when the fight starts at Reveal). Entered from
 * anywhere else, it is a return from the fight (the player left the ring): the colossus is already at the ring with
 * its fist raised, and holds that pose.
 */
export const REVEAL_WALK_IN_FROM = 'start'

/** Title card shown as the sandstorm clears and the colossus walks in (only then, not on a return from the fight). */
export const REVEAL_TITLE_TEXT = 'Claim The Eye'
/** Seconds after the reveal starts before the title card begins fading in. */
export const REVEAL_TITLE_DELAY = 2
/** Seconds the title card takes to fade in: half the default. */
export const REVEAL_TITLE_FADE_IN = INTRO_TITLE_FADE_IN / 2
