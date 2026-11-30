import { engine, Transform } from '@dcl/sdk/ecs'
import { finishColossusClip, playColossusSequence, stopColossusSequence } from '../../monster'
import { isPlayerInFistRing } from '../fistRing'
import { defineStage } from '../types'
import { setupPowerCoreTarget, teardownPowerCoreTarget } from './powerCoreTarget'
import { setupForearmSlap, updateForearmSlap } from './forearmSlap'
import { setupColossusDeath, updateColossusDeath } from './colossusDeath'
import {
  FIST_RAISED_FALL_BACK_TO,
  FIST_RAISED_FALL_HEIGHT,
  FIST_RAISED_FALL_OUT_OF_RING_TO,
  FIST_RAISED_LOOP_FROM,
  FIST_RAISED_SEQUENCE
} from './constants'

// Fist Raised: follows Fist Slamming once the player is standing on the pinky. The colossus lifts its fist with the
// player on it and holds it up, then keeps slapping its left hand down onto the raised forearm (ForearmSlap, looping):
// a player in the slap sphere when it lands loses a heart and is knocked back. If the player is seen back at ground
// level, the fight returns to Fist Slamming to wait for them to climb on again, or to Reveal if they landed outside the ring; either way once the current clip has finished, so the
// colossus hands over with its fist raised (every clip here ends in that pose).
// The power core in its chest takes POWER_CORE_MAX_HEALTH sword hits (a swing within POWER_CORE_HIT_RANGE of it);
// the last one sets PowerCoreDestroyed, and the colossus dies (colossusDeath.ts): it falls to its knees, then onto its
// chest; once it lies still the fight moves on to Colossus Eye. The core's damage carries over a fall back to an earlier stage; the
// game reset restores it.
export const fistRaisedStage = defineStage({
  id: 'fistRaised',
  title: 'Fist Raised',
  flags: ['PowerCoreDestroyed'],
  camera: { kind: 'free' },
  enter(ctx) {
    setupPowerCoreTarget(ctx, () => ctx.setFlag('PowerCoreDestroyed'))
    setupForearmSlap()
    setupColossusDeath()
    playColossusSequence(FIST_RAISED_SEQUENCE, FIST_RAISED_LOOP_FROM)
  },
  update(_dt, ctx) {
    // Once the core is destroyed the colossus is dying (driven from readyToExit): no more slaps or falls to check.
    if (ctx.hasFlag('PowerCoreDestroyed')) return
    updateForearmSlap()
    const player = Transform.getOrNull(engine.PlayerEntity)
    if (player && player.position.y < FIST_RAISED_FALL_HEIGHT) {
      ctx.goTo(isPlayerInFistRing() ? FIST_RAISED_FALL_BACK_TO : FIST_RAISED_FALL_OUT_OF_RING_TO)
    }
  },
  // Core destroyed: the death plays out first (done from the flag, so the debug ways of setting it do the same).
  // Falling back: hand over only when the colossus's current clip ends.
  readyToExit: (ctx) => (ctx.hasFlag('PowerCoreDestroyed') ? updateColossusDeath() : finishColossusClip()),
  exit() {
    teardownPowerCoreTarget()
    stopColossusSequence()
  }
})
