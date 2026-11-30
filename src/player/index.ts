// Player domain: the local player's state, input handling and abilities.

import { engine } from '@dcl/sdk/ecs'
import { movePlayerTo } from '~system/RestrictedActions'
import { onGameReset, SCENE_CENTER, SPAWN_POINT } from '../core'
import { applyPlayerInput, setupDeath } from './death'
import { resetPlayerHealth } from './health'
import { unequipSword } from './sword'
import { swordSwingSystem } from './swordSwing'

export * from './constants'
export { equipSword, isSwordEquipped } from './sword'
export { damagePlayer, getPlayerHealth, killPlayer } from './health'
export { endGame, isPlayerDying } from './death'
export { onSwordSwing } from './swordSwing'

export function setupPlayer() {
  // No double jump or gliding anywhere in the scene (the Explorer lifts this once the player leaves the scene's bounds).
  applyPlayerInput(false)
  resetPlayerHealth()
  setupDeath()
  engine.addSystem(swordSwingSystem, undefined, 'player-sword-swing')
  onGameReset(() => {
    resetPlayerHealth()
    unequipSword()
    // Back to the spawn point (scene.json "SpawnArea1"), facing the middle like a fresh arrival.
    void movePlayerTo({ newRelativePosition: SPAWN_POINT, cameraTarget: SCENE_CENTER })
  })
}
