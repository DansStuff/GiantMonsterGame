import { engine, Schemas } from '@dcl/sdk/ecs'

/**
 * Root motion for in-place clips: each entry in `moves` carries the entity `distance` metres straight ahead (its own
 * +Z) over `duration` seconds whenever its `clip` is started (see startRootMotion), so its planted foot stays put.
 * `smooth` eases the move in and out (smoothstep) instead of a constant speed.
 * `easeOut` (seconds, 0: none) instead keeps a constant speed, then slows steadily to a stop over its last `easeOut`
 * seconds; the speed is set so the move still covers `distance` in `duration`.
 * `current` is the index of the move under way (-1: none) and `elapsed` its seconds so far.
 */
export const RootMotion = engine.defineComponent('monster:RootMotion', {
  moves: Schemas.Array(
    Schemas.Map({
      clip: Schemas.String,
      distance: Schemas.Number,
      duration: Schemas.Number,
      smooth: Schemas.Boolean,
      easeOut: Schemas.Number
    })
  ),
  current: Schemas.Number,
  elapsed: Schemas.Number
})

/**
 * The non-looping clip last started with playClip (see clipClock.ts) and the seconds left until it ends (0: ended).
 * Counts down on the scene's side because the mobile Explorer never reports that a clip ended.
 */
export const ClipClock = engine.defineComponent('monster:ClipClock', {
  clip: Schemas.String,
  left: Schemas.Number
})

/**
 * Plays `clips` one after another, each once (non-looping). The current clip is `clips[index]`;
 * when it ends (see clipEnded in clipClock.ts), the next one starts. After the last clip it jumps
 * back to `loopFrom` and repeats; with `loopFrom` -1 it is removed and the last clip holds its final frame.
 * With `stopAtClipEnd` set, it is removed when the current clip ends (after that clip's hold, if it has one)
 * instead of starting the next one. With `stopAfter` set to a clip name, it keeps going until that clip next ends
 * (hold included) and is removed then ('' = not set).
 * `holds[i]` (seconds, optional) keeps the colossus on clip i's last frame that long before the next clip starts;
 * `holdLeft` counts the current hold down (-1: not holding).
 */
export const ColossusAnimSequence = engine.defineComponent('monster:ColossusAnimSequence', {
  clips: Schemas.Array(Schemas.String),
  index: Schemas.Number,
  loopFrom: Schemas.Number,
  stopAtClipEnd: Schemas.Boolean,
  stopAfter: Schemas.String,
  holds: Schemas.Array(Schemas.Number),
  holdLeft: Schemas.Number
})
