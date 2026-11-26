import { SPAWN_POINT } from '../../core'

/** The sand vortex is centred on the player's spawn point. */
export const VORTEX_CENTER = SPAWN_POINT

/** Radius of the circular area enclosed by the vortex, at ground level (metres). Set by the outermost layer in Blender. */
export const VORTEX_RADIUS = 10

const MODEL_DIR = 'assets/models/stages/start'

/** Name of the sword entity in main.composite (it rests on the "Sword Slab" in front of the spawn point). */
export const SWORD_ENTITY_NAME = 'Sword'
/** Hover text of the interaction that equips the sword. */
export const SWORD_EQUIP_HOVER_TEXT = 'Face Your Destiny'
/** How close the player must be to pick up the sword (metres). */
export const SWORD_EQUIP_MAX_DISTANCE = 4

/** Sand texture for the scrolling layers (generated in blender/stages/start/sandstorm.blend). Tiles in U and V. */
export const SANDSTORM_TEXTURE = `${MODEL_DIR}/sandstormStreaks.png`

/** Texture scroll for the scrolling layers: slowly upward. Flip the y sign if it scrolls down in-world. */
export const SANDSTORM_SCROLL_DIRECTION = { x: 0, y: 1 }
/** UV units per second; 1 UV unit = one full wall height. */
export const SANDSTORM_SCROLL_SPEED = 0.05

export type SandstormLayer = {
  /** Model exported from blender/stages/start/sandstorm.blend (one collection = one layer). */
  model: string
  /** Spin rate; the sign sets the direction, so alternate it for counter-rotation. */
  degreesPerSecond: number
  /**
   * Set to scroll the texture upward. Scrolling needs the material re-applied in code (SANDSTORM_TEXTURE),
   * replacing the model's own, so `translucent` must match the look you want.
   * Leave unset to keep the material exactly as authored in Blender (no scroll).
   */
  scroll?: { translucent: boolean }
}

/** Innermost to outermost. Shape and look live in Blender; spin and scroll live here. */
export const SANDSTORM_LAYERS: SandstormLayer[] = [
  // Own texture with a baked alpha fade, so it must not scroll (the fade would move).
  { model: `${MODEL_DIR}/sandstormLayer0.gltf`, degreesPerSecond: -24 },
  { model: `${MODEL_DIR}/sandstormLayer1.gltf`, degreesPerSecond: 24, scroll: { translucent: true } },
  { model: `${MODEL_DIR}/sandstormLayer2.gltf`, degreesPerSecond: -16, scroll: { translucent: false } }
]
