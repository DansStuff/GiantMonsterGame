// Monster domain: the stone colossus's spawning, behaviour, animation and health.
// Model: assets/models/colossus/colossus.glb (Blender source: colossus collection in blender/stages/start/sandstorm.blend).

import {
  engine,
  Entity,
  Transform,
  GltfContainer,
  GltfNodeModifiers,
  ColliderLayer,
  Animator,
  MaterialTransparencyMode
} from '@dcl/sdk/ecs'
import { Quaternion, Vector3 } from '@dcl/sdk/math'
import { isMobile } from '@dcl/sdk/platform'
import { onGameReset } from '../core'
import { ClipClock, ColossusAnimSequence, RootMotion } from './components'
import { cancelRootMotion, rootMotionSystem, startRootMotion } from './rootMotion'
import { colossusAnimSequenceSystem } from './animSequenceSystem'
import { clipEnded, playClip } from './clipClock'
import { resetPowerCore, setupPowerCore } from './powerCore'
import { createOneShot } from '../audio/oneShot'
import {
  COLOSSUS_CLIP_TPOSE,
  COLOSSUS_CLIP_DURATIONS,
  COLOSSUS_DEATH_MOAN_SOUND,
  COLOSSUS_DEATH_MOAN_VOLUME,
  COLOSSUS_HAND_IMPACT_PITCH_SPREAD,
  COLOSSUS_HAND_IMPACT_SOUND,
  COLOSSUS_HAND_IMPACT_VOLUME,
  COLOSSUS_CLIPS,
  COLOSSUS_CLIP_WALK,
  COLOSSUS_CLIP_WALK_STOP,
  COLOSSUS_EYE_NODE,
  COLOSSUS_MODEL,
  COLOSSUS_POSITION,
  COLOSSUS_ROTATION,
  COLOSSUS_WALK_DISTANCE,
  COLOSSUS_WALK_DURATION,
  COLOSSUS_WALK_STOP_DURATION,
  COLOSSUS_WALK_STOP_EASE_OUT
} from './constants'

export * from './constants'
export { damagePowerCore, getPowerCoreHealth, getPowerCoreWorldPosition } from './powerCore'

let colossus: Entity | undefined
let playHandImpactSound = () => {}
let playDeathMoanSound = () => {}

export function setupMonster() {
  colossus = engine.addEntity()
  Transform.create(colossus, { position: COLOSSUS_POSITION, rotation: COLOSSUS_ROTATION })
  showColossusModel(colossus)
  Animator.create(colossus, {
    // Every clip plays once (non-looping). It rests in the TPose until a stage plays something.
    states: COLOSSUS_CLIPS.map((clip) => ({ clip, playing: clip === COLOSSUS_CLIP_TPOSE, loop: false }))
  })
  // Walk and WalkStop are in place; root motion carries the colossus forward as they play.
  RootMotion.create(colossus, {
    moves: [
      {
        clip: COLOSSUS_CLIP_WALK,
        distance: COLOSSUS_WALK_DISTANCE,
        duration: COLOSSUS_WALK_DURATION,
        smooth: false,
        easeOut: 0
      },
      {
        clip: COLOSSUS_CLIP_WALK_STOP,
        distance: COLOSSUS_WALK_DISTANCE,
        duration: COLOSSUS_WALK_STOP_DURATION,
        smooth: false,
        easeOut: COLOSSUS_WALK_STOP_EASE_OUT
      }
    ],
    current: -1,
    elapsed: 0
  })
  engine.addSystem(rootMotionSystem, undefined, 'monster-root-motion')
  engine.addSystem(colossusAnimSequenceSystem, undefined, 'monster-colossus-anim-sequence')
  setupPowerCore(colossus)
  playHandImpactSound = createOneShot(COLOSSUS_HAND_IMPACT_SOUND, {
    volume: COLOSSUS_HAND_IMPACT_VOLUME,
    voices: 2,
    pitchSpread: COLOSSUS_HAND_IMPACT_PITCH_SPREAD
  })
  playDeathMoanSound = createOneShot(COLOSSUS_DEATH_MOAN_SOUND, { volume: COLOSSUS_DEATH_MOAN_VOLUME })
  onGameReset(resetColossus)
}

