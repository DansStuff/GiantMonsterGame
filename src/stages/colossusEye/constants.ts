// Constants for the Colossus Eye stage. The box's placement is COLOSSUS_EYE_BOX_* in the monster domain.

/** Shown when the pointer is over the eye box. */
export const EYE_HOVER_TEXT = 'Claim The Eye'

/** How close (metres) the player must be to interact with the eye box. Tune in-world. */
export const EYE_MAX_DISTANCE = 10

/** Seconds between claiming the eye and the screen starting to fade to the end message. */
export const EYE_CLAIMED_END_DELAY = 3

/** Debug view of the eye box (only with DEBUG on): a see-through cyan box. */
export const EYE_BOX_DEBUG_COLOR = { r: 0.1, g: 0.85, b: 1, a: 0.3 }
