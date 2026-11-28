import {
  ColliderLayer,
  engine,
  Entity,
  Material,
  MaterialTransparencyMode,
  MeshRenderer,
  Transform,
  TriggerArea,
  triggerAreaEventsSystem
} from '@dcl/sdk/ecs'
import { DEBUG } from '../../core'
import {
  COLOSSUS_CLIP_FIST_LIFT,
  COLOSSUS_CLIP_FIST_SLAM,
  COLOSSUS_PINKY_TRIGGER_POSITION,
  COLOSSUS_PINKY_TRIGGER_ROTATION,
  COLOSSUS_PINKY_TRIGGER_SCALE,
  getColossusEntity,
  isColossusClipPlaying
} from '../../monster'
import { StageContext } from '../types'
import { FIST_SLAM_IMPACT_TIME, PINKY_TRIGGER_DEBUG_COLOR } from './constants'

/**
 * A trigger box on top of the slamming hand's pinky, parented to the colossus. It sits where the pinky is while the
 * fist is down (from FistSlam's impact until FistLift starts), so it only counts then: a player inside it during
 * that window is standing on the pinky, which sets PlayerOnFist.
 */
let trigger: Entity | undefined
let playerInside = false
let fistDown = false
let slamWasPlaying = false
/** Seconds until the current FistSlam's impact, or -1 when none is counting down. */
let untilImpact = -1

/** Call from the stage's enter: spawns the trigger box, removed with the stage. */
export function setupPinkyTrigger(ctx: StageContext<string>) {
  playerInside = false
  fistDown = false
  slamWasPlaying = false
  untilImpact = -1
  const colossus = getColossusEntity()
  if (colossus === undefined) return

  const box = ctx.spawn()
  trigger = box
  Transform.create(box, {
    parent: colossus,
    position: COLOSSUS_PINKY_TRIGGER_POSITION,
    rotation: COLOSSUS_PINKY_TRIGGER_ROTATION,
    scale: COLOSSUS_PINKY_TRIGGER_SCALE
  })
  TriggerArea.setBox(box, ColliderLayer.CL_PLAYER)
  triggerAreaEventsSystem.onTriggerEnter(box, (result) => {
    if (result.trigger?.entity === engine.PlayerEntity) playerInside = true
  })
  triggerAreaEventsSystem.onTriggerExit(box, (result) => {
    if (result.trigger?.entity === engine.PlayerEntity) playerInside = false
  })

  if (DEBUG) {
    // Same unit box as the trigger, so it shows exactly the volume. A MeshRenderer alone has no collider.
    MeshRenderer.setBox(box)
    Material.setPbrMaterial(box, {
      albedoColor: PINKY_TRIGGER_DEBUG_COLOR,
      transparencyMode: MaterialTransparencyMode.MTM_ALPHA_BLEND
    })
  }
}

/** Call from the stage's update. */
export function updatePinkyTrigger(dt: number, ctx: StageContext<string>) {
  // A new FistSlam just started: the fist is down from its impact until FistLift starts.
  const slamPlaying = isColossusClipPlaying(COLOSSUS_CLIP_FIST_SLAM)
  if (slamPlaying && !slamWasPlaying) untilImpact = FIST_SLAM_IMPACT_TIME
  slamWasPlaying = slamPlaying
  if (untilImpact >= 0) {
    untilImpact -= dt
    if (untilImpact < 0) fistDown = true
  }
  if (isColossusClipPlaying(COLOSSUS_CLIP_FIST_LIFT)) fistDown = false

  if (fistDown && playerInside) ctx.setFlag('PlayerOnFist')
}

/** Call from the stage's exit. */
export function teardownPinkyTrigger() {
  if (trigger !== undefined) {
    triggerAreaEventsSystem.removeOnTriggerEnter(trigger)
    triggerAreaEventsSystem.removeOnTriggerExit(trigger)
  }
  trigger = undefined
  playerInside = false
  fistDown = false
}
