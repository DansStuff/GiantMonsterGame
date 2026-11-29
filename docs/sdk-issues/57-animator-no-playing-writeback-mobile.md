# SDK issue #57: Mobile (Godot) Explorer never writes Animator playing=false back when a non-looping clip ends

| | |
|---|---|
| Sent | 2026-11-29, via the report-sdk-issue skill (issue #57 on the SDK team's side) |
| Fingerprint | `animator-non-looping-finish-no-playing-writeback-mobile` |
| Kind | bug (animations-tweens) |
| Environment | SDK 7.34.0, mobile Explorer (`decentraland/godot-explorer`) |
| Workaround in this scene | `src/monster/clipClock.ts`, used by `colossusAnimSequenceSystem` and `isColossusClipPlaying` |

## Description

**Expected:** this is what the Unity Explorer does, and Bevy since `decentraland/dcl-one` PR #2460. When a
non-looping Animator state's clip reaches its end, the renderer writes the scene's Animator back with that state's
`playing` set to false. Scenes rely on this to chain clips.

**Actual:** on the mobile client the clip freezes on its last frame, but `Animator.get(e).states[i].playing` stays
true forever, so a scene waiting for it never starts the next clip.

**Where in the client:**

- `lib/crates/dcl_engine/src/godot_classes/animator_controller.rs`: for a non-looping clip, `_animation_finished`
  only sets the clip's speed parameter to 0. Nothing is put back into the scene's CRDT.
- `lib/crates/dcl_engine/src/scene_runner/components/animator.rs` only reads the scene's dirty writes.
- The same client does write `playing = false` back for `audio_source.rs` and `tween.rs`, just not for the Animator.

**Related:**

- `reset_on_finished` (`shouldReset`) is a TODO in the same function. See `decentraland/sdk#1086`.
- `decentraland/godot-explorer#2807`: equal-timestamp LWW writes are dropped silently. That will matter once this
  write-back is added.

No open GitHub issue covered this when it was reported.

## Minimal reproduction

```ts
const e = engine.addEntity()
GltfContainer.create(e, { src: 'model_with_two_clips.glb' })
Animator.create(e, { states: [
  { clip: 'A', playing: true, loop: false },
  { clip: 'B', playing: false, loop: false }
] })
engine.addSystem(() => {
  const a = Animator.get(e).states.find((s) => s.clip === 'A')
  if (a && !a.playing) Animator.playSingleAnimation(e, 'B')
})
// Desktop: A plays, then B. Mobile: A plays and holds its last frame; B never starts.
```

## Workaround

Clips are now started through `playClip()`, which also starts a scene-side clock set to the clip's length
(`COLOSSUS_CLIP_DURATIONS`, read from the last keyframe in `colossus.glb`). A clip counts as ended when the engine sets
`playing` false or when its clock runs out, whichever comes first. The `playing` check stays in place for clients that
do write it back.

**Follow-on problem: restarting the same clip.** Because `playing` stays true on mobile, playing the same clip again
(Walk straight after Walk in the Reveal sequence) wrote exactly the same Animator data as before. The SDK only sends
an LWW component when its serialized bytes differ from the last ones it sent
(`createGetCrdtMessagesForLww` in `@dcl/ecs` `lww-element-set-component-definition.js`), so the write was never
sent. The second Walk stayed frozen while root motion slid the colossus forward. `playClip` now flips the restarted
state's `weight` between unset and `1` (both full weight), so the data differs, the write is sent, and the client
restarts the clip through its `shouldReset` path. Confirmed working on mobile on 2026-11-29 (commit 38ea35f).

This wasn't in the report sent as #57. It follows directly from the missing write-back: on desktop `playing` is
already false, so the restart write always differs.

Once this is fixed, `clipClock.ts` and `COLOSSUS_CLIP_DURATIONS` can be removed, and `clipEnded` can go back to reading
`playing` alone. The weight flip in `playClip` can go at the same time.
