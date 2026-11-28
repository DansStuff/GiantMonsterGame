// Constants for the Fist Slamming stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_FIST_LIFT, COLOSSUS_CLIP_FIST_SLAM, COLOSSUS_CLIP_RAISE_FIST } from '../../monster'

/**
 * Raise the fist once (it carries the colossus from the walk pose to the fist-up pose FistSlam starts from),
 * then slam down and lift back up forever.
 */
export const FIST_SLAMMING_SEQUENCE = [COLOSSUS_CLIP_RAISE_FIST, COLOSSUS_CLIP_FIST_SLAM, COLOSSUS_CLIP_FIST_LIFT]

/** Index in FIST_SLAMMING_SEQUENCE the loop restarts from: FistSlam. */
export const FIST_SLAMMING_LOOP_FROM = 1
