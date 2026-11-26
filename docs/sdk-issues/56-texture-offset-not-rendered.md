# SDK issue #56: GltfNodeModifiers material whose texture offset changes every frame is not rendered at all

| | |
|---|---|
| Sent | 2026-11-26, via the report-sdk-issue skill (issue #56 on the SDK team's side) |
| Fingerprint | `gltf-node-material-texture-offset-animated-not-rendered` |
| Kind | bug (advanced-rendering) |
| Environment | SDK 7.34.0, desktop Explorer on Windows, local preview |
| Workaround in this scene | `fadeOutSandstorm()` in `src/stages/start/sandstorm.ts` (commit 0934039) |

## Description

**Expected:** a `GltfNodeModifiers` PBR material whose `texture.offset` is updated every frame renders, showing the
texture scrolling. This is the natural way to scroll a texture from scene code while also changing other material
properties.

**Actual:** the node is not drawn at all, not even with its original GLB material. No scene errors; the Explorer's
error logging for `TEXTURES` and `MATERIALS` is disabled in this build, so nothing is logged. The renderer-side
`PBMaterial` for the entity does show the current offset, so the data arrives but the node is never drawn.

**Narrowing it down:**

- A fixed offset (e.g. `{ y: 0.25 }`) on the same material renders fine.
- Rewriting the material every frame with only `albedoColor` alpha changing (a fade) also renders fine.
- Only an offset whose value changes between frames fails.

**Related:** rewriting a node's material (e.g. a per-frame alpha fade) resets the offset of a running
`Tween.setTextureMoveContinuous` on that entity, so the texture visibly snaps back. Together these mean a scene
cannot both scroll and fade a texture.

## Minimal reproduction

```ts
let v = 0
engine.addSystem((dt) => {
  v = (v + 0.05 * dt) % 1
  GltfNodeModifiers.createOrReplace(entity, { modifiers: [{ path: '', material: { material: { $case: 'pbr', pbr: {
    texture: Material.Texture.Common({ src: 'tex.png', wrapMode: TextureWrapMode.TWM_REPEAT, offset: Vector2.create(0, v) }),
    transparencyMode: MaterialTransparencyMode.MTM_ALPHA_BLEND } } } }] })
})
```

## Workaround

Scroll with `Tween.setTextureMoveContinuous`. When the fade starts, delete the tween, compute the offset it had
reached from elapsed time, and keep that fixed offset in the material for the whole fade (the texture stops scrolling
while it fades).

Once this is fixed, the sandstorm can hold its scroll offset in script and write it into the material every frame,
so the texture keeps scrolling during the fade.
