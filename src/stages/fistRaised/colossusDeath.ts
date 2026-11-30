import {
  colossusSequenceDone,
  COLOSSUS_CLIP_DEATH,
  COLOSSUS_DEATH_CHEST_IMPACT_TIME,
  COLOSSUS_DEATH_HEAD_IMPACT_TIME,
  COLOSSUS_DEATH_KNEES_IMPACT_TIME,
  COLOSSUS_POWER_CORE_NODE,
  finishColossusClip,
  getColossusClipTime,
  hideColossusPart,
  playColossusDeathMoan,
  playColossusHandImpact,
  playColossusSequence
} from '../../monster'

/**
 * The colossus's death once its power core is destroyed: the core's model is hidden straight away, then the clip under way plays out (every Fist Raised clip ends on
 * FistLift's last frame, where Death starts), then Death plays once, with the dying moan from its start and the stone
 * thud as the knees, the chest and then the head hit the ground. Timed from the clip's own clock, like the forearm slap.
 */
const DEATH_IMPACT_TIMES = [
  COLOSSUS_DEATH_KNEES_IMPACT_TIME,
  COLOSSUS_DEATH_CHEST_IMPACT_TIME,
  COLOSSUS_DEATH_HEAD_IMPACT_TIME
]
type Phase = 'idle' | 'finishing' | 'dying' | 'dead'
let phase: Phase = 'idle'
/** Seconds into Death at the last update, or -1 before it starts. */
let lastTime = -1

/** Call from the stage's enter. */
export function setupColossusDeath() {
  phase = 'idle'
  lastTime = -1
}

/** Call every frame once the core is destroyed. Returns true once the colossus lies dead (Death has played out). */
export function updateColossusDeath(): boolean {
  if (phase === 'idle') {
    hideColossusPart(COLOSSUS_POWER_CORE_NODE)
    phase = 'finishing'
  }
  if (phase === 'finishing') {
    if (!finishColossusClip()) return false
    playColossusSequence([COLOSSUS_CLIP_DEATH])
    playColossusDeathMoan()
    phase = 'dying'
    lastTime = -1
  }
  if (phase === 'dying') {
    // Once Death has ended, every impact counts as reached: the engine can report the end a frame before the clip's
    // clock gets to the last frame, which would otherwise skip the head's thud.
    const done = colossusSequenceDone()
    const time = done ? Infinity : getColossusClipTime(COLOSSUS_CLIP_DEATH)
    for (const at of DEATH_IMPACT_TIMES) {
      if (lastTime < at && time >= at) playColossusHandImpact()
    }
    lastTime = time
    if (done) phase = 'dead'
  }
  return phase === 'dead'
}
