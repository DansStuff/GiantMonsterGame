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

/**
 * Play `clip` on its own (Animator.playSingleAnimation) and start its clock. Use this instead of playSingleAnimation.
 *
 * Restarting a clip whose state still says playing (always the case on mobile, e.g. Walk straight after Walk) would
 * write the very same Animator bytes again, and the SDK sends nothing when the bytes are unchanged, so the clip would
 * stay frozen on its last frame. Flipping that state's weight between unset and 1 (both full weight) makes the write
 * differ, so it is sent and the engine restarts the clip (playSingleAnimation sets shouldReset).
 */
export function playClip(entity: Entity, clip: string) {
  const restarting = Animator.getOrNull(entity)?.states.find((s) => s.clip === clip)?.playing === true
  Animator.playSingleAnimation(entity, clip)
  if (restarting) {
    const state = Animator.getMutable(entity).states.find((s) => s.clip === clip)
    if (state) state.weight = state.weight === undefined ? 1 : undefined
  }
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
