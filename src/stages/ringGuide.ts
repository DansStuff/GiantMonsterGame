import {
  engine,
  Entity,
  Material,
  MaterialTransparencyMode,
  MeshRenderer,
  TextureWrapMode,
  Transform,
  VisibilityComponent
} from '@dcl/sdk/ecs'
import { Quaternion, Vector2, Vector3 } from '@dcl/sdk/math'
import { isPlayerDying } from '../player'
import { isPlayerInFistRing } from './fistRing'
import { getStageProgress } from './stageManager'
import {
  FIST_RING_CENTER,
  FIST_RING_RADIUS,
  RING_GUIDE_EMISSIVE_COLOR,
  RING_GUIDE_EMISSIVE_INTENSITY,
  RING_GUIDE_STAGES,
  RING_GUIDE_TARGET_HEIGHT,
  RING_GUIDE_TEXTURE,
  RING_GUIDE_TILE_LENGTH,
  RING_GUIDE_WAIST_HEIGHT,
  RING_GUIDE_WIDTH
} from './constants'

/**
 * A beam pointing the player to the fist ring (the tutorial beam from the VirtualSpace project): a 1 x 1 plane
 * stretched each frame from the player's waist to the nearest point on the ring's edge, just above the ground. Shown
 * only in RING_GUIDE_STAGES while the player is outside the ring (and not dying). Always exists.
 */
let beam: Entity | undefined
/** Times the texture currently repeats along the beam, or 0 before its material is set. */
let repeats = 0

export function setupRingGuide() {
  beam = engine.addEntity()
  Transform.create(beam, { scale: Vector3.create(RING_GUIDE_WIDTH, 1, 1) })
  MeshRenderer.setPlane(beam)
  VisibilityComponent.create(beam, { visible: false })
  repeats = 0
  engine.addSystem(ringGuideSystem, undefined, 'stages-ring-guide')
}

/**
 * Tile the texture `count` times along the beam (the plane's UVs run 0 to 1 whatever its length, so the tiling is
 * what keeps the chevrons their size). Rewrites the material, so only when the count changes.
 */
function setRepeats(entity: Entity, count: number) {
  if (count === repeats) return
  repeats = count
  Material.setPbrMaterial(entity, {
    albedoColor: { r: 1, g: 1, b: 1, a: 1 },
    texture: Material.Texture.Common({
      src: RING_GUIDE_TEXTURE,
      wrapMode: TextureWrapMode.TWM_REPEAT,
      tiling: Vector2.create(1, count)
    }),
    transparencyMode: MaterialTransparencyMode.MTM_ALPHA_TEST,
    alphaTest: 0.5,
    emissiveColor: RING_GUIDE_EMISSIVE_COLOR,
    emissiveIntensity: RING_GUIDE_EMISSIVE_INTENSITY,
    castShadows: false
  })
}

function shouldShow(): boolean {
  const stage = getStageProgress()
  if (!stage || !RING_GUIDE_STAGES.includes(stage.stageId)) return false
  return !isPlayerInFistRing() && !isPlayerDying()
}

function ringGuideSystem() {
  if (beam === undefined) return
  const player = Transform.getOrNull(engine.PlayerEntity)
  const show = player !== null && shouldShow()
  if (VisibilityComponent.get(beam).visible !== show) VisibilityComponent.getMutable(beam).visible = show
  if (!show || !player) return

  const feet = player.position
  const from = Vector3.create(feet.x, feet.y + RING_GUIDE_WAIST_HEIGHT, feet.z)
  // Nearest point on the ring: from its centre straight out towards the player, at the ring's radius.
  const dx = feet.x - FIST_RING_CENTER.x
  const dz = feet.z - FIST_RING_CENTER.z
  const d = Math.sqrt(dx * dx + dz * dz)
  const to = Vector3.create(
    FIST_RING_CENTER.x + (dx / d) * FIST_RING_RADIUS,
    FIST_RING_CENTER.y + RING_GUIDE_TARGET_HEIGHT,
    FIST_RING_CENTER.z + (dz / d) * FIST_RING_RADIUS
  )
  poseBeam(beam, from, to)
}

/**
 * Stretch the plane from `from` to `to`: its local +Y runs along the beam (scaled to its length), and its +Z is world
 * down projected square to the beam, so the plane lies as flat as the beam's slope allows.
 */
function poseBeam(entity: Entity, from: Vector3, to: Vector3) {
  const offset = Vector3.subtract(to, from)
  const length = Vector3.length(offset)
  const dir = length > 1e-4 ? Vector3.scale(offset, 1 / length) : Vector3.Forward()
  const down = Vector3.Down()
  const z = Vector3.normalize(Vector3.subtract(down, Vector3.scale(dir, Vector3.dot(down, dir))))
  const t = Transform.getMutable(entity)
  t.position = Vector3.lerp(from, to, 0.5)
  t.rotation = Quaternion.lookRotation(z, dir)
  t.scale = Vector3.create(RING_GUIDE_WIDTH, Math.max(length, 0.01), 1)
  setRepeats(entity, Math.max(1, Math.round(length / RING_GUIDE_TILE_LENGTH)))
}
