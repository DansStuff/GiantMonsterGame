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

/** Hits the player can take; the last one kills them (see damagePlayer and death.ts). */
export const PLAYER_MAX_HEALTH = 3

/**
 * Death: the built-in "Knock Out" emote (plays once; nothing to download), then a fade to black with "You Died",
 * then the game reset behind the black screen, then a fade back in. Timings in seconds.
 */
export const DEATH_EMOTE = 'knockOut'
/**
 * From death until the fade to black starts. knockOut gets straight back up once it lands (about 1 s in, going by
 * its preview), so the screen must be fully black by then: DEATH_FADE_DELAY + DEATH_FADE_SECONDS just past the
 * landing. If the avatar is still seen rising, shorten these; if the fall is cut off, lengthen them.
 */
export const DEATH_FADE_DELAY = 0.5
/** Fade to black. Eased in (opacity = t^DEATH_FADE_EASE_POWER), so the fall stays visible for most of it. */
export const DEATH_FADE_SECONDS = 0.6
export const DEATH_FADE_EASE_POWER = 2
/** "You Died" fades in once the screen is black. */
export const DEATH_TEXT_FADE_SECONDS = 0.6
/** How long the black screen stays up (from fully black) before the reset. */
export const DEATH_HOLD_SECONDS = 3
/** Fade back in after the reset. */
export const DEATH_RECOVER_SECONDS = 1
export const DEATH_TEXT = 'You Died'
export const DEATH_TEXT_COLOR = { r: 0.75, g: 0.08, b: 0.08 }

/**
 * The end of the game (the player touched the dead colossus's eye): input frozen and the same fade to black as death
 * (DEATH_FADE_SECONDS, eased the same way, then the text fading in over DEATH_TEXT_FADE_SECONDS), with no emote first.
 * Then, like death, the game reset behind the black screen (back to the start) and the fade back in.
 */
export const GAME_END_TEXT = 'Thank You For Playing!'
/** A smaller line under GAME_END_TEXT. */
export const GAME_END_SUBTITLE = 'Made for the Game Over 2026: The Final Boss Fight Game Jam!'
export const GAME_END_TEXT_COLOR = { r: 1, g: 1, b: 1 }
/** How long the message stays up (from fully shown) before the reset. */
export const GAME_END_HOLD_SECONDS = 5

/**
 * Sword swing: the "Sword Attack" clip from the Creator Hub Avatar Animations pack.
 * Path from the project root; the file name must end in _emote.glb.
 */
export const SWORD_SWING_EMOTE = 'assets/animations/player/sword_attack_emote.glb'
/** Clip length (20 frames at 30 fps). A new swing can't start until the previous one has played out. */
export const SWORD_SWING_DURATION = 0.67
