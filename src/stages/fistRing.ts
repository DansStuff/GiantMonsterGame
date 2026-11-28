import { engine, GltfNodeModifiers } from '@dcl/sdk/ecs'
import { Spin } from '../motion'
import { SANDSTORM_LAYERS } from './start/constants'

/** Name of the ring in main.composite that marks where the colossus's fist lands (where the player must stand). */
const FIST_RING_NAME = 'FistRing'

/**
 * The FistRing is placed in main.composite (always present). It copies the Start stage's innermost sandstorm wall,
 * so give it that wall's spin and, like it, no shadows: a composite can't set either.
 */
export function setupFistRing() {
  const ring = engine.getEntityOrNullByName(FIST_RING_NAME)
  if (!ring) {
    console.log(`[stages] no "${FIST_RING_NAME}" entity in main.composite`)
    return
  }
  Spin.createOrReplace(ring, { degreesPerSecond: SANDSTORM_LAYERS[0].degreesPerSecond })
  GltfNodeModifiers.createOrReplace(ring, { modifiers: [{ path: '', castShadows: false }] })
}
