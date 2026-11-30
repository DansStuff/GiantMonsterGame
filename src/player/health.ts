import { state as healthBar } from '../ui/HealthBar'
import { PLAYER_MAX_HEALTH } from './constants'
import { startDeath } from './death'

let health = PLAYER_MAX_HEALTH

function show() {
  healthBar.health = health
  healthBar.maxHealth = PLAYER_MAX_HEALTH
}

export function getPlayerHealth(): number {
  return health
}

/**
 * Take one hit. Returns true if the player survives it. The hit that takes the last heart kills them: the death
 * sequence (death.ts) plays and then the whole game resets (back to the spawn, sword on its slab, sandstorm up,
 * colossus at its start). Hits while already dead, before that reset lands, are ignored.
 */
export function damagePlayer(): boolean {
  if (health <= 0) return false
  health -= 1
  show()
  if (health > 0) return true
  startDeath()
  return false
}

/** Debug: take every remaining heart at once and start the death sequence. */
export function killPlayer() {
  if (health <= 0) return
  health = 0
  show()
  startDeath()
}

export function resetPlayerHealth() {
  health = PLAYER_MAX_HEALTH
  show()
}
