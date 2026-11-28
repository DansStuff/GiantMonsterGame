import { AvatarAttach, engine, Entity, GltfContainer, Transform, TransformType } from '@dcl/sdk/ecs'
import { SWORD_GRIP_POSITION, SWORD_GRIP_ROTATION, SWORD_HAND_ANCHOR } from './constants'

let equippedSword: Entity | undefined
let hand: Entity | undefined
/** How the sword was before it was picked up, to put it back on reset. */
let original: { transform: TransformType; collisionMask: number | undefined } | undefined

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

  const t = Transform.get(sword)
  original = {
    transform: {
      position: { ...t.position },
      rotation: { ...t.rotation },
      scale: { ...t.scale },
      parent: t.parent
    },
    collisionMask: GltfContainer.get(sword).visibleMeshesCollisionMask
  }

  hand = engine.addEntity()
  Transform.create(hand, {})
  AvatarAttach.create(hand, { anchorPointId: SWORD_HAND_ANCHOR })

  Transform.createOrReplace(sword, { parent: hand, position: SWORD_GRIP_POSITION, rotation: SWORD_GRIP_ROTATION })
  // While held it should neither be clickable nor collide with anything.
  GltfContainer.getMutable(sword).visibleMeshesCollisionMask = 0

  equippedSword = sword
}

/** Take the sword out of the player's hand and put it back where it was picked up from. */
export function unequipSword() {
  if (equippedSword === undefined) return
  if (original) {
    Transform.createOrReplace(equippedSword, original.transform)
    GltfContainer.getMutable(equippedSword).visibleMeshesCollisionMask = original.collisionMask
  }
  if (hand !== undefined) engine.removeEntity(hand)
  equippedSword = undefined
  hand = undefined
  original = undefined
}
