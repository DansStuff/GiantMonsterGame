import { showTitleCard } from '../../intro'
import { colossusSequenceDone, playColossusSequence, stopColossusSequence } from '../../monster'
import { isPlayerInFistRing } from '../fistRing'
import { defineStage } from '../types'
import { REVEAL_COLOSSUS_SEQUENCE, REVEAL_TITLE_TEXT, REVEAL_WALK_IN_FROM } from './constants'

// Reveal: follows the sword pickup. The Start stage's sandstorm is gone, so the boss can be seen, and the goal appears as
// a title card (REVEAL_TITLE_TEXT) as it walks in. Also returned to from
// the fight when the player leaves the fist ring: then the colossus just holds its raised fist until they come back.
export const revealStage = defineStage({
  id: 'reveal',
  title: 'Reveal',
  // PlayerInRange: set once the player runs inside the fist ring.
  flags: ['PlayerInRange'],
  camera: { kind: 'free' },
  enter(ctx) {
    const walkIn = ctx.enteredFrom === undefined || ctx.enteredFrom === REVEAL_WALK_IN_FROM
    if (walkIn) {
      playColossusSequence(REVEAL_COLOSSUS_SEQUENCE)
      showTitleCard(REVEAL_TITLE_TEXT)
    }
  },
  update(_dt, ctx) {
    if (isPlayerInFistRing()) ctx.setFlag('PlayerInRange')
  },
  // Hand over only after the colossus has finished its whole sequence (if it walked in), so it always reaches the fist
  // ring (FIST_RING_CENTER assumes every walk cycle plays) and Fist Slamming starts from the raised-fist pose.
  readyToExit: colossusSequenceDone,
  exit() {
    stopColossusSequence()
  }
})
