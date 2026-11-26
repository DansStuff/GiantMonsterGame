// Single-player game state. Lives only on this client: nothing here is synced to other players.

export type GamePhase = 'idle' | 'playing' | 'won' | 'lost'

export const gameState = {
  phase: 'idle' as GamePhase
}

export function setPhase(phase: GamePhase) {
  gameState.phase = phase
}
