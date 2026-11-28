// Constants for the Fist Slamming stage (positions, sizes, timings, asset paths).
import {
  COLOSSUS_CLIP_FIST_LIFT,
  COLOSSUS_CLIP_FIST_SLAM,
  COLOSSUS_CLIP_RAISE_FIST,
  COLOSSUS_CLIP_WALK_TO_RAISE
} from '../../monster'

/**
 * Once: step out of the walk (Reveal ends on Walk's last frame) and raise the fist to the pose FistSlam starts from.
 * Then slam down and lift back up forever.
 */
export const FIST_SLAMMING_SEQUENCE = [
  COLOSSUS_CLIP_WALK_TO_RAISE,
  COLOSSUS_CLIP_RAISE_FIST,
  COLOSSUS_CLIP_FIST_SLAM,
  COLOSSUS_CLIP_FIST_LIFT
]

/** Index in FIST_SLAMMING_SEQUENCE the loop restarts from: FistSlam. */
export const FIST_SLAMMING_LOOP_FROM = 2
