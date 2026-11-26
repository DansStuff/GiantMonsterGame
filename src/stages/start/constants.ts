import { SPAWN_POINT } from '../../core'

/** The sand vortex is centred on the player's spawn point. */
export const VORTEX_CENTER = SPAWN_POINT

/** Radius of the circular area enclosed by the vortex, at ground level (metres). Set by the outer layer in Blender. */
export const VORTEX_RADIUS = 10

const MODEL_DIR = 'assets/models/stages/start'

/** Sand texture shared by all layers (generated in blender/stages/start/sandstorm.blend). Tiles in U and V. */
export const SANDSTORM_TEXTURE = `${MODEL_DIR}/sandstormStreaks.png`

/** Texture scroll for every layer: slowly upward. Flip the y sign if it scrolls down in-world. */
export const SANDSTORM_SCROLL_DIRECTION = { x: 0, y: 1 }
/** UV units per second; 1 UV unit = one full wall height. */
export const SANDSTORM_SCROLL_SPEED = 0.05

export type SandstormLayer = {
  /** Model authored at full size in blender/stages/start/sandstorm.blend, origin at its bottom centre. */
  model: string
  /** Spin rate; the sign sets the direction, so alternate it for counter-rotation. */
  degreesPerSecond: number
  /**
   * Translucent or opaque. Must match the layer's material in Blender: the texture scroll needs the material
   * re-applied in code, which replaces the one in the model.
   */
  translucent: boolean
}

/** Innermost to outermost. Shape and texture live in Blender; spin and scroll live here. */
export const SANDSTORM_LAYERS: SandstormLayer[] = [
  { model: `${MODEL_DIR}/sandstormLayer1.gltf`, degreesPerSecond: 24, translucent: true },
  { model: `${MODEL_DIR}/sandstormLayer2.gltf`, degreesPerSecond: -16, translucent: true },
  { model: `${MODEL_DIR}/sandstormLayer3.gltf`, degreesPerSecond: 10, translucent: false }
]
