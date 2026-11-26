import { engine, Schemas } from '@dcl/sdk/ecs'
import { DEFAULT_SPIN_AXIS } from './constants'

/**
 * Continuously rotates an entity around a local axis.
 * Positive speeds turn counter-clockwise seen from the tip of the axis; negative speeds turn the other way.
 */
export const Spin = engine.defineComponent(
  'motion::Spin',
  {
    degreesPerSecond: Schemas.Number,
    axis: Schemas.Vector3
  },
  { axis: DEFAULT_SPIN_AXIS }
)

/**
 * Continuously scrolls the texture of the entity's material (its own Material, or a GltfNodeModifiers override).
 * The texture must use TWM_REPEAT. Read once, when scrolling starts.
 */
export const TextureScroll = engine.defineComponent('motion::TextureScroll', {
  /** UV direction, e.g. { x: 0, y: 1 } scrolls along V. */
  direction: Schemas.Map({ x: Schemas.Number, y: Schemas.Number }),
  /** UV units per second. */
  speed: Schemas.Number
})
