import { engine, Transform } from '@dcl/sdk/ecs'
import { finishColossusClip, playColossusSequence, stopColossusSequence } from '../../monster'
import { defineStage } from '../types'
import { FIST_RAISED_FALL_BACK_TO, FIST_RAISED_FALL_HEIGHT, FIST_RAISED_SEQUENCE } from './constants'

// Fist Raised: follows Fist Slamming once the player is standing on the pinky. The colossus lifts its fist with the
// player on it and holds it up. If the player is seen back at ground level, the fight returns to Fist Slamming (once
// the current clip has finished, so the slam always starts from the raised pose) to wait for them to climb on again.
export const fistRaisedStage = defineStage({
  id: 'fistRaised',
  title: 'Fist Raised',
  // Placeholder: nothing sets FistRaisedDone yet (use the debug HUD button). Replace it with this stage's goal.
  flags: ['FistRaisedDone'],
  camera: { kind: 'free' },
  enter() {
    playColossusSequence(FIST_RAISED_SEQUENCE)
  },
  update(_dt, ctx) {
    const player = Transform.getOrNull(engine.PlayerEntity)
    if (player && player.position.y < FIST_RAISED_FALL_HEIGHT) ctx.goTo(FIST_RAISED_FALL_BACK_TO)
  },
  // Whether moving on or falling back, hand over only when the colossus's current clip ends.
  readyToExit: finishColossusClip,
  exit() {
    stopColossusSequence()
  }
})
