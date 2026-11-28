/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

// Health bar: one heart icon per hit point, top-right of the interactable (input-safe) area.
// Values are set by the player domain (src/player/health.ts); this file holds layout and style only.

export interface State {
  health: number
  maxHealth: number
}

export const state: State = {
  health: 0,
  maxHealth: 0
}

/** Bar height in virtual pixels (1080-high desktop canvas). Each heart is a square this size. */
const HEART_SIZE = 130
const HEART_GAP = 12
const EDGE_MARGIN = 16
const HEART_SRC = 'assets/images/heart.png'
/** Tints over the heart texture: untinted when full, dark and translucent when lost. */
const FULL = { r: 1, g: 1, b: 1, a: 1 }
const EMPTY = { r: 0.15, g: 0.15, b: 0.15, a: 0.5 }

export function HealthBar() {
  const hearts = []
  for (let i = 0; i < state.maxHealth; i++) {
    hearts.push(
      <UiEntity
        key={`heart-${i}`}
        uiTransform={{ width: HEART_SIZE, height: HEART_SIZE, margin: { left: HEART_GAP } }}
        uiBackground={{ texture: { src: HEART_SRC }, textureMode: 'stretch', color: i < state.health ? FULL : EMPTY }}
      />
    )
  }
  // Full-screen, pointer-transparent root so the right-anchored row positions reliably.
  return (
    <UiEntity uiTransform={{ width: '100%', height: '100%' }}>
      <UiEntity
        uiTransform={{
          positionType: 'absolute',
          position: { top: EDGE_MARGIN, right: EDGE_MARGIN },
          height: HEART_SIZE,
          flexDirection: 'row'
        }}
      >
        {hearts}
      </UiEntity>
    </UiEntity>
  )
}
