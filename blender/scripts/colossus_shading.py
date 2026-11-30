"""Shade the colossus's stone by face direction, in blender/stages/start/sandstorm.blend.

The mobile Explorer's lighting is flat enough that the colossus's stone reads as one grey mass. This bakes a little
of the light into the materials instead: faces pointing mostly down get a slightly darker stone, faces pointing
mostly up a slightly lighter one, and the rest keep the original.

Run it from the Scripting tab (open this file and Run Script) or through the Blender MCP; it can be re-run at any
time. It creates or updates the two shades as copies of STONE (so they keep its roughness and other settings) and
re-sorts every face of the colossus's meshes that is on any of the three stone materials. Faces on other materials
(the power core, the fist ring's dash) are left alone. Face directions are measured with the rig in its rest pose,
so the result does not depend on the frame the file is on.
Then re-export the colossus (Ctrl+Shift+E).

Each shade is its own material, so a mesh that uses all three is three draw calls instead of one.
"""

import bpy

COLLECTION = "colossus"
RIG = "rig"
STONE = "colossus_stone"
DOWN = "colossus_stone_down"
UP = "colossus_stone_up"

DOWN_FACTOR = 0.8  # base colour multiplier for faces pointing mostly down
UP_FACTOR = 1.15  # and for faces pointing mostly up
# A face counts as pointing down (up) when its normal's vertical part is below -THRESHOLD (above THRESHOLD):
# 0.7 is about 45 degrees from straight down (up).
THRESHOLD = 0.7


def base_colour(mat):
    bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.use_nodes else None
    if bsdf is None:
        raise RuntimeError(f"Material {mat.name!r} has no Principled BSDF")
    return bsdf, bsdf.inputs["Base Color"]


def shade(stone, name, factor):
    """A copy of the stone with its base colour scaled by factor (created once, then updated in place)."""
    _, stone_colour = base_colour(stone)
    if stone_colour.is_linked:
        raise RuntimeError(f"{stone.name!r} gets its base colour from a node; this script expects a plain colour")
    rgb = [min(1.0, c * factor) for c in stone_colour.default_value[:3]]
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = stone.copy()
        mat.name = name
    _, colour = base_colour(mat)
    colour.default_value = (*rgb, 1.0)
    mat.diffuse_color = (*rgb, 1.0)  # the viewport's Solid mode colour
    return mat


def slot_index(ob, mat):
    for i, slot in enumerate(ob.material_slots):
        if slot.material == mat:
            return i
    ob.data.materials.append(mat)
    return len(ob.material_slots) - 1


def main():
    stone = bpy.data.materials[STONE]
    down = shade(stone, DOWN, DOWN_FACTOR)
    up = shade(stone, UP, UP_FACTOR)
    stone_set = {stone, down, up}

    rig = bpy.data.objects[RIG]
    pose_position = rig.data.pose_position
    rig.data.pose_position = "REST"
    bpy.context.view_layer.update()
    counts = {}
    try:
        for ob in bpy.data.collections[COLLECTION].objects:
            if ob.type != "MESH" or ob.name.startswith("_"):
                continue
            slot_mats = [s.material for s in ob.material_slots]
            if not any(m in stone_set for m in slot_mats):
                continue
            i_stone, i_down, i_up = (slot_index(ob, m) for m in (stone, down, up))
            slot_mats = [s.material for s in ob.material_slots]
            rot = ob.matrix_world.to_3x3().inverted_safe().transposed()  # normals: inverse transpose (scale-safe)
            n_down = n_up = 0
            for poly in ob.data.polygons:
                if slot_mats[poly.material_index] not in stone_set:
                    continue
                z = (rot @ poly.normal).normalized().z
                if z < -THRESHOLD:
                    poly.material_index, n_down = i_down, n_down + 1
                elif z > THRESHOLD:
                    poly.material_index, n_up = i_up, n_up + 1
                else:
                    poly.material_index = i_stone
            # A shade's slot may end up unused on some mesh (no faces pointing that way); the glTF export skips
            # materials no face uses, so it costs nothing.
            counts[ob.name] = (n_down, n_up, len(ob.data.polygons))
    finally:
        rig.data.pose_position = pose_position
        bpy.context.view_layer.update()
    return counts


if __name__ == "__main__":
    print(main())