function showColossusModel(entity: Entity) {
  GltfContainer.createOrReplace(entity, {
    src: COLOSSUS_MODEL,
    visibleMeshesCollisionMask: ColliderLayer.CL_PHYSICS,
    invisibleMeshesCollisionMask: 0
  })
}

/**
 * Take the colossus's model (and with it its colliders) out of the scene, e.g. once its power core is destroyed.
 * The entity, its Animator and anything parented to it stay. The game reset brings the model back.
 * Placeholder until there is a destruction animation.
 */
export function removeColossusModel() {
  if (colossus) GltfContainer.deleteFrom(colossus)
}

export function isColossusModelShown(): boolean {
  return colossus !== undefined && GltfContainer.has(colossus)
}

/** Back to how it loads: model shown, power core at full health, at its start position, resting in the TPose. */
function resetColossus() {
  if (!colossus) return
  showColossusModel(colossus)
  GltfNodeModifiers.deleteFrom(colossus)
  resetPowerCore()
  ColossusAnimSequence.deleteFrom(colossus)
  cancelRootMotion(colossus)
  const t = Transform.getMutable(colossus)
  t.position = Vector3.clone(COLOSSUS_POSITION)
  t.rotation = Quaternion.create(COLOSSUS_ROTATION.x, COLOSSUS_ROTATION.y, COLOSSUS_ROTATION.z, COLOSSUS_ROTATION.w)
  playClip(colossus, COLOSSUS_CLIP_TPOSE)
}

/**
 * Make one part of the colossus's model invisible (`path` is its node path in the GLB, e.g. COLOSSUS_EYE_NODE): a
 * fully transparent material override, casting no shadow. There is no way to remove a node from a loaded model, so it
 * stays there (and keeps its collider). Hidden parts add up; the game reset shows them all again.
 *
 * The mobile (Godot) Explorer builds node paths from its own scene tree, where bones aren't nodes, so a full path
 * through the rig's bones never matches there and the part stays visible. It does match a node by its bare name, so
 * mobile gets the last path segment instead. (Reported to the SDK team: gltf-node-modifiers-bone-path-mobile.)
 */
export function hideColossusPart(fullPath: string) {
  if (!colossus) return
  const path = isMobile() ? fullPath.slice(fullPath.lastIndexOf('/') + 1) : fullPath
  const modifiers = GltfNodeModifiers.getOrNull(colossus)?.modifiers ?? []
  if (modifiers.some((m) => m.path === path)) return
  GltfNodeModifiers.createOrReplace(colossus, {
    modifiers: [
      ...modifiers,
      {
        path,
        castShadows: false,
        material: {
          material: {
            $case: 'pbr',
            pbr: { albedoColor: { r: 1, g: 1, b: 1, a: 0 }, transparencyMode: MaterialTransparencyMode.MTM_ALPHA_BLEND }
          }
        }
      }
    ]
  })
}

/** Hide the colossus's eye (the player has claimed it). */
export function hideColossusEye() {
  hideColossusPart(COLOSSUS_EYE_NODE)
}

/**
 * Play `clips` in order, each once, starting the next as soon as the previous one ends. Replaces any running sequence.
 * With `loopFrom` (an index into `clips`), it repeats from that clip forever after the last one instead of stopping.
 * `holds[i]` (seconds) holds clip i's last frame that long before the next clip starts.
 */
export function playColossusSequence(clips: string[], loopFrom = -1, holds: number[] = []) {
  if (!colossus || clips.length === 0) return
  ColossusAnimSequence.createOrReplace(colossus, {
    clips,
    index: 0,
    loopFrom,
    stopAtClipEnd: false,
    stopAfter: '',
    holds,
    holdLeft: -1
  })
  playClip(colossus, clips[0])
  startRootMotion(colossus, clips[0])
}

