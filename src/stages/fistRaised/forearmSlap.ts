import { engine, Physics, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import {
  COLOSSUS_CLIP_FOREARM_SLAP,
  COLOSSUS_FOREARM_SLAP_POINT,
  COLOSSUS_FOREARM_SLAP_RADIUS,
  colossusPointToWorld,
  getColossusClipTime,
  getColossusEntity
} from '../../monster'
import { damagePlayer } from '../../player'
import {
  FOREARM_SLAP_IMPACT_TIME,
  FOREARM_SLAP_KNOCKBACK,
  FOREARM_SLAP_KNOCKBACK_UP,
  FOREARM_SLAP_PLAYER_HEIGHT
} from './constants'

/**
 * Each time ForearmSlap's hand lands on the right forearm, a player inside the slap sphere (COLOSSUS_FOREARM_SLAP_POINT,
 * COLOSSUS_FOREARM_SLAP_RADIUS: "_forearmRef" in the .blend) takes a heart of damage and is knocked back, away from
 * the sphere's centre.
 * The impact is timed from the clip's own clock (getColossusClipTime), not from watching it start playing: ForearmSlap
 * loops straight back into itself, and the restart happens in the same tick it ends, so it never reads as stopped.
 */
/** Seconds into the current ForearmSlap at the last update, or -1 when it isn't playing. */
let lastTime = -1

/** Call from the stage's enter. */
export function setupForearmSlap() {
  lastTime = -1
}

/** Call from the stage's update. */
export function updateForearmSlap() {
  const time = getColossusClipTime(COLOSSUS_CLIP_FOREARM_SLAP)
  // A restart puts the clock back near 0, below the last reading: that counts as a fresh run.
  const from = time < lastTime ? -1 : lastTime
  if (time >= FOREARM_SLAP_IMPACT_TIME && from < FOREARM_SLAP_IMPACT_TIME) impact()
  lastTime = time
}

function impact() {
  const centre = colossusPointToWorld(COLOSSUS_FOREARM_SLAP_POINT)
  const player = Transform.getOrNull(engine.PlayerEntity)
  if (!centre || !player) return
  const inside = playerInside(centre, player.position)
  console.log(
    `[forearmSlap] impact: ${inside ? 'HIT' : 'miss'}, player ${Vector3.distance(player.position, centre).toFixed(1)} m ` +
      `from the centre (feet ${(player.position.y - centre.y).toFixed(1)} m above it, radius ${COLOSSUS_FOREARM_SLAP_RADIUS})`
  )
  if (!inside) return
  // Costs a heart. The last one resets the game instead: no knockback then, or it would fling them at the spawn.
  if (damagePlayer()) knockBack(centre, player.position)
}

/** True if any point of the player's body (feet up to FOREARM_SLAP_PLAYER_HEIGHT) is inside the slap sphere. */
function playerInside(centre: Vector3, feet: Vector3): boolean {
  const y = Math.min(Math.max(centre.y, feet.y), feet.y + FOREARM_SLAP_PLAYER_HEIGHT)
  const closest = Vector3.create(feet.x, y, feet.z)
  return Vector3.distanceSquared(closest, centre) <= COLOSSUS_FOREARM_SLAP_RADIUS * COLOSSUS_FOREARM_SLAP_RADIUS
}

function knockBack(centre: Vector3, feet: Vector3) {
  let out = Vector3.create(feet.x - centre.x, 0, feet.z - centre.z)
  if (Vector3.lengthSquared(out) < 0.0001) {
    // Standing right on the centre: push away from the colossus instead.
    const colossus = getColossusEntity()
    const body = colossus ? Transform.get(colossus).position : centre
    out = Vector3.create(feet.x - body.x, 0, feet.z - body.z)
  }
  out = Vector3.lengthSquared(out) < 0.0001 ? Vector3.Forward() : Vector3.normalize(out)
  const dir = Vector3.normalize(Vector3.create(out.x, FOREARM_SLAP_KNOCKBACK_UP, out.z))
  Physics.applyImpulseToPlayer(dir, FOREARM_SLAP_KNOCKBACK)
}
