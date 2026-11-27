// Constants for the Reveal stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_FIST_SLAM, COLOSSUS_CLIP_RAISE_FIST, COLOSSUS_CLIP_WALK } from '../../monster'

/** The colossus's opening moves, played in order as the stage starts: two walk cycles, raise the fist, slam it. */
export const REVEAL_COLOSSUS_SEQUENCE = [
  COLOSSUS_CLIP_WALK,
  COLOSSUS_CLIP_WALK,
  COLOSSUS_CLIP_RAISE_FIST,
  COLOSSUS_CLIP_FIST_SLAM
]
