import { finishColossusClip, playColossusSequence, stopColossusSequence } from '../../monster'
import { defineStage } from '../types'
import { REVEAL_COLOSSUS_LOOP_FROM, REVEAL_COLOSSUS_SEQUENCE } from './constants'

// Reveal: follows the sword pickup. The Start stage's sandstorm is gone, so the boss can be seen.
export const revealStage = defineStage({
  id: 'reveal',
  title: 'Reveal',
  // Nothing sets PlayerInRange yet (use the debug HUD button).
  flags: ['PlayerInRange'],
  camera: { kind: 'free' },
  enter() {
    playColossusSequence(REVEAL_COLOSSUS_SEQUENCE, REVEAL_COLOSSUS_LOOP_FROM)
  },
  // Hand over only when the colossus's current clip ends, so the next stage's animation starts from a rest pose.
  readyToExit: finishColossusClip,
  exit() {
    stopColossusSequence()
  }
})
