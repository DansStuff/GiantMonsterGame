import { engine, Transform } from '@dcl/sdk/ecs'
import { Quaternion } from '@dcl/sdk/math'
import { Spin } from './components'

/** Rotates every entity that has a Spin by its rate, around its own local axis. */
export function spinSystem(dt: number) {
  for (const [entity, spin] of engine.getEntitiesWith(Spin, Transform)) {
    if (spin.degreesPerSecond === 0) continue
    const transform = Transform.getMutable(entity)
    const step = Quaternion.fromAngleAxis(spin.degreesPerSecond * dt, spin.axis)
    transform.rotation = Quaternion.normalize(Quaternion.multiply(transform.rotation, step))
  }
}
