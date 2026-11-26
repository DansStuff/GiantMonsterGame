import { engine, Entity, Transform, CameraModeArea, CameraType, VirtualCamera, MainCamera } from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'
import { SCENE_BOUNDS } from '../core'
import { DEFAULT_FOV, DEFAULT_TRANSITION_SECONDS, RELEASE_DELAY_SECONDS } from './constants'

/**
 * How the camera behaves during a stage.
 * - free:        the player's own choice of first/third person
 * - firstPerson: forced first person everywhere in the scene
 * - thirdPerson: forced third person everywhere in the scene
 * - fixed:       a scripted camera at a fixed position, optionally tracking a point or the player
 */
export type CameraRules =
  | { kind: 'free' }
  | { kind: 'firstPerson' }
  | { kind: 'thirdPerson' }
  | FixedCameraRules

export type FixedCameraRules = {
  kind: 'fixed'
  position: Vector3
  /** A world point, or 'player' to keep the player in frame. Omit to use `rotation`. */
  lookAt?: Vector3 | 'player'
  rotation?: Quaternion
  /** Degrees. Always set on VirtualCameras (the client applies no default). */
  fov?: number
  /** Seconds to blend into this camera. */
  transitionSeconds?: number
}

let modeArea: Entity | undefined
let activeRig: Entity[] = []
let releaseCounter = 0

function getModeArea(): Entity {
  if (modeArea === undefined) {
    modeArea = engine.addEntity()
    // Covers the whole play volume so teleports and respawns stay inside the forced mode.
    Transform.create(modeArea, {
      position: Vector3.create(SCENE_BOUNDS.width / 2, SCENE_BOUNDS.height / 2, SCENE_BOUNDS.depth / 2)
    })
  }
  return modeArea
}

function setForcedMode(mode: CameraType | undefined) {
  const area = getModeArea()
  if (mode === undefined) {
    CameraModeArea.deleteFrom(area)
    return
  }
  CameraModeArea.createOrReplace(area, {
    area: Vector3.create(SCENE_BOUNDS.width, SCENE_BOUNDS.height, SCENE_BOUNDS.depth),
    mode
  })
}

/** Remove camera entities after the blend-back; removing them at once makes the view jump. */
function scheduleRemoval(entities: Entity[]) {
  if (entities.length === 0) return
  let elapsed = 0
  const systemName = `camera-release-${releaseCounter++}`
  engine.addSystem(
    (dt) => {
      elapsed += dt
      if (elapsed < RELEASE_DELAY_SECONDS) return
      for (const e of entities) engine.removeEntity(e)
      engine.removeSystem(systemName)
    },
    undefined,
    systemName
  )
}

function releaseVirtualCamera() {
  // Write undefined (never 0): only an absent value hands the view back to the player.
  const cam = MainCamera.getMutableOrNull(engine.CameraEntity)
  if (cam) cam.virtualCameraEntity = undefined
  scheduleRemoval(activeRig)
  activeRig = []
}

function activateFixedCamera(rules: FixedCameraRules) {
  // A fresh camera entity per activation: fov is only read when a camera becomes active,
  // and re-assigning the already-active entity is ignored by the client.
  const rig: Entity[] = []
  const cam = engine.addEntity()
  rig.push(cam)

  let lookAtEntity: Entity | undefined
  if (rules.lookAt === 'player') {
    lookAtEntity = engine.PlayerEntity
  } else if (rules.lookAt) {
    lookAtEntity = engine.addEntity()
    Transform.create(lookAtEntity, { position: rules.lookAt })
    rig.push(lookAtEntity)
  }

  Transform.create(cam, { position: rules.position, rotation: rules.rotation ?? Quaternion.Identity() })
  VirtualCamera.create(cam, {
    lookAtEntity,
    fov: rules.fov ?? DEFAULT_FOV,
    defaultTransition: {
      transitionMode: VirtualCamera.Transition.Time(rules.transitionSeconds ?? DEFAULT_TRANSITION_SECONDS)
    }
  })

  const previousRig = activeRig
  activeRig = rig
  MainCamera.createOrReplace(engine.CameraEntity, { virtualCameraEntity: cam })
  scheduleRemoval(previousRig)
}

/** Switch the camera to the given rules, cleaning up whatever the previous rules set up. */
export function applyCameraRules(rules: CameraRules) {
  switch (rules.kind) {
    case 'free':
      releaseVirtualCamera()
      setForcedMode(undefined)
      break
    case 'firstPerson':
      releaseVirtualCamera()
      setForcedMode(CameraType.CT_FIRST_PERSON)
      break
    case 'thirdPerson':
      releaseVirtualCamera()
      setForcedMode(CameraType.CT_THIRD_PERSON)
      break
    case 'fixed':
      setForcedMode(undefined)
      activateFixedCamera(rules)
      break
  }
}
