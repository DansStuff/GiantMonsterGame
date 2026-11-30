"""Generate the jagged rock ring around the arena in blender/stages/start/sandstorm.blend.

Run it from the Scripting tab (open this file and Run Script) or through the Blender MCP. It rebuilds the
"arenaRocks" collection from scratch on each run: one joined, low-poly mesh with the "arenaRock" material
(a lighter copy of the sandstone slab texture, saved as assets/models/stages/start/arenaRock.png).

Layout:
  - The rocks follow the boundary of "_areahelper" (the playable area's rough outline), in LAYERS rows:
    the outer row sits on the outline, each further row is set inward and staggered between the outer rocks.
  - Height grows with distance from the arena centre (Blender's origin, the middle of the scene), around half the
    colossus's height (~96 m standing).
  - Every rock leans 1-5 degrees away from the centre.
  - The rocks have no collision. Keep the player off them with hand-made "_collider" meshes; this script only
    rebuilds the "arenaRocks" object and leaves anything else in the collection alone.
  - Rocks stay inside the scene (x +-96, y +-120 in Blender; geometry outside the parcels is clipped in-world): a rock
    crossing the edge is first made thinner across the outline, then moved in. The helper is wider than the scene on
    the long sides (x +-116) so the inner row lands near the edge, clear of the colossus's head in its final Death
    pose (it rests at Blender x 70-84, y -50..-36). Widen it further if rocks crowd the play area again.
  - Rocks are kept clear of the colossus's start position (DCL z 216, Blender y -96) and the spawn / sandstorm (Blender y +100).
Change SEED for a different arrangement.
"""

import math
import os
import random

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

SEED = 7
COLLECTION = "arenaRocks"
OBJECT = "arenaRocks"
MATERIAL = "arenaRock"
TEXTURE_SOURCE = "sandstoneSlab.png"  # in the same folder as TEXTURE_FILE
TEXTURE_FILE = "arenaRock.png"
TEXTURE_LIGHTEN = 0.22  # 0 = the slab's colour, 1 = white
TEXTURE_DESATURATE = 0.15
UV_METRES_PER_TILE = 7.0

OUTLINE = "_areahelper"
SCENE_HALF = (96.0, 120.0)  # Blender x, y half-extents of the 192 x 240 m scene
EDGE_MARGIN = 0.4

COLOSSUS_HEIGHT = 96.0
HEIGHT_AT_REF = COLOSSUS_HEIGHT * 0.5
REF_DISTANCE = 105.0  # rocks this far from the centre are HEIGHT_AT_REF tall
HEIGHT_EXPONENT = 1.1
HEIGHT_MIN, HEIGHT_MAX = 28.0, 66.0
HALF_WIDTH = 0.27  # along the outline, x height
HALF_DEPTH = 0.17  # across the outline, x height
SINK = 2.5  # metres below the ground, so the lean never lifts the base out of the sand

LAYERS = [  # (inward offset from the outline in metres, spacing factor, size jitter)
    (0.0, 0.9, 0.3),
    (16.0, 1.15, 0.3),
]
LEAN_DEG = (1.0, 5.0)
SKIP_CHANCE = 0.1  # occasional gaps in a row, so the skyline is not a solid wall
MIN_DEPTH_FACTOR = 0.35  # how thin a rock may get (of its depth) to fit between the outline and the scene edge

# Keep-out zones in Blender coordinates.
COLOSSUS_BOX = ((-36.0, -125.0), (36.0, -64.0))  # its start position, body and arms
SPAWN = (Vector((0.0, 100.0)), 15.0)  # spawn point + sandstorm (10 m) + slab


def outline_loop():
    ob = bpy.data.objects[OUTLINE]
    me = ob.data
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.edges.ensure_lookup_table()
    edges = [e for e in bm.edges if len(e.link_faces) == 1]
    nbrs = {}
    for e in edges:
        a, b = e.verts[0].index, e.verts[1].index
        nbrs.setdefault(a, []).append(b)
        nbrs.setdefault(b, []).append(a)
    start = next(iter(nbrs))
    loop, prev, cur = [start], None, start
    while True:
        nxt = [n for n in nbrs[cur] if n != prev][0]
        if nxt == start:
            break
        loop.append(nxt)
        prev, cur = cur, nxt
    mw = ob.matrix_world
    bm.verts.ensure_lookup_table()
    pts = [(mw @ bm.verts[i].co).to_2d() for i in loop]
    bm.free()
    return pts


