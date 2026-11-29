import { engine, Animator } from '@dcl/sdk/ecs'
import { ColossusAnimSequence } from './components'
import { startRootMotion } from './rootMotion'
import { clipEnded, playClip, tickClipClocks } from './clipClock'

/**
 * Advances every ColossusAnimSequence. The next clip starts when the current one ends: when the engine sets its
 * `playing` back to false, or when its clip clock runs out on clients that never do (see clipClock.ts). Reads with
 * Animator.get() only, so nothing is written to the Animator while a clip is still playing.
 */
export function colossusAnimSequenceSystem(dt: number) {
  tickClipClocks(dt)
  for (const [entity, seq] of engine.getEntitiesWith(ColossusAnimSequence, Animator)) {
    const clip = seq.clips[seq.index]
    if (!clipEnded(entity, clip)) continue

    // Hold on this clip's last frame before moving on, if it has a hold.
    const hold = seq.holds[seq.index] ?? 0
    if (seq.holdLeft < 0 && hold > 0) {
      ColossusAnimSequence.getMutable(entity).holdLeft = hold
      continue
    }
    if (seq.holdLeft > 0) {
      const left = seq.holdLeft - dt
      ColossusAnimSequence.getMutable(entity).holdLeft = Math.max(left, 0)
      if (left > 0) continue
    }
    // Asked to stop at the end of this clip (or of this one by name): its hold counts as part of it, so it stops only
    // once the hold is over.
    if (seq.stopAtClipEnd || seq.stopAfter === clip) {
      ColossusAnimSequence.deleteFrom(entity)
      continue
    }
    let next = seq.index + 1
    if (next >= seq.clips.length) {
      if (seq.loopFrom < 0) {
        ColossusAnimSequence.deleteFrom(entity)
        continue
      }
      next = seq.loopFrom
    }
    const mutable = ColossusAnimSequence.getMutable(entity)
    mutable.index = next
    mutable.holdLeft = -1
    playClip(entity, seq.clips[next])
    startRootMotion(entity, seq.clips[next])
  }
}
