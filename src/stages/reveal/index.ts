import { defineStage } from '../types'

// Reveal: follows the sword pickup. The Start stage's sandstorm is gone, so the boss can be seen.
export const revealStage = defineStage({
  id: 'reveal',
  title: 'Reveal',
  // Placeholder: what completes this stage is not designed yet.
  flags: ['revealComplete'],
  camera: { kind: 'free' },
  enter(ctx) {}
})
