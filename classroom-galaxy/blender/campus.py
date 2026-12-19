# Blender 5.x 无界面运行：
#   blender --background --factory-startup --python campus.py -- <输出目录>
# 依据 c+d 设计中心公开的平面 / 剖面图，对宝鸡市渭滨第一学校建模（单位：米）
# 输出：campus.glb（课件使用）+ campus.blend（可在 Blender 中打开继续编辑）
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)

# ------------------------------------------------------------------ 材质（四时山色：灰色基底 + 雪白、花青、绛红、茶褐）
PAL = {
    'gray':   (0.20, 0.21, 0.23, 1), 'dark': (0.12, 0.12, 0.13, 1),
    'white':  (0.86, 0.86, 0.84, 1), 'blue': (0.20, 0.36, 0.66, 1),
    'pink':   (0.86, 0.50, 0.56, 1), 'red':  (0.62, 0.20, 0.22, 1),
    'brown':  (0.30, 0.24, 0.22, 1), 'frame': (0.10, 0.10, 0.11, 1),
    'glass':  (0.20, 0.26, 0.32, 1), 'rail': (0.70, 0.80, 0.85, 1),
    'roof':   (0.30, 0.31, 0.32, 1), 'orange': (0.80, 0.45, 0.20, 1),
    'step':   (0.55, 0.55, 0.55, 1), 'light': (1.0, 0.9, 0.7, 1),
    'wood':   (0.62, 0.45, 0.30, 1), 'steel': (0.55, 0.57, 0.60, 1),
    'board':  (0.10, 0.18, 0.14, 1), 'screen': (1, 1, 1, 1),
    'floor':  (0.72, 0.70, 0.66, 1), 'wall': (0.92, 0.91, 0.88, 1),
    'paper':  (0.95, 0.95, 0.92, 1), 'bookA': (0.25, 0.45, 0.75, 1),
    'bookB':  (0.85, 0.55, 0.25, 1), 'leaf': (0.25, 0.38, 0.22, 1),
    'trunk':  (0.35, 0.30, 0.26, 1), 'cave': (0.86, 0.42, 0.46, 1),
    'caveb':  (0.26, 0.48, 0.80, 1),
}
MATS = {}
def mat(name):
    if name not in MATS:
        m = bpy.data.materials.new(name); m.use_nodes = True; m.diffuse_color = PAL[name]
        b = m.node_tree.nodes.get('Principled BSDF')
        b.inputs['Base Color'].default_value = PAL[name]
        b.inputs['Roughness'].default_value = 0.2 if name in ('glass', 'rail') else 0.8
        MATS[name] = m
    return MATS[name]

