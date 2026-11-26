/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity, Label } from '@dcl/sdk/react-ecs'

// Stage HUD: current stage and its progression flags.
// Text is formatted by the driver in src/stages/stageHud.ts; this file holds layout and style only.

export interface State {
  heading: string
  flagsText: string
}

export const state: State = {
  heading: '',
  flagsText: ''
}

export function StageHud() {
  return (
    <UiEntity
      uiTransform={{
        width: '100%',
        height: '100%',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'center'
      }}
    >
      <UiEntity
        uiTransform={{
          width: 460,
          height: 200,
          margin: { top: 24 },
          padding: { top: 16, bottom: 16, left: 20, right: 20 },
          flexDirection: 'column',
          borderRadius: 12
        }}
        uiBackground={{ color: { r: 0.08, g: 0.08, b: 0.1, a: 0.75 } }}
      >
        <Label
          uiTransform={{ width: '100%', height: 36 }}
          value={state.heading}
          fontSize={24}
          textAlign="middle-left"
          textWrap="nowrap"
          color={{ r: 1, g: 0.9, b: 0.7, a: 1 }}
        />
        <Label
          uiTransform={{ width: '100%', height: 130, margin: { top: 4 } }}
          value={state.flagsText}
          fontSize={18}
          textAlign="top-left"
          textWrap="wrap"
          color={{ r: 1, g: 1, b: 1, a: 1 }}
        />
      </UiEntity>
    </UiEntity>
  )
}
