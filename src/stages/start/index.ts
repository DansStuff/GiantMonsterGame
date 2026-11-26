import { defineStage } from '../types'
import { spawnSandstorm } from './sandstorm'

// Start: the player spawns inside a swirling sand vortex.
export const startStage = defineStage({
  id: 'start',
  title: 'Start',
  // Placeholder: what makes the sandstorm subside is not designed yet.
  flags: ['sandstormSubsided'],
  camera: { kind: 'free' },
  enter(ctx) {
    spawnSandstorm(ctx)
  }
})
