import { AvatarAnchorPointType } from '@dcl/sdk/ecs'
import { Quaternion, Vector3 } from '@dcl/sdk/math'

/** Bone the sword is held by. */
export const SWORD_HAND_ANCHOR = AvatarAnchorPointType.AAPT_RIGHT_HAND

/**
 * Sword pose relative to the hand bone. The model's origin is the centre of its grip, blade along its local +Y.
 * Measured in-world: the right-hand bone's +Y runs down the fingers, +Z points out of the thumb side of the fist,
 * +X towards the palm. Rotating +90° about X lays the blade along +Z, then -30° about Y swings it out so it clears
 * the thigh (bone +Z cants towards the body). Before that, the blade is rolled 90° about its own long axis (+Y) so
 * an edge faces the ground rather than the flat. The offset moves the grip from the wrist into the palm (+Y is down
 * the fingers, so a larger Y sits the sword lower).
 */
export const SWORD_GRIP_POSITION = Vector3.create(0.02, 0.09, 0)
export const SWORD_GRIP_ROTATION = Quaternion.multiply(
  Quaternion.fromEulerDegrees(90, -30, 0),
  Quaternion.fromEulerDegrees(0, 90, 0)
)

/** Hits the player can take; the last one sends them back to the start (see damagePlayer). */
export const PLAYER_MAX_HEALTH = 3

/**
 * Sword swing: the "Sword Attack" clip from the Creator Hub Avatar Animations pack.
 * Path from the project root; the file name must end in _emote.glb.
 */
export const SWORD_SWING_EMOTE = 'assets/animations/player/sword_attack_emote.glb'
/** Clip length (20 frames at 30 fps). A new swing can't start until the previous one has played out. */
export const SWORD_SWING_DURATION = 0.67