# ------------------------------------------------------------------ 几何累加器：每个对象一个 bmesh，按材质分槽
class Acc:
    def __init__(s, name):
        s.name = name; s.bm = bmesh.new(); s.slots = []
        s.col = s.bm.loops.layers.color.new('Col')
    def slot(s, m):
        if m not in s.slots: s.slots.append(m)
        return s.slots.index(m)
    def face(s, pts, m, c=(1, 1, 1, 1)):
        vs = [s.bm.verts.new(p) for p in pts]
        f = s.bm.faces.new(vs); f.material_index = s.slot(m)
        for l in f.loops: l[s.col] = c
        return f
    def box(s, c, size, m, rot=0.0, col=(1, 1, 1, 1)):
        hx, hy, hz = size[0] / 2, size[1] / 2, size[2] / 2
        R = Matrix.Rotation(rot, 3, 'Z')
        P = [Vector(c) + R @ Vector((x, y, z)) for x in (-hx, hx) for y in (-hy, hy) for z in (-hz, hz)]
        for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
            s.face([P[i] for i in q], m, col)
    def prism(s, poly, z0, z1, m, top=True, bottom=False, topm=None):
        n = len(poly)
        for i in range(n):
            a, b = poly[i], poly[(i + 1) % n]
            s.face([(a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1), (a[0], a[1], z1)], m)
        if top: s.face([(p[0], p[1], z1) for p in poly], topm or m)
        if bottom: s.face([(p[0], p[1], z0) for p in reversed(poly)], m)
    def cyl(s, c, r, h, m, seg=16, r2=None, col=(1, 1, 1, 1)):
        r2 = r if r2 is None else r2
        cx, cy, cz = c
        for i in range(seg):
            a0, a1 = 2 * math.pi * i / seg, 2 * math.pi * (i + 1) / seg
            p = lambda a, rr, z: (cx + rr * math.cos(a), cy + rr * math.sin(a), z)
            s.face([p(a0, r, cz), p(a1, r, cz), p(a1, r2, cz + h), p(a0, r2, cz + h)], m, col)
        s.face([(cx + r2 * math.cos(2 * math.pi * i / seg), cy + r2 * math.sin(2 * math.pi * i / seg), cz + h) for i in range(seg)], m, col)
    def done(s, coll=None):
        me = bpy.data.meshes.new(s.name)
        bmesh.ops.remove_doubles(s.bm, verts=s.bm.verts, dist=0.0005)
        bmesh.ops.recalc_face_normals(s.bm, faces=s.bm.faces)
        s.bm.to_mesh(me); s.bm.free()
        # 只有窗户保留顶点色（R = 每扇窗的随机值，课件着色器据此逐窗点亮）
        if s.name != 'Windows' and 'Col' in me.color_attributes: me.color_attributes.remove(me.color_attributes['Col'])
        if 'Col' in me.color_attributes:
            ca = me.color_attributes
            ca.active_color_name = 'Col'; ca.default_color_name = 'Col'
            try: ca.render_color_index = ca.active_color_index
            except Exception: pass
        for m in s.slots: me.materials.append(mat(m))
        ob = bpy.data.objects.new(s.name, me)
        (coll or bpy.context.scene.collection).objects.link(ob)
        return ob

# ------------------------------------------------------------------ 校园（平面图像素 → 米，约 0.2 m/px）
S = 0.2
def P(px, py): return ((px - 480) * S, -(py - 280) * S)
def poly(*pts): return [P(*p) for p in pts]
FH = 3.9  # 层高

def ccw(pl):
    a = sum(pl[i][0] * pl[(i + 1) % len(pl)][1] - pl[(i + 1) % len(pl)][0] * pl[i][1] for i in range(len(pl)))
    return pl if a > 0 else list(reversed(pl))

campus = Acc('Campus'); glass = Acc('Windows'); rails = Acc('Rails')

