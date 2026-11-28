import { Quaternion, Vector3 } from '@dcl/sdk/math'

// Monster domain constants.

/** Exported colossus model (Blender source: colossus collection in blender/stages/start/sandstorm.blend). */
export const COLOSSUS_MODEL = 'assets/models/colossus/colossus.glb'

/** Where the colossus stands: across the scene from the spawn point (96, 0, 20). */
export const COLOSSUS_POSITION = Vector3.create(96, 0, 172)

/** Turned 180 degrees so its front (+Z in the model) faces the player at the south edge. */
export const COLOSSUS_ROTATION = Quaternion.fromEulerDegrees(0, 180, 0)

/** Animation clip names in the .glb (the Blender action names). */
export const COLOSSUS_CLIP_TPOSE = 'TPose'
/** Subtle side-to-side weight sway loop (48 frames, 2 s) that starts and ends on Walk's last frame. */
export const COLOSSUS_CLIP_IDLE = 'Idle'
export const COLOSSUS_CLIP_WALK = 'Walk'
/** Carries the colossus from Walk's last frame to RaiseFist's first frame. */
export const COLOSSUS_CLIP_WALK_TO_RAISE = 'WalkToRaise'
export const COLOSSUS_CLIP_RAISE_FIST = 'RaiseFist'
export const COLOSSUS_CLIP_FIST_SLAM = 'FistSlam'
export const COLOSSUS_CLIP_FIST_LIFT = 'FistLift'

/** Every clip the Animator knows. All play once (non-looping); a clip must be listed here to be played. */
export const COLOSSUS_CLIPS = [
  COLOSSUS_CLIP_TPOSE,
  COLOSSUS_CLIP_WALK,
  COLOSSUS_CLIP_IDLE,
  COLOSSUS_CLIP_WALK_TO_RAISE,
  COLOSSUS_CLIP_RAISE_FIST,
  COLOSSUS_CLIP_FIST_SLAM,
  COLOSSUS_CLIP_FIST_LIFT
]

/**
 * Average ground speed in m/s that matches the Walk clip: each foot travels 12 m back while planted,
 * over 62% of the 5 s cycle (12 / 3.1 s). The clip slows almost to a stop around each footfall
 * (a "moving hold") and speeds up between, so at this constant speed the planted foot slips a little.
 * Change it together with the Blender walk (stride S=6, CONTACT=0.62, 120 frames at 24 fps).
 */
export const COLOSSUS_WALK_SPEED = 3.87

/** The colossus stops walking when it is this close to the player (metres, ground distance). */
export const COLOSSUS_STOP_DISTANCE = 30

/** How fast it turns to face the player, in degrees per second (slow: it is huge). */
export const COLOSSUS_TURN_SPEED = 20
