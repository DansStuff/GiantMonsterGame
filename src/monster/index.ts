// Monster domain: the stone colossus's spawning, behaviour, animation and health.
// Model: assets/models/colossus/colossus.glb (Blender source: colossus collection in blender/stages/start/sandstorm.blend).

import { engine, Entity, Transform, GltfContainer, ColliderLayer, Animator } from '@dcl/sdk/ecs'
import { ColossusWalk } from './components'
import { colossusWalkSystem } from './walkSystem'
import {
  COLOSSUS_CLIP_IDLE,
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
    states: [
      { clip: COLOSSUS_CLIP_IDLE, playing: false, loop: true },
      // Collision test: walks in place, forever, from load.
      { clip: COLOSSUS_CLIP_WALK, playing: true, loop: true }
    ]
  })
  engine.addSystem(colossusWalkSystem, undefined, 'monster-colossus-walk')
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
