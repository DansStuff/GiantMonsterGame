import { engine, Entity, Material, MeshRenderer, Transform, VisibilityComponent } from '@dcl/sdk/ecs'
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

  // Unrotated in the colossus's space, so it faces the way the colossus faces (its +Z), and turns with it.
  const bar = ctx.spawn()
  Transform.create(bar, {
    parent: colossus,
    position: Vector3.add(COLOSSUS_POWER_CORE_POSITION, Vector3.create(0, POWER_CORE_BAR_HEIGHT_ABOVE, 0))
  })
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
  VisibilityComponent.create(plane, { visible: false })
  return plane
}

/**
 * Size the two planes to the core's health: green on the left for the hits left, red on the right for the hits taken
 * (as seen from in front of the colossus), side by side so nothing z-fights. Shown only once the core is damaged and
 * until it is destroyed (then the colossus is gone too). Writes only when the health has changed.
 */
function updatePowerCoreBar() {
  const health = getPowerCoreHealth()
  if (health === shownHealth || green === undefined || red === undefined) return
  shownHealth = health
  const visible = health > 0 && health < POWER_CORE_MAX_HEALTH
  VisibilityComponent.getMutable(green).visible = visible
  VisibilityComponent.getMutable(red).visible = visible

  const greenWidth = (POWER_CORE_BAR_WIDTH * health) / POWER_CORE_MAX_HEALTH
  const redWidth = POWER_CORE_BAR_WIDTH - greenWidth
  // Facing the colossus from the front, the viewer looks along its -Z, so their left is the colossus's +X.
  const viewerLeft = POWER_CORE_BAR_WIDTH / 2
  const g = Transform.getMutable(green)
  g.position = Vector3.create(viewerLeft - greenWidth / 2, 0, 0)
  g.scale = Vector3.create(greenWidth, POWER_CORE_BAR_HEIGHT, 1)
  const r = Transform.getMutable(red)
  r.position = Vector3.create(viewerLeft - greenWidth - redWidth / 2, 0, 0)
  r.scale = Vector3.create(redWidth, POWER_CORE_BAR_HEIGHT, 1)
}

/** Call from the stage's exit (the bar's entities go with the stage). */
export function teardownPowerCoreTarget() {
  stopListening?.()
  stopListening = undefined
  green = undefined
  red = undefined
}
