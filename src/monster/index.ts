// Monster domain: the stone colossus's spawning, behaviour, animation and health.
// Model: assets/models/colossus/colossus.glb (Blender source: colossus collection in blender/stages/start/sandstorm.blend).

import { engine, Entity, Transform, GltfContainer, ColliderLayer, Animator } from '@dcl/sdk/ecs'
import { ColossusAnimSequence, ColossusWalk } from './components'
import { colossusWalkSystem } from './walkSystem'
import { colossusAnimSequenceSystem } from './animSequenceSystem'
import {
  COLOSSUS_CLIP_IDLE,
  COLOSSUS_CLIPS,
  COLOSSUS_CLIP_WALK,
  COLOSSUS_MODEL,
  COLOSSUS_POSITION,
  COLOSSUS_ROTATION,
  COLOSSUS_STOP_DISTANCE,
  COLOSSUS_WALK_SPEED
} from './constants'

export * from './constants'

let colossus: Entity | undefined

export function setupMonster() {
  colossus = engine.addEntity()
  Transform.create(colossus, { position: COLOSSUS_POSITION, rotation: COLOSSUS_ROTATION })
  GltfContainer.create(colossus, {
    src: COLOSSUS_MODEL,
    visibleMeshesCollisionMask: ColliderLayer.CL_PHYSICS,
    invisibleMeshesCollisionMask: 0
  })
  Animator.create(colossus, {
    // Every clip plays once (non-looping). It rests in the TPose until a stage plays something.
    states: COLOSSUS_CLIPS.map((clip) => ({ clip, playing: clip === COLOSSUS_CLIP_IDLE, loop: false }))
  })
  engine.addSystem(colossusWalkSystem, undefined, 'monster-colossus-walk')
  engine.addSystem(colossusAnimSequenceSystem, undefined, 'monster-colossus-anim-sequence')
}

/** Start the colossus walking toward the player; it stops on its own once close. */
export function startColossusWalk() {
  if (!colossus) return
  ColossusWalk.createOrReplace(colossus, { speed: COLOSSUS_WALK_SPEED, stopDistance: COLOSSUS_STOP_DISTANCE })
  Animator.playSingleAnimation(colossus, COLOSSUS_CLIP_WALK)
}

/** Stop walking where it stands. */
export function stopColossusWalk() {
  if (!colossus || !ColossusWalk.has(colossus)) return
  ColossusWalk.deleteFrom(colossus)
  Animator.playSingleAnimation(colossus, COLOSSUS_CLIP_IDLE)
}

/** Play `clips` in order, each once, starting the next as soon as the previous one ends. Replaces any running sequence. */
export function playColossusSequence(clips: string[]) {
  if (!colossus || clips.length === 0) return
  ColossusAnimSequence.createOrReplace(colossus, { clips, index: 0 })
  Animator.playSingleAnimation(colossus, clips[0])
}

/** Stop a running sequence; the current clip plays out and the colossus holds its last frame. */
export function stopColossusSequence() {
  if (colossus) ColossusAnimSequence.deleteFrom(colossus)
}
