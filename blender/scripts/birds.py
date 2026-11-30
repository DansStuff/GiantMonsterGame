"""Generate the ring of birds that circles above the colossus, in blender/stages/start/sandstorm.blend.

Run it from the Scripting tab (open this file and Run Script) or through the Blender MCP. It rebuilds the "birds"
collection from scratch: one very low-poly skinned mesh ("birds") holding BIRD_COUNT birds in a ring around the
world origin, on an armature ("birdsRig") with a root bone for the bodies and one bone per wing, and a looping
"Flap" action (each bird flapping at its own phase).

The model is exported to assets/models/birds/birds.glb (MODEL_PATHS in dcl_export.py). In-world, src/birds keeps it
at a fixed height above the colossus and spins the whole ring around its vertical axis, so the birds only need to
face along the ring here: they fly counter-clockwise seen from above.
Seen only from far away, so each bird is a handful of triangles; wings and tail are double-sided geometry, because
the Explorer culls back faces.
"""

import math
import random

import bmesh
import bpy
from mathutils import Matrix, Vector

SEED = 3
COLLECTION = "birds"
MESH = "birds"
RIG = "birdsRig"
ACTION = "Flap"
MATERIAL = "birdDark"
COLOUR = (0.045, 0.04, 0.035, 1.0)

BIRD_COUNT = 8
# Laid out to read as a crown over the colossus's head (about 14 m across) at a glance: evenly spaced on one
# radius, alternately a little higher and lower like a crown's points.
RING_RADIUS = 18.0  # metres; the colossus starts 24 m from the scene's north edge, so keep radius + wingspan inside
RADIUS_JITTER = 0.0
ANGLE_JITTER = 0.0  # fraction of the spacing between birds
CROWN_ZIGZAG = 0.8  # metres above / below the ring's height, alternating bird by bird
HEIGHT_JITTER = 0.0
BANK_DEG = 12.0  # into the turn
SCALE = 1.0  # 1 = about 5 m wingspan

FLAP_FRAMES = 30  # one wingbeat, at 24 fps
FLAP_AMPLITUDE_DEG = 30.0
FLAP_BIAS_DEG = 5.0  # wings held a little above level on average

# One bird in its own frame: forward +Y, up +Z, wings along X. Right wing only; the left one is mirrored.
BODY = [(0, 1.0, 0.05), (0, -0.6, 0), (-0.18, 0.2, 0), (0.18, 0.2, 0), (0, 0.2, 0.15), (0, 0.2, -0.12)]
BODY_FACES = [(0, 3, 4), (0, 4, 2), (0, 5, 3), (0, 2, 5), (1, 4, 3), (1, 2, 4), (1, 3, 5), (1, 5, 2)]
TAIL = [(-0.35, -0.95, 0), (0.35, -0.95, 0), (0, -0.4, 0)]
WING = [(0.15, 0.35, 0), (0.15, -0.1, 0), (1.3, -0.35, 0), (1.3, 0.3, 0), (2.5, -0.2, 0)]
WING_FACES = [(0, 1, 2, 3), (3, 2, 4)]
SHOULDER = Vector((0.15, 0.1, 0))
WING_TIP = Vector((2.5, 0.1, 0))


def clear_collection():
    col = bpy.data.collections.get(COLLECTION)
    if col is None:
        col = bpy.data.collections.new(COLLECTION)
        bpy.context.scene.collection.children.link(col)
    for ob in list(col.objects):
        data = ob.data
        bpy.data.objects.remove(ob)
        if data is not None and data.users == 0:
            if isinstance(data, bpy.types.Mesh):
                bpy.data.meshes.remove(data)
            elif isinstance(data, bpy.types.Armature):
                bpy.data.armatures.remove(data)
    # Leftover datablocks of an earlier run would push the new ones to "birds.001" and so on.
    for store, name in ((bpy.data.meshes, MESH), (bpy.data.armatures, RIG), (bpy.data.actions, ACTION)):
        old = store.get(name)
        if old:
            store.remove(old)
    return col


def bird_matrices(rng):
    """World matrix of each bird: on the ring, facing counter-clockwise (seen from above), banked into the turn."""
    out = []
    for i in range(BIRD_COUNT):
        a = (i + rng.uniform(-ANGLE_JITTER, ANGLE_JITTER)) * math.tau / BIRD_COUNT
        r = RING_RADIUS + rng.uniform(-RADIUS_JITTER, RADIUS_JITTER)
        z = (CROWN_ZIGZAG if i % 2 == 0 else -CROWN_ZIGZAG) + rng.uniform(-HEIGHT_JITTER, HEIGHT_JITTER)
        pos = Vector((math.cos(a) * r, math.sin(a) * r, z))
        heading = a + math.pi / 2  # tangent, counter-clockwise
        yaw = Matrix.Rotation(heading - math.pi / 2, 4, "Z")  # bird +Y -> tangent
        bank = Matrix.Rotation(-math.radians(BANK_DEG), 4, "Y")  # left (inner) wing down
        out.append(Matrix.Translation(pos) @ yaw @ bank @ Matrix.Scale(SCALE, 4))
    return out


