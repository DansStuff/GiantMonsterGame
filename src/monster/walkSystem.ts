import { engine, Transform, Animator } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { WalkForward } from './components'

/** Moves every WalkForward entity along its facing while its walk clip is playing. */
export function walkForwardSystem(dt: number) {
  for (const [entity, walk] of engine.getEntitiesWith(WalkForward, Animator, Transform)) {
    const state = Animator.get(entity).states.find((s) => s.clip === walk.clip)
    if (!state?.playing) continue
    const t = Transform.getMutable(entity)
    const forward = Vector3.rotate(Vector3.Forward(), t.rotation)
    t.position = Vector3.add(t.position, Vector3.scale(forward, walk.speed * dt))
  }
}
