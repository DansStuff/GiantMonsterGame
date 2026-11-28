import { engine, Schemas } from '@dcl/sdk/ecs'

/**
 * Moves the entity straight ahead (its own +Z) at `speed` m/s while its Animator is playing `clip`, so an in-place
 * walk cycle carries it over the ground. It stops as soon as the clip stops.
 */
export const WalkForward = engine.defineComponent('monster:WalkForward', {
  clip: Schemas.String,
  speed: Schemas.Number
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
