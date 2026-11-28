import { ColliderLayer, engine, Entity, GltfContainer, GltfNodeModifiers, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { FIST_RING_CENTER, FIST_RING_MODEL, FIST_RING_RADIUS, FIST_RING_WALL_MARGIN } from './constants'

/**
 * A ring of glowing yellow dashes around where the colossus's fist lands: where the player must run to continue the
 * fight. Always present; the dashes have no colliders and no shadows. The model also holds an invisible wall
 * (fistRingWall_collider, normals facing in) on the ring: it is off until the player first steps inside, then it
 * turns on and keeps them in.
 */
let ring: Entity | undefined
let wallOn = false
/**
 * The wall may only switch on after the player has been seen outside the ring. After a reset the teleport to the
 * spawn takes a few frames to show up in the player's Transform; without this the wall would switch straight back on
 * around their old position inside the ring.
 */
let armed = false

export function setupFistRing() {
  ring = engine.addEntity()
  Transform.create(ring, { position: Vector3.create(FIST_RING_CENTER.x, FIST_RING_CENTER.y, FIST_RING_CENTER.z) })
  GltfContainer.create(ring, { src: FIST_RING_MODEL, visibleMeshesCollisionMask: 0, invisibleMeshesCollisionMask: 0 })
  GltfNodeModifiers.create(ring, { modifiers: [{ path: '', castShadows: false }] })
  engine.addSystem(fistRingWallSystem, undefined, 'stages-fist-ring-wall')
}

/** Wall off again, waiting for the player to step in (game reset). */
export function resetFistRing() {
  wallOn = false
  armed = false
  if (ring) GltfContainer.getMutable(ring).invisibleMeshesCollisionMask = 0
}

/** Player's ground distance from the ring's centre (height ignored), or undefined before the player loads. */
function playerDistance(): number | undefined {
  const player = Transform.getOrNull(engine.PlayerEntity)
  if (!player) return undefined
  const dx = player.position.x - FIST_RING_CENTER.x
  const dz = player.position.z - FIST_RING_CENTER.z
  return Math.sqrt(dx * dx + dz * dz)
}

/** True while the player stands inside the ring (ground distance from its centre; height is ignored). */
export function isPlayerInFistRing(): boolean {
  const d = playerDistance()
  return d !== undefined && d <= FIST_RING_RADIUS
}

/** Turns the wall on once the player, having been outside, is clearly inside, so it never switches on around them. */
function fistRingWallSystem() {
  if (wallOn || !ring) return
  const d = playerDistance()
  if (d === undefined) return
  if (d > FIST_RING_RADIUS) armed = true
  if (!armed || d > FIST_RING_RADIUS - FIST_RING_WALL_MARGIN) return
  wallOn = true
  GltfContainer.getMutable(ring).invisibleMeshesCollisionMask = ColliderLayer.CL_PHYSICS
}
