import { engine, Schemas } from '@dcl/sdk/ecs'

/** While present, the colossus walks toward the player and plays its walk clip. Removed when it arrives. */
export const ColossusWalk = engine.defineComponent('monster:ColossusWalk', {
  speed: Schemas.Number,
  stopDistance: Schemas.Number
})

/**
 * Plays `clips` one after another, each once (non-looping). The current clip is `clips[index]`;
 * when the engine reports it has stopped playing, the next one starts. Removed after the last clip,
 * which then holds its final frame.
 */
export const ColossusAnimSequence = engine.defineComponent('monster:ColossusAnimSequence', {
  clips: Schemas.Array(Schemas.String),
  index: Schemas.Number
})
