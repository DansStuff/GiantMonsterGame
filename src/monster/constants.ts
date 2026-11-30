import { Quaternion, Vector3 } from '@dcl/sdk/math'

// Monster domain constants.

/** Exported colossus model (Blender source: colossus collection in blender/stages/start/sandstorm.blend). */
export const COLOSSUS_MODEL = 'assets/models/colossus/colossus.glb'

/**
 * Where the colossus stands: across the scene from the spawn point (96, 0, 20). Its body reaches about 12 m behind
 * this point, so keep it that far inside the scene's north edge (z = SCENE_BOUNDS.depth).
 */
export const COLOSSUS_POSITION = Vector3.create(96, 0, 216)

/** Turned 180 degrees so its front (+Z in the model) faces the player at the south edge. */
export const COLOSSUS_ROTATION = Quaternion.fromEulerDegrees(0, 180, 0)

/** Animation clip names in the .glb (the Blender action names). */
export const COLOSSUS_CLIP_TPOSE = 'TPose'
/**
 * Subtle side-to-side weight sway loop (72 frames, 3 s), currently unused. It starts and ends on Walk's old last frame
 * (left foot forward), from before Walk was re-phased, so it no longer joins onto Walk without a jump.
 */
export const COLOSSUS_CLIP_IDLE = 'Idle'
/**
 * Two-step walk cycle in place (see COLOSSUS_WALK_SPEED). It starts and ends on RaiseFist's first pose: right foot
 * planted forward, left foot at the back just as it lifts. So it loops onto itself and RaiseFist follows it directly.
 */
export const COLOSSUS_CLIP_WALK = 'Walk'
/**
 * Walk's last cycle, easing to a stop (151 frames): Walk's frames 1-91 as they are, then its frames 91-121 stretched
 * over 60 frames, slowing steadily to a standstill on Walk's last frame (RaiseFist's first pose). Baked from Walk in
 * Blender, so re-bake it if Walk changes. See COLOSSUS_WALK_STOP_EASE_OUT for its root motion.
 */
export const COLOSSUS_CLIP_WALK_STOP = 'WalkStop'
export const COLOSSUS_CLIP_RAISE_FIST = 'RaiseFist'
export const COLOSSUS_CLIP_FIST_SLAM = 'FistSlam'
export const COLOSSUS_CLIP_FIST_LIFT = 'FistLift'
/**
 * Loops while the fist is raised (96 frames, 4 s): starts and ends on FistLift's last frame. The left hand rises in
 * front of the face and slaps down flat onto the right forearm at COLOSSUS_FOREARM_SLAP_POINT (impact on frame 40),
 * holds there, then lifts and drops back to its side. Only the left arm, left shoulder and neck move, so the power
 * core (on the chest) and the right arm the player stands on stay exactly where FistLift left them.
 */
export const COLOSSUS_CLIP_FOREARM_SLAP = 'ForearmSlap'
/**
 * Played once when the power core is destroyed (216 frames, 9 s): starts on FistLift's last frame. The colossus sinks
 * to its knees, starting slowly and speeding up until they hit the ground on frame 90; its body follows through once
 * and eases back, then it falls forward onto its chest the same way, fastest as the chest lands on frame 180, bounces
 * once and settles still by the last frame.
 */
export const COLOSSUS_CLIP_DEATH = 'Death'
/**
 * Seconds into Death when the knees hit the ground (frame 90), when the chest does (frame 180), and when the head does
 * (its last frame, 216), at 24 fps.
 */
export const COLOSSUS_DEATH_KNEES_IMPACT_TIME = (90 - 1) / 24
export const COLOSSUS_DEATH_CHEST_IMPACT_TIME = (180 - 1) / 24
export const COLOSSUS_DEATH_HEAD_IMPACT_TIME = (216 - 1) / 24

/** Every clip the Animator knows. All play once (non-looping); a clip must be listed here to be played. */
export const COLOSSUS_CLIPS = [
  COLOSSUS_CLIP_TPOSE,
  COLOSSUS_CLIP_WALK,
  COLOSSUS_CLIP_WALK_STOP,
  COLOSSUS_CLIP_IDLE,
  COLOSSUS_CLIP_RAISE_FIST,
  COLOSSUS_CLIP_FIST_SLAM,
  COLOSSUS_CLIP_FIST_LIFT,
  COLOSSUS_CLIP_FOREARM_SLAP,
  COLOSSUS_CLIP_DEATH
]

/**
 * Each clip's length in seconds: its last keyframe's time in colossus.glb (frame N at 24 fps is N / 24 s).
 * Read straight from the GLB, so re-read whenever a clip's length changes. clipClock.ts uses these to tell when a clip
 * has ended, since the mobile Explorer never says so.
 */
