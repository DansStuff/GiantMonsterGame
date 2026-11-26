// Scene-wide constants. Keep in sync with scene.json when the parcel layout changes.

/** Playable volume in metres (1 parcel = 16x16; height limit for 1 parcel is 20 m). */
export const SCENE_BOUNDS = { width: 16, depth: 16, height: 20 }

/** Enables developer shortcuts (e.g. skip stage). Turn off before deploying. */
export const DEBUG = true
