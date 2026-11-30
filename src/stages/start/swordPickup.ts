import { ColliderLayer, engine, Entity, InputAction, MeshCollider, pointerEventsSystem, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { equipSword, isSwordEquipped } from '../../player'
import { StageContext } from '../types'
import {
  SWORD_ENTITY_NAME,
  SWORD_EQUIP_HOVER_TEXT,
  SWORD_EQUIP_MAX_DISTANCE,
  SWORD_PICKUP_BOX_POSITION,
  SWORD_PICKUP_BOX_SCALE,
  SWORD_PICKUP_HIGHLIGHT,
  SWORD_SLAB_ENTITY_NAME
} from './constants'

/**
 * The invisible click box around the slab (SWORD_PICKUP_BOX_*). Created once and kept for the whole session: the
 * sword is re-parented under it, and the sword's resting place (restored on every game reset) refers to it.
 */
let box: Entity | null = null

/**
 * Make the sword on the slab interactable through the large invisible click box; picking it up equips the sword and
 * sets the SwordEquipped flag. The hover outline (SWORD_PICKUP_HIGHLIGHT) draws the clicked entity and its children,
 * which is why the sword sits under the box.
 */
export function setupSwordPickup(ctx: StageContext<'SwordEquipped'>) {
  if (isSwordEquipped()) {
    ctx.setFlag('SwordEquipped')
    return
  }
  const sword = engine.getEntityOrNullByName(SWORD_ENTITY_NAME)
  const slab = engine.getEntityOrNullByName(SWORD_SLAB_ENTITY_NAME)
  if (!sword || !slab) {
    console.log(`[start] no entity named "${!sword ? SWORD_ENTITY_NAME : SWORD_SLAB_ENTITY_NAME}" in the scene`)
    return
  }
  const target = ensureBox(slab, sword)
  // Pointer only: it catches clicks but doesn't block walking. No MeshRenderer, so it is invisible.
  MeshCollider.setBox(target, ColliderLayer.CL_POINTER)
  pointerEventsSystem.onPointerDown(
    {
      entity: target,
      opts: {
        button: InputAction.IA_PRIMARY,
        hoverText: SWORD_EQUIP_HOVER_TEXT,
        maxDistance: SWORD_EQUIP_MAX_DISTANCE,
        showHighlight: SWORD_PICKUP_HIGHLIGHT
      }
    },
    () => {
      disableBox()
      equipSword(sword)
      ctx.setFlag('SwordEquipped')
    }
  )
}

export function teardownSwordPickup() {
  disableBox()
}

function disableBox() {
  if (box === null) return
  pointerEventsSystem.removeOnPointerDown(box)
  MeshCollider.deleteFrom(box)
}

/**
 * Create the box under the slab (first call only) and move the sword under it without changing where it appears:
 * its position is taken into the box's space, and its scale cancels the box's. The cancelling scale is exact only
 * while the sword's rotation on the slab is in whole quarter turns (it is), so no skew creeps in.
 */
function ensureBox(slab: Entity, sword: Entity): Entity {
  if (box !== null) return box
  box = engine.addEntity()
  Transform.create(box, { parent: slab, position: SWORD_PICKUP_BOX_POSITION, scale: SWORD_PICKUP_BOX_SCALE })
  const s = Transform.get(sword)
  const S = SWORD_PICKUP_BOX_SCALE
  const position = Vector3.create(
    (s.position.x - SWORD_PICKUP_BOX_POSITION.x) / S.x,
    (s.position.y - SWORD_PICKUP_BOX_POSITION.y) / S.y,
    (s.position.z - SWORD_PICKUP_BOX_POSITION.z) / S.z
  )
  // Each of the sword's own axes lies along one of the box's axes: undo the box's stretch along that one.
  const along = (axis: Vector3) => {
    const v = Vector3.rotate(axis, s.rotation)
    return 1 / Vector3.length(Vector3.create(v.x * S.x, v.y * S.y, v.z * S.z))
  }
  const scale = Vector3.create(
    s.scale.x * along(Vector3.Right()),
    s.scale.y * along(Vector3.Up()),
    s.scale.z * along(Vector3.Forward())
  )
  Transform.createOrReplace(sword, { parent: box, position, rotation: s.rotation, scale })
  return box
}
