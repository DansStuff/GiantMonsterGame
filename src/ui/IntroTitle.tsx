/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity, Label } from '@dcl/sdk/react-ecs'
import {
  INTRO_TITLE_COLOR,
  INTRO_TITLE_FONT_FALLBACK,
  INTRO_TITLE_FONT_SIZE,
  INTRO_TITLE_FONT_SRC,
  INTRO_TITLE_TOP
} from '../intro/constants'

// Intro title card: large centred text in the upper middle of the screen.
// Text and opacity are driven by src/intro; this file holds layout and style only.

export interface State {
  text: string
  alpha: number
}

export const state: State = {
  text: '',
  alpha: 0
}

export function IntroTitle() {
  if (!state.text || state.alpha <= 0) return null
  return (
    <UiEntity
      uiTransform={{
        positionType: 'absolute',
        position: { top: INTRO_TITLE_TOP, left: 0 },
        width: '100%',
        height: 120,
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >
      <Label
        uiTransform={{ width: '100%', height: '100%' }}
        value={state.text}
        fontSize={INTRO_TITLE_FONT_SIZE}
        textAlign="middle-center"
        textWrap="nowrap"
        font={INTRO_TITLE_FONT_FALLBACK}
        fontSrc={INTRO_TITLE_FONT_SRC}
        color={{ ...INTRO_TITLE_COLOR, a: state.alpha }}
      />
    </UiEntity>
  )
}
