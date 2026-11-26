// Monster domain: the giant monster's spawning, behaviour, animation and health.
// Models for this domain live in assets/models/colossus/, Blender sources in blender/.

import { engine, Transform, GltfContainer, ColliderLayer } from '@dcl/sdk/ecs'
import { COLOSSUS_MODEL, COLOSSUS_POSITION, COLOSSUS_ROTATION } from './constants'

export * from './constants'

export function setupMonster() {
  const colossus = engine.addEntity()
  Transform.create(colossus, { position: COLOSSUS_POSITION, rotation: COLOSSUS_ROTATION })
  GltfContainer.create(colossus, {
    src: COLOSSUS_MODEL,
    visibleMeshesCollisionMask: ColliderLayer.CL_PHYSICS,
    invisibleMeshesCollisionMask: 0
  })
}
