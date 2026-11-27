import { playColossusSequence, stopColossusSequence } from '../../monster'
import { defineStage } from '../types'
import { REVEAL_COLOSSUS_SEQUENCE } from './constants'

// Reveal: follows the sword pickup. The Start stage's sandstorm is gone, so the boss can be seen.
export const revealStage = defineStage({
  id: 'reveal',
  title: 'Reveal',
  // Placeholder: what completes this stage is not designed yet.
  flags: ['revealComplete'],
  camera: { kind: 'free' },
  enter() {
    playColossusSequence(REVEAL_COLOSSUS_SEQUENCE)
  },
  exit() {
    stopColossusSequence()
  }
})
