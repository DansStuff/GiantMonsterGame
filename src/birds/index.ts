// Birds domain: a ring of birds circling high above the colossus, wherever it goes.

import { Animator, engine } from '@dcl/sdk/ecs'
import { getColossusEntity } from '../monster'
import { Follow, Spin } from '../motion'
import { BIRDS_CLIP_FLAP, BIRDS_ENTITY_NAME, BIRDS_OFFSET, BIRDS_SPIN_DEGREES_PER_SECOND } from './constants'

export * from './constants'

/** Call after setupMonster: the ring follows the colossus's entity. */
export function setupBirds() {
  const birds = engine.getEntityOrNullByName(BIRDS_ENTITY_NAME)
  const colossus = getColossusEntity()
  if (!birds || !colossus) {
    console.log(`[birds] missing ${!birds ? `entity "${BIRDS_ENTITY_NAME}" in the scene` : 'colossus'}`)
    return
  }
  Follow.createOrReplace(birds, { target: colossus, offset: BIRDS_OFFSET })
  Spin.createOrReplace(birds, { degreesPerSecond: BIRDS_SPIN_DEGREES_PER_SECOND })
  Animator.createOrReplace(birds, { states: [{ clip: BIRDS_CLIP_FLAP, playing: true, loop: true }] })
}
