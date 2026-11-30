/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity, Label } from '@dcl/sdk/react-ecs'

// Death screen: a full-screen black fade with a message on it ("You Died", or the end-of-game message).
// The fade and the message are driven by src/player/death.ts; this file holds layout and style only.

export interface State {
  /** Opacity of the black overlay, 0 (hidden) to 1 (solid). */
  overlay: number
  /** Opacity of the message, 0 to 1. */
  text: number
  message: string
  /** A smaller line under the message, fading in with it ('' = none). */
  subtitle: string
  color: { r: number; g: number; b: number }
}

export const state: State = { overlay: 0, text: 0, message: '', subtitle: '', color: { r: 1, g: 1, b: 1 } }

export function DeathScreen() {
  // No listeners, so it never takes the pointer; hidden entirely while the overlay is fully transparent.
  return (
    <UiEntity
      uiTransform={{
        width: '100%',
        height: '100%',
        positionType: 'absolute',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        display: state.overlay > 0 ? 'flex' : 'none'
      }}
      uiBackground={{ color: { r: 0, g: 0, b: 0, a: state.overlay } }}
    >
      <Label
        uiTransform={{ width: 1200, height: 120 }}
        value={state.message}
        fontSize={80}
        textAlign="middle-center"
        textWrap="nowrap"
        color={{ ...state.color, a: state.text }}
      />
      {state.subtitle !== '' && (
        <Label
          uiTransform={{ width: '90%', height: 100, margin: { top: 12 } }}
          value={state.subtitle}
          fontSize={36}
          textAlign="top-center"
          textWrap="wrap"
          color={{ ...state.color, a: state.text }}
        />
      )}
    </UiEntity>
  )
}
