import { engine, Entity, InputAction, pointerEventsSystem } from '@dcl/sdk/ecs'
import { equipSword, isSwordEquipped } from '../../player'
import { StageContext } from '../types'
import { SWORD_ENTITY_NAME, SWORD_EQUIP_HOVER_TEXT, SWORD_EQUIP_MAX_DISTANCE } from './constants'

let sword: Entity | null = null

/** Make the sword on the slab interactable; picking it up equips it and sets the SwordEquipped flag. */
export function setupSwordPickup(ctx: StageContext<'SwordEquipped'>) {
  if (isSwordEquipped()) {
    ctx.setFlag('SwordEquipped')
    return
  }
  sword = engine.getEntityOrNullByName(SWORD_ENTITY_NAME)
  if (!sword) {
    console.log(`[start] no entity named "${SWORD_ENTITY_NAME}" in the scene`)
    return
  }
  const target = sword
  pointerEventsSystem.onPointerDown(
    {
      entity: target,
      opts: { button: InputAction.IA_PRIMARY, hoverText: SWORD_EQUIP_HOVER_TEXT, maxDistance: SWORD_EQUIP_MAX_DISTANCE }
    },
    () => {
      pointerEventsSystem.removeOnPointerDown(target)
      equipSword(target)
      ctx.setFlag('SwordEquipped')
    }
  )
}

export function teardownSwordPickup() {
  if (sword) pointerEventsSystem.removeOnPointerDown(sword)
  sword = null
}