class Polyline:
    def __init__(self, pts):
        self.pts = pts + [pts[0]]
        self.cum = [0.0]
        for a, b in zip(self.pts, self.pts[1:]):
            self.cum.append(self.cum[-1] + (b - a).length)
        self.length = self.cum[-1]

    def sample(self, s):
        s %= self.length
        for i in range(len(self.pts) - 1):
            if self.cum[i + 1] >= s:
                a, b = self.pts[i], self.pts[i + 1]
                seg = self.cum[i + 1] - self.cum[i]
                t = (s - self.cum[i]) / seg if seg else 0.0
                p = a.lerp(b, t)
                # Smooth the normal over a few metres so tiny segments do not swing it.
                d = self.point(s + 4.0) - self.point(s - 4.0)
                n = Vector((d.y, -d.x)).normalized()
                if n.dot(p) < 0:
                    n = -n
                return p, n
        return self.pts[0], self.pts[0].normalized()

    def point(self, s):
        s %= self.length
        for i in range(len(self.pts) - 1):
            if self.cum[i + 1] >= s:
                seg = self.cum[i + 1] - self.cum[i]
                t = (s - self.cum[i]) / seg if seg else 0.0
                return self.pts[i].lerp(self.pts[i + 1], t)
        return self.pts[0]


def height_at(dist, rng, jitter):
    h = HEIGHT_AT_REF * (dist / REF_DISTANCE) ** HEIGHT_EXPONENT
    h *= 1.0 + rng.uniform(-jitter, jitter)
    return max(HEIGHT_MIN, min(HEIGHT_MAX, h))


