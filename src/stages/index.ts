// Stages domain: the boss fight as an ordered sequence of stages, one folder per stage.

import { startStages } from './stageManager'
import { STAGE_ORDER } from './stageList'
import { registerStageHud } from './stageHud'

export { restartStage, getStageProgress } from './stageManager'
export type { StageProgress } from './stageManager'
export { defineStage } from './types'
export type { Stage, StageContext } from './types'

/** Set a stage id here to jump straight to it while building it. */
const START_AT: string | undefined = undefined

export function setupStages() {
  registerStageHud()
  startStages(STAGE_ORDER, START_AT)
}
