// Motion domain: generic, data-driven movement components (spin, texture scroll) and the systems that run them.

import { engine } from '@dcl/sdk/ecs'
import { spinSystem } from './spinSystem'
import { textureScrollSystem } from './textureScrollSystem'

export { Spin, TextureScroll } from './components'
export * from './constants'

export function setupMotion() {
  engine.addSystem(spinSystem, undefined, 'motion-spin')
  engine.addSystem(textureScrollSystem, undefined, 'motion-texture-scroll')
}
