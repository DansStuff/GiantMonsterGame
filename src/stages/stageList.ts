import { Stage } from './types'
import { startStage } from './start'
import { revealStage } from './reveal'
import { fistSlammingStage } from './fistSlamming'
import { fistRaisedStage } from './fistRaised'
import { colossusEyeStage } from './colossusEye'

/**
 * The fight's stages, in play order: completing a stage's flags moves on to the next one here. A stage can also jump
 * to any stage by id with ctx.goTo (Fist Raised falls back to Fist Slamming). Add, reorder or insert stages here
 * (stages/example/ is a template).
 */
export const STAGE_ORDER: Stage[] = [startStage, revealStage, fistSlammingStage, fistRaisedStage, colossusEyeStage]
