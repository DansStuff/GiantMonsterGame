import {
  ColliderLayer,
  Entity,
  InputAction,
  Material,
  MaterialTransparencyMode,
  MeshCollider,
  MeshRenderer,
  pointerEventsSystem,
  Transform
} from '@dcl/sdk/ecs'
import { DEBUG } from '../../core'
import {
  COLOSSUS_EYE_BOX_POSITION,
  COLOSSUS_EYE_BOX_ROTATION,
  COLOSSUS_EYE_BOX_SCALE,
  getColossusEntity,
  hideColossusEye
} from '../../monster'
import { endGame } from '../../player'
import { defineStage } from '../types'
import { EYE_BOX_DEBUG_COLOR, EYE_CLAIMED_END_DELAY, EYE_HOVER_TEXT, EYE_MAX_DISTANCE } from './constants'

// Colossus Eye: follows Fist Raised once the colossus lies dead. It starts on Death's last frame (Fist Raised exits
// only once Death has played out) and the colossus holds that pose throughout. An invisible click box sits over its
// eye (COLOSSUS_EYE_BOX_*, parented to the colossus); interacting with it sets EyeTouched: the eye's model is hidden
// (the player has claimed it) and its click goes. EYE_CLAIMED_END_DELAY later the game ends: the screen fades to
// black with the end message, then the game resets back to the start (endGame). The last stage.
let eyeBox: Entity | undefined
/** Set once the eye has been claimed (EyeTouched), and the seconds left until the game ends. */
let claimed = false
let endDelayLeft = 0

function removeEyeClick() {
  if (eyeBox !== undefined) pointerEventsSystem.removeOnPointerDown(eyeBox)
}

export const colossusEyeStage = defineStage({
  id: 'colossusEye',
  title: 'Colossus Eye',
  flags: ['EyeTouched'],
  camera: { kind: 'free' },
  enter(ctx) {
    claimed = false
    endDelayLeft = 0
    const colossus = getColossusEntity()
    if (colossus === undefined) return
    const box = ctx.spawn()
    eyeBox = box
    Transform.create(box, {
      parent: colossus,
      position: COLOSSUS_EYE_BOX_POSITION,
      rotation: COLOSSUS_EYE_BOX_ROTATION,
      scale: COLOSSUS_EYE_BOX_SCALE
    })
    // Pointer only: it catches clicks but doesn't block walking. No MeshRenderer (outside DEBUG), so it is invisible.
    MeshCollider.setBox(box, ColliderLayer.CL_POINTER)
    pointerEventsSystem.onPointerDown(
      { entity: box, opts: { button: InputAction.IA_PRIMARY, hoverText: EYE_HOVER_TEXT, maxDistance: EYE_MAX_DISTANCE } },
      () => ctx.setFlag('EyeTouched')
    )
    if (DEBUG) {
      MeshRenderer.setBox(box)
      Material.setPbrMaterial(box, {
        albedoColor: EYE_BOX_DEBUG_COLOR,
        transparencyMode: MaterialTransparencyMode.MTM_ALPHA_BLEND
      })
    }
  },
  // Claiming is driven by the flag, so the debug ways of setting it do the same.
  update(dt, ctx) {
    if (claimed) {
      endDelayLeft -= dt
    } else if (ctx.hasFlag('EyeTouched')) {
      claimed = true
      endDelayLeft = EYE_CLAIMED_END_DELAY
      hideColossusEye()
      removeEyeClick()
    }
  },
  readyToExit() {
    if (!claimed || endDelayLeft > 0) return false
    endGame()
    return true
  },
  exit() {
    removeEyeClick()
    eyeBox = undefined
  }
})
