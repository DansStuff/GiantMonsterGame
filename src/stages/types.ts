import { Entity } from '@dcl/sdk/ecs'
import { CameraRules } from '../camera'

/** What a stage can do while it is active. `F` is the stage's own set of progression flags. */
export interface StageContext<F extends string> {
  readonly stageId: string
  /**
   * Id of the stage that was active before this one, e.g. to tell a first visit from coming back after a goTo.
   * Undefined when the fight (re)starts at this stage.
   */
  readonly enteredFrom: string | undefined
  /**
   * Id of the stage this one is leaving for (the next in order once the flags are set, or the goTo target), so
   * readyToExit can hand over differently per destination. Undefined while it is staying, or when it is the last.
   */
  readonly exitingTo: string | undefined
  /** Mark a progression flag as done. The stage completes once all its flags are set. */
  setFlag(flag: F): void
  hasFlag(flag: F): boolean
  /** Create an entity owned by this stage; it is removed automatically when the stage exits. */
  spawn(): Entity
  /**
   * Leave this stage for the stage with id `stageId` (any stage, earlier or later), instead of the next one in
   * order. Like completing the flags, it waits for readyToExit before switching. Unknown ids are ignored.
   */
  goTo(stageId: string): void
}

export interface Stage<F extends string = string> {
  id: string
  /** Shown to the player, e.g. in the HUD. */
  title: string
  /** Progression flags; all must be set for the stage to complete. */
  flags: readonly F[]
  /** Camera behaviour, applied just before enter(). */
  camera: CameraRules
  /** Set up the stage: spawn entities, register handlers. */
  enter(ctx: StageContext<F>): void
  /**
   * Called each frame once the stage has somewhere to go (all flags set, or ctx.goTo called); it exits only when
   * this returns true. Use it to wait for a
   * clean moment to hand over, e.g. the end of the colossus's current animation clip. Omitted: exit immediately.
   */
  readyToExit?(ctx: StageContext<F>): boolean
  /** Called every frame while the stage is active. */
  update?(dt: number, ctx: StageContext<F>): void
  /** Tear down anything enter() created that spawn() does not track (systems, handlers). */
  exit?(ctx: StageContext<F>): void
}

/** Declare a stage with its flag names type-checked: ctx.setFlag('typo') is a compile error. */
export function defineStage<F extends string>(stage: Stage<F>): Stage<F> {
  return stage
}
