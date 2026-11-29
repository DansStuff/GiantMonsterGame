// Constants for the Fist Raised stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_FIST_LIFT } from '../../monster'

/** Lift the fist, with the player on it, from FistSlam's down pose; then hold FistLift's last frame (fist raised). */
export const FIST_RAISED_SEQUENCE = [COLOSSUS_CLIP_FIST_LIFT]

/**
 * The player has fallen off once their feet are below this height (metres; the ground is at y 0). The pinky's top is
 * about 4 m up even with the fist down, so standing on the fist never counts.
 */
export const FIST_RAISED_FALL_HEIGHT = 0.5

/** Where the fight goes back to when the player falls off inside the fist ring: wait for the fist to come down. */
export const FIST_RAISED_FALL_BACK_TO = 'fistSlamming'
/** Where it goes back to when they land outside the ring: wait for them to come back in (as Fist Slamming would). */
export const FIST_RAISED_FALL_OUT_OF_RING_TO = 'reveal'
