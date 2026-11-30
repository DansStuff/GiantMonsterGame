/** @jsx ReactEcs.createElement */
import ReactEcs, { UiEntity, ReactEcsRenderer, ScreenInsetArea } from '@dcl/sdk/react-ecs'
import { StageHud } from './StageHud'
import { IntroTitle } from './IntroTitle'
import { HealthBar } from './HealthBar'
import { DeathScreen } from './DeathScreen'
import { engine } from '@dcl/sdk/ecs'
import { DEBUG } from '../core'

export function setupUi() {
  ReactEcsRenderer.setUiRenderer(() => (
    <UiEntity uiTransform={{ width: '100%', height: '100%' }}>
      <ScreenInsetArea>
        <IntroTitle />
      </ScreenInsetArea>
    </UiEntity>
  ))
  // Its own renderer so it can sit in the interactable area (clear of the explorer's minimap, chat and controls)
  // while the main UI keeps its current inset.
  ReactEcsRenderer.addUiRenderer(engine.addEntity(), () => <HealthBar />, { screenInset: 'interactable' })
  // Debug panel (current stage and its flags) on its own full-screen renderer (no inset), anchored middle-right.
  // Only with DEBUG on.
  if (DEBUG) ReactEcsRenderer.addUiRenderer(engine.addEntity(), () => <StageHud />, { screenInset: 'none' })
  // Death fade: full screen and in front of every other renderer.
  ReactEcsRenderer.addUiRenderer(engine.addEntity(), () => <DeathScreen />, { screenInset: 'none', zIndex: 100 })
}
