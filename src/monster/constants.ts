import { Quaternion, Vector3 } from '@dcl/sdk/math'

// Monster domain constants.

/** Exported colossus model (Blender source: colossus collection in blender/stages/start/sandstorm.blend). */
export const COLOSSUS_MODEL = 'assets/models/colossus/colossus.glb'

/** Where the colossus stands: across the scene from the spawn point (96, 0, 20). */
export const COLOSSUS_POSITION = Vector3.create(96, 0, 172)

/** Turned 180 degrees so its front (+Z in the model) faces the player at the south edge. */
export const COLOSSUS_ROTATION = Quaternion.fromEulerDegrees(0, 180, 0)
