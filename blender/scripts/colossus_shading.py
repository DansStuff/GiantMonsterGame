"""Shade the colossus's stone by face direction, in blender/stages/start/sandstorm.blend.

The mobile Explorer's lighting is flat enough that the colossus's stone reads as one grey mass. This bakes a little
of the light into its colours instead: faces pointing mostly down get a slightly darker stone, faces pointing mostly
up a slightly lighter one, and the rest keep the original.

All three shades live in one small palette texture (assets/models/colossus/colossusPalette.png, one 64 px swatch
each), used by the one "colossus_stone" material, and each stone face's UVs sit in the middle of its swatch. One
material keeps the colossus at one draw call per body part.

Run it from the Scripting tab (open this file and Run Script) or through the Blender MCP; it can be re-run at any
time (after changing a colour, the factors or the threshold) and rewrites the palette and every stone face's UVs.
Faces on other materials (the power core, the fist ring's dash) are left alone. Face directions are measured with
the rig in its rest pose, so the result does not depend on the frame the file is on.
Then re-export the colossus (Ctrl+Shift+E).
"""

import os

import bpy

COLLECTION = "colossus"
RIG = "rig"
STONE = "colossus_stone"
# Earlier versions used a material per shade; any left over are folded back into STONE and deleted.
LEGACY_SHADES = ("colossus_stone_down", "colossus_stone_up")

STONE_COLOUR = (0.45, 0.42, 0.38)  # linear RGB, as Blender's colour pickers show it
# Tint the stone towards the hue of the arena's sandstone rocks: the rock texture's average colour, scaled to the
# stone's brightness, blended in by TINT_STRENGTH (0 = untinted grey, 1 = the rocks' hue at the stone's brightness).
# Both are compared as stored pixel values, the way the palette is stored (see PALETTE_SRGB).
TINT_SOURCE = os.path.join("..", "stages", "start", "arenaRock.png")  # relative to the palette's folder
TINT_STRENGTH = 0.7
DOWN_FACTOR = 0.8  # colour multiplier for faces pointing mostly down
UP_FACTOR = 1.15  # and for faces pointing mostly up
# A face counts as pointing down (up) when its normal's vertical part is below -THRESHOLD (above THRESHOLD):
# 0.7 is about 45 degrees from straight down (up).
THRESHOLD = 0.7

PALETTE = "colossusPalette.png"  # saved in assets/models/colossus/, beside the exported colossus.glb
SWATCH = 64  # pixels per swatch side; big enough that the smallest mip levels still keep the swatches apart
# Swatch order in the palette (left to right). A fourth, spare swatch repeats the base stone so the width stays a
# power of two.
STONE_SWATCH, DOWN_SWATCH, UP_SWATCH = 0, 1, 2
SWATCHES = 4


# The palette is sRGB-encoded, like any colour texture, and the Explorer decodes it correctly (checked in-world
# 2026-11-30). False stores the linear values and marks the image Non-Color instead; it was a wrong guess at why the
# colossus once rendered near-white, which was really the GLB carrying its texture both embedded and as a separate
# file (dcl_export.py now embeds textures in .glb files only).
PALETTE_SRGB = True


def to_srgb(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def luminance(rgb):
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]


def tinted_stone(folder):
    """STONE_COLOUR moved TINT_STRENGTH of the way towards the tint source's hue, keeping its brightness."""
    if TINT_STRENGTH <= 0:
        return STONE_COLOUR
    src = bpy.data.images.load(os.path.normpath(os.path.join(folder, TINT_SOURCE)), check_existing=True)
    px = src.pixels[:]
    n = len(px) // 4
    avg = [sum(px[i::4]) / n for i in range(3)]
    k = luminance(STONE_COLOUR) / luminance(avg)
    target = [c * k for c in avg]
    return tuple(s + (t - s) * TINT_STRENGTH for s, t in zip(STONE_COLOUR, target))


