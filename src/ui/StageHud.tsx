/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity, Label, Button } from '@dcl/sdk/react-ecs'

// Stage HUD: current stage and its progression flags.
// Text and buttons are set by the driver in src/stages/stageHud.ts; this file holds layout and style only.

export interface State {
  heading: string
  flagsText: string
  /** Flags shown as buttons (debug); clicking one calls setFlag with its name. */
  flagButtons: string[]
  setFlag: (flag: string) => void
  /** Debug actions shown as their own row of buttons (empty: no row). */
  debugActions: { label: string; run: () => void }[]
}

export const state: State = {
  heading: '',
  flagsText: '',
  flagButtons: [],
  setFlag: () => {},
  debugActions: []
}

export function StageHud() {
  // Full-screen, pointer-transparent root (no listeners) that centres the panel vertically against the right edge.
  return (
    <UiEntity
      uiTransform={{
        width: '100%',
        height: '100%',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-end'
      }}
    >
      <UiEntity
        uiTransform={{
          width: 460,
          height: 304,
          margin: { right: 24 },
          flexDirection: 'column'
        }}
      >
        <UiEntity
          uiTransform={{
            width: 460,
            height: 200,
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
        {state.flagButtons.length > 0 && (
          <UiEntity uiTransform={{ width: 460, height: 44, margin: { top: 8 }, flexDirection: 'row' }}>
            {state.flagButtons.map((flag) => (
              <Button
                key={flag}
                uiTransform={{ height: 40, margin: { right: 8 }, padding: { left: 14, right: 14 } }}
                value={`Set ${flag}`}
                fontSize={16}
                variant="primary"
                onMouseDown={() => state.setFlag(flag)}
              />
            ))}
          </UiEntity>
        )}
        {state.debugActions.length > 0 && (
          <UiEntity uiTransform={{ width: 460, height: 44, margin: { top: 8 }, flexDirection: 'row' }}>
            {state.debugActions.map((action) => (
              <Button
                key={action.label}
                uiTransform={{ height: 40, margin: { right: 8 }, padding: { left: 14, right: 14 } }}
                value={action.label}
                fontSize={16}
                variant="secondary"
                onMouseDown={() => action.run()}
              />
            ))}
          </UiEntity>
        )}
      </UiEntity>
    </UiEntity>
  )
}
