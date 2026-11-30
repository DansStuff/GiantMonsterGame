// Audio domain: music and other scene-wide sound.

import { setupBossMusic } from './bossMusic'

export * from './constants'
export { createOneShot } from './oneShot'
export type { OneShotOptions } from './oneShot'

export function setupAudio() {
  setupBossMusic()
}
