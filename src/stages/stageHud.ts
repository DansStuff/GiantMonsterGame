import { engine } from '@dcl/sdk/ecs'
import { gameState } from '../core'
import { state as hud } from '../ui/StageHud'
import { getStageProgress } from './stageManager'

/** Drives the stage HUD text from the stage manager each frame. */
export function registerStageHud() {
  engine.addSystem(() => {
    const progress = getStageProgress()
    if (!progress) {
      hud.heading = gameState.phase === 'won' ? 'Colossus defeated' : ''
      hud.flagsText = ''
      return
    }
    hud.heading = `Stage ${progress.index + 1}/${progress.total}: ${progress.title}`
    hud.flagsText = Object.keys(progress.flags)
      .map((flag) => `${progress.flags[flag] ? '[x]' : '[ ]'} ${flag}`)
      .join('\n')
  }, undefined, 'stage-hud')
}
