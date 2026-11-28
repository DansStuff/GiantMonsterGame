// Constants for the Reveal stage (positions, sizes, timings, asset paths).
import { COLOSSUS_CLIP_IDLE, COLOSSUS_CLIP_WALK } from '../../monster'

/** The colossus walks in place twice as the stage starts, then idles (a slow sway) until the stage ends. */
export const REVEAL_COLOSSUS_SEQUENCE = [COLOSSUS_CLIP_WALK, COLOSSUS_CLIP_WALK, COLOSSUS_CLIP_IDLE]

/** Index in REVEAL_COLOSSUS_SEQUENCE the loop restarts from: Idle repeats until PlayerInRange. */
export const REVEAL_COLOSSUS_LOOP_FROM = 2
