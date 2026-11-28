import { finishColossusClip, playColossusSequence, stopColossusSequence } from '../../monster'
import { defineStage } from '../types'
import { FIST_SLAMMING_LOOP_FROM, FIST_SLAMMING_SEQUENCE } from './constants'

// Fist Slamming: follows Reveal. The colossus slams its fist down and lifts it again, over and over.
export const fistSlammingStage = defineStage({
  id: 'fistSlamming',
  title: 'Fist Slamming',
  // Nothing sets PlayerOnFist yet (use the debug HUD button).
  flags: ['PlayerOnFist'],
  camera: { kind: 'free' },
  enter() {
    playColossusSequence(FIST_SLAMMING_SEQUENCE, FIST_SLAMMING_LOOP_FROM)
  },
  // Hand over only when the colossus's current clip ends, so the next stage's animation starts from a rest pose.
  readyToExit: finishColossusClip,
  exit() {
    stopColossusSequence()
  }
})
