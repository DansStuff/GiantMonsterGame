/** Boss fight music: "Daydream of a Deity" by Fablefly Music (CC BY 4.0, see ATTRIBUTIONS.md). A seamless loop. */
export const BOSS_MUSIC_CLIP = 'assets/audio/music/daydream_of_a_deity.ogg'
/** Playing volume (0..1). */
export const BOSS_MUSIC_VOLUME = 0.6
/** Seconds to fade in when the fight starts, and to fade out when it ends or the game resets. */
export const BOSS_MUSIC_FADE_IN = 2
export const BOSS_MUSIC_FADE_OUT = 3
/**
 * Stages that are not part of the fight itself: the music is silent during these. Every other stage (including new
 * ones) has music. Start is the sword pickup in the sandstorm, before the colossus is revealed.
 */
export const BOSS_MUSIC_SILENT_STAGES: readonly string[] = ['start']
