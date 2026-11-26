import { defineStage } from '../types'
import { spawnSandstorm } from './sandstorm'
import { setupSwordPickup, teardownSwordPickup } from './swordPickup'

// Start: the player spawns inside a swirling sand vortex, facing a sword on a sandstone slab.
// Picking up the sword completes the stage.
export const startStage = defineStage({
  id: 'start',
  title: 'Start',
  flags: ['SwordEquipped'],
  camera: { kind: 'free' },
  enter(ctx) {
    spawnSandstorm(ctx)
    setupSwordPickup(ctx)
  },
  exit() {
    teardownSwordPickup()
  }
})
