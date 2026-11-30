// Core domain: global game state, scene constants and helpers shared by every other domain.
// Other domains may import from core; core must not import from other domains.

export { gameState, setPhase } from './gameState'
export type { GamePhase } from './gameState'
export * from './constants'
export { onGameReset, requestGameReset } from './reset'

import { engine, SkyboxTime } from '@dcl/sdk/ecs'
import { SCENE_TIME_OF_DAY } from './constants'
import { gameResetSystem } from './reset'

export function setupCore() {
  // Fixed time of day. scene.json sets it too, but the mobile app may ignore that, so set it in code as well.
  SkyboxTime.create(engine.RootEntity, { fixedTime: SCENE_TIME_OF_DAY })

  // Before every other system (default priority is 100e3; higher runs first), so a reset never lands mid-frame.
  engine.addSystem(gameResetSystem, 200e3, 'core-game-reset')
}
