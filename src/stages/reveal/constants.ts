// Constants for the Reveal stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_WALK } from '../../monster'

/** The colossus walks in place twice as the stage starts, then stops and holds the last walk frame. */
export const REVEAL_COLOSSUS_SEQUENCE = [COLOSSUS_CLIP_WALK, COLOSSUS_CLIP_WALK]