def windows(pl, z0, z1, style, skip=()):
    """沿多边形每条边布置窗：grid 白墙方窗 / fins 竖向百叶窄窗 / band 底层通长玻璃 / punch 深洞窗"""
    n = len(pl)
    for i in range(n):
        if i in skip: continue
        a, b = Vector((*pl[i], 0)), Vector((*pl[(i + 1) % n], 0))
        e = b - a; L = e.length
        if L < 4: continue
        t = e.normalized(); nrm = Vector((t.y, -t.x, 0))  # 逆时针 → 外法线
        floors = max(1, round((z1 - z0) / FH))
        fh = (z1 - z0) / floors
        if style == 'band':
            sp, w, h, fin = 7.8, 7.0, fh * 0.62, 0.5
        elif style == 'fins':
            sp, w, h, fin = 1.5, 0.9, fh * 0.70, 0.45
        elif style == 'punch':
            sp, w, h, fin = 3.0, 1.9, fh * 0.55, 0.3
        else:
            sp, w, h, fin = 3.6, 2.2, fh * 0.58, 0.18
        k = max(1, int((L - 1.2) // sp))
        off = (L - k * sp) / 2 + sp / 2
        for f in range(floors):
            zb = z0 + f * fh + fh * 0.22; zt = zb + h
            for j in range(k):
                c = a + t * (off + j * sp)
                rnd = random.random()
                col = (rnd, f / 8.0, random.random(), 1)
                p0 = c - t * (w / 2) + nrm * 0.04; p1 = c + t * (w / 2) + nrm * 0.04
                glass.face([(p0.x, p0.y, zb), (p1.x, p1.y, zb), (p1.x, p1.y, zt), (p0.x, p0.y, zt)], 'glass', col)
                for side in (-1, 1):
                    q = c + t * (side * (w / 2 + 0.06)) + nrm * (fin / 2)
                    campus.box((q.x, q.y, (zb + zt) / 2), (0.12, fin, h + 0.12), 'frame', rot=math.atan2(t.y, t.x))
                q = c + nrm * (fin / 2)
                campus.box((q.x, q.y, zb - 0.06), (w + 0.24, fin, 0.12), 'frame', rot=math.atan2(t.y, t.x))
                if style in ('band', 'grid'):
                    campus.box((q.x, q.y, zt + 0.06), (w + 0.24, fin, 0.12), 'frame', rot=math.atan2(t.y, t.x))
            if style in ('band', 'grid'):
                q = (a + b) / 2 + nrm * 0.08
                campus.box((q.x, q.y, z0 + (f + 1) * fh - 0.05), (L, 0.16, 0.1), 'frame' if style == 'band' else 'white', rot=math.atan2(t.y, t.x))

def rail(pl, z, skip=()):
    n = len(pl)
    for i in range(n):
        if i in skip: continue
        a, b = Vector((*pl[i], z)), Vector((*pl[(i + 1) % n], z))
        e = b - a; L = e.length; t = e.normalized(); nrm = Vector((t.y, -t.x, 0))
        a2 = a - nrm * 0.15; b2 = b - nrm * 0.15
        rails.face([(a2.x, a2.y, z), (b2.x, b2.y, z), (b2.x, b2.y, z + 1.1), (a2.x, a2.y, z + 1.1)], 'rail')
        c = (a2 + b2) / 2
        campus.box((c.x, c.y, z + 1.12), (L, 0.08, 0.06), 'steel', rot=math.atan2(t.y, t.x))

def mass(pl, f0, f1, m, style, skip=(), topm='roof', railing=True):
    pl = ccw(pl)
    z0, z1 = f0 * FH, f1 * FH
    campus.prism(pl, z0, z1, m, top=True, topm=topm)
    if style: windows(pl, z0, z1, style, skip)
    if railing: rail(pl, z1, skip)
    return pl

# —— 北楼（中学部）：一层通长、逐层退台成"山"（山型剖面）
mass(poly((340, 40), (790, 40), (790, 215), (340, 215)), 0, 1, 'gray', 'band')
mass(poly((345, 44), (790, 44), (790, 208), (345, 208)), 1, 2, 'pink', 'punch')
mass(poly((355, 40), (800, 40), (800, 172), (355, 172)), 2, 3, 'white', 'grid')
mass(poly((372, 34), (818, 34), (818, 150), (372, 150)), 3, 5, 'brown', 'fins')
# 体育馆
mass(poly((45, 35), (340, 35), (340, 160), (45, 160)), 0, 2.6, 'white', 'grid', railing=False)
mass(poly((45, 160), (340, 160), (340, 215), (45, 215)), 0, 1, 'gray', 'band')
# 西端面向操场的大台阶（兼作看台）
for i in range(14):
    campus.box((P(45 - 70, 0)[0] + i * 1.0 + 0.5, P(0, 125)[1], i * 0.55 / 2), (1.0, 18, i * 0.55 + 0.01), 'step')
campus.box((P(45, 0)[0] - 1.5, P(0, 125)[1], 7.7 / 2), (3, 18, 7.7), 'gray')

# —— 东侧斜楼（图书馆 + 教师办公）
def diag(x0top, x1top, x0bot, x1bot, ytop, ybot):
    return poly((x0top, ytop), (x1top, ytop), (x1bot, ybot), (x0bot, ybot))
mass(diag(790, 875, 690, 760, 40, 430), 0, 1, 'gray', 'band', skip=(0,))
mass(diag(795, 870, 695, 755, 44, 426), 1, 3, 'white', 'grid', skip=(0,))
mass(diag(805, 868, 705, 752, 40, 420), 3, 5, 'brown', 'fins', skip=(0,))
campus.box((*P(842, 60), 5 * FH + 1.5), (10, 10, 3), 'brown')

# —— 南楼（小学部）
mass(poly((440, 345), (745, 345), (745, 470), (440, 470)), 0, 1, 'dark', 'band')
mass(poly((445, 350), (640, 350), (640, 465), (445, 465)), 1, 2, 'blue', 'punch')
mass(poly((640, 350), (742, 350), (742, 465), (640, 465)), 1, 4, 'pink', 'punch')
mass(poly((450, 352), (640, 352), (640, 440), (450, 440)), 2, 4, 'white', 'grid')
mass(poly((452, 355), (560, 355), (560, 420), (452, 420)), 4, 4.9, 'brown', 'fins')

# —— 西南楼（报告厅 + 校史展厅）
mass(poly((110, 520), (135, 400), (300, 340), (420, 345), (405, 520)), 0, 1, 'gray', 'band')
mass(poly((140, 515), (160, 405), (300, 350), (410, 352), (398, 515)), 1, 2.4, 'white', 'grid')
mass(poly((300, 350), (410, 352), (405, 430), (300, 430)), 2.4, 3.4, 'red', 'punch')

# 连廊、门厅雨棚
campus.box((*P(700, 300), 7.0), (10, 26, 0.5), 'white', rot=math.radians(-68))
campus.box((*P(560, 480), 4.2), (36, 6, 0.4), 'white')
for i in range(5):
    campus.box((*P(500 + i * 30, 492), 2.0), (0.4, 0.4, 4.0), 'gray')
# 楼梯间"洞穴"的天窗：北楼粉色、南楼蓝色
campus.cyl((*P(600, 95), 5 * FH), 2.6, 1.2, 'pink', seg=20)
campus.cyl((*P(520, 395), 4 * FH), 2.6, 1.2, 'blue', seg=20)
# 屋面设备
for (x, y, f) in [(450, 80, 5), (520, 110, 5), (680, 70, 5), (760, 110, 5), (500, 380, 4), (600, 400, 4)]:
    campus.box((*P(x, y), f * FH + 0.6), (4, 3, 1.2), 'steel')
# 校门与围墙
campus.box((*P(560, 560), 1.2), (70, 0.4, 2.4), 'gray')
campus.box((*P(500, 555), 3.0), (2, 2, 6), 'orange')
campus.box((*P(620, 555), 3.0), (2, 2, 6), 'orange')

campus.done(); glass.done(); rails.done()

# ------------------------------------------------------------------ 钻天杨（一棵，课件里实例化）
def poplar():
    t = Acc('Tree')
    t.cyl((0, 0, 0), 0.18, 3.0, 'trunk', seg=6, r2=0.12)
    ret = bmesh.ops.create_icosphere(t.bm, subdivisions=2, radius=1.0)
    vs = ret['verts']
    for v in vs:
        n = v.co.normalized()
        v.co = Vector((n.x * 1.6, n.y * 1.6, n.z * 5.2)) * (0.85 + random.random() * 0.3) + Vector((0, 0, 7.2))
    for f in {f for v in vs for f in v.link_faces}:
        f.material_index = t.slot('leaf')
        for l in f.loops: l[t.col] = (1, 1, 1, 1)
    return t.done()
poplar()

# ------------------------------------------------------------------ 八六班教室（9.0 × 7.8 × 3.6）
room = Acc('Room'); W, D, H = 9.0, 7.8, 3.6
room.face([(-W/2, -D/2, 0), (W/2, -D/2, 0), (W/2, D/2, 0), (-W/2, D/2, 0)], 'floor')
room.face([(-W/2, -D/2, H), (-W/2, D/2, H), (W/2, D/2, H), (W/2, -D/2, H)], 'wall')
room.face([(-W/2, D/2, 0), (W/2, D/2, 0), (W/2, D/2, H), (-W/2, D/2, H)], 'wall')
room.face([(W/2, -D/2, 0), (-W/2, -D/2, 0), (-W/2, -D/2, H), (W/2, -D/2, H)], 'wall')
room.face([(W/2, D/2, 0), (W/2, -D/2, 0), (W/2, -D/2, H), (W/2, D/2, H)], 'wall')
room.face([(-W/2, -D/2, 0), (-W/2, D/2, 0), (-W/2, D/2, 0.9), (-W/2, -D/2, 0.9)], 'wall')
room.face([(-W/2, -D/2, 3.0), (-W/2, D/2, 3.0), (-W/2, D/2, H), (-W/2, -D/2, H)], 'wall')
wins = [(-3.2, -1.2), (-0.6, 1.4), (2.0, 3.4)]
edges = [-D/2] + [v for w in wins for v in w] + [D/2]
for i in range(0, len(edges), 2):
    y0, y1 = edges[i], edges[i+1]
    if y1 - y0 > 0.01:
        room.face([(-W/2, y0, 0.9), (-W/2, y1, 0.9), (-W/2, y1, 3.0), (-W/2, y0, 3.0)], 'wall')
for (y0, y1) in wins:
    room.face([(-W/2 - 0.02, y1, 0.9), (-W/2 - 0.02, y0, 0.9), (-W/2 - 0.02, y0, 3.0), (-W/2 - 0.02, y1, 3.0)], 'glass')
    for yy in (y0, (y0 + y1) / 2, y1):
        room.box((-W/2, yy, 1.95), (0.12, 0.06, 2.1), 'frame')
    room.box((-W/2 + 0.12, (y0 + y1) / 2, 0.92), (0.3, y1 - y0, 0.05), 'white')
    room.box((-W/2, (y0 + y1) / 2, 1.9), (0.1, y1 - y0, 0.05), 'frame')
for (c, sz) in [((0, D/2 - 0.01, 0.06), (W, 0.02, 0.12)), ((0, -D/2 + 0.01, 0.06), (W, 0.02, 0.12)), ((W/2 - 0.01, 0, 0.06), (0.02, D, 0.12))]:
    room.box(c, sz, 'dark')
# 前墙：讲台、黑板、白板一体机
room.box((0, D/2 - 1.0, 0.1), (5.0, 1.6, 0.2), 'wood')
room.box((0, D/2 - 0.02, 1.95), (6.6, 0.06, 1.4), 'frame')
room.box((-2.3, D/2 - 0.05, 1.95), (1.9, 0.02, 1.25), 'board')
room.box((2.3, D/2 - 0.05, 1.95), (1.9, 0.02, 1.25), 'board')
room.box((0, D/2 - 0.08, 1.9), (2.6, 0.08, 1.55), 'frame')
room.box((1.1, D/2 - 1.2, 0.2 + 0.5), (0.9, 0.55, 1.0), 'wood')
room.box((1.1, D/2 - 1.2, 1.22), (1.0, 0.6, 0.04), 'wood')
# 后墙：黑板报
room.box((0, -D/2 + 0.03, 1.9), (5.4, 0.04, 1.5), 'board')
room.box((0, -D/2 + 0.02, 1.9), (5.6, 0.03, 1.7), 'wood')
# 右墙：前后门
for yd in (D/2 - 1.3, -D/2 + 1.0):
    room.box((W/2 - 0.03, yd, 1.05), (0.06, 1.0, 2.1), 'wood')
    room.box((W/2 - 0.04, yd + 0.2, 1.5), (0.02, 0.3, 0.5), 'glass')
for i in range(6):
    room.box((W/2 - 0.25, -D/2 + 1.9 + i * 0.62, 0.55), (0.45, 0.58, 1.1), 'wood' if i % 2 else 'white')
for x in (-2.6, 0, 2.6):
    for y in (-2.2, 0.4, 2.6):
        room.box((x, y, H - 0.08), (0.25, 1.3, 0.06), 'light')
for x in (-1.5, 1.5):
    room.box((x, D/2 - 2.0, H - 0.25), (0.6, 0.6, 0.12), 'steel')
room.done()
screen = Acc('Screen')
screen.face([(-1.25, D/2 - 0.125, 1.18), (1.25, D/2 - 0.125, 1.18), (1.25, D/2 - 0.125, 2.62), (-1.25, D/2 - 0.125, 2.62)], 'screen')
screen.done()

# 单人课桌：桌面 0.6×0.4，高 0.76，钢架 + 书斗
desk = Acc('Desk')
desk.box((0, 0, 0.75), (0.62, 0.42, 0.03), 'wood')
desk.box((0, 0.02, 0.64), (0.56, 0.34, 0.015), 'steel')
desk.box((0, -0.16, 0.69), (0.56, 0.015, 0.11), 'steel')
for sx in (-1, 1):
    desk.box((sx * 0.27, 0.02, 0.69), (0.015, 0.34, 0.11), 'steel')
    for sy in (-1, 1):
        desk.box((sx * 0.27, sy * 0.15, 0.37), (0.03, 0.03, 0.74), 'steel')
    desk.box((sx * 0.27, 0, 0.08), (0.03, 0.36, 0.03), 'steel')
desk.box((0, 0.15, 0.25), (0.54, 0.02, 0.03), 'steel')
desk.done()
chair = Acc('Chair')
chair.box((0, 0, 0.44), (0.38, 0.36, 0.025), 'wood')
chair.box((0, -0.17, 0.72), (0.36, 0.02, 0.2), 'wood')
for sx in (-1, 1):
    for sy in (-1, 1):
        chair.box((sx * 0.16, sy * 0.15, 0.22), (0.025, 0.025, 0.44), 'steel')
    chair.box((sx * 0.16, -0.165, 0.62), (0.022, 0.022, 0.4), 'steel')
chair.done()
book = Acc('Books')
for i, (c, h) in enumerate([('bookA', 0.025), ('bookB', 0.018), ('white', 0.03)]):
    z = sum([0.025, 0.018, 0.03][:i])
    book.box((random.uniform(-0.01, 0.01), 0, z + h / 2), (0.19, 0.26, h), c, rot=random.uniform(-0.08, 0.08))
book.done()
pap = Acc('Paper')
ret = bmesh.ops.create_icosphere(pap.bm, subdivisions=1, radius=0.035)
for v in ret['verts']:
    v.co *= 0.7 + random.random() * 0.5
for f in pap.bm.faces:
    f.material_index = pap.slot('paper')
    for l in f.loops: l[pap.col] = (1, 1, 1, 1)
pap.done()

# 劳动工具：扫帚、拖把、水桶、簸箕、垃圾桶
br = Acc('Broom'); br.cyl((0, 0, 0.25), 0.013, 1.0, 'steel', seg=8)
br.box((0, 0, 0.17), (0.26, 0.05, 0.1), 'red')
for i in range(13):
    br.box((-0.12 + i * 0.02, 0, 0.06), (0.012, 0.035, 0.13), 'bookB')
br.done()
mp = Acc('Mop'); mp.cyl((0, 0, 0.12), 0.013, 1.15, 'steel', seg=8)
for i in range(18):
    a = i / 18 * 6.283; mp.box((math.cos(a) * 0.05, math.sin(a) * 0.05, 0.07), (0.02, 0.02, 0.16), 'white', rot=a)
mp.done()
bk = Acc('Bucket'); bk.cyl((0, 0, 0), 0.13, 0.3, 'blue', seg=18, r2=0.16)
bk.cyl((0, 0, 0.3), 0.165, 0.015, 'caveb', seg=18); bk.done()
dp = Acc('Dustpan'); dp.box((0, 0, 0.01), (0.28, 0.24, 0.015), 'orange'); dp.box((0, -0.12, 0.06), (0.28, 0.015, 0.11), 'orange')
for sx in (-1, 1): dp.box((sx * 0.14, 0, 0.05), (0.015, 0.24, 0.09), 'orange')
dp.cyl((0, -0.12, 0.1), 0.012, 0.6, 'steel', seg=6); dp.done()
tb = Acc('Bin'); tb.cyl((0, 0, 0), 0.17, 0.42, 'gray', seg=20, r2=0.19); tb.cyl((0, 0, 0.42), 0.2, 0.03, 'dark', seg=20); tb.done()

# ------------------------------------------------------------------ 粉色"洞穴"楼梯（旋转楼梯 + 椭圆天窗）
cave = Acc('Cave'); R0, R1, HT, N = 1.0, 2.6, 15.6, 96
for i in range(N):
    a = i * 0.32; z = i * HT / N
    c = Vector((math.cos(a + 0.16) * (R0 + R1) / 2, math.sin(a + 0.16) * (R0 + R1) / 2, z + 0.08))
    cave.box((c.x, c.y, c.z), (R1 - R0, 0.62, 0.16), 'cave', rot=a + 0.16 + math.pi / 2)
    p0 = Vector((math.cos(a) * R0, math.sin(a) * R0, z)); p1 = Vector((math.cos(a + 0.32) * R0, math.sin(a + 0.32) * R0, z + HT / N))
    cave.face([(p0.x, p0.y, p0.z - 0.3), (p1.x, p1.y, p1.z - 0.3), (p1.x, p1.y, p1.z + 1.05), (p0.x, p0.y, p0.z + 1.05)], 'cave')
seg = 48
for i in range(seg):
    a0, a1 = 2 * math.pi * i / seg, 2 * math.pi * (i + 1) / seg
    for k in range(8):
        z0, z1 = k * 2.2, (k + 1) * 2.2
        q = lambda a, z: (math.cos(a) * R1 * 1.02, math.sin(a) * R1 * 1.02, z)
        cave.face([q(a1, z0), q(a0, z0), q(a0, z1), q(a1, z1)], 'cave')
    if i % 2 == 0:
        cave.box((math.cos(a0) * R1 * 0.99, math.sin(a0) * R1 * 0.99, 8.8), (0.03, 0.03, 17.6), 'rail')
for i in range(seg):
    a0, a1 = 2 * math.pi * i / seg, 2 * math.pi * (i + 1) / seg
    o = lambda a: (math.cos(a) * R1 * 1.02, math.sin(a) * R1 * 1.02, 17.6)
    n = lambda a: (math.cos(a) * 1.2, math.sin(a) * 0.8, 17.6)
    cave.face([o(a0), o(a1), n(a1), n(a0)], 'cave')
cave.done()
sky = Acc('Skylight')
sky.face([(math.cos(2 * math.pi * i / 32) * 1.2, math.sin(2 * math.pi * i / 32) * 0.8, 17.7) for i in range(32)], 'light')
sky.done()

# ------------------------------------------------------------------ 导出
path = os.path.join(OUT, 'campus.glb')
kw = dict(filepath=path, export_format='GLB', use_selection=False, export_apply=True, export_yup=True,
          export_materials='EXPORT', export_texcoords=False, export_normals=True)
try:
    bpy.ops.export_scene.gltf(export_vertex_color='ACTIVE', export_all_vertex_colors=False, **kw)
except TypeError:
    bpy.ops.export_scene.gltf(**kw)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'campus.blend'))
for ob in bpy.data.objects:
    print('OBJ', ob.name, len(ob.data.polygons))
print('SIZE', os.path.getsize(path))
