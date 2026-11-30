// Motion domain: generic, data-driven movement components (spin, follow, texture scroll) and the systems that run them.

import { engine } from '@dcl/sdk/ecs'
import { followSystem } from './followSystem'
import { spinSystem } from './spinSystem'
import { textureScrollSystem } from './textureScrollSystem'

export { Follow, Spin, TextureScroll } from './components'
export * from './constants'

export function setupMotion() {
  engine.addSystem(spinSystem, undefined, 'motion-spin')
  engine.addSystem(followSystem, undefined, 'motion-follow')
  engine.addSystem(textureScrollSystem, undefined, 'motion-texture-scroll')
}
