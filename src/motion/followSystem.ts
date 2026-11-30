import { engine, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { Follow } from './components'

/** Moves every entity that has a Follow to its target's position plus the offset, turned with the target. */
export function followSystem() {
  for (const [entity, follow] of engine.getEntitiesWith(Follow, Transform)) {
    const target = Transform.getOrNull(follow.target)
    if (!target) continue
    Transform.getMutable(entity).position = Vector3.add(target.position, Vector3.rotate(follow.offset, target.rotation))
  }
}
