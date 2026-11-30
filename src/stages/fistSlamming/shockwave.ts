import {
  EasingFunction,
  engine,
  Entity,
  GltfContainer,
  GltfNodeModifiers,
  Physics,
  Transform,
  Tween,
  VisibilityComponent
} from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { COLOSSUS_CLIP_FIST_SLAM, isColossusClipPlaying, playColossusHandImpact } from '../../monster'
import { damagePlayer } from '../../player'
import { FIST_RING_CENTER, FIST_RING_RADIUS } from '../constants'
import { StageContext } from '../types'
import {
  FIST_SLAM_IMPACT_TIME,
  SHOCKWAVE_DURATION,
  SHOCKWAVE_HEIGHT,
  SHOCKWAVE_HIT_MARGIN,
  SHOCKWAVE_KNOCKBACK,
  SHOCKWAVE_KNOCKBACK_UP,
  SHOCKWAVE_MODEL,
  SHOCKWAVE_START_RADIUS
} from './constants'

/**
 * Each time FistSlam's fist hits the ground, a red wall rings out from the impact point (FIST_RING_CENTER) to the
 * dashed ring. The tween only draws it; the hit test is done here from the same timing: the player is knocked back
 * if the wall passes them this frame while their feet are below its top, so jumping over it is safe.
 */
let wave: Entity | undefined
let slamWasPlaying = false
/** Seconds until the next impact, or -1 when no slam is under way. */
let untilImpact = -1
/** Seconds since the current wave started, or -1 when none is active. */
let waveAge = -1
let lastRadius = 0
let hitThisWave = false

function radiusAt(age: number): number {
  const t = Math.min(age / SHOCKWAVE_DURATION, 1)
  return SHOCKWAVE_START_RADIUS + (FIST_RING_RADIUS - SHOCKWAVE_START_RADIUS) * t
}

function center(): Vector3 {
  return Vector3.create(FIST_RING_CENTER.x, FIST_RING_CENTER.y, FIST_RING_CENTER.z)
}

/** Call from the stage's enter: spawns the (hidden) wall, removed with the stage. */
export function setupShockwave(ctx: StageContext<string>) {
  slamWasPlaying = false
  untilImpact = -1
  waveAge = -1
  wave = ctx.spawn()
  Transform.create(wave, { position: center(), scale: Vector3.Zero() })
  // Decorative: no colliders, no shadows. The knockback comes from the distance check below.
  GltfContainer.create(wave, { src: SHOCKWAVE_MODEL, visibleMeshesCollisionMask: 0, invisibleMeshesCollisionMask: 0 })
  GltfNodeModifiers.create(wave, { modifiers: [{ path: '', castShadows: false }] })
  VisibilityComponent.create(wave, { visible: false })
}

function startWave() {
  if (!wave) return
  waveAge = 0
  lastRadius = SHOCKWAVE_START_RADIUS
  hitThisWave = false
  const r0 = SHOCKWAVE_START_RADIUS
  const r1 = FIST_RING_RADIUS
  VisibilityComponent.getMutable(wave).visible = true
  Tween.setScale(
    wave,
    Vector3.create(r0, 1, r0),
    Vector3.create(r1, 1, r1),
    SHOCKWAVE_DURATION * 1000,
    EasingFunction.EF_LINEAR
  )
}

function endWave() {
  waveAge = -1
  if (!wave) return
  Tween.deleteFrom(wave)
  Transform.getMutable(wave).scale = Vector3.Zero()
  VisibilityComponent.getMutable(wave).visible = false
}

/** True if the wall's band swept over the player this frame and their feet are below its top. */
function touchesPlayer(fromRadius: number, toRadius: number): boolean {
  const player = Transform.getOrNull(engine.PlayerEntity)
  if (!player) return false
  if (player.position.y - FIST_RING_CENTER.y >= SHOCKWAVE_HEIGHT) return false
  const dx = player.position.x - FIST_RING_CENTER.x
  const dz = player.position.z - FIST_RING_CENTER.z
  const d = Math.sqrt(dx * dx + dz * dz)
  return d >= fromRadius - SHOCKWAVE_HIT_MARGIN && d <= toRadius + SHOCKWAVE_HIT_MARGIN
}

function knockBack() {
  const player = Transform.get(engine.PlayerEntity).position
  let out = Vector3.create(player.x - FIST_RING_CENTER.x, 0, player.z - FIST_RING_CENTER.z)
  // Standing right on the impact point: no outward direction, so push along +Z.
  out = Vector3.lengthSquared(out) < 0.0001 ? Vector3.Forward() : Vector3.normalize(out)
  const dir = Vector3.normalize(Vector3.create(out.x, SHOCKWAVE_KNOCKBACK_UP, out.z))
  Physics.applyImpulseToPlayer(dir, SHOCKWAVE_KNOCKBACK)
}

/** Call from the stage's update. */
export function updateShockwave(dt: number) {
  // A new FistSlam just started: count down to its impact.
  const slamPlaying = isColossusClipPlaying(COLOSSUS_CLIP_FIST_SLAM)
  if (slamPlaying && !slamWasPlaying) untilImpact = FIST_SLAM_IMPACT_TIME
  slamWasPlaying = slamPlaying

  if (untilImpact >= 0) {
    untilImpact -= dt
    if (untilImpact < 0) {
      playColossusHandImpact()
      startWave()
    }
  }

  if (waveAge < 0) return
  waveAge += dt
  const radius = radiusAt(waveAge)
  if (!hitThisWave && touchesPlayer(lastRadius, radius)) {
    hitThisWave = true
    // Costs a heart. The last one resets the game instead: no knockback then, or it would fling them at the spawn.
    if (damagePlayer()) knockBack()
  }
  lastRadius = radius
  if (waveAge >= SHOCKWAVE_DURATION) endWave()
}
