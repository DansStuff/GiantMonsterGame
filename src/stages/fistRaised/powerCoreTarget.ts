import { Billboard, BillboardMode, engine, Entity, Material, MeshRenderer, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import {
  COLOSSUS_POWER_CORE_POSITION,
  damagePowerCore,
  getColossusEntity,
  getPowerCoreHealth,
  getPowerCoreWorldPosition,
  POWER_CORE_MAX_HEALTH
} from '../../monster'
import { onSwordSwing } from '../../player'
import { StageContext } from '../types'
import {
  POWER_CORE_BAR_GREEN,
  POWER_CORE_BAR_HEIGHT,
  POWER_CORE_BAR_HEIGHT_ABOVE,
  POWER_CORE_BAR_RED,
  POWER_CORE_BAR_WIDTH,
  POWER_CORE_HIT_RANGE
} from './constants'

/**
 * The power core as a target while the fist is raised: a sword swing within POWER_CORE_HIT_RANGE of it is a hit, and a
 * health bar floats above it. The core's health itself lives in the monster domain, so it survives the fight falling
 * back to an earlier stage; only the game reset restores it.
 */
let green: Entity | undefined
let red: Entity | undefined
let shownHealth = -1
let stopListening: (() => void) | undefined

/** Call from the stage's enter. `onDestroyed` runs once, on the hit that destroys the core. */
export function setupPowerCoreTarget(ctx: StageContext<string>, onDestroyed: () => void) {
  shownHealth = -1
  const colossus = getColossusEntity()
  if (colossus === undefined) return

  // Turns about Y to face the camera; the planes are its children, so they turn with it.
  const bar = ctx.spawn()
  Transform.create(bar, {
    parent: colossus,
    position: Vector3.add(COLOSSUS_POWER_CORE_POSITION, Vector3.create(0, POWER_CORE_BAR_HEIGHT_ABOVE, 0))
  })
  Billboard.create(bar, { billboardMode: BillboardMode.BM_Y })
  green = makePlane(ctx, bar, POWER_CORE_BAR_GREEN)
  red = makePlane(ctx, bar, POWER_CORE_BAR_RED)
  updatePowerCoreBar()

  stopListening = onSwordSwing(() => {
    const core = getPowerCoreWorldPosition()
    const player = Transform.getOrNull(engine.PlayerEntity)
    if (!core || !player || getPowerCoreHealth() <= 0) return
    if (Vector3.distance(core, player.position) > POWER_CORE_HIT_RANGE) return
    if (damagePowerCore()) onDestroyed()
    updatePowerCoreBar()
  })
}

/** Unlit, so the bar reads the same in the dark. No collider: MeshRenderer alone has none. */
function makePlane(ctx: StageContext<string>, parent: Entity, color: typeof POWER_CORE_BAR_GREEN): Entity {
  const plane = ctx.spawn()
  Transform.create(plane, { parent })
  MeshRenderer.setPlane(plane)
  Material.setBasicMaterial(plane, { diffuseColor: color })
  return plane
}

/**
 * Size the two planes to the core's health: green on the left for the hits left, red on the right for the hits taken,
 * side by side (never overlapping, so nothing z-fights). Writes only when the health has changed.
 */
function updatePowerCoreBar() {
  const health = getPowerCoreHealth()
  if (health === shownHealth || green === undefined || red === undefined) return
  shownHealth = health
  const greenWidth = (POWER_CORE_BAR_WIDTH * health) / POWER_CORE_MAX_HEALTH
  const redWidth = POWER_CORE_BAR_WIDTH - greenWidth
  const left = -POWER_CORE_BAR_WIDTH / 2
  const g = Transform.getMutable(green)
  g.position = Vector3.create(left + greenWidth / 2, 0, 0)
  g.scale = Vector3.create(greenWidth, POWER_CORE_BAR_HEIGHT, 1)
  const r = Transform.getMutable(red)
  r.position = Vector3.create(left + greenWidth + redWidth / 2, 0, 0)
  r.scale = Vector3.create(redWidth, POWER_CORE_BAR_HEIGHT, 1)
}

/** Call from the stage's exit (the bar's entities go with the stage). */
export function teardownPowerCoreTarget() {
  stopListening?.()
  stopListening = undefined
  green = undefined
  red = undefined
}
