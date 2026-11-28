/** Set a stage id here to jump straight to it while building it. */
export const START_AT: string | undefined = undefined

/**
 * Centre of the fist ring: under the colossus's fist when it slams, for where it stands after Reveal's two walks
 * (see COLOSSUS_FIST_SLAM_POINT): (96 - 8.6, 0, 204 - 2 x 5 s x COLOSSUS_WALK_SPEED - 57.22). Move it if any of those change.
 */
export const FIST_RING_CENTER = { x: 87.4, y: 0, z: 109.58 }
/**
 * The dashed ring model (collection "fistRing" in blender/stages/start/sandstorm.blend): 36 emissive yellow dashes on a
 * 22 m radius, twice the Start stage's inner sandstorm wall. Origin at its centre, on the ground.
 */
export const FIST_RING_MODEL = 'assets/models/stages/start/fistRing.gltf'
/** Radius of the ring's dashes (metres, to their centre line). Must match the fistRing model. */
export const FIST_RING_RADIUS = 22
/**
 * The ring's invisible wall (fistRingWall_collider in the model, 10 m tall, on FIST_RING_RADIUS) turns on once the
 * player is this far inside it (metres), so it never switches on while they are touching it.
 */
export const FIST_RING_WALL_MARGIN = 1
