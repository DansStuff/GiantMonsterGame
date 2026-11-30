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

/** Seconds since the current card was asked for, or -1 while none is showing. */
let elapsed = -1

/**
 * Show `text` as a title card: after INTRO_TITLE_DELAY it fades in, holds, then fades out slowly. Replaces any card
 * still showing.
 */
export function showTitleCard(text: string) {
  title.text = text
  title.alpha = 0
  elapsed = 0
}

export function setupIntro() {
  const fadeInEnd = INTRO_TITLE_DELAY + INTRO_TITLE_FADE_IN
  const holdEnd = fadeInEnd + INTRO_TITLE_HOLD
  const fadeOutEnd = holdEnd + INTRO_TITLE_FADE_OUT

  engine.addSystem((dt) => {
    if (elapsed < 0) return
    elapsed += dt
    if (elapsed < INTRO_TITLE_DELAY) {
      title.alpha = 0
    } else if (elapsed < fadeInEnd) {
      title.alpha = (elapsed - INTRO_TITLE_DELAY) / INTRO_TITLE_FADE_IN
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
