// Core domain: global game state, scene constants and helpers shared by every other domain.
// Other domains may import from core; core must not import from other domains.

export { gameState, setPhase } from './gameState'
export type { GamePhase } from './gameState'
export * from './constants'

export function setupCore() {
  // register core systems here
}
