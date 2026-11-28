import { engine, Entity, GltfContainer, GltfNodeModifiers, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { FIST_RING_CENTER, FIST_RING_MODEL, FIST_RING_RADIUS } from './constants'

/**
 * A ring of glowing yellow dashes around where the colossus's fist lands: where the player must run to continue the
 * fight. Always present; decorative only (no colliders, no shadows).
 */
let ring: Entity | undefined

export function setupFistRing() {
  ring = engine.addEntity()
  Transform.create(ring, { position: Vector3.create(FIST_RING_CENTER.x, FIST_RING_CENTER.y, FIST_RING_CENTER.z) })
  GltfContainer.create(ring, { src: FIST_RING_MODEL, visibleMeshesCollisionMask: 0, invisibleMeshesCollisionMask: 0 })
  GltfNodeModifiers.create(ring, { modifiers: [{ path: '', castShadows: false }] })
}

/** True while the player stands inside the ring (ground distance from its centre; height is ignored). */
export function isPlayerInFistRing(): boolean {
  const player = Transform.getOrNull(engine.PlayerEntity)
  if (!player) return false
  const dx = player.position.x - FIST_RING_CENTER.x
  const dz = player.position.z - FIST_RING_CENTER.z
  return Math.sqrt(dx * dx + dz * dz) <= FIST_RING_RADIUS
}
