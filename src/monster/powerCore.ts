import { Entity, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { createOneShot } from '../audio/oneShot'
import {
  COLOSSUS_POWER_CORE_POSITION,
  POWER_CORE_DESTROYED_SOUND,
  POWER_CORE_DESTROYED_VOLUME,
  POWER_CORE_HIT_PITCH_SPREAD,
  POWER_CORE_HIT_SOUND,
  POWER_CORE_HIT_VOICES,
  POWER_CORE_HIT_VOLUME,
  POWER_CORE_MAX_HEALTH
} from './constants'

/**
 * The colossus's power core: how many sword hits it has left, and its sounds (a metallic hit on every hit but the
 * last, which plays the crystal breaking instead; both global). Stages decide when it can be hit (damagePowerCore); the game reset
 * puts it back to full (resetPowerCore, from the monster's reset).
 */
let health = POWER_CORE_MAX_HEALTH
let colossus: Entity | undefined
let playHitSound = () => {}
let playDestroyedSound = () => {}

/** Call once from setupMonster: creates the sounds. */
export function setupPowerCore(colossusEntity: Entity) {
  colossus = colossusEntity
  playHitSound = createOneShot(POWER_CORE_HIT_SOUND, {
    volume: POWER_CORE_HIT_VOLUME,
    voices: POWER_CORE_HIT_VOICES,
    pitchSpread: POWER_CORE_HIT_PITCH_SPREAD
  })
  playDestroyedSound = createOneShot(POWER_CORE_DESTROYED_SOUND, { volume: POWER_CORE_DESTROYED_VOLUME })
  health = POWER_CORE_MAX_HEALTH
}

export function getPowerCoreHealth(): number {
  return health
}

/**
 * Take one sword hit, with its sound: the hit sound, or the break sound (which includes it) if it is the last.
 * Returns true if this hit destroyed the core. Hits on an already destroyed core are ignored (and return false).
 */
export function damagePowerCore(): boolean {
  if (health <= 0) return false
  health -= 1
  if (health > 0) {
    playHitSound()
    return false
  }
  playDestroyedSound()
  return true
}

export function resetPowerCore() {
  health = POWER_CORE_MAX_HEALTH
}

/**
 * Where the core is in the scene, for distance checks. Valid in the pose COLOSSUS_POWER_CORE_POSITION was measured
 * in (fist raised); elsewhere it is only approximate, since the core moves with the chest.
 */
export function getPowerCoreWorldPosition(): Vector3 | undefined {
  if (!colossus) return undefined
  const t = Transform.get(colossus)
  return Vector3.add(t.position, Vector3.rotate(Vector3.multiply(COLOSSUS_POWER_CORE_POSITION, t.scale), t.rotation))
}
