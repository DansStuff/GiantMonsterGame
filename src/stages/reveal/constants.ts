// Constants for the Reveal stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_RAISE_FIST, COLOSSUS_CLIP_WALK } from '../../monster'

/**
 * The colossus walks in place twice as the stage starts, then raises its fist straight out of the walk (Walk ends on
 * RaiseFist's first pose) and holds RaiseFist's last frame: the raised-fist pose Fist Slamming starts from.
 */
export const REVEAL_COLOSSUS_SEQUENCE = [COLOSSUS_CLIP_WALK, COLOSSUS_CLIP_WALK, COLOSSUS_CLIP_RAISE_FIST]

/**
 * Reveal walks the colossus in only when entered from this stage (or when the fight starts at Reveal). Entered from
 * anywhere else, it is a return from the fight (the player left the ring): the colossus is already at the ring with
 * its fist raised, and holds that pose.
 */
export const REVEAL_WALK_IN_FROM = 'start'

/** Title card shown as the sandstorm clears and the colossus walks in (only then, not on a return from the fight). */
export const REVEAL_TITLE_TEXT = 'Claim The Eye'
