import { engine, Tween } from '@dcl/sdk/ecs'
import { Vector2 } from '@dcl/sdk/math'
import { TextureScroll } from './components'

/**
 * Starts a continuous texture-move tween on every entity that has a TextureScroll and no tween yet.
 * The renderer then scrolls the texture itself, so there is no per-frame work after that.
 */
export function textureScrollSystem() {
  for (const [entity, scroll] of engine.getEntitiesWith(TextureScroll)) {
    if (Tween.has(entity)) continue
    Tween.setTextureMoveContinuous(entity, Vector2.create(scroll.direction.x, scroll.direction.y), scroll.speed)
  }
}
