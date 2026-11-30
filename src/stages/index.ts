// Stages domain: the boss fight as an ordered sequence of stages, one folder per stage.

import { onGameReset } from '../core'
import { restartStagesFromBeginning, startStages, stopStages } from './stageManager'
import { STAGE_ORDER } from './stageList'
import { registerStageHud } from './stageHud'
import { START_AT } from './constants'
import { setupFistRing } from './fistRing'
import { setupRingGuide } from './ringGuide'
import { clearSandstorm } from './start/sandstorm'

export { restartStage, getStageProgress } from './stageManager'
export type { StageProgress } from './stageManager'
export { defineStage } from './types'
export type { Stage, StageContext } from './types'
export * from './constants'

export function setupStages() {
  registerStageHud()
  setupFistRing()
  setupRingGuide()
  startStages(STAGE_ORDER, START_AT)
  // Registered last of all the domains, so the player, sword and colossus are already back at the start
  // when the first stage enters again.
  onGameReset(() => {
    stopStages()
    // After stopStages: the Start stage's exit begins a sandstorm fade; drop it so enter() spawns a fresh storm.
    clearSandstorm()
    restartStagesFromBeginning()
  })
}
