import { Quaternion, Vector3 } from '@dcl/sdk/math'

// Monster domain constants.

/** Exported colossus model (Blender source: colossus collection in blender/stages/start/sandstorm.blend). */
export const COLOSSUS_MODEL = 'assets/models/colossus/colossus.glb'

/** Where the colossus stands: across the scene from the spawn point (96, 0, 20). */
export const COLOSSUS_POSITION = Vector3.create(96, 0, 204)

/** Turned 180 degrees so its front (+Z in the model) faces the player at the south edge. */
export const COLOSSUS_ROTATION = Quaternion.fromEulerDegrees(0, 180, 0)

/** Animation clip names in the .glb (the Blender action names). */
export const COLOSSUS_CLIP_TPOSE = 'TPose'
/** Subtle side-to-side weight sway loop (72 frames, 3 s) that starts and ends on Walk's last frame. */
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
 * Where the right fist lands in FistSlam (impact frame 48), on the ground under the fist's centre, in the colossus
 * model's own space in the scene (+Z is its front, +X its right). Measured in Blender, where it is at x -8.6: the
 * glTF loader mirrors X into the scene's left-handed space, so it is +8.6 here. Re-measure if FistSlam's impact pose changes.
 * FIST_RING_CENTER (src/stages/constants.ts) sits on this point for where the colossus stands after Reveal's two walks
 * (rotated 180 degrees, so both signs flip): (96 - 8.6, 0, 204 - 2 x 5 s x COLOSSUS_WALK_SPEED - 57.22) = (87.4, 0, 109.58).
 * Move it if any of those change.
 */
export const COLOSSUS_FIST_SLAM_POINT = Vector3.create(8.6, 0, 57.22)

/**
 * Ground speed in m/s while the Walk clip plays (it walks in place; the scene moves it forward).
 * Measured from the Blender Walk: each planted foot slides 11.9 m back over its 77 grounded frames
 * at 24 fps (11.9 / 3.21 s). The clip slows almost to a stop around each footfall (a "moving hold")
 * and speeds up between, so at this constant speed the planted foot slips a little.
 * Re-measure it whenever the Walk's stride or timing changes.
 */
export const COLOSSUS_WALK_SPEED = 3.72