def double_sided(verts, faces, offset):
    """Faces plus a reversed copy on their own vertices (a copy sharing vertices is merged away by validation)."""
    vs = list(verts) + list(verts)
    n = len(verts)
    fs = [tuple(offset + i for i in f) for f in faces]
    fs += [tuple(offset + n + i for i in reversed(f)) for f in faces]
    return vs, fs


def build():
    rng = random.Random(SEED)
    col = clear_collection()
    mats = bird_matrices(rng)

    verts, faces, groups = [], [], []  # groups[i] = vertex-group name per vertex

    body_faces = []  # indices of the closed body solids

    def add(local_verts, local_faces, m, group, two_sided):
        base = len(verts)
        if not two_sided:
            body_faces.extend(range(len(faces), len(faces) + len(local_faces)))
        if two_sided:
            vs, fs = double_sided(local_verts, local_faces, base)
        else:
            vs, fs = list(local_verts), [tuple(base + i for i in f) for f in local_faces]
        verts.extend(m @ Vector(v) for v in vs)
        faces.extend(fs)
        groups.extend([group] * len(vs))

    mirror = Matrix.Scale(-1, 4, (1, 0, 0))
    for b, m in enumerate(mats):
        add(BODY, BODY_FACES, m, "root", False)
        add(TAIL, [(0, 1, 2)], m, "root", True)
        add(WING, WING_FACES, m, f"wing.{b}.R", True)
        add([mirror @ Vector(v) for v in WING], WING_FACES, m, f"wing.{b}.L", True)

    me = bpy.data.meshes.new(MESH)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    # The body is a closed solid: point its faces outward. The two-sided parts already face both ways.
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.faces.ensure_lookup_table()
    bmesh.ops.recalc_face_normals(bm, faces=[bm.faces[i] for i in body_faces])
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = False

    mat = bpy.data.materials.get(MATERIAL) or bpy.data.materials.new(MATERIAL)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = COLOUR
    bsdf.inputs["Roughness"].default_value = 1.0
    mat.diffuse_color = COLOUR
    me.materials.append(mat)

    # Armature: a root for the bodies, one bone per wing from shoulder to tip, its Z axis along the bird's up.
    arm = bpy.data.armatures.new(RIG)
    rig = bpy.data.objects.new(RIG, arm)
    col.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    for o in bpy.context.view_layer.objects:
        o.select_set(o == rig)
    bpy.ops.object.mode_set(mode="EDIT")
    root = arm.edit_bones.new("root")
    root.head, root.tail = (0, 0, 0), (0, 0, 2)
    for b, m in enumerate(mats):
        up = (m.to_3x3() @ Vector((0, 0, 1))).normalized()
        for side, sx in (("R", 1), ("L", -1)):
            eb = arm.edit_bones.new(f"wing.{b}.{side}")
            eb.head = m @ Vector((SHOULDER.x * sx, SHOULDER.y, SHOULDER.z))
            eb.tail = m @ Vector((WING_TIP.x * sx, WING_TIP.y, WING_TIP.z))
            eb.align_roll(up)
            eb.parent = root
    bpy.ops.object.mode_set(mode="OBJECT")

    ob = bpy.data.objects.new(MESH, me)
    col.objects.link(ob)
    for name in sorted(set(groups)):
        ob.vertex_groups.new(name=name)
    for i, g in enumerate(groups):
        ob.vertex_groups[g].add([i], 1.0, "REPLACE")
    ob.parent = rig
    mod = ob.modifiers.new("Armature", "ARMATURE")
    mod.object = rig

    # Flap: each wing bone swings about its own X axis (positive raises the wing on both sides).
    action = bpy.data.actions.new(ACTION)
    action.use_frame_range = True
    action.frame_start, action.frame_end = 1, 1 + FLAP_FRAMES
    action.use_cyclic = True
    rig.animation_data_create().action = action
    for b in range(BIRD_COUNT):
        phase = rng.uniform(0, math.tau)
        for side in ("R", "L"):
            pb = rig.pose.bones[f"wing.{b}.{side}"]
            pb.rotation_mode = "XYZ"
            for f in range(FLAP_FRAMES + 1):
                angle = FLAP_BIAS_DEG + FLAP_AMPLITUDE_DEG * math.sin(math.tau * f / FLAP_FRAMES + phase)
                pb.rotation_euler = (math.radians(angle), 0, 0)
                pb.keyframe_insert("rotation_euler", index=0, frame=1 + f)
            pb.rotation_euler = (0, 0, 0)
    return {"birds": BIRD_COUNT, "triangles": sum(len(f) - 2 for f in faces), "bones": len(arm.bones)}


if __name__ == "__main__":
    print(build())
