# SDK issue #58: GltfNodeModifiers full node path through a rig's bones does not match on the mobile (Godot) Explorer

| | |
|---|---|
| Sent | 2026-11-30, via the report-sdk-issue skill (issue #58 on the SDK team's side) |
| Fingerprint | `gltf-node-modifiers-bone-path-mobile` |
| Kind | bug (advanced-rendering) |
| Environment | SDK 7.34.0, mobile Explorer (`decentraland/godot-explorer`) |
| Workaround in this scene | `hideColossusPart` in `src/monster/index.ts` (hides the power core and the eye) |

## Description

**Expected:** a `GltfNodeModifiers` path that works on the desktop (Unity) Explorer targets the same node on mobile.

**Actual:** on the mobile client, a mesh node parented to a bone of an armature is not matched by its full glTF
hierarchy path, so the override never applies. The client only logs a "did not match any node" warning. In this scene
the power core and the eye (both bone-parented to the colossus's rig) never disappeared on mobile when the core was
destroyed or the eye claimed.

**Where in the client** (`lib/crates/dcl_engine/src/scene_runner/components/gltf_node_modifiers/`):

- `mesh_utils.rs`: `collect_mesh_instances_recursive` builds each mesh's `node_path` from the Godot scene tree. Bones
  aren't nodes there: a bone-parented mesh sits under `Skeleton3D` and a `BoneAttachment3D` for its own bone only.
- `path_matching.rs`: the glTF path lists every ancestor bone (`rig/DEF-spine/DEF-spine.001/…/colossus_chest_core`).
  `segments_match_fuzzy` skips extra segments in the *target* (like `Skeleton3D`) but needs every *pattern* segment to
  appear in order, so the intermediate bone names, which have no node, make it fail.
- A bare node name does match (`path_matches_basic` rule 3, "node name only").

No open GitHub issue covered this when it was reported.

## Minimal reproduction

```ts
// GLB: armature 'Armature' with bone chain Bone > Bone.001 > Bone.002, and a mesh node 'Gem' parented to bone
// Bone.002 (object bone-parenting)
const e = engine.addEntity()
GltfContainer.create(e, { src: 'model.glb' })
GltfNodeModifiers.create(e, {
  modifiers: [{
    path: 'Armature/Bone/Bone.001/Bone.002/Gem',
    material: { material: { $case: 'pbr', pbr: { albedoColor: { r: 1, g: 0, b: 0, a: 1 } } } }
  }]
})
// Desktop: Gem turns red. Mobile: unchanged, with a warning that the path did not match.
```

Suggested fix (in the report): let the fuzzy matcher skip pattern segments that name bones absent from the Godot tree,
or match by the final node name when the rest of the path names bones of that node's skeleton.

## Workaround

`hideColossusPart` sends the full path on desktop and web, and only the path's last segment (the node's own name,
e.g. `colossus_chest_core`, `colossus_eye`) on mobile (`isMobile()` from `@dcl/sdk/platform`). The full path stays on
the other clients because the desktop client is where it was verified; whether Unity also matches a bare name wasn't
checked. Both node names are unique in `colossus.glb`, so the bare name can't hit another node.

Once this is fixed, the `isMobile()` branch in `hideColossusPart` can go and every client can use the full path.
