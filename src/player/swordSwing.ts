import { AvatarMask, engine, inputSystem, InputAction, PointerEventType, PointerLock } from '@dcl/sdk/ecs'
import { isMobile } from '@dcl/sdk/platform'
import { triggerSceneEmote } from '~system/RestrictedActions'
import { SWORD_SWING_DURATION, SWORD_SWING_EMOTE } from './constants'
import { isSwordEquipped } from './sword'

let cooldown = 0
/** Called on every swing (see onSwordSwing). */
const swingHandlers = new Set<() => void>()
/** Whether the sword was already in hand last frame, so the E press that picks it up doesn't also swing it. */
let wasEquipped = false

/** True on the frame the player asks to swing: the interact button (E) on mobile, left click on desktop. */
function swingPressed(): boolean {
  if (isMobile()) return inputSystem.isTriggered(InputAction.IA_PRIMARY, PointerEventType.PET_DOWN)
  // A left click on a free cursor (e.g. on the debug panel's buttons) also fires IA_POINTER: only swing while the
  // cursor is locked to the camera.
  if (!PointerLock.getOrNull(engine.CameraEntity)?.isPointerLocked) return false
  return inputSystem.isTriggered(InputAction.IA_POINTER, PointerEventType.PET_DOWN)
}

/**
 * Plays the sword swing on the player while they hold the sword.
 * Upper body only, so the player can keep walking and running through the swing.
 */
export function swordSwingSystem(dt: number) {
  cooldown = Math.max(0, cooldown - dt)
  const equipped = isSwordEquipped()
  const armed = equipped && wasEquipped
  wasEquipped = equipped
  if (!armed || cooldown > 0 || !swingPressed()) return

  cooldown = SWORD_SWING_DURATION
  void triggerSceneEmote({ src: SWORD_SWING_EMOTE, loop: false, mask: AvatarMask.AM_UPPER_BODY })
  for (const handler of swingHandlers) handler()
}

/**
 * Call `handler` each time the player starts a sword swing (the frame the swing emote is triggered), e.g. to test
 * what the blade hits. Returns a function that unregisters it: call that from the stage's exit.
 */
export function onSwordSwing(handler: () => void): () => void {
  swingHandlers.add(handler)
  return () => swingHandlers.delete(handler)
}
