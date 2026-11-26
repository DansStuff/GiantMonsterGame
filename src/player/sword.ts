import { AvatarAttach, engine, Entity, GltfContainer, Transform } from '@dcl/sdk/ecs'
import { SWORD_GRIP_POSITION, SWORD_GRIP_ROTATION, SWORD_HAND_ANCHOR } from './constants'

let equippedSword: Entity | undefined

export function isSwordEquipped(): boolean {
  return equippedSword !== undefined
}

/**
 * Put the sword in the local player's hand.
 * AvatarAttach overrides its own entity's Transform, so the hand anchor is an empty entity and the
 * sword is parented to it with a local grip offset.
 */
export function equipSword(sword: Entity) {
  if (equippedSword !== undefined) return

  const hand = engine.addEntity()
  Transform.create(hand, {})
  AvatarAttach.create(hand, { anchorPointId: SWORD_HAND_ANCHOR })

  Transform.createOrReplace(sword, { parent: hand, position: SWORD_GRIP_POSITION, rotation: SWORD_GRIP_ROTATION })
  // While held it should neither be clickable nor collide with anything.
  GltfContainer.getMutable(sword).visibleMeshesCollisionMask = 0

  equippedSword = sword
}
