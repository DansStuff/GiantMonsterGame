// Audio domain: music and other scene-wide sound.

import { setupBossMusic } from './bossMusic'

export * from './constants'

export function setupAudio() {
  setupBossMusic()
}
