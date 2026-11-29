import { engine, Transform } from '@dcl/sdk/ecs'
import {
  finishColossusClip,
  isColossusModelShown,
  playColossusSequence,
  removeColossusModel,
  stopColossusSequence
} from '../../monster'
import { isPlayerInFistRing } from '../fistRing'
import { defineStage } from '../types'
import { setupPowerCoreTarget, teardownPowerCoreTarget } from './powerCoreTarget'
import {
  FIST_RAISED_FALL_BACK_TO,
  FIST_RAISED_FALL_HEIGHT,
  FIST_RAISED_FALL_OUT_OF_RING_TO,
  FIST_RAISED_SEQUENCE
} from './constants'

// Fist Raised: follows Fist Slamming once the player is standing on the pinky. The colossus lifts its fist with the
// player on it and holds it up. If the player is seen back at ground level, the fight returns to Fist Slamming to wait
// for them to climb on again, or to Reveal if they landed outside the ring; either way once the current clip has
// finished, so the colossus hands over with its fist raised.
// The power core in its chest takes POWER_CORE_MAX_HEALTH sword hits (a swing within POWER_CORE_HIT_RANGE of it);
// the last one sets PowerCoreDestroyed. Its damage carries over a fall back to an earlier stage; the game reset
// restores it.
export const fistRaisedStage = defineStage({
  id: 'fistRaised',
  title: 'Fist Raised',
  flags: ['PowerCoreDestroyed'],
  camera: { kind: 'free' },
  enter(ctx) {
    setupPowerCoreTarget(ctx, () => ctx.setFlag('PowerCoreDestroyed'))
    playColossusSequence(FIST_RAISED_SEQUENCE)
  },
  update(_dt, ctx) {
    // Placeholder for a destruction animation: the whole colossus goes. Done from the flag rather than the hit, so
    // the debug ways of setting it (key 4, the HUD button) do the same. The game reset brings the model back.
    if (ctx.hasFlag('PowerCoreDestroyed')) {
      if (isColossusModelShown()) removeColossusModel()
      return
    }
    const player = Transform.getOrNull(engine.PlayerEntity)
    if (player && player.position.y < FIST_RAISED_FALL_HEIGHT) {
      ctx.goTo(isPlayerInFistRing() ? FIST_RAISED_FALL_BACK_TO : FIST_RAISED_FALL_OUT_OF_RING_TO)
    }
  },
  // Whether moving on or falling back, hand over only when the colossus's current clip ends.
  readyToExit: finishColossusClip,
  exit() {
    teardownPowerCoreTarget()
    stopColossusSequence()
  }
})
