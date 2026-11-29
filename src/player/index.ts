// Player domain: the local player's state, input handling and abilities.

import { engine, InputModifier } from '@dcl/sdk/ecs'
import { movePlayerTo } from '~system/RestrictedActions'
import { onGameReset, SCENE_CENTER, SPAWN_POINT } from '../core'
import { resetPlayerHealth } from './health'
import { unequipSword } from './sword'
import { swordSwingSystem } from './swordSwing'

export * from './constants'
export { equipSword, isSwordEquipped } from './sword'
export { damagePlayer, getPlayerHealth } from './health'
export { onSwordSwing } from './swordSwing'

export function setupPlayer() {
  // No gliding anywhere in the scene (the Explorer lifts this once the player leaves the scene's bounds).
  InputModifier.createOrReplace(engine.PlayerEntity, {
    mode: InputModifier.Mode.Standard({ disableGliding: true })
  })
  resetPlayerHealth()
  engine.addSystem(swordSwingSystem, undefined, 'player-sword-swing')
  onGameReset(() => {
    resetPlayerHealth()
    unequipSword()
    // Back to the spawn point (scene.json "SpawnArea1"), facing the middle like a fresh arrival.
    void movePlayerTo({ newRelativePosition: SPAWN_POINT, cameraTarget: SCENE_CENTER })
  })
}
