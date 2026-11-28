import { AudioSource, engine, Entity, Transform } from '@dcl/sdk/ecs'
import { getStageProgress } from '../stages'
import {
  BOSS_MUSIC_CLIP,
  BOSS_MUSIC_FADE_IN,
  BOSS_MUSIC_FADE_OUT,
  BOSS_MUSIC_SILENT_STAGES,
  BOSS_MUSIC_VOLUME
} from './constants'

let music: Entity | undefined
let volume = 0
let playing = false

function fightActive(): boolean {
  const progress = getStageProgress()
  return progress !== undefined && !BOSS_MUSIC_SILENT_STAGES.includes(progress.stageId)
}

/**
 * Fades the boss music in while a fight stage is active and out when the fight ends (won, or reset back to Start).
 * There is no fade API, so the system eases AudioSource.volume itself and writes it only while it changes.
 */
function bossMusicSystem(dt: number) {
  if (music === undefined) return
  const active = fightActive()

  if (active && !playing) {
    // From the top each time the fight starts.
    AudioSource.playSound(music, BOSS_MUSIC_CLIP)
    playing = true
  }
  if (!playing) return

  const target = active ? BOSS_MUSIC_VOLUME : 0
  if (volume === target) return
  const step = (BOSS_MUSIC_VOLUME / (active ? BOSS_MUSIC_FADE_IN : BOSS_MUSIC_FADE_OUT)) * dt
  volume = volume < target ? Math.min(target, volume + step) : Math.max(target, volume - step)
  AudioSource.getMutable(music).volume = volume

  if (!active && volume === 0) {
    AudioSource.stopSound(music)
    playing = false
  }
}

export function setupBossMusic() {
  music = engine.addEntity()
  // Every AudioSource needs a Transform to play, even a global one.
  Transform.create(music)
  // Created stopped at load so the clip is already fetched when the fight begins.
  AudioSource.create(music, { audioClipUrl: BOSS_MUSIC_CLIP, playing: false, loop: true, global: true, volume: 0 })
  engine.addSystem(bossMusicSystem, undefined, 'audio-boss-music')
}