def rock_verts_faces(rng, h, half_w, half_d):
    """A jagged, tapering shard in a frame where +x is across the outline (outward), +y along it, base at z 0."""
    sides = rng.randint(5, 7)
    rings = [(-SINK, 1.0), (h * 0.3, 0.85), (h * 0.6, 0.62), (h * 0.84, 0.38)]
    verts, faces = [], []
    base_rot = rng.uniform(0, math.tau)
    for k, (z, r) in enumerate(rings):
        twist = rng.uniform(-0.25, 0.25)
        cx = rng.uniform(-0.08, 0.08) * half_d * k
        cy = rng.uniform(-0.12, 0.12) * half_w * k
        for j in range(sides):
            a = base_rot + twist + (j + rng.uniform(-0.3, 0.3)) * math.tau / sides
            rr = r * rng.uniform(0.82, 1.15)
            zz = z if k == 0 else z + rng.uniform(-0.08, 0.08) * h
            if k == len(rings) - 1:
                zz += rng.uniform(0.0, 0.12) * h  # jagged crown
            verts.append((cx + math.cos(a) * half_d * rr, cy + math.sin(a) * half_w * rr, zz))
    for k in range(len(rings) - 1):
        for j in range(sides):
            a, b = k * sides + j, k * sides + (j + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    apex = len(verts)
    verts.append((rng.uniform(-0.15, 0.15) * half_d, rng.uniform(-0.3, 0.3) * half_w, h))
    top = (len(rings) - 1) * sides
    for j in range(sides):
        faces.append((top + j, top + (j + 1) % sides, apex))
    return verts, faces


def lean_matrix(radial, deg):
    k = Vector((-radial.y, radial.x, 0.0))  # z x radial: tilts +z towards the radial direction
    return Matrix.Rotation(math.radians(deg), 4, k)


def world_verts(verts, normal, pos, lean):
    yaw = math.atan2(normal.y, normal.x)
    m = Matrix.Translation((pos.x, pos.y, 0.0)) @ lean @ Matrix.Rotation(yaw, 4, "Z")
    return [m @ Vector(v) for v in verts]


def squash_to_fit(vs, normal):
    """Keep the rock inside the scene: first thin it across the outline (towards its inner side, so the face players
    see stays put), down to MIN_DEPTH_FACTOR of its depth, and only then shift it inward."""
    n = Vector((normal.x, normal.y, 0.0))
    inner = min(v.dot(n) for v in vs)
    f = 1.0
    while True:
        squashed = [v - n * ((v.dot(n) - inner) * (1.0 - f)) for v in vs]
        shift = fit_inside(squashed)
        if shift.length == 0.0 or f <= MIN_DEPTH_FACTOR:
            return [v + shift for v in squashed], shift
        f = max(MIN_DEPTH_FACTOR, f - 0.05)


def fit_inside(vs):
    """The shift in x/y that brings all of the rock inside the scene."""
    hx, hy = SCENE_HALF[0] - EDGE_MARGIN, SCENE_HALF[1] - EDGE_MARGIN
    xs, ys = [v.x for v in vs], [v.y for v in vs]
    dx = -max(0.0, max(xs) - hx) + max(0.0, -hx - min(xs))
    dy = -max(0.0, max(ys) - hy) + max(0.0, -hy - min(ys))
    return Vector((dx, dy, 0.0))


def blocked(vs):
    ground = [v for v in vs if v.z <= 1.0] or vs
    (x0, y0), (x1, y1) = COLOSSUS_BOX
    for v in vs:
        if x0 <= v.x <= x1 and y0 <= v.y <= y1:
            return True
    c, r = SPAWN
    return any((v.to_2d() - c).length < r for v in ground)


def make_texture(folder):
    src = bpy.data.images.load(os.path.join(folder, TEXTURE_SOURCE), check_existing=True)
    w, h = src.size
    px = np.array(src.pixels[:], dtype=np.float32).reshape(-1, 4)
    rgb = px[:, :3]
    grey = rgb.mean(axis=1, keepdims=True)
    rgb = rgb + (grey - rgb) * TEXTURE_DESATURATE
    rgb = rgb + (1.0 - rgb) * TEXTURE_LIGHTEN
    px[:, :3] = rgb
    name = TEXTURE_FILE
    img = bpy.data.images.get(name)
    if img and tuple(img.size) != (w, h):
        bpy.data.images.remove(img)
        img = None
    if img is None:
        img = bpy.data.images.new(name, w, h, alpha=False)
    img.pixels[:] = px.ravel().tolist()
    img.filepath_raw = os.path.join(folder, TEXTURE_FILE)
    img.file_format = "PNG"
    img.save()
    img.filepath = img.filepath_raw
    return img


def make_material(img):
    mat = bpy.data.materials.get(MATERIAL) or bpy.data.materials.new(MATERIAL)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    bsdf.inputs["Roughness"].default_value = 0.95
    bsdf.inputs["Metallic"].default_value = 0.0
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    out.location, bsdf.location, tex.location = (300, 0), (0, 0), (-350, 0)
    return mat


def box_uvs(bm):
    uv = bm.loops.layers.uv.verify()
    s = 1.0 / UV_METRES_PER_TILE
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for loop in f.loops:
            co = loop.vert.co
            if ax == 2:
                loop[uv].uv = (co.x * s, co.y * s)
            elif ax == 0:
                loop[uv].uv = (co.y * s * (1 if n.x > 0 else -1), co.z * s)
            else:
                loop[uv].uv = (co.x * s * (-1 if n.y > 0 else 1), co.z * s)


def build():
    rng = random.Random(SEED)
    line = Polyline(outline_loop())

    all_v, all_f = [], []
    placed = []  # (layer, height, distance)
    for li, (inset, spacing, jitter) in enumerate(LAYERS):
        # Each row starts half a rock along, so it fills the gaps of the row outside it.
        s = (li * 0.5) * 2 * HALF_WIDTH * HEIGHT_AT_REF * spacing
        end = s + line.length
        while s < end:
            p, n = line.sample(s)
            centre = p - n * inset
            h = height_at(centre.length, rng, jitter)
            half_w = HALF_WIDTH * h * rng.uniform(0.85, 1.15)
            half_d = HALF_DEPTH * h * rng.uniform(0.85, 1.15)
            verts, faces = rock_verts_faces(rng, h, half_w, half_d)
            radial = centre.normalized()
            lean = lean_matrix(radial, rng.uniform(*LEAN_DEG))
            vs = world_verts(verts, n, centre, lean)
            vs, shift = squash_to_fit(vs, n)
            if not blocked(vs) and rng.random() > SKIP_CHANCE:
                base = len(all_v)
                all_v += vs
                all_f += [tuple(base + i for i in f) for f in faces]
                placed.append((li, round(h, 1), round((centre + shift.to_2d()).length, 1)))
            s += 2 * half_w * spacing
    return all_v, all_f, placed, line


def main():
    folder = os.path.join(bpy.path.abspath("//"), "..", "..", "..", "assets", "models", "stages", "start")
    folder = os.path.normpath(folder)

    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.context.view_layer.update()  # so the outline's matrix_world reflects any just-made transform change

    col = bpy.data.collections.get(COLLECTION)
    if col is None:
        col = bpy.data.collections.new(COLLECTION)
        bpy.context.scene.collection.children.link(col)
    # Only the rocks are rebuilt; anything else in the collection (the hand-made wall colliders) is left alone.
    old = col.objects.get(OBJECT)
    if old:
        me = old.data
        bpy.data.objects.remove(old)
        if me and me.users == 0:
            bpy.data.meshes.remove(me)

    verts, faces, placed, _line = build()
    me = bpy.data.meshes.new(OBJECT)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    box_uvs(bm)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = False

    img = make_texture(folder)
    me.materials.append(make_material(img))
    ob = bpy.data.objects.new(OBJECT, me)
    col.objects.link(ob)

    xs = [v.x for v in verts]
    ys = [v.y for v in verts]
    zs = [v.z for v in verts]
    return {
        "rocks": len(placed),
        "per_layer": [sum(1 for p in placed if p[0] == i) for i in range(len(LAYERS))],
        "heights": [min(p[1] for p in placed), max(p[1] for p in placed)],
        "triangles": sum(len(f) - 2 for f in faces),
        "bounds": [[min(xs), min(ys), min(zs)], [max(xs), max(ys), max(zs)]],
        "texture": os.path.join(folder, TEXTURE_FILE),
    }


if __name__ == "__main__":
    print(main())
