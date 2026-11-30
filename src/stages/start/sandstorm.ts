import {
  ColliderLayer,
  engine,
  Entity,
  GltfContainer,
  GltfNodeModifiers,
  Material,
  MaterialTransparencyMode,
  TextureWrapMode,
  Transform,
  Tween
} from '@dcl/sdk/ecs'
import { Color4, Vector2 } from '@dcl/sdk/math'
import { Spin, TextureScroll } from '../../motion'
import {
  SANDSTORM_COLLIDER_MODEL,
  SANDSTORM_FADE_EASE_POWER,
  SANDSTORM_FADE_SECONDS,
  SANDSTORM_LAYERS,
  SANDSTORM_SCROLL_DIRECTION,
  SANDSTORM_SCROLL_SPEED,
  SandstormLayer,
  VORTEX_CENTER
} from './constants'

type Ring = {
  ring: Entity
  wall: Entity
  layer: SandstormLayer
  /** When the texture started scrolling (Date.now()), to work out the scroll offset when the fade begins. */
  scrollStartedAt: number
  /** Texture offset held still during the fade; undefined for layers that don't scroll. */
  frozenOffset?: Vector2
}

/** Rings of the live sandstorm. Not stage-owned entities: they must outlive the stage to fade out. */
let active: Ring[] = []
/** Rings fading out, with seconds elapsed since their fade began. */
let fading: { rings: Ring[]; elapsed: number }[] = []
/** The invisible wall keeping the player inside the live sandstorm (SANDSTORM_COLLIDER_MODEL), or undefined. */
let barrier: Entity | undefined

/**
 * Spawn the swirling sand walls around the vortex centre, and the invisible wall that keeps the player inside them.
 * They stay until fadeOutSandstorm().
 */
export function spawnSandstorm() {
  removeBarrier()
  barrier = engine.addEntity()
  Transform.create(barrier, { position: VORTEX_CENTER })
  // Collider only: the model's one mesh is a "_collider" mesh, so it blocks walking and draws nothing.
  GltfContainer.create(barrier, {
    src: SANDSTORM_COLLIDER_MODEL,
    visibleMeshesCollisionMask: 0,
    invisibleMeshesCollisionMask: ColliderLayer.CL_PHYSICS
  })
  for (const layer of SANDSTORM_LAYERS) {
    // Parent spins; the child carries the model and the scrolling texture.
    // Kept apart so the texture tween and the spin system never both drive one Transform.
    const ring = engine.addEntity()
    Transform.create(ring, { position: VORTEX_CENTER })
    Spin.create(ring, { degreesPerSecond: layer.degreesPerSecond })

    const wall = engine.addEntity()
    Transform.create(wall, { parent: ring })
    // Decorative: no physics or pointer colliders.
    GltfContainer.create(wall, {
      src: layer.model,
      visibleMeshesCollisionMask: 0,
      invisibleMeshesCollisionMask: 0
    })
    if (layer.scroll) {
      setWallMaterial(wall, layer, 1)
      TextureScroll.create(wall, { direction: SANDSTORM_SCROLL_DIRECTION, speed: SANDSTORM_SCROLL_SPEED })
    } else {
      // Keeps the Blender material; only switch its shadows off (see setWallMaterial).
      GltfNodeModifiers.create(wall, { modifiers: [{ path: '', castShadows: false }] })
    }
    active.push({ ring, wall, layer, scrollStartedAt: Date.now() })
  }
}

/**
 * Fade the current sand walls out over SANDSTORM_FADE_SECONDS, then remove them.
 *
 * The fade rewrites the wall materials every frame, which resets a texture-move tween's offset (the texture
 * snaps back), and a material offset that changes every frame never renders (Explorer, 2026-11). So scrolling
 * walls stop their tween and hold the offset it had reached, computed from elapsed time, for the whole fade.
 */
export function fadeOutSandstorm() {
  // The player is free to leave as soon as the fade begins.
  removeBarrier()
  if (active.length === 0) return
  const now = Date.now()
  for (const r of active) {
    if (!r.layer.scroll) continue
    const travelled = (SANDSTORM_SCROLL_SPEED * (now - r.scrollStartedAt)) / 1000
    r.frozenOffset = Vector2.create(
      wrap01(SANDSTORM_SCROLL_DIRECTION.x * travelled),
      wrap01(SANDSTORM_SCROLL_DIRECTION.y * travelled)
    )
    // TextureScroll first, or the motion system would start a new tween.
    TextureScroll.deleteFrom(r.wall)
    Tween.deleteFrom(r.wall)
  }
  if (fading.length === 0) engine.addSystem(sandstormFadeSystem, undefined, 'start-sandstorm-fade')
  fading.push({ rings: active, elapsed: 0 })
  active = []
}

/** Remove every sand wall at once, live or fading (for a game reset; the Start stage then spawns a fresh one). */
export function clearSandstorm() {
  removeBarrier()
  for (const { rings } of fading) active.push(...rings)
  for (const { ring, wall } of active) {
    engine.removeEntity(wall)
    engine.removeEntity(ring)
  }
  if (fading.length > 0) engine.removeSystem('start-sandstorm-fade')
  active = []
  fading = []
}

function sandstormFadeSystem(dt: number) {
  for (const fade of fading) {
    fade.elapsed += dt
    const t = Math.min(1, fade.elapsed / SANDSTORM_FADE_SECONDS)
    const alpha = 1 - Math.pow(t, SANDSTORM_FADE_EASE_POWER)
    for (const { ring, wall, layer, frozenOffset } of fade.rings) {
      if (alpha > 0) {
        setWallMaterial(wall, layer, alpha, frozenOffset)
      } else {
        engine.removeEntity(wall)
        engine.removeEntity(ring)
      }
    }
  }
  fading = fading.filter((fade) => fade.elapsed < SANDSTORM_FADE_SECONDS)
  if (fading.length === 0) engine.removeSystem('start-sandstorm-fade')
}

function removeBarrier() {
  if (barrier !== undefined) engine.removeEntity(barrier)
  barrier = undefined
}

function wrap01(v: number): number {
  return v - Math.floor(v)
}

/**
 * Code-side replacement for the layer's Blender material, so its texture can be scrolled and faded.
 * The texture's own alpha is multiplied by the layer's opacity and `alpha`; an opaque layer switches to alpha
 * blend while fading. Walls never cast shadows: a solid shadow under a wall that is fading out looks wrong.
 */
function setWallMaterial(wall: Entity, layer: SandstormLayer, alpha: number, offset?: Vector2) {
  const translucent = alpha < 1 || layer.scroll?.translucent !== false
  GltfNodeModifiers.createOrReplace(wall, {
    modifiers: [
      {
        path: '',
        castShadows: false,
        material: {
          material: {
            $case: 'pbr',
            pbr: {
              texture: Material.Texture.Common({ src: layer.texture, wrapMode: TextureWrapMode.TWM_REPEAT, offset }),
              albedoColor: Color4.create(1, 1, 1, (layer.opacity ?? 1) * alpha),
              transparencyMode: translucent
                ? MaterialTransparencyMode.MTM_ALPHA_BLEND
                : MaterialTransparencyMode.MTM_OPAQUE,
              metallic: 0,
              roughness: 1,
              castShadows: false
            }
          }
        }
      }
    ]
  })
}
