// Constants for the Fist Raised stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_FIST_LIFT } from '../../monster'

/** Lift the fist, with the player on it, from FistSlam's down pose; then hold FistLift's last frame (fist raised). */
export const FIST_RAISED_SEQUENCE = [COLOSSUS_CLIP_FIST_LIFT]

/**
 * The player has fallen off once their feet are below this height (metres; the ground is at y 0). The pinky's top is
 * about 4 m up even with the fist down, so standing on the fist never counts.
 */
export const FIST_RAISED_FALL_HEIGHT = 0.5

/** Where the player goes back to after falling off: wait for the fist to come down again. */
export const FIST_RAISED_FALL_BACK_TO = 'fistSlamming'