/**
 * Ask the running sequence to stop when its current clip ends, so the colossus rests on that clip's last frame.
 * A hold on that clip still plays out first (also if the hold is already under way).
 * Returns true once nothing is playing (straight away if no sequence is running). Call it each frame until true,
 * then start what comes next: switching only between clips means the colossus never snaps mid-clip.
 */
export function finishColossusClip(): boolean {
  if (!colossus) return true
  const seq = ColossusAnimSequence.getOrNull(colossus)
  if (!seq) return true
  if (!seq.stopAtClipEnd || seq.stopAfter !== '') {
    // Replaces any finishColossusAfter request: the latest request decides where it stops.
    const mutable = ColossusAnimSequence.getMutable(colossus)
    mutable.stopAtClipEnd = true
    mutable.stopAfter = ''
  }
  return false
}

/**
 * Ask the running sequence to keep going until `clip` next ends (its hold included), then stop, so the colossus rests
 * on that clip's last frame: for handing over in a known pose from a looping sequence. Returns true once nothing is
 * playing (straight away if no sequence is running). Call it each frame until true, like finishColossusClip.
 */
export function finishColossusAfter(clip: string): boolean {
  if (!colossus) return true
  const seq = ColossusAnimSequence.getOrNull(colossus)
  if (!seq) return true
  if (seq.stopAfter !== clip || seq.stopAtClipEnd) {
    // Replaces any finishColossusClip request: the latest request decides where it stops.
    const mutable = ColossusAnimSequence.getMutable(colossus)
    mutable.stopAfter = clip
    mutable.stopAtClipEnd = false
  }
  return false
}

/**
 * True once a non-looping sequence has played every clip (or none is running), without cutting it short:
 * the colossus then rests on the last clip's final frame. Use it as a stage's readyToExit to let the whole
 * sequence finish whatever the player does.
 */
export function colossusSequenceDone(): boolean {
  return !colossus || !ColossusAnimSequence.has(colossus)
}

/**
 * Where a point given in the colossus's local space (like COLOSSUS_FOREARM_SLAP_POINT) is in the scene, following the
 * colossus's position, rotation and scale. Undefined before setupMonster.
 */
export function colossusPointToWorld(local: Vector3): Vector3 | undefined {
  if (!colossus) return undefined
  const t = Transform.get(colossus)
  return Vector3.add(t.position, Vector3.rotate(Vector3.multiply(local, t.scale), t.rotation))
}

/**
 * The deep stone thud of the colossus hitting stone (global): its hand landing (FistSlam, ForearmSlap) or its knees and
 * chest and head hitting the ground (Death). Call at the impact moment.
 */
export function playColossusHandImpact() {
  playHandImpactSound()
}

/** The colossus's long, deep dying moan (global). Call as Death starts. */
export function playColossusDeathMoan() {
  playDeathMoanSound()
}

/** The colossus's entity, to parent things that move with it (undefined before setupMonster). */
export function getColossusEntity(): Entity | undefined {
  return colossus
}

/** True while the colossus is playing `clip` and it hasn't reached its end (see clipEnded). Read-only, safe to call every frame. */
export function isColossusClipPlaying(clip: string): boolean {
  if (!colossus) return false
  return !clipEnded(colossus, clip)
}

/**
 * Seconds since `clip` was last started on the colossus (by a sequence or a reset), or -1 if it isn't the clip most
 * recently started. Restarts count: playing a clip straight after itself starts it again from 0. Read-only.
 */
export function getColossusClipTime(clip: string): number {
  if (!colossus) return -1
  const clock = ClipClock.getOrNull(colossus)
  if (!clock || clock.clip !== clip) return -1
  return (COLOSSUS_CLIP_DURATIONS[clip] ?? 0) - clock.left
}

/** Stop a running sequence; the current clip plays out and the colossus holds its last frame. */
export function stopColossusSequence() {
  if (colossus) ColossusAnimSequence.deleteFrom(colossus)
}
