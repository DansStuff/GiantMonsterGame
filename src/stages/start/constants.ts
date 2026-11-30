import { Vector3 } from '@dcl/sdk/math'
import { SPAWN_POINT } from '../../core'

/** The sand vortex is centred on the player's spawn point. */
export const VORTEX_CENTER = SPAWN_POINT

/** Radius of the circular area enclosed by the vortex, at ground level (metres). Set by the outermost layer in Blender. */
export const VORTEX_RADIUS = 10

const MODEL_DIR = 'assets/models/stages/start'

/** Name of the sword entity in main.composite (it rests on the "Sword Slab" in front of the spawn point). */
export const SWORD_ENTITY_NAME = 'Sword'
/** Name of the slab the sword rests on, in main.composite. */
export const SWORD_SLAB_ENTITY_NAME = 'Sword Slab'

/**
 * Click target for picking up the sword: an invisible pointer-only box (no physics), parented to the slab, so the
 * sword is easy to click. Same footprint as the slab (swordSlab.gltf spans x -1.88..1.65, y -0.20..0.38,
 * z -1.23..1.07 in the slab's local space, X mirrored from the glTF) and twice its height, standing on its base, so it
 * also covers the sword lying on top. Re-measure if the slab model changes.
 */
export const SWORD_PICKUP_BOX_POSITION = Vector3.create(-0.115, 0.376, -0.079)
export const SWORD_PICKUP_BOX_SCALE = Vector3.create(3.524, 1.144, 2.305)
/** Outline the sword while the click box is hovered (the Explorer's standard pointer highlight). */
export const SWORD_PICKUP_HIGHLIGHT = true
/** Hover text of the interaction that equips the sword. */
export const SWORD_EQUIP_HOVER_TEXT = 'Face Your Destruction'
/** How close the player must be to pick up the sword (metres). */
export const SWORD_EQUIP_MAX_DISTANCE = 4

/**
 * Invisible wall that keeps the player inside the sandstorm until it starts to fade: a closed ring, inner radius
 * 9 m (just inside the innermost sand layer, 9.09 m at the ground), 1 m thick, 10 m tall, centred on VORTEX_CENTER.
 * Its only mesh is "sandstormWall_collider" (collection "sandstormWall" in blender/stages/start/sandstorm.blend).
 */
export const SANDSTORM_COLLIDER_MODEL = `${MODEL_DIR}/sandstormWall.gltf`

/** Sand texture for the scrolling layers (generated in blender/stages/start/sandstorm.blend). Tiles in U and V. */
export const SANDSTORM_TEXTURE = `${MODEL_DIR}/sandstormStreaks.png`

/** Texture scroll for the scrolling layers: slowly upward. Flip the y sign if it scrolls down in-world. */
export const SANDSTORM_SCROLL_DIRECTION = { x: 0, y: 1 }
/** UV units per second; 1 UV unit = one full wall height. */
export const SANDSTORM_SCROLL_SPEED = 0.05

/** How long the sand walls take to fade out once the Start stage ends (seconds). */
export const SANDSTORM_FADE_SECONDS = 2
/**
 * Ease-in of the fade: opacity = 1 - t^power, with t going from 0 to 1 over the fade.
 * 1 is linear; higher values start more gently (a near-solid wall shows the first drops most) and finish faster.
 */
export const SANDSTORM_FADE_EASE_POWER = 3

export type SandstormLayer = {
  /** Model exported from blender/stages/start/sandstorm.blend (one collection = one layer). */
  model: string
  /**
   * The layer's colour texture. Re-applied in code for scrolling and for the fade-out, so for a layer that keeps
   * its Blender material it must be the same image that material uses.
   */
  texture: string
  /** Spin rate; the sign sets the direction, so alternate it for counter-rotation. */
  degreesPerSecond: number
  /**
   * Set to scroll the texture upward. Scrolling needs the material re-applied in code (`texture`),
   * replacing the model's own, so `translucent` must match the look you want.
   * Leave unset to keep the material exactly as authored in Blender (no scroll).
   */
  scroll?: { translucent: boolean }
  /** Multiplies the texture's alpha on a translucent scrolling layer (default 1). */
  opacity?: number
}

/** Innermost to outermost. Shape and look live in Blender; spin and scroll live here. */
export const SANDSTORM_LAYERS: SandstormLayer[] = [
  // Own texture with a baked alpha fade, so it must not scroll (the fade would move).
  {
    model: `${MODEL_DIR}/sandstormLayer0.gltf`,
    texture: `${MODEL_DIR}/sandstormStreaksFade.png`,
    degreesPerSecond: -24
  },
  {
    model: `${MODEL_DIR}/sandstormLayer1.gltf`,
    texture: SANDSTORM_TEXTURE,
    degreesPerSecond: 24,
    scroll: { translucent: true }
  },
  {
    model: `${MODEL_DIR}/sandstormLayer2.gltf`,
    // SANDSTORM_TEXTURE with alpha forced to 1 (the streaks' own ~23% alpha would make this wall see-through).
    // Regenerate it if SANDSTORM_TEXTURE changes.
    texture: `${MODEL_DIR}/sandstormStreaksOpaque.png`,
    degreesPerSecond: -16,
    // Near-solid but alpha-blended from the start: switching from opaque to blend when the fade begins
    // causes a visible jump.
    scroll: { translucent: true },
    opacity: 1
  }
]
