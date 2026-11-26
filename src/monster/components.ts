import { engine, Schemas } from '@dcl/sdk/ecs'

/** While present, the colossus walks toward the player and plays its walk clip. Removed when it arrives. */
export const ColossusWalk = engine.defineComponent('monster:ColossusWalk', {
  speed: Schemas.Number,
  stopDistance: Schemas.Number
})
