import {
  engine,
  Entity,
  GltfContainer,
  GltfNodeModifiers,
  Material,
  MaterialTransparencyMode,
  TextureWrapMode,
  Transform
} from '@dcl/sdk/ecs'
import { Color4 } from '@dcl/sdk/math'
import { Spin, TextureScroll } from '../../motion'
import {
  SANDSTORM_FADE_EASE_POWER,
  SANDSTORM_FADE_SECONDS,
  SANDSTORM_LAYERS,
  SANDSTORM_SCROLL_DIRECTION,
  SANDSTORM_SCROLL_SPEED,
  SandstormLayer,
  VORTEX_CENTER
} from './constants'

type Ring = { ring: Entity; wall: Entity; layer: SandstormLayer }

/** Rings of the live sandstorm. Not stage-owned entities: they must outlive the stage to fade out. */
let active: Ring[] = []
/** Rings fading out, with seconds elapsed since their fade began. */
let fading: { rings: Ring[]; elapsed: number }[] = []

/** Spawn the swirling sand walls around the vortex centre. They stay until fadeOutSandstorm(). */
export function spawnSandstorm() {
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
    active.push({ ring, wall, layer })
  }
}

/** Fade the current sand walls out over SANDSTORM_FADE_SECONDS, then remove them. */
export function fadeOutSandstorm() {
  if (active.length === 0) return
  if (fading.length === 0) engine.addSystem(sandstormFadeSystem, undefined, 'start-sandstorm-fade')
  fading.push({ rings: active, elapsed: 0 })
  active = []
}

function sandstormFadeSystem(dt: number) {
  for (const fade of fading) {
    fade.elapsed += dt
    const t = Math.min(1, fade.elapsed / SANDSTORM_FADE_SECONDS)
    const alpha = 1 - Math.pow(t, SANDSTORM_FADE_EASE_POWER)
    for (const { ring, wall, layer } of fade.rings) {
      if (alpha > 0) {
        setWallMaterial(wall, layer, alpha)
      } else {
        engine.removeEntity(wall)
        engine.removeEntity(ring)
      }
    }
  }
  fading = fading.filter((fade) => fade.elapsed < SANDSTORM_FADE_SECONDS)
  if (fading.length === 0) engine.removeSystem('start-sandstorm-fade')
}

/**
 * Code-side replacement for the layer's Blender material, so its texture can be scrolled and faded.
 * The texture's own alpha is multiplied by the layer's opacity and `alpha`; an opaque layer switches to alpha
 * blend while fading. Walls never cast shadows: a solid shadow under a wall that is fading out looks wrong.
 */
function setWallMaterial(wall: Entity, layer: SandstormLayer, alpha: number) {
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
              texture: Material.Texture.Common({ src: layer.texture, wrapMode: TextureWrapMode.TWM_REPEAT }),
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
