import { Stage } from './types'
import { startStage } from './start'
import { revealStage } from './reveal'
import { fistSlammingStage } from './fistSlamming'

/** The fight's stages, in play order. Add, reorder or insert stages here (stages/example/ is a template). */
export const STAGE_ORDER: Stage[] = [startStage, revealStage, fistSlammingStage]
