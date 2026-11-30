import { AudioSource, engine, Entity, Transform } from '@dcl/sdk/ecs'

export type OneShotOptions = {
  /** Playing volume (0..1). Default 1. */
  volume?: number
  /** Entities the clip plays on, used in turn, so as many plays can overlap without cutting each other off. Default 1. */
  voices?: number
  /** Each play's pitch is varied by up to this much either way (0.06 = 0.94 to 1.06). Default 0. */
  pitchSpread?: number
}

/**
 * A global sound effect (same volume wherever the player is) that can be played any number of times: returns the
 * function that plays it. Its voices are created now and kept for the session.
 */
export function createOneShot(clip: string, options: OneShotOptions = {}): () => void {
  const voices: Entity[] = []
  for (let i = 0; i < Math.max(1, options.voices ?? 1); i++) {
    const voice = engine.addEntity()
    // Global sounds still need a Transform, or the Explorer never plays them.
    Transform.create(voice, {})
    AudioSource.create(voice, {
      audioClipUrl: clip,
      playing: false,
      loop: false,
      volume: options.volume ?? 1,
      global: true
    })
    voices.push(voice)
  }
  let next = 0
  return () => {
    const voice = voices[next]
    next = (next + 1) % voices.length
    const spread = options.pitchSpread ?? 0
    if (spread > 0) AudioSource.getMutable(voice).pitch = 1 + (Math.random() * 2 - 1) * spread
    AudioSource.playSound(voice, clip)
  }
}
