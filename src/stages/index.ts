// Stages domain: the boss fight as an ordered sequence of stages, one folder per stage.

import { startStages } from './stageManager'
import { STAGE_ORDER } from './stageList'
import { registerStageHud } from './stageHud'
import { START_AT } from './constants'
import { setupFistRing } from './fistRing'

export { restartStage, getStageProgress } from './stageManager'
export type { StageProgress } from './stageManager'
export { defineStage } from './types'
export type { Stage, StageContext } from './types'
export * from './constants'

export function setupStages() {
  registerStageHud()
  setupFistRing()
  startStages(STAGE_ORDER, START_AT)
}
