import { defineStage } from '../types'
import { fadeOutSandstorm, spawnSandstorm } from './sandstorm'
import { setupSwordPickup, teardownSwordPickup } from './swordPickup'

// Start: the player spawns inside a swirling sand vortex, facing a sword on a sandstone slab.
// Picking up the sword completes the stage; the sandstorm then fades out as the next stage begins.
export const startStage = defineStage({
  id: 'start',
  title: 'Start',
  flags: ['SwordEquipped'],
  camera: { kind: 'free' },
  enter(ctx) {
    spawnSandstorm()
    setupSwordPickup(ctx)
  },
  exit() {
    teardownSwordPickup()
    fadeOutSandstorm()
  }
})
