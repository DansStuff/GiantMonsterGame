import { finishColossusClip, playColossusSequence, stopColossusSequence } from '../../monster'
import { defineStage } from '../types'
import { FIST_SLAMMING_HOLDS, FIST_SLAMMING_LOOP_FROM, FIST_SLAMMING_SEQUENCE } from './constants'
import { setupShockwave, updateShockwave } from './shockwave'
import { setupPinkyTrigger, teardownPinkyTrigger, updatePinkyTrigger } from './pinkyTrigger'

// Fist Slamming: follows Reveal, and is returned to from Fist Raised when the player falls off the fist. The colossus
// slams its fist down and lifts it again, over and over; each impact sends a red shockwave out to the dashed ring
// that knocks back a player who doesn't jump it. Climbing onto the pinky while the fist is down moves on to Fist Raised.
export const fistSlammingStage = defineStage({
  id: 'fistSlamming',
  title: 'Fist Slamming',
  // PlayerOnFist: set once the player stands on the slamming hand's pinky while the fist is down.
  flags: ['PlayerOnFist'],
  camera: { kind: 'free' },
  enter(ctx) {
    setupShockwave(ctx)
    setupPinkyTrigger(ctx)
    playColossusSequence(FIST_SLAMMING_SEQUENCE, FIST_SLAMMING_LOOP_FROM, FIST_SLAMMING_HOLDS)
  },
  update(dt, ctx) {
    updateShockwave(dt)
    updatePinkyTrigger(dt, ctx)
  },
  // Hand over only when the colossus's current clip ends, hold included. PlayerOnFist is only set while the fist is
  // down, so that is the end of FistSlam's hold: the fist stays down for the full hold, then Fist Raised lifts it.
  readyToExit: finishColossusClip,
  exit() {
    teardownPinkyTrigger()
    stopColossusSequence()
  }
})
