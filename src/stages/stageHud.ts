import { engine } from '@dcl/sdk/ecs'
import { DEBUG, gameState } from '../core'
import { killPlayer } from '../player'
import { state as hud } from '../ui/StageHud'
import { getStageProgress, setCurrentStageFlag } from './stageManager'

/** Drives the stage HUD text from the stage manager each frame. */
export function registerStageHud() {
  hud.setFlag = setCurrentStageFlag
  // Debug actions that don't depend on the stage.
  hud.debugActions = DEBUG ? [{ label: 'Kill player', run: killPlayer }] : []
  engine.addSystem(() => {
    const progress = getStageProgress()
    if (!progress) {
      hud.heading = gameState.phase === 'won' ? 'Colossus defeated' : ''
      hud.flagsText = ''
      hud.flagButtons = []
      return
    }
    hud.heading = `Stage ${progress.index + 1}/${progress.total}: ${progress.title}`
    hud.flagsText = Object.keys(progress.flags)
      .map((flag) => `${progress.flags[flag] ? '[x]' : '[ ]'} ${flag}`)
      .join('\n')
    // Debug: one button per flag the stage is still waiting on.
    hud.flagButtons = DEBUG ? Object.keys(progress.flags).filter((flag) => !progress.flags[flag]) : []
  }, undefined, 'stage-hud')
}