def palette_colours(stone):
    def scaled(f):
        return tuple(min(1.0, c * f) for c in stone)

    colours = [stone] * SWATCHES
    colours[DOWN_SWATCH] = scaled(DOWN_FACTOR)
    colours[UP_SWATCH] = scaled(UP_FACTOR)
    return colours


def make_palette(folder):
    w, h = SWATCH * SWATCHES, SWATCH
    img = bpy.data.images.get(PALETTE)
    if img and tuple(img.size) != (w, h):
        bpy.data.images.remove(img)
        img = None
    if img is None:
        img = bpy.data.images.new(PALETTE, w, h, alpha=False)
    img.colorspace_settings.name = "sRGB" if PALETTE_SRGB else "Non-Color"
    encode = to_srgb if PALETTE_SRGB else (lambda c: c)
    row = []
    for colour in palette_colours(tinted_stone(folder)):
        row += [*(encode(c) for c in colour), 1.0] * SWATCH
    img.pixels[:] = row * h
    img.filepath_raw = os.path.join(folder, PALETTE)
    img.file_format = "PNG"
    img.save()
    img.filepath = img.filepath_raw
    return img


def set_up_material(img):
    mat = bpy.data.materials[STONE]
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.get("Palette") or nt.nodes.new("ShaderNodeTexImage")
    tex.name = tex.label = "Palette"
    tex.image = img
    tex.interpolation = "Closest"
    tex.location = (bsdf.location.x - 350, bsdf.location.y)
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    mat.diffuse_color = (*img.pixels[:3], 1.0)  # the viewport's Solid mode colour: the base swatch
    return mat


def swatch_uv(i):
    return ((i + 0.5) / SWATCHES, 0.5)


def main():
    folder = os.path.normpath(os.path.join(bpy.path.abspath("//"), "..", "..", "..", "assets", "models", "colossus"))
    stone = set_up_material(make_palette(folder))
    legacy = [bpy.data.materials.get(n) for n in LEGACY_SHADES]
    legacy = [m for m in legacy if m]
    stone_set = {stone, *legacy}

    rig = bpy.data.objects[RIG]
    pose_position = rig.data.pose_position
    rig.data.pose_position = "REST"
    bpy.context.view_layer.update()
    counts = {}
    try:
        for ob in bpy.data.collections[COLLECTION].objects:
            if ob.type != "MESH" or ob.name.startswith("_"):
                continue
            me = ob.data
            mats = list(me.materials)
            if not any(m in stone_set for m in mats):
                continue
            i_stone = mats.index(stone) if stone in mats else None
            if i_stone is None:
                me.materials.append(stone)
                i_stone = len(me.materials) - 1
                mats = list(me.materials)
            uv = me.uv_layers.active or me.uv_layers.new(name="UVMap")
            rot = ob.matrix_world.to_3x3().inverted_safe().transposed()  # normals: inverse transpose (scale-safe)
            n = {STONE_SWATCH: 0, DOWN_SWATCH: 0, UP_SWATCH: 0}
            for poly in me.polygons:
                if mats[poly.material_index] not in stone_set:
                    continue
                poly.material_index = i_stone
                z = (rot @ poly.normal).normalized().z
                swatch = DOWN_SWATCH if z < -THRESHOLD else UP_SWATCH if z > THRESHOLD else STONE_SWATCH
                n[swatch] += 1
                for li in poly.loop_indices:
                    uv.data[li].uv = swatch_uv(swatch)
            # Drop the legacy shade slots (no face uses them now); pop shifts the faces' indices above them down.
            for i in sorted((i for i, m in enumerate(me.materials) if m in legacy), reverse=True):
                me.materials.pop(index=i)
            counts[ob.name] = (n[DOWN_SWATCH], n[UP_SWATCH], len(me.polygons))
    finally:
        rig.data.pose_position = pose_position
        bpy.context.view_layer.update()
    for m in legacy:
        if m.users == 0:
            bpy.data.materials.remove(m)
    return counts


if __name__ == "__main__":
    print(main())
