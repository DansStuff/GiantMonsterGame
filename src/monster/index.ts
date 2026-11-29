// Monster domain: the stone colossus's spawning, behaviour, animation and health.
// Model: assets/models/colossus/colossus.glb (Blender source: colossus collection in blender/stages/start/sandstorm.blend).

import { engine, Entity, Transform, GltfContainer, ColliderLayer, Animator } from '@dcl/sdk/ecs'
import { Quaternion, Vector3 } from '@dcl/sdk/math'
import { onGameReset } from '../core'
import { ColossusAnimSequence, RootMotion } from './components'
import { cancelRootMotion, rootMotionSystem, startRootMotion } from './rootMotion'
import { colossusAnimSequenceSystem } from './animSequenceSystem'
import { resetPowerCore, setupPowerCore } from './powerCore'
import {
  COLOSSUS_CLIP_TPOSE,
  COLOSSUS_CLIPS,
  COLOSSUS_CLIP_WALK,
  COLOSSUS_MODEL,
  COLOSSUS_POSITION,
  COLOSSUS_ROTATION,
  COLOSSUS_WALK_DISTANCE,
  COLOSSUS_WALK_DURATION,
  COLOSSUS_WALK_TO_RAISE_DISTANCE,
  COLOSSUS_WALK_TO_RAISE_DURATION,
  COLOSSUS_CLIP_WALK_TO_RAISE
} from './constants'

export * from './constants'
export { damagePowerCore, getPowerCoreHealth, getPowerCoreWorldPosition } from './powerCore'

let colossus: Entity | undefined

export function setupMonster() {
  colossus = engine.addEntity()
  Transform.create(colossus, { position: COLOSSUS_POSITION, rotation: COLOSSUS_ROTATION })
  showColossusModel(colossus)
  Animator.create(colossus, {
    // Every clip plays once (non-looping). It rests in the TPose until a stage plays something.
    states: COLOSSUS_CLIPS.map((clip) => ({ clip, playing: clip === COLOSSUS_CLIP_TPOSE, loop: false }))
  })
  // The walking clips are in place; root motion carries the colossus forward as each one plays.
  RootMotion.create(colossus, {
    moves: [
      { clip: COLOSSUS_CLIP_WALK, distance: COLOSSUS_WALK_DISTANCE, duration: COLOSSUS_WALK_DURATION, smooth: false },
      {
        clip: COLOSSUS_CLIP_WALK_TO_RAISE,
        distance: COLOSSUS_WALK_TO_RAISE_DISTANCE,
        duration: COLOSSUS_WALK_TO_RAISE_DURATION,
        smooth: true
      }
    ],
    current: -1,
    elapsed: 0
  })
  engine.addSystem(rootMotionSystem, undefined, 'monster-root-motion')
  engine.addSystem(colossusAnimSequenceSystem, undefined, 'monster-colossus-anim-sequence')
  setupPowerCore(colossus)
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
  resetPowerCore()
  ColossusAnimSequence.deleteFrom(colossus)
  cancelRootMotion(colossus)
  const t = Transform.getMutable(colossus)
  t.position = Vector3.clone(COLOSSUS_POSITION)
  t.rotation = Quaternion.create(COLOSSUS_ROTATION.x, COLOSSUS_ROTATION.y, COLOSSUS_ROTATION.z, COLOSSUS_ROTATION.w)
  Animator.playSingleAnimation(colossus, COLOSSUS_CLIP_TPOSE)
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
  Animator.playSingleAnimation(colossus, clips[0])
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

/** The colossus's entity, to parent things that move with it (undefined before setupMonster). */
export function getColossusEntity(): Entity | undefined {
  return colossus
}

/** True while the colossus's Animator is playing `clip`. Read-only (Animator.get), safe to call every frame. */
export function isColossusClipPlaying(clip: string): boolean {
  if (!colossus) return false
  return Animator.get(colossus).states.some((s) => s.clip === clip && s.playing)
}

/** Stop a running sequence; the current clip plays out and the colossus holds its last frame. */
export function stopColossusSequence() {
  if (colossus) ColossusAnimSequence.deleteFrom(colossus)
}
