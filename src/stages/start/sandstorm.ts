import {
  GltfContainer,
  GltfNodeModifiers,
  Material,
  MaterialTransparencyMode,
  TextureWrapMode,
  Transform
} from '@dcl/sdk/ecs'
import { Spin, TextureScroll } from '../../motion'
import { StageContext } from '../types'
import {
  SANDSTORM_LAYERS,
  SANDSTORM_SCROLL_DIRECTION,
  SANDSTORM_SCROLL_SPEED,
  SANDSTORM_TEXTURE,
  SandstormLayer,
  VORTEX_CENTER
} from './constants'

/** Spawn the swirling sand walls around the vortex centre. They belong to the stage and vanish on exit. */
export function spawnSandstorm(ctx: StageContext<string>) {
  for (const layer of SANDSTORM_LAYERS) {
    // Parent spins; the child carries the model and the scrolling texture.
    // Kept apart so the texture tween and the spin system never both drive one Transform.
    const ring = ctx.spawn()
    Transform.create(ring, { position: VORTEX_CENTER })
    Spin.create(ring, { degreesPerSecond: layer.degreesPerSecond })

    const wall = ctx.spawn()
    Transform.create(wall, { parent: ring })
    // Decorative: no physics or pointer colliders.
    GltfContainer.create(wall, {
      src: layer.model,
      visibleMeshesCollisionMask: 0,
      invisibleMeshesCollisionMask: 0
    })
    if (layer.scroll) {
      GltfNodeModifiers.create(wall, { modifiers: [{ path: '', material: scrollingSandMaterial(layer.scroll) }] })
      TextureScroll.create(wall, { direction: SANDSTORM_SCROLL_DIRECTION, speed: SANDSTORM_SCROLL_SPEED })
    }
  }
}

/** Code-side replacement for the layer's Blender material, so its texture can be scrolled. */
function scrollingSandMaterial(scroll: NonNullable<SandstormLayer['scroll']>) {
  return {
    material: {
      $case: 'pbr' as const,
      pbr: {
        texture: Material.Texture.Common({ src: SANDSTORM_TEXTURE, wrapMode: TextureWrapMode.TWM_REPEAT }),
        transparencyMode: scroll.translucent
          ? MaterialTransparencyMode.MTM_ALPHA_BLEND
          : MaterialTransparencyMode.MTM_OPAQUE,
        metallic: 0,
        roughness: 1
      }
    }
  }
}
