/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity, ReactEcsRenderer, ScreenInsetArea } from '@dcl/sdk/react-ecs'
import { StageHud } from './StageHud'
import { IntroTitle } from './IntroTitle'

export function setupUi() {
  ReactEcsRenderer.setUiRenderer(() => (
    <UiEntity uiTransform={{ width: '100%', height: '100%' }}>
      <ScreenInsetArea>
        <StageHud />
        <IntroTitle />
      </ScreenInsetArea>
    </UiEntity>
  ))
}
