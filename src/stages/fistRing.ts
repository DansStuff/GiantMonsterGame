import { engine, GltfContainer, GltfNodeModifiers, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { FIST_RING_CENTER, FIST_RING_MODEL } from './constants'

/**
 * A ring of glowing yellow dashes around where the colossus's fist lands: where the player must run to continue the
 * fight. Always present. No colliders (the player runs over it) and no shadows.
 */
export function setupFistRing() {
  const ring = engine.addEntity()
  Transform.create(ring, { position: Vector3.create(FIST_RING_CENTER.x, FIST_RING_CENTER.y, FIST_RING_CENTER.z) })
  GltfContainer.create(ring, { src: FIST_RING_MODEL, visibleMeshesCollisionMask: 0, invisibleMeshesCollisionMask: 0 })
  GltfNodeModifiers.create(ring, { modifiers: [{ path: '', castShadows: false }] })
}
