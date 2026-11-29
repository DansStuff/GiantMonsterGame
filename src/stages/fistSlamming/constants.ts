// Constants for the Fist Slamming stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_FIST_LIFT, COLOSSUS_CLIP_FIST_SLAM } from '../../monster'

/**
 * Slam down and lift back up, forever. Starts from the raised-fist pose, which both stages that lead here end on
 * (Reveal's RaiseFist, Fist Raised's FistLift).
 */
export const FIST_SLAMMING_SEQUENCE = [COLOSSUS_CLIP_FIST_SLAM, COLOSSUS_CLIP_FIST_LIFT]

/**
 * Seconds each clip in FIST_SLAMMING_SEQUENCE holds its last frame before the next starts: the fist stays down on
 * the ground after FistSlam so the player has time to climb onto it.
 */
export const FIST_SLAMMING_HOLDS = [3.5, 0]

/** Index in FIST_SLAMMING_SEQUENCE the loop restarts from: the whole sequence repeats. */
export const FIST_SLAMMING_LOOP_FROM = 0

/** Seconds into FistSlam when the fist hits the ground: frame 48 of a clip starting at frame 1, at 24 fps. */
export const FIST_SLAM_IMPACT_TIME = (48 - 1) / 24

/**
 * The shockwave: a red wall (collection "shockwave" in blender/stages/start/sandstorm.blend, radius 1 m, 64 edges)
 * that grows out from the fist's impact point. Low enough to jump over.
 */
export const SHOCKWAVE_MODEL = 'assets/models/stages/start/shockwave.gltf'
/** Wall height in metres; must match the model. The player clears it when their feet are higher than this. */
export const SHOCKWAVE_HEIGHT = 0.6
/** Radius when it appears (metres). It grows to FIST_RING_RADIUS. */
export const SHOCKWAVE_START_RADIUS = 0.1
/** Seconds to grow from SHOCKWAVE_START_RADIUS to FIST_RING_RADIUS (linear). */
export const SHOCKWAVE_DURATION = 1.2
/** How far either side of the wall counts as touching it (metres): about the avatar's capsule radius. */
export const SHOCKWAVE_HIT_MARGIN = 0.4
/** Knockback impulse: pushed out from the impact point, tilted up by SHOCKWAVE_KNOCKBACK_UP. Tune in-world. */
export const SHOCKWAVE_KNOCKBACK = 30
export const SHOCKWAVE_KNOCKBACK_UP = 0.4

/** Debug view of the pinky trigger box (only with DEBUG on): a see-through yellow box. */
export const PINKY_TRIGGER_DEBUG_COLOR = { r: 1, g: 0.85, b: 0.1, a: 0.3 }

/** Where the fight goes back to when the player leaves the fist ring: wait for them to come back in. */
export const FIST_SLAMMING_LEFT_RING_BACK_TO = 'reveal'
