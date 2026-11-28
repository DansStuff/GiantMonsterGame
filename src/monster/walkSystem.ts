import { engine, Transform, Animator } from '@dcl/sdk/ecs'
import { Quaternion, Vector3 } from '@dcl/sdk/math'
import { ColossusWalk } from './components'
import { COLOSSUS_CLIP_TPOSE, COLOSSUS_TURN_SPEED } from './constants'

/** Moves every walking colossus toward the player on the ground plane, turning to face them. */
export function colossusWalkSystem(dt: number) {
  const player = Transform.getOrNull(engine.PlayerEntity)
  if (!player) return

  for (const [entity, walk] of engine.getEntitiesWith(ColossusWalk, Transform)) {
    const t = Transform.getMutable(entity)
    const to = Vector3.create(player.position.x - t.position.x, 0, player.position.z - t.position.z)
    const dist = Vector3.length(to)

    if (dist <= walk.stopDistance) {
      ColossusWalk.deleteFrom(entity)
      Animator.playSingleAnimation(entity, COLOSSUS_CLIP_TPOSE)
      continue
    }

    const dir = Vector3.scale(to, 1 / dist)
    const facing = Quaternion.lookRotation(dir)
    t.rotation = Quaternion.rotateTowards(t.rotation, facing, COLOSSUS_TURN_SPEED * dt)
    // Walk along its own forward (+Z), so it never side-steps while turning.
    const forward = Vector3.rotate(Vector3.Forward(), t.rotation)
    const step = Math.min(walk.speed * dt, dist - walk.stopDistance)
    t.position = Vector3.add(t.position, Vector3.scale(forward, step))
  }
}
