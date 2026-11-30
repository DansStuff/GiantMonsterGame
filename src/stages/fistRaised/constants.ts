// Constants for the Fist Raised stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_FIST_LIFT, COLOSSUS_CLIP_FOREARM_SLAP } from '../../monster'

/**
 * Lift the fist, with the player on it, from FistSlam's down pose; then, with the fist raised, keep slapping the left
 * hand down onto the right forearm (ForearmSlap, which starts and ends on FistLift's last frame).
 */
export const FIST_RAISED_SEQUENCE = [COLOSSUS_CLIP_FIST_LIFT, COLOSSUS_CLIP_FOREARM_SLAP]

/** Index in FIST_RAISED_SEQUENCE the loop restarts from: ForearmSlap repeats for as long as the stage lasts. */
export const FIST_RAISED_LOOP_FROM = 1

/** Seconds into ForearmSlap when the hand lands on the forearm: frame 40 of a clip starting at frame 1, at 24 fps. */
export const FOREARM_SLAP_IMPACT_TIME = (40 - 1) / 24

/**
 * Height of the player's body above their feet (metres), for the slap's hit test: they are hit if any point from
 * their feet up to this height is inside the slap sphere (COLOSSUS_FOREARM_SLAP_RADIUS).
 */
export const FOREARM_SLAP_PLAYER_HEIGHT = 1.8

/** Knockback impulse on a hit: pushed away from the slap sphere's centre, tilted up by this much. Tune in-world. */
export const FOREARM_SLAP_KNOCKBACK = 30
export const FOREARM_SLAP_KNOCKBACK_UP = 0.4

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
