import { AudioSource, engine, Entity, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import {
  COLOSSUS_POWER_CORE_POSITION,
  POWER_CORE_HIT_PITCH_SPREAD,
  POWER_CORE_HIT_SOUND,
  POWER_CORE_HIT_VOICES,
  POWER_CORE_HIT_VOLUME,
  POWER_CORE_MAX_HEALTH
} from './constants'

/**
 * The colossus's power core: how many sword hits it has left, and the sound each hit makes. Stages decide when it can
 * be hit (damagePowerCore); the game reset puts it back to full (resetPowerCore, from the monster's reset).
 */
let health = POWER_CORE_MAX_HEALTH
let colossus: Entity | undefined
const voices: Entity[] = []
let nextVoice = 0

/** Call once from setupMonster: creates the hit sound voices. */
export function setupPowerCore(colossusEntity: Entity) {
  colossus = colossusEntity
  for (let i = 0; i < POWER_CORE_HIT_VOICES; i++) {
    const voice = engine.addEntity()
    Transform.create(voice, {})
    // Global (not positional): the same volume wherever the player is. The Transform is still required for it to play.
    AudioSource.create(voice, {
      audioClipUrl: POWER_CORE_HIT_SOUND,
      playing: false,
      loop: false,
      volume: POWER_CORE_HIT_VOLUME,
      global: true
    })
    voices.push(voice)
  }
  health = POWER_CORE_MAX_HEALTH
}

export function getPowerCoreHealth(): number {
  return health
}

/**
 * Take one sword hit, with its sound. Returns true if this hit destroyed the core. Hits on an already destroyed core
 * are ignored (and return false).
 */
export function damagePowerCore(): boolean {
  if (health <= 0) return false
  health -= 1
  playHitSound()
  return health === 0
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

function playHitSound() {
  const voice = voices[nextVoice]
  if (voice === undefined) return
  nextVoice = (nextVoice + 1) % voices.length
  AudioSource.getMutable(voice).pitch = 1 + (Math.random() * 2 - 1) * POWER_CORE_HIT_PITCH_SPREAD
  AudioSource.playSound(voice, POWER_CORE_HIT_SOUND)
}
