import { engine, InputModifier } from '@dcl/sdk/ecs'
import { triggerEmote } from '~system/RestrictedActions'
import { onGameReset, requestGameReset } from '../core'
import { state as screen } from '../ui/DeathScreen'
import {
  DEATH_EMOTE,
  DEATH_FADE_DELAY,
  DEATH_FADE_EASE_POWER,
  DEATH_FADE_SECONDS,
  DEATH_HOLD_SECONDS,
  DEATH_RECOVER_SECONDS,
  DEATH_TEXT_FADE_SECONDS
} from './constants'

/**
 * The player's death: input frozen and the knock-out emote played, a fade to black with "You Died", then the game
 * reset behind the black screen and a fade back in. Started by damagePlayer on the last heart, or killPlayer (debug).
 */
type Phase = 'alive' | 'dying' | 'resetting' | 'recovering'
let phase: Phase = 'alive'
/** Seconds since the current phase started. */
let elapsed = 0

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1)

/**
 * The player's input restrictions: gliding is off everywhere in the scene; while dying, all movement is off too, so
 * the knock-out can't be walked out of.
 */
export function applyPlayerInput(frozen: boolean) {
  InputModifier.createOrReplace(engine.PlayerEntity, {
    mode: InputModifier.Mode.Standard(frozen ? { disableAll: true } : { disableGliding: true })
  })
}

/** True from death until the reset it leads to. */
export function isPlayerDying(): boolean {
  return phase === 'dying' || phase === 'resetting'
}

/** Start the death sequence (once; repeated calls while dying are ignored). */
export function startDeath() {
  if (isPlayerDying()) return
  console.log('[player] died')
  phase = 'dying'
  elapsed = 0
  applyPlayerInput(true)
  void triggerEmote({ predefinedEmote: DEATH_EMOTE })
}

export function setupDeath() {
  engine.addSystem(deathSystem, undefined, 'player-death')
  onGameReset(() => {
    // The reset this death asked for (or any other reset while dying): fade back in with the player free again.
    if (!isPlayerDying()) return
    phase = 'recovering'
    elapsed = 0
    screen.text = 0
    applyPlayerInput(false)
  })
}

function deathSystem(dt: number) {
  if (phase === 'alive') return
  elapsed += dt
  if (phase === 'dying') {
    const black = DEATH_FADE_DELAY + DEATH_FADE_SECONDS
    screen.overlay = Math.pow(clamp01((elapsed - DEATH_FADE_DELAY) / DEATH_FADE_SECONDS), DEATH_FADE_EASE_POWER)
    screen.text = clamp01((elapsed - black) / DEATH_TEXT_FADE_SECONDS)
    if (elapsed >= black + DEATH_HOLD_SECONDS) {
      phase = 'resetting'
      requestGameReset()
    }
  } else if (phase === 'recovering') {
    screen.overlay = 1 - clamp01(elapsed / DEATH_RECOVER_SECONDS)
    if (elapsed >= DEATH_RECOVER_SECONDS) {
      phase = 'alive'
      screen.overlay = 0
    }
  }
}
