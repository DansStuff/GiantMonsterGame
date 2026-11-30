import { showTitleCard } from '../../intro'
import { colossusSequenceDone, playColossusSequence, stopColossusSequence } from '../../monster'
import { isPlayerInFistRing } from '../fistRing'
import { defineStage } from '../types'
import {
  REVEAL_RAISE_FIST_SEQUENCE,
  REVEAL_TITLE_DELAY,
  REVEAL_TITLE_FADE_IN,
  REVEAL_TITLE_TEXT,
  REVEAL_WALK_IN_FROM,
  REVEAL_WALK_SEQUENCE
} from './constants'

// Reveal: follows the sword pickup. The Start stage's sandstorm is gone, so the boss can be seen, and the goal appears as
// a title card (REVEAL_TITLE_TEXT) as it walks in. Once it has walked in, it waits for the player to enter the fist
// ring before raising its fist. Also returned to from the fight when the player leaves the fist ring: then the
// colossus just holds its raised fist until they come back.

/** True from a walk-in until the fist raise starts: the colossus still has to raise its fist before handing over. */
let fistRaisePending = false

export const revealStage = defineStage({
  id: 'reveal',
  title: 'Reveal',
  // PlayerInRange: set once the player runs inside the fist ring.
  flags: ['PlayerInRange'],
  camera: { kind: 'free' },
  enter(ctx) {
    const walkIn = ctx.enteredFrom === undefined || ctx.enteredFrom === REVEAL_WALK_IN_FROM
    fistRaisePending = walkIn
    if (walkIn) {
      playColossusSequence(REVEAL_WALK_SEQUENCE)
      showTitleCard(REVEAL_TITLE_TEXT, { delay: REVEAL_TITLE_DELAY, fadeIn: REVEAL_TITLE_FADE_IN })
    }
  },
  update(_dt, ctx) {
    if (isPlayerInFistRing()) ctx.setFlag('PlayerInRange')
    // Raise the fist only once the walk is over and the player has stepped into the ring (the flag stays set if they
    // step out again, so the raise is never taken back).
    if (fistRaisePending && ctx.hasFlag('PlayerInRange') && colossusSequenceDone()) {
      fistRaisePending = false
      playColossusSequence(REVEAL_RAISE_FIST_SEQUENCE)
    }
  },
  // Hand over only after the colossus has walked in and raised its fist, so it always reaches the fist ring
  // (FIST_RING_CENTER assumes every walk cycle plays) and Fist Slamming starts from the raised-fist pose.
  readyToExit: () => !fistRaisePending && colossusSequenceDone(),
  exit() {
    fistRaisePending = false
    stopColossusSequence()
  }
})
