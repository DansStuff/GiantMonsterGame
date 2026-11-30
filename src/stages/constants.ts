/** Set a stage id here to jump straight to it while building it. */
export const START_AT: string | undefined = undefined

/**
 * Centre of the fist ring: under the colossus's fist when it slams, for where it stands after Reveal's walks
 * (see COLOSSUS_FIST_SLAM_POINT, which shows the sum). Move it if the colossus's start, walks or impact pose change.
 */
export const FIST_RING_CENTER = { x: 87.4, y: 0, z: 121.58 }
/**
 * The dashed ring model (collection "fistRing" in blender/stages/start/sandstorm.blend): 36 emissive yellow dashes on a
 * 22 m radius, twice the Start stage's inner sandstorm wall. Origin at its centre, on the ground.
 */
export const FIST_RING_MODEL = 'assets/models/stages/start/fistRing.gltf'
/** Radius of the ring's dashes (metres, to their centre line). Must match the fistRing model. */
export const FIST_RING_RADIUS = 22

/**
 * Ring guide: a beam of chevrons from the player's waist to the nearest point on the fist ring, shown in these stages
 * while the player is outside the ring. Not Fist Raised: the raised forearm the player stands on there is outside the
 * ring (about 36 m from its centre), and a fall off it hands back to one of these stages anyway. The beam effect comes from the VirtualSpace project's tutorial
 * beam (a stretched plane, texture assets/images/tut_beam.png).
 */
export const RING_GUIDE_STAGES = ['reveal', 'fistSlamming']
/** Metres above the player's feet where the beam starts. */
export const RING_GUIDE_WAIST_HEIGHT = 0.5
/** Metres above the ground where the beam ends, on the ring's edge. */
export const RING_GUIDE_TARGET_HEIGHT = 0.15
/** Width of the beam plane (metres). */
export const RING_GUIDE_WIDTH = 0.9
export const RING_GUIDE_TEXTURE = 'assets/images/tut_beam.png'
/**
 * Length of one tile of the texture along the beam (metres). The texture is 4 times as tall as it is wide (one
 * chevron in the middle of empty space), so 4 x the width keeps the chevrons square with gaps between them. It
 * repeats a whole number of times to fill the beam, re-counted as its length changes, so it tiles instead of
 * stretching.
 */
export const RING_GUIDE_TILE_LENGTH = RING_GUIDE_WIDTH * 4
export const RING_GUIDE_EMISSIVE_COLOR = { r: 1, g: 1, b: 0 }
export const RING_GUIDE_EMISSIVE_INTENSITY = 1
