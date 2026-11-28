// Constants for the Reveal stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_RAISE_FIST, COLOSSUS_CLIP_WALK, COLOSSUS_CLIP_WALK_TO_RAISE } from '../../monster'

/**
 * The colossus walks in place twice as the stage starts, steps out of the walk and raises its fist, then holds
 * RaiseFist's last frame: the raised-fist pose Fist Slamming starts from.
 */
export const REVEAL_COLOSSUS_SEQUENCE = [
  COLOSSUS_CLIP_WALK,
  COLOSSUS_CLIP_WALK,
  COLOSSUS_CLIP_WALK_TO_RAISE,
  COLOSSUS_CLIP_RAISE_FIST
]