export const COLOSSUS_CLIP_DURATIONS: Record<string, number> = {
  [COLOSSUS_CLIP_TPOSE]: 1 / 24,
  [COLOSSUS_CLIP_WALK]: 121 / 24,
  [COLOSSUS_CLIP_WALK_STOP]: 151 / 24,
  [COLOSSUS_CLIP_IDLE]: 73 / 24,
  [COLOSSUS_CLIP_RAISE_FIST]: 72 / 24,
  [COLOSSUS_CLIP_FIST_SLAM]: 72 / 24,
  [COLOSSUS_CLIP_FIST_LIFT]: 75 / 24,
  [COLOSSUS_CLIP_FOREARM_SLAP]: 96 / 24,
  [COLOSSUS_CLIP_DEATH]: 216 / 24
}

/**
 * Centre and radius of the forearm slap's hit sphere, in the colossus's local space (like
 * COLOSSUS_POWER_CORE_POSITION). Measured from "_forearmRef" in blender/stages/start/sandstorm.blend (a sphere
 * bone-parented to DEF-forearm.R, sitting on the forearm's top surface) at FistLift's last frame, the pose the right
 * arm holds throughout ForearmSlap. Converted from Blender axes: position (-x, z, -y); its radius is its world scale
 * (a unit sphere). Re-measure if the sphere is moved or resized, or the fist-raised pose changes.
 */
export const COLOSSUS_FOREARM_SLAP_POINT = Vector3.create(16.345, 66.714, 21.971)
export const COLOSSUS_FOREARM_SLAP_RADIUS = 4.948

/**
 * Where the right fist lands in FistSlam (impact frame 48), on the ground under the fist's centre, in the colossus
 * model's own space in the scene (+Z is its front, +X its right). Measured in Blender, where it is at x -8.6: the
 * glTF loader mirrors X into the scene's left-handed space, so it is +8.6 here. Re-measure if FistSlam's impact pose changes.
 * FIST_RING_CENTER (src/stages/constants.ts) sits on this point for where the colossus stands once it has walked
 * Reveal's Walk and WalkStop, which cover the same ground (rotated 180 degrees, so both signs flip):
 * (96 - 8.6, 0, 216 - 2 x COLOSSUS_WALK_DISTANCE - 57.22) = (87.4, 0, 121.58).
 * Move it if any of those change.
 */
export const COLOSSUS_FIST_SLAM_POINT = Vector3.create(8.6, 0, 57.22)

/**
 * Box on top of the slamming (right) hand's pinky while the fist is down: a player inside it is standing on the pinky.
 * In the colossus's local space, like COLOSSUS_FIST_SLAM_POINT. Measured from "_pinkyTrigger" in
 * blender/stages/start/sandstorm.blend (a 1 m cube bone-parented to DEF-hand.R; its object scale is the box size) at
 * FistLift's first frame (the same pose as FistSlam's last frame: the fist holds still from FistSlam's impact, frame 48,
 * until FistLift starts moving it).
 * Converted from Blender axes: position (-x, z, -y), scale (x, z, y), rotation mirrored to match.
 * Re-measure if the box is moved or resized, or the fist-down pose changes.
 */
export const COLOSSUS_PINKY_TRIGGER_POSITION = Vector3.create(7.793, 4.913, 58.62)
export const COLOSSUS_PINKY_TRIGGER_ROTATION = Quaternion.create(0.0377, -0.2099, 0.0465, 0.9759)
export const COLOSSUS_PINKY_TRIGGER_SCALE = Vector3.create(3.539, 9.232, 5.64)

/**
 * Click box over the colossus's eye once it lies dead. In the colossus's local space, like
 * COLOSSUS_PINKY_TRIGGER_POSITION. Measured from "_eyeTrigger" in blender/stages/start/sandstorm.blend (a 1 m cube
 * bone-parented to DEF-spine.006, the head; its object scale is the box size) at Death's last frame (216), and
 * converted the same way. Re-measure if the box is moved or resized, or Death's end pose changes.
 */
export const COLOSSUS_EYE_BOX_POSITION = Vector3.create(-74.634, 3.939, 20.929)
export const COLOSSUS_EYE_BOX_ROTATION = Quaternion.create(0.0127, -0.0385, 0.9988, 0.0268)
export const COLOSSUS_EYE_BOX_SCALE = Vector3.create(3.946, 3.946, 3.946)

/**
 * Paths of the eye and the power core inside colossus.glb, for hiding them (hideColossusPart): each part is
 * bone-parented in Blender, so it sits under its bone's chain of deform bones. Update if the bones or names change;
 * a wrong path makes the Explorer log the model's whole node tree.
 */
export const COLOSSUS_EYE_NODE = 'rig/DEF-spine/DEF-spine.001/DEF-spine.002/DEF-spine.003/DEF-spine.006/colossus_eye'
export const COLOSSUS_POWER_CORE_NODE = 'rig/DEF-spine/DEF-spine.001/DEF-spine.002/DEF-spine.003/colossus_chest_core'

