import { engine, Animator } from '@dcl/sdk/ecs'
import { ColossusAnimSequence } from './components'

/**
 * Advances every ColossusAnimSequence. When a non-looping clip ends, the engine sets its state's
 * `playing` back to false; that is the cue to start the next clip. Reads with Animator.get() only,
 * so nothing is written while a clip is still playing.
 */
export function colossusAnimSequenceSystem() {
  for (const [entity, seq] of engine.getEntitiesWith(ColossusAnimSequence, Animator)) {
    const clip = seq.clips[seq.index]
    const state = Animator.get(entity).states.find((s) => s.clip === clip)
    if (state?.playing) continue

    if (seq.stopAtClipEnd) {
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
    ColossusAnimSequence.getMutable(entity).index = next
    Animator.playSingleAnimation(entity, seq.clips[next])
  }
}
