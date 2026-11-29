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

/**
 * A sword swing hits the power core when the player is within this many metres of the core's centre (which way they
 * face doesn't matter yet). The core is a 2 m block, so this is about 2 m of reach past its surface. Tune in-world.
 */
export const POWER_CORE_HIT_RANGE = 3

/** Health bar above the power core: a green plane for the hits left beside a red one for the hits taken. */
export const POWER_CORE_BAR_WIDTH = 3
export const POWER_CORE_BAR_HEIGHT = 0.3
/** How far above the core's centre the bar floats (metres; the core's top is about 1.2 m above its centre). */
export const POWER_CORE_BAR_HEIGHT_ABOVE = 2.5
export const POWER_CORE_BAR_GREEN = { r: 0.15, g: 0.85, b: 0.2, a: 1 }
export const POWER_CORE_BAR_RED = { r: 0.85, g: 0.1, b: 0.1, a: 1 }
