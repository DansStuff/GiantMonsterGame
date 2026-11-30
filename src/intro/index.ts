// Intro domain: title cards that fade in quickly and out slowly: one when the game first loads, and any other a
// domain asks for with showTitleCard (e.g. when the sandstorm clears and the colossus is revealed).

import { engine } from '@dcl/sdk/ecs'
import { state as title } from '../ui/IntroTitle'
import {
  INTRO_TITLE_DELAY,
  INTRO_TITLE_FADE_IN,
  INTRO_TITLE_FADE_OUT,
  INTRO_TITLE_HOLD,
  INTRO_TITLE_TEXT
} from './constants'

export * from './constants'

/** Per-card overrides of the default title card timings (seconds). */
export interface TitleCardTiming {
  /** Before it starts fading in. Default INTRO_TITLE_DELAY. */
  delay?: number
  /** To fade in. Default INTRO_TITLE_FADE_IN. */
  fadeIn?: number
}

/** Seconds since the current card was asked for, or -1 while none is showing. */
let elapsed = -1
let delay = INTRO_TITLE_DELAY
let fadeIn = INTRO_TITLE_FADE_IN

/**
 * Show `text` as a title card: after a delay it fades in, holds, then fades out slowly. `timing` overrides the delay
 * and fade-in for this card only. Replaces any card still showing.
 */
export function showTitleCard(text: string, timing: TitleCardTiming = {}) {
  title.text = text
  title.alpha = 0
  delay = timing.delay ?? INTRO_TITLE_DELAY
  fadeIn = timing.fadeIn ?? INTRO_TITLE_FADE_IN
  elapsed = 0
}

export function setupIntro() {
  engine.addSystem((dt) => {
    if (elapsed < 0) return
    elapsed += dt
    const fadeInEnd = delay + fadeIn
    const holdEnd = fadeInEnd + INTRO_TITLE_HOLD
    const fadeOutEnd = holdEnd + INTRO_TITLE_FADE_OUT
    if (elapsed < delay) {
      title.alpha = 0
    } else if (elapsed < fadeInEnd) {
      title.alpha = (elapsed - delay) / fadeIn
    } else if (elapsed < holdEnd) {
      title.alpha = 1
    } else if (elapsed < fadeOutEnd) {
      const t = (elapsed - holdEnd) / INTRO_TITLE_FADE_OUT
      title.alpha = 1 - t * t * (3 - 2 * t) // smoothstep: lingers, then dissolves
    } else {
      title.alpha = 0
      title.text = ''
      elapsed = -1
    }
  }, undefined, 'intro-title')

  showTitleCard(INTRO_TITLE_TEXT)
}
