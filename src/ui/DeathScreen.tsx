/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity, Label } from '@dcl/sdk/react-ecs'

// Death screen: a full-screen black fade with "You Died" on it.
// The fade is driven by src/player/death.ts; this file holds layout and style only.

export interface State {
  /** Opacity of the black overlay, 0 (hidden) to 1 (solid). */
  overlay: number
  /** Opacity of the "You Died" text, 0 to 1. */
  text: number
}

export const state: State = { overlay: 0, text: 0 }

export function DeathScreen() {
  // No listeners, so it never takes the pointer; hidden entirely while the overlay is fully transparent.
  return (
    <UiEntity
      uiTransform={{
        width: '100%',
        height: '100%',
        positionType: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        display: state.overlay > 0 ? 'flex' : 'none'
      }}
      uiBackground={{ color: { r: 0, g: 0, b: 0, a: state.overlay } }}
    >
      <Label
        uiTransform={{ width: 800, height: 120 }}
        value="You Died"
        fontSize={80}
        textAlign="middle-center"
        textWrap="nowrap"
        color={{ r: 0.75, g: 0.08, b: 0.08, a: state.text }}
      />
    </UiEntity>
  )
}
