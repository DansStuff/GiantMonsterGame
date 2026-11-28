import { engine } from '@dcl/sdk/ecs'

/**
 * Resetting the whole game to its initial state. Each domain registers how to put its own state back with
 * onGameReset(); requestGameReset() then runs every handler, in registration order (the order of main()'s setups,
 * so stages, set up last, reset last and can rely on everything else being back at the start).
 *
 * The reset is deferred to the start of the next frame, so it is safe to request from anywhere, including from
 * inside a stage's update or a system that the reset itself tears down.
 */
type ResetHandler = () => void

const handlers: ResetHandler[] = []
let pending = false

/** Register how to return this domain's state to how it was at load. */
export function onGameReset(handler: ResetHandler) {
  handlers.push(handler)
}

/** Reset the whole game at the start of the next frame (repeated requests in one frame reset once). */
export function requestGameReset() {
  pending = true
}

export function gameResetSystem() {
  if (!pending) return
  pending = false
  console.log('[core] resetting the game')
  for (const handler of handlers) handler()
}
