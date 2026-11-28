/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity, ReactEcsRenderer, ScreenInsetArea } from '@dcl/sdk/react-ecs'
import { StageHud } from './StageHud'
import { IntroTitle } from './IntroTitle'
import { HealthBar } from './HealthBar'
import { engine } from '@dcl/sdk/ecs'

export function setupUi() {
  ReactEcsRenderer.setUiRenderer(() => (
    <UiEntity uiTransform={{ width: '100%', height: '100%' }}>
      <ScreenInsetArea>
        <StageHud />
        <IntroTitle />
      </ScreenInsetArea>
    </UiEntity>
  ))
  // Its own renderer so it can sit in the interactable area (clear of the explorer's minimap, chat and controls)
  // while the main UI keeps its current inset.
  ReactEcsRenderer.addUiRenderer(engine.addEntity(), () => <HealthBar />, { screenInset: 'interactable' })
}
