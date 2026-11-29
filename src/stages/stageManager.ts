import { engine, Entity, inputSystem, InputAction, PointerEventType } from '@dcl/sdk/ecs'
import { applyCameraRules } from '../camera'
import { DEBUG, setPhase } from '../core'
import { Stage, StageContext } from './types'

/**
 * Runs the boss fight as a set of stages, one active at a time.
 * Each frame: update the active stage, then move on if it has somewhere to go: the next stage in order once all of
 * its flags are set, or any stage it asked for with ctx.goTo (e.g. back to an earlier one when the player falls).
 * Either way the stage's readyToExit is waited for first. Switching happens only here (never inside setFlag or
 * goTo), so a stage is never torn down in the middle of one of its own callbacks.
 */

export type StageProgress = {
  stageId: string
  title: string
  index: number
  total: number
  flags: Record<string, boolean>
}

let stages: Stage[] = []
let currentIndex = -1
let flags = new Set<string>()
let owned: Entity[] = []
let ctx: StageContext<string> | undefined
/** Index of the stage the active one asked to go to with ctx.goTo, if any. */
let goToIndex: number | undefined

function current(): Stage | undefined {
  return stages[currentIndex]
}

/** Index of the stage the active one is leaving for, if it has somewhere to go (see stageSystem). */
function targetIndex(stage: Stage): number | undefined {
  return goToIndex ?? (isComplete(stage) ? currentIndex + 1 : undefined)
}

function makeContext(stage: Stage, enteredFrom: string | undefined): StageContext<string> {
  return {
    stageId: stage.id,
    enteredFrom,
    get exitingTo() {
      const index = targetIndex(stage)
      return index === undefined ? undefined : stages[index]?.id
    },
    setFlag: (flag) => {
      if (!stage.flags.includes(flag)) {
        console.log(`[stages] unknown flag "${flag}" on stage "${stage.id}"`)
        return
      }
      flags.add(flag)
    },
    hasFlag: (flag) => flags.has(flag),
    spawn: () => {
      const e = engine.addEntity()
      owned.push(e)
      return e
    },
    goTo: (stageId) => {
      const index = stages.findIndex((s) => s.id === stageId)
      if (index < 0) {
        console.log(`[stages] goTo: unknown stage "${stageId}" (from "${stage.id}")`)
        return
      }
      goToIndex = index
    }
  }
}

function exitCurrent() {
  const stage = current()
  if (stage && ctx) stage.exit?.(ctx)
  for (const e of owned) engine.removeEntity(e)
  owned = []
  flags = new Set()
  ctx = undefined
  goToIndex = undefined
}

function enterIndex(index: number) {
  const from = current()?.id
  exitCurrent()
  currentIndex = index
  const stage = current()
  if (!stage) {
    console.log('[stages] all stages complete')
    applyCameraRules({ kind: 'free' })
    setPhase('won')
    return
  }
  console.log(`[stages] entering "${stage.id}" (${index + 1}/${stages.length})`)
  ctx = makeContext(stage, from)
  applyCameraRules(stage.camera)
  stage.enter(ctx)
}

function isComplete(stage: Stage): boolean {
  return stage.flags.every((f) => flags.has(f))
}

function stageSystem(dt: number) {
  const stage = current()
  if (!stage || !ctx) return

  // Debug: key 4 completes the current stage.
  if (DEBUG && inputSystem.isTriggered(InputAction.IA_ACTION_6, PointerEventType.PET_DOWN)) {
    for (const f of stage.flags) flags.add(f)
  }

  stage.update?.(dt, ctx)
  const target = targetIndex(stage)
  if (target !== undefined && (stage.readyToExit?.(ctx) ?? true)) enterIndex(target)
}

/** Start the fight. `startAt` (a stage id) jumps straight to that stage, for building it. */
export function startStages(order: Stage[], startAt?: string) {
  const ids = new Set<string>()
  for (const s of order) {
    if (ids.has(s.id)) throw new Error(`[stages] duplicate stage id "${s.id}"`)
    ids.add(s.id)
  }
  const start = startAt ? order.findIndex((s) => s.id === startAt) : 0
  if (start < 0) throw new Error(`[stages] unknown start stage "${startAt}"`)

  stages = order
  engine.addSystem(stageSystem, undefined, 'stage-manager')
  setPhase('playing')
  enterIndex(start)
}

/** Leave the current stage (running its exit) without entering another: the fight stops until restarted. */
export function stopStages() {
  exitCurrent()
  currentIndex = -1
}

/** Start the fight again from the first stage (after stopStages and the other domains' resets). */
export function restartStagesFromBeginning() {
  if (stages.length === 0) return
  setPhase('playing')
  enterIndex(0)
}

/** Restart the current stage from scratch (e.g. after the player falls off). */
export function restartStage() {
  if (current()) enterIndex(currentIndex)
}

/** Set a flag on the current stage from outside it (e.g. the debug HUD buttons). Unknown flags are ignored. */
export function setCurrentStageFlag(flag: string) {
  ctx?.setFlag(flag)
}

/** Snapshot for the UI. Undefined before the fight starts or after it ends. */
export function getStageProgress(): StageProgress | undefined {
  const stage = current()
  if (!stage) return undefined
  const flagState: Record<string, boolean> = {}
  for (const f of stage.flags) flagState[f] = flags.has(f)
  return { stageId: stage.id, title: stage.title, index: currentIndex, total: stages.length, flags: flagState }
}