/**
 * Centre of the power core (colossus_chest_core in sandstorm.blend, a 2 m block bone-parented to DEF-spine.003) with
 * the fist raised: FistLift's last frame, the pose Fist Raised holds. In the colossus's local space, like
 * COLOSSUS_PINKY_TRIGGER_POSITION, and converted the same way. Re-measure if the core moves or that pose changes.
 */
export const COLOSSUS_POWER_CORE_POSITION = Vector3.create(-0.228, 61.488, 1.729)

/** Sword hits the power core takes before it is destroyed. */
export const POWER_CORE_MAX_HEALTH = 3

/**
 * Played on every hit, globally (same volume anywhere): a metallic impact, "Heavy Metal Impact 2" by magnuswaker
 * (Freesound 614063, CC0; see ATTRIBUTIONS.md), trimmed to 0.95 s, slowed to 70% (about 6 semitones lower, 1.36 s) and
 * darkened to suit a player-sized core, then compressed/limited to about -13 LUFS. Hits can overlap, so it has a voice
 * per hit.
 */
export const POWER_CORE_HIT_SOUND = 'assets/audio/sfx/power_core_hit.ogg'
export const POWER_CORE_HIT_VOLUME = 1
export const POWER_CORE_HIT_VOICES = POWER_CORE_MAX_HEALTH
/** Each hit's pitch is varied by up to this much either way (0.06 = 0.94 to 1.06), so repeats sound less mechanical. */
export const POWER_CORE_HIT_PITCH_SPREAD = 0.06
/**
 * Played globally when the last hit destroys the core, instead of that hit's sound: a sword striking the crystal and
 * the crystal shattering. Layers a sword clang, a glass smash, a slow-motion glass shatter's tail and
 * POWER_CORE_HIT_SOUND underneath (all Freesound CC0; see ATTRIBUTIONS.md), slowed to 72-78% and darkened like the
 * hit, at about -13 LUFS. 3.6 s long.
 */
export const POWER_CORE_DESTROYED_SOUND = 'assets/audio/sfx/power_core_break.ogg'
export const POWER_CORE_DESTROYED_VOLUME = 1

/**
 * The colossus's hand hitting stone: the fist slamming the ground (FistSlam) and the palm slapping the forearm
 * (ForearmSlap). Played globally at the impact. A deep stone thud built from "Concrete SMASH" by magnuswaker
 * (Freesound 522098) slowed to 70%, with "One Heavy Thud" by AVstudent (Freesound 732783) slowed to 80% underneath,
 * low-passed, then compressed/limited to about -14 LUFS (both CC0; see ATTRIBUTIONS.md). 1.6 s long; its loudest point
 * is about 80 ms in. Already at full volume: to make it louder still, the file has to be re-mastered.
 */
export const COLOSSUS_HAND_IMPACT_SOUND = 'assets/audio/sfx/stone_thud.ogg'

/**
 * The colossus's dying moan, played globally as Death starts (10 s, so its reverb tail runs past Death's 9 s and the
 * thuds land on top of it). A human groan, "Male long groan hIgher reverb" by Ivan_Bjorkman (Freesound 457450), slowed
 * from 0.52x to 0.40x so its pitch sinks as it plays (about 64 Hz down to 49 Hz), low-passed and run through a long,
 * dark hall reverb (CC0; see ATTRIBUTIONS.md). About -16 LUFS, under the thuds.
 */
export const COLOSSUS_DEATH_MOAN_SOUND = 'assets/audio/sfx/colossus_death_moan.ogg'
export const COLOSSUS_DEATH_MOAN_VOLUME = 1
export const COLOSSUS_HAND_IMPACT_VOLUME = 1
export const COLOSSUS_HAND_IMPACT_PITCH_SPREAD = 0.05

/**
 * Ground speed in m/s while the Walk clip plays (it walks in place; the scene moves it forward).
 * Measured from the Blender Walk: each planted foot slides 11.9 m back over its 77 grounded frames
 * at 24 fps (11.9 / 3.21 s). The clip slows almost to a stop around each footfall (a "moving hold")
 * and speeds up between, so at this constant speed the planted foot slips a little.
 * Re-measure it whenever the Walk's stride or timing changes.
 */
export const COLOSSUS_WALK_SPEED = 3.72
/** Walk's length: frames 1-121 at 24 fps. */
export const COLOSSUS_WALK_DURATION = 120 / 24
/** Ground covered by one Walk cycle: 18.6 m. */
export const COLOSSUS_WALK_DISTANCE = COLOSSUS_WALK_SPEED * COLOSSUS_WALK_DURATION
/** WalkStop's length: frames 1-151 at 24 fps. It covers COLOSSUS_WALK_DISTANCE, like Walk. */
export const COLOSSUS_WALK_STOP_DURATION = 150 / 24
/**
 * WalkStop's last 60 frames, where it slows steadily to a stop: its root motion slows the same way over this long
 * (starting at COLOSSUS_WALK_SPEED), so the body and the legs come to rest together.
 */
export const COLOSSUS_WALK_STOP_EASE_OUT = 60 / 24
