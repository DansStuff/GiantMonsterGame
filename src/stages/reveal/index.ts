import { colossusSequenceDone, playColossusSequence, stopColossusSequence } from '../../monster'
import { isPlayerInFistRing } from '../fistRing'
import { defineStage } from '../types'
import { REVEAL_COLOSSUS_SEQUENCE } from './constants'

// Reveal: follows the sword pickup. The Start stage's sandstorm is gone, so the boss can be seen.
export const revealStage = defineStage({
  id: 'reveal',
  title: 'Reveal',
  // PlayerInRange: set once the player runs inside the fist ring.
  flags: ['PlayerInRange'],
  camera: { kind: 'free' },
  enter() {
    playColossusSequence(REVEAL_COLOSSUS_SEQUENCE)
  },
  update(_dt, ctx) {
    if (isPlayerInFistRing()) ctx.setFlag('PlayerInRange')
  },
  // Hand over only after the colossus has finished its whole sequence, so it always reaches the fist ring
  // (FIST_RING_CENTER assumes every walk cycle plays) and Fist Slamming starts from the raised-fist pose.
  readyToExit: colossusSequenceDone,
  exit() {
    stopColossusSequence()
  }
})
