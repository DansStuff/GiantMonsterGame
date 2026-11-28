/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

// Health bar: one square per heart, top-left of the interactable (input-safe) area.
// Values are set by the player domain (src/player/health.ts); this file holds layout and style only.
// Placeholder squares until the heart graphics exist.

export interface State {
  health: number
  maxHealth: number
}

export const state: State = {
  health: 0,
  maxHealth: 0
}

/** Bar height in virtual pixels: a sixth of the 1080-high desktop canvas. Each heart is a square this size. */
const HEART_SIZE = 180
const HEART_GAP = 12
const EDGE_MARGIN = 16
const FULL = { r: 0.85, g: 0.1, b: 0.12, a: 1 }
const EMPTY = { r: 0.1, g: 0.1, b: 0.1, a: 0.5 }

export function HealthBar() {
  const hearts = []
  for (let i = 0; i < state.maxHealth; i++) {
    hearts.push(
      <UiEntity
        key={`heart-${i}`}
        uiTransform={{ width: HEART_SIZE, height: HEART_SIZE, margin: { right: HEART_GAP } }}
        uiBackground={{ color: i < state.health ? FULL : EMPTY }}
      />
    )
  }
  return (
    <UiEntity
      uiTransform={{
        positionType: 'absolute',
        position: { top: EDGE_MARGIN, left: EDGE_MARGIN },
        height: HEART_SIZE,
        flexDirection: 'row'
      }}
    >
      {hearts}
    </UiEntity>
  )
}
