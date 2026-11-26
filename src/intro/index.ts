// Intro domain: the title card that fades in quickly and out slowly when the game first loads.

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

export function setupIntro() {
  title.text = INTRO_TITLE_TEXT
  title.alpha = 0
  let elapsed = 0
  const fadeInEnd = INTRO_TITLE_DELAY + INTRO_TITLE_FADE_IN
  const holdEnd = fadeInEnd + INTRO_TITLE_HOLD
  const fadeOutEnd = holdEnd + INTRO_TITLE_FADE_OUT

  engine.addSystem((dt) => {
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
      engine.removeSystem('intro-title')
    }
  }, undefined, 'intro-title')
}
