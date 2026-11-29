import {
  COLOSSUS_CLIP_FIST_LIFT,
  finishColossusAfter,
  finishColossusClip,
  playColossusSequence,
  stopColossusSequence
} from '../../monster'
import { isPlayerInFistRing } from '../fistRing'
import { defineStage } from '../types'
import {
  FIST_SLAMMING_HOLDS,
  FIST_SLAMMING_LEFT_RING_BACK_TO,
  FIST_SLAMMING_LOOP_FROM,
  FIST_SLAMMING_SEQUENCE
} from './constants'
import { setupShockwave, updateShockwave } from './shockwave'
import { setupPinkyTrigger, teardownPinkyTrigger, updatePinkyTrigger } from './pinkyTrigger'

// Fist Slamming: follows Reveal, and is returned to from Fist Raised when the player falls off the fist. The colossus
// slams its fist down and lifts it again, over and over; each impact sends a red shockwave out to the dashed ring
// that knocks back a player who doesn't jump it. Climbing onto the pinky while the fist is down moves on to Fist Raised;
// leaving the ring goes back to Reveal.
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
    if (!isPlayerInFistRing()) ctx.goTo(FIST_SLAMMING_LEFT_RING_BACK_TO)
  },
  // Hand over in the pose the destination starts from, letting the current clip (and its hold) finish first:
  // - back to Reveal (left the ring): with the fist raised, at the end of the next FistLift; Reveal holds it there.
  // - on to Fist Raised (PlayerOnFist, only set while the fist is down): at the end of FistSlam's hold, so the fist
  //   stays down for the full hold; Fist Raised then lifts it.
  readyToExit: (ctx) =>
    ctx.exitingTo === FIST_SLAMMING_LEFT_RING_BACK_TO
      ? finishColossusAfter(COLOSSUS_CLIP_FIST_LIFT)
      : finishColossusClip(),
  exit() {
    teardownPinkyTrigger()
    stopColossusSequence()
  }
})
