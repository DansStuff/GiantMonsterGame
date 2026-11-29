import { engine, Entity, Animator } from '@dcl/sdk/ecs'
import { ClipClock } from './components'
import { COLOSSUS_CLIP_DURATIONS } from './constants'

/**
 * Scene-side clock for non-looping clips, because the mobile Explorer never reports that one has ended.
 *
 * The Unity Explorer (and Bevy) write `playing = false` back onto the Animator when a non-looping clip ends. The mobile
 * (Godot) Explorer only freezes the clip on its last frame and leaves `playing` true, so anything waiting on that flag
 * waits forever. Reported to the SDK team as issue #57 (docs/sdk-issues/57-animator-no-playing-writeback-mobile.md).
 * A clip therefore counts as ended when either the engine says so or its length (COLOSSUS_CLIP_DURATIONS) has passed.
 * Once that's fixed, this can go and clipEnded can read `playing` alone.
 */

/** Play `clip` on its own (Animator.playSingleAnimation) and start its clock. Use this instead of playSingleAnimation. */
export function playClip(entity: Entity, clip: string) {
  Animator.playSingleAnimation(entity, clip)
  ClipClock.createOrReplace(entity, { clip, left: COLOSSUS_CLIP_DURATIONS[clip] ?? 0 })
}

/** True once `clip` has ended: the engine says it isn't playing, or it was started with playClip and has run its length. */
export function clipEnded(entity: Entity, clip: string): boolean {
  const state = Animator.getOrNull(entity)?.states.find((s) => s.clip === clip)
  if (!state?.playing) return true
  const clock = ClipClock.getOrNull(entity)
  return clock !== null && clock.clip === clip && clock.left <= 0
}

/** Counts every clip clock down. Runs as part of the animation sequence system, before it reads them. */
export function tickClipClocks(dt: number) {
  for (const [entity, clock] of engine.getEntitiesWith(ClipClock)) {
    if (clock.left > 0) ClipClock.getMutable(entity).left = Math.max(clock.left - dt, 0)
  }
}
