import { engine, Animator } from '@dcl/sdk/ecs'
import { ColossusAnimSequence } from './components'
import { startRootMotion } from './rootMotion'

/**
 * Advances every ColossusAnimSequence. When a non-looping clip ends, the engine sets its state's
 * `playing` back to false; that is the cue to start the next clip. Reads with Animator.get() only,
 * so nothing is written while a clip is still playing.
 */
export function colossusAnimSequenceSystem(dt: number) {
  for (const [entity, seq] of engine.getEntitiesWith(ColossusAnimSequence, Animator)) {
    const clip = seq.clips[seq.index]
    const state = Animator.get(entity).states.find((s) => s.clip === clip)
    if (state?.playing) continue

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
    Animator.playSingleAnimation(entity, seq.clips[next])
    startRootMotion(entity, seq.clips[next])
  }
}
