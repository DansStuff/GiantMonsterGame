import { Vector3 } from '@dcl/sdk/math'

// Scene-wide constants. Keep in sync with scene.json when the parcel layout or spawn point changes.

/** Playable volume in metres: 12x15 parcels of 16 m. Height is the scene height limit. */
export const SCENE_BOUNDS = { width: 192, depth: 240, height: 330 }

/** The default spawn point (scene.json "SpawnArea1"): near the south edge, facing the middle. */
export const SPAWN_POINT = Vector3.create(96, 0, 20)

/** Centre of the scene (middle of SCENE_BOUNDS' width and depth), where the spawn camera points. */
export const SCENE_CENTER = Vector3.create(96, 0, 120)

/** Enables developer shortcuts (e.g. skip stage). Turn off before deploying. */
export const DEBUG = false

/**
 * Fixed time of day, in seconds after midnight: 7:21 AM (7 * 3600 + 21 * 60). The day/night cycle is off.
 * Also set as skyboxConfig.fixedTime in scene.json (and the Creator Hub's scene settings in main.composite); setupCore
 * sets it again in code because the mobile app was seen ignoring the scene.json value. Change all three together.
 */
export const SCENE_TIME_OF_DAY = 26460
