import { engine, Entity, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { RootMotion } from './components'

/**
 * Time-based root motion. A move runs on its own clock rather than watching the Animator, and always covers its full
 * distance (an unfinished move is completed when the next clip starts), so where the colossus ends up is exact:
 * the fist ring's position is worked out from these distances.
 */

/**
 * Fraction of the move covered at fraction `t` of its time. `easeOut` is the fraction of its time spent slowing
 * steadily to a stop at the end (0: none); before that the speed is constant.
 */
function progress(t: number, smooth: boolean, easeOut: number): number {
  const x = Math.min(Math.max(t, 0), 1)
  if (smooth) return x * x * (3 - 2 * x)
  if (easeOut <= 0) return x
  const speed = 1 / (1 - easeOut / 2) // constant speed that, with the ease out, covers the whole move
  const easeStart = 1 - easeOut
  if (x <= easeStart) return speed * x
  const u = (x - easeStart) / easeOut
  return speed * (easeStart + easeOut * (u - (u * u) / 2))
}

/** Move the entity straight ahead by the part of its current move between `from` and `to` seconds. */
function advance(entity: Entity, from: number, to: number) {
  const rm = RootMotion.get(entity)
  const move = rm.moves[rm.current]
  if (!move) return
  const easeOut = move.easeOut / move.duration
  const step =
    move.distance *
    (progress(to / move.duration, move.smooth, easeOut) - progress(from / move.duration, move.smooth, easeOut))
  if (step === 0) return
  const t = Transform.getMutable(entity)
  t.position = Vector3.add(t.position, Vector3.scale(Vector3.rotate(Vector3.Forward(), t.rotation), step))
}

/** Call whenever `clip` starts playing: begins its move, if it has one, after finishing any move still under way. */
export function startRootMotion(entity: Entity, clip: string) {
  const rm = RootMotion.getOrNull(entity)
  if (!rm) return
  if (rm.current >= 0) advance(entity, rm.elapsed, rm.moves[rm.current].duration)
  const mutable = RootMotion.getMutable(entity)
  mutable.current = rm.moves.findIndex((m) => m.clip === clip)
  mutable.elapsed = 0
}

/** Drop any move under way without finishing it (e.g. a reset that puts the entity back at its start). */
export function cancelRootMotion(entity: Entity) {
  const rm = RootMotion.getOrNull(entity)
  if (!rm || rm.current < 0) return
  RootMotion.getMutable(entity).current = -1
}

export function rootMotionSystem(dt: number) {
  for (const [entity, rm] of engine.getEntitiesWith(RootMotion, Transform)) {
    if (rm.current < 0) continue
    const duration = rm.moves[rm.current].duration
    const from = rm.elapsed
    const to = Math.min(from + dt, duration)
    advance(entity, from, to)
    const mutable = RootMotion.getMutable(entity)
    mutable.elapsed = to
    if (to >= duration) mutable.current = -1
  }
}
