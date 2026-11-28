import { engine, Schemas } from '@dcl/sdk/ecs'

/** While present, the colossus walks toward the player and plays its walk clip. Removed when it arrives. */
export const ColossusWalk = engine.defineComponent('monster:ColossusWalk', {
  speed: Schemas.Number,
  stopDistance: Schemas.Number
})

/**
 * Plays `clips` one after another, each once (non-looping). The current clip is `clips[index]`;
 * when the engine reports it has stopped playing, the next one starts. After the last clip it jumps
 * back to `loopFrom` and repeats; with `loopFrom` -1 it is removed and the last clip holds its final frame.
 * With `stopAtClipEnd` set, it is removed when the current clip ends instead of starting the next one.
 */
export const ColossusAnimSequence = engine.defineComponent('monster:ColossusAnimSequence', {
  clips: Schemas.Array(Schemas.String),
  index: Schemas.Number,
  loopFrom: Schemas.Number,
  stopAtClipEnd: Schemas.Boolean
})
