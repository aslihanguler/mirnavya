# Kedi kulaklı evin 3B sürümü: modeller, çizer, piksele indirger.
# blender -b --factory-startup -P tools/blender/ev_blender.py -- <çıktı klasörü>
import bpy, sys, os, math, random, json, base64
import numpy as np
from mathutils import Vector, Matrix, Euler

OUT = sys.argv[sys.argv.index('--') + 1]
W, H, SS = 108, 108, 8
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def lin(h):
    h = h.lstrip('#')
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))

R = dict(
    yaprak=['#274f46', '#35694c', '#4d8852', '#73ab59', '#a3cf6d'], sarmasik=['#2c5a48', '#3f7a4e', '#5f9c55', '#8cbf63'],
    kiremit=['#7c3636', '#a94c3a', '#cd6a3e', '#e68b4a', '#f5b064'], siva=['#b89584', '#d9bd9c', '#efdcb9', '#faf0d6'],
    ahsap=['#4c2f33', '#6e4438', '#936043', '#b98253', '#d9a66c'], mavi=['#264a5c', '#336775', '#478a8f', '#6bb0a9'],
    tas=['#6b6474', '#8a828c', '#aaa2a2', '#c8c0b6', '#e2dccd'],
    cam=['#7ab8d8', '#8ccbe8', '#d8f2fc'], ek=['#38243a', '#f4b0a8', '#c9707a', '#5f7f9c', '#ffd25e', '#e4536a', '#fff3e0', '#e98ab0', '#4a4358', '#efae3e', '#5c2f3a'])
MAT = {}
def mat(h, glow=0.0):
    k = (h, glow)
    if k not in MAT:
        m = bpy.data.materials.new(h); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*lin(h), 1); b.inputs['Roughness'].default_value = 1
        b.inputs['Specular IOR Level'].default_value = 0
        if glow: b.inputs['Emission Color'].default_value = (*lin(h), 1); b.inputs['Emission Strength'].default_value = glow
        MAT[k] = m
    return MAT[k]

def mesh(verts, faces, m, M=Matrix()):
    me = bpy.data.meshes.new('m'); me.from_pydata([M @ Vector(v) for v in verts], [], faces); me.update()
    o = bpy.data.objects.new('o', me); me.materials.append(m); sc.collection.objects.link(o); return o

def box(c, s, m, rot=(0, 0, 0)):
    x, y, z = [v / 2 for v in s]
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return mesh(v, f, m, Matrix.Translation(c) @ Euler(rot).to_matrix().to_4x4())

def prism(pts, y0, y1, m):
    """x-z düzleminde çokgen, y boyunca kalınlık"""
    n = len(pts); v = [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts]
    return mesh(v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], m)

def disk(c, r, y0, y1, m, n=20):
    return prism([(c[0] + math.cos(a) * r, c[1] + math.sin(a) * r) for a in [i / n * math.tau for i in range(n)]][::-1], y0, y1, m)

def ball(c, r, m, sub=1):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('b', me); me.materials.append(m); o.location = c; o.scale = r if isinstance(r, tuple) else (r, r, r)
    o.rotation_euler = [random.random() * 6 for _ in range(3)]; sc.collection.objects.link(o); return o

pick = random.choice
ON = -22  # ön duvarın y'si

# ——— duvar, temel, iskelet ———
box((0, 0, 20.5), (58, 44, 41), mat(R['siva'][3]))
for x in range(-28, 30, 5):
    for k in range(2):
        s = 4.4 + random.random()
        box((x + (k % 2) * 2.2, ON - 0.6, 1.7 + k * 3.4), (s, 2.4 + random.random(), 3), mat(pick(R['tas'][1:4])), (0, random.uniform(-.08, .08), 0))
for x in (-28.6, 28.6): box((x, ON - 0.5, 20.5), (3, 2.4, 41), mat(R['ahsap'][2]))
box((0, ON - 0.5, 38), (58, 2.2, 2.6), mat(R['ahsap'][2]))
for x, z in ((23, 13), (20.5, 15), (24.5, 16), (-25, 34), (-23, 36)): box((x, ON - 0.3, z), (3.6, 1, 1.8), mat('#c96f52'))

# ——— çatı: her kiremit ayrı parça ———
def egri(t):  # saçaktan (t=0) mahyaya (t=1): y, z, yarı genişlik
    return -31 + 27 * t, 41 + 33 * (0.72 * t + 0.28 * t * t), 38 - 16 * (1 - (1 - t) ** 1.35)
SIRA = 13
prev = [egri(i / 24) for i in range(25)]
v, f = [], []
for y, z, w in prev: v += [(-w + 1, y, z - 1.6), (w - 1, y, z - 1.6)]
for i in range(24): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
n = len(v); v += [(-19, 6, 74), (19, 6, 74), (-37, 31, 40), (37, 31, 40), (-37, -30, 38), (37, -30, 38)]
f += [(48, 49, n + 1, n), (n, n + 1, n + 3, n + 2)]
mesh(v, f, mat(R['kiremit'][0]))
prism([(-37, 38), (37, 38), (20, 72), (-20, 72)], -2, 24, mat(R['kiremit'][1]))
for r in range(SIRA):
    t = (r + 0.3) / SIRA
    y, z, w = egri(t); y2, z2, _ = egri(min(1, t + 0.05))
    egim = math.atan2(z2 - z, y2 - y)
    adet = int(2 * w / 5.6)
    for i in range(-1, adet + 1):
        x = -w + (i + 0.5 + (r % 2) * 0.5) * 2 * w / adet
        if abs(x) > w - 1: continue
        h = random.random(); ton = 2 + (-1 if h < 0.2 else 1 if h > 0.72 else 0)
        alin = t > 0.68 and (abs(x) < 3 or abs(abs(x) - 9) < 2.6)
        yanak = abs(x) > 24 and r in (3, 6)
        if alin or yanak: ton = 1
        c = R['kiremit'][ton]
        if (x > 24 or x < -28) and r < 4 and random.random() < 0.4: c = pick(R['sarmasik'][1:3])
        box((x, y - 0.6, z + 0.4 + random.random() * 0.5), (2 * w / adet - 0.6, 5.6, 1.7), mat(c), (egim - 0.17, 0, random.uniform(-.06, .06)))
box((0, -31.5, 39.6), (76, 1.6, 2.6), mat(R['ahsap'][1]))
for x in range(-17, 18, 5): box((x, -4, 75), (4.6, 5, 2.4), mat(R['kiremit'][3 if x % 2 else 4]))

# ——— kulaklar ———
for s in (-1, 1):
    d = [(s * 24, 62), (s * 25.5, 99), (s * 5, 73)]
    if s < 0: d = d[::-1]
    prism(d, -10, -2, mat(R['kiremit'][2]))
    ic = [(s * 22.4, 66), (s * 23.4, 90), (s * 10.5, 73.5)]
    if s < 0: ic = ic[::-1]
    prism(ic, -10.8, -9, mat('#c9707a'))
    ic = [(s * 21.4, 68), (s * 22.2, 85), (s * 13, 73)]
    if s < 0: ic = ic[::-1]
    prism(ic, -11.4, -9, mat('#f4b0a8'))

# ——— göz pencereleri ———
for s in (-1, 1):
    cx, cz = s * 13.5, 55
    disk((cx, cz), 7.9, -26.5, -14, mat(R['kiremit'][1])); disk((cx, cz), 7.4, -27, -20, mat(R['ahsap'][1])); disk((cx, cz), 6.7, -28, -20, mat(R['ahsap'][4]))
    disk((cx, cz), 5.6, -29, -20, mat('#8ccbe8', 0.25)); box((cx, -29.4, cz), (1.3, 0.8, 11.4), mat(R['ahsap'][1]))
    ball((cx - 2.6, -29.2, cz + 2.4), (1.3, .4, 1.3), mat('#d8f2fc', 0.6))
prism([(-2.8, 49.5), (0, 46), (2.8, 49.5)], -30.5, -20, mat('#f4a3a4'))

# ——— kapı ———
kem = lambda w, h: [(-w, 0), (w, 0)] + [(math.cos(a) * w, h + math.sin(a) * w) for a in [i / 10 * math.pi for i in range(11)]]
prism(kem(10, 21), ON - 2, ON + 1, mat(R['tas'][2])); prism(kem(7.6, 21), ON - 2.6, ON + 1, mat(R['mavi'][1]))
for x in (-5.4, -1.8, 1.8, 5.4): box((x, ON - 2.9, 12 + (2 if abs(x) < 3 else 0)), (2.6, .8, 26), mat(R['mavi'][2]))
for z in (7, 20): box((-5.6, ON - 3.4, z), (4.6, .6, 1.2), mat('#4a4358'))
ball((5, ON - 3.6, 14), 1, mat('#ffd25e'))
box((0, ON - 3.2, 5.4), (8, 1, 10.6), mat(R['ahsap'][0])); box((0, ON - 3.8, 5), (6, .8, 9), mat(R['ahsap'][3])); box((0, ON - 4.4, 5), (2.2, .4, 2), mat('#38243a'))
for s in (-1, 1): disk((s * .95, 23.6), 1.5, ON - 3.6, ON - 2, mat('#8ccbe8', .2))
prism([(-2.3, 23.2), (0, 20.4), (2.3, 23.2)], ON - 3.6, ON - 2, mat('#8ccbe8', .2))
box((0, ON - 4, .8), (22, 7, 1.8), mat(R['tas'][3])); box((0, ON - 6.5, 0), (26, 5, 1), mat(R['tas'][1]))


# ——— pencereler ———
def pencere(cx, kepenk):
    box((cx, ON - 0.6, 22), (15, 2.4, 19), mat(R['ahsap'][1])); box((cx, ON - 1.4, 22), (13, 2.4, 17), mat('#fff3e0'))
    box((cx, ON - 1.9, 22), (11, 2.4, 15), mat('#8ccbe8', .25))
    for d in (-3.5, 2): box((cx + d, ON - 3.2, 23), (1.2, .2, 9), mat('#d8f2fc', .4), (0, .5, 0))
    box((cx, ON - 3, 22), (1.2, 1, 15), mat('#fff3e0')); box((cx, ON - 3, 22.6), (11, 1, 1.2), mat('#fff3e0'))
    if kepenk:
        for s in (-1, 1):
            box((cx + s * 9.4, ON - 1.4, 22), (4, 2, 18), mat(R['mavi'][2]))
            for z in range(15, 30, 3): box((cx + s * 9.4, ON - 2.6, z), (2.6, .8, 1), mat(R['mavi'][1]))
    box((cx, ON - 4, 10.6), (17, 5, 4), mat(R['ahsap'][3]))
    for i in range(16):
        ball((cx - 8 + i * 1.07, ON - 4 - random.random() * 2, 13.4 + random.random() * 1.6), 1.5, mat(pick(R['sarmasik'][1:])))
    for i in range(7): ball((cx - 7.4 + i * 2.5, ON - 6.2, 14.4 + (i % 2) * 1.6), 1.25, mat(['#e4536a', '#ffd25e', '#fff3e0', '#e98ab0'][i % 4]))
pencere(-18.5, True); pencere(19.5, False)
ball((-21.4, ON - 4, 18), (3, .6, 3.4), mat('#38243a')).rotation_euler = (0, 0, 0)
for s in (-1, 1): prism([(-21.4 + s * 1.7 - 1.1, 20), (-21.4 + s * 1.7 + 1.1, 20), (-21.4 + s * 2.2, 23.6)], ON - 4.6, ON - 3.4, mat('#38243a'))
for s in (-1, 1): ball((-21.4 + s * 1.4, ON - 4.9, 18.6), (.95, .5, .95), mat('#ffd25e', 1)).rotation_euler = (0, 0, 0)

# ——— baca ———
for r in range(24):
    z = r * 3.6 + 1.8; w = 8 if z < 24 else 5.2
    for i in range(-2, 3):
        x = -39 + i * 3.6 + (r % 2) * 1.8
        if abs(x + 39) > w: continue
        box((x, -14 - random.random() * .8, z), (3.5, 10, 3.3), mat(pick(R['tas'][1:4])), (0, random.uniform(-.06, .06), 0))
box((-39, -14, 43), (9.4, 8, 86), mat(R['tas'][0])); box((-39, -14, 12), (15, 8, 24), mat(R['tas'][0]))
box((-39, -14, 88), (14, 13, 2.6), mat(R['tas'][3])); box((-39, -14, 92), (8, 7, 6), mat(R['kiremit'][1]))

# ——— odunluk ———
box((39, -8, 11), (16, 12, 22), mat(R['ahsap'][0]))
for r in range(5):
    for c in range(4):
        disk((33.4 + c * 4 - (r % 2) * 2, 2.6 + r * 4), 2, -17 - random.random(), -8, mat(R['ahsap'][1]), 10)
        disk((33.4 + c * 4 - (r % 2) * 2, 2.6 + r * 4), 1.4, -18.2, -8, mat(pick(['#d9a66c', '#c8935c', '#e3b87e'])), 8)
box((46.6, -17, 11), (2, 2, 22), mat(R['ahsap'][2]))
for i in range(5): box((31 + i * 4.2, -12, 27.6 - i * 1.3), (4, 17, 1.8), mat(R['ahsap'][3 + i % 2]), (0.12, .3, 0))

# ——— sarmaşık ———
for (x, z, r, k) in [(31, 3, 5, 26), (28, 11, 4, 20), (31, 19, 4.4, 22), (28, 28, 4.4, 22), (32, 36, 5.4, 26), (25, 38, 4, 14), (35, 43, 4, 14)]:
    for i in range(k):
        a, d = random.random() * 6.28, math.sqrt(random.random()) * r
        yy = ON - 3 - random.random() * 2 - (8 if z > 33 else 0)
        ball((x + math.cos(a) * d, yy, z + math.sin(a) * d), 1.3 + random.random() * .8, mat(pick(R['sarmasik'])))
    for i in range(2): ball((x + random.uniform(-r, r) * .7, ON - 6.5 - (8 if z > 33 else 0), z + random.uniform(-r, r) * .7), 1, mat(pick(['#fff3e0', '#f7b9d0'])))

# ——— balık rüzgâr gülü ———
box((0, -4, 82), (1.4, 1.4, 14), mat('#4a4358')); ball((-1.4, -4.6, 90), (5.6, 1, 2.5), mat('#5f7f9c'), 2).rotation_euler = (0, 0, 0)
prism([(3, 90), (8, 94), (6.6, 90), (8, 86)], -5.2, -4, mat('#5f7f9c')); 

# ——— ışık ve kamera ———
g = bpy.data.lights.new('g', 'SUN'); g.energy = 3.0; g.angle = 0.06; g.color = (1, .95, .86)
go = bpy.data.objects.new('g', g); go.rotation_euler = Vector((-.62, -.62, 1)).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(go)
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.60, .62, .84, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55; sc.world = w
EGIM = math.radians(27)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(W, H); cam.clip_end = 1000
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
# ekranda taban çizgisi alttan 4 piksel yukarıda dursun
hedef = Vector((0, ON, 0)) + Vector((0, math.sin(EGIM), math.cos(EGIM))) * (H / 2 - 6)
co.location = hedef + Vector((0, -math.cos(EGIM), math.sin(EGIM))) * 300; co.rotation_euler = (math.pi / 2 - EGIM, 0, 0)

sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3
sc.render.resolution_x, sc.render.resolution_y = W * SS, H * SS; sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.filepath = os.path.join(OUT, 'ev-3b.png'); bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'ev.blend'))

# ikinci çizim: ışıksız, her malzeme kendi düz renginde (hangi pikselin hangi malzeme olduğunu verir)
for (h, _), m in MAT.items():
    nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin(h), 1); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
sc.cycles.samples = 1; sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 0.01; sc.cycles.max_bounces = 0
sc.render.filepath = os.path.join(OUT, 'ev-malzeme.png'); bpy.ops.render.render(write_still=True)

# ——— piksele indirgeme: malzeme + ışık → rampadaki ton → hücrede baskın renk → kontur ———
def oku(ad):
    im = bpy.data.images.load(os.path.join(OUT, ad)); return np.array(im.pixels[:], dtype=np.float32).reshape(H * SS, W * SS, 4)[::-1]
isik, malz = oku('ev-3b.png'), oku('ev-malzeme.png')
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
karis = lambda h, k, t: '#%02x%02x%02x' % tuple(int(round(v * 255)) for v in rgb(h) * (1 - t) + rgb(k) * t)
RAMPA = [[karis(r[0], '#2a1a34', .45)] + r for k, r in R.items() if k not in ('ek', 'cam')]
yer = {h: (n, j) for n, r in enumerate(RAMPA) for j, h in enumerate(r) if j}
for h, _ in MAT:
    if h not in yer:
        RAMPA.append([karis(h, '#2a1a34', .55), karis(h, '#4a2a50', .28), h, karis(h, '#fff6e0', .3)]); yer[h] = (len(RAMPA) - 1, 2)
sabit = {'#8ccbe8', '#d8f2fc', '#ffd25e', '#38243a'}  # cam ve göz: ışıktan etkilenmez, gece aydınlatması bu tonları tanır
renk = [h for h in yer]; MR = np.array([rgb(h) for h in renk])
lum = lambda c: (np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) * [.2126, .7152, .0722]).sum(-1)
mi = np.stack([((malz[..., :3] - p) ** 2).sum(-1) for p in MR], -1).argmin(-1)
s = lum(isik[..., :3]) / np.maximum(lum(MR)[mi], .004)
kay = np.where(s > .98, 1, np.where(s > .52, 0, np.where(s > .3, -1, -2)))
pal, no = [], {}
def ekle(h):
    if h not in no: no[h] = len(pal); pal.append(h)
    return no[h]
tablo = np.array([[ekle(h if h in sabit else RAMPA[yer[h][0]][max(0, min(len(RAMPA[yer[h][0]]) - 1, yer[h][1] + k))]) for k in (-2, -1, 0, 1)] for h in renk])
hi = tablo[mi, kay + 2]; P = np.array([rgb(h) for h in pal]); PL = lum(P)
hucre = lambda q: q.reshape(H, SS, W, SS).transpose(0, 2, 1, 3).reshape(H, W, -1)
hc, ac = hucre(hi), hucre(malz[..., 3] > .5); dolu = ac.mean(-1) > .5
idx = np.zeros((H, W), int)
for y in range(H):
    for x in range(W):
        if not dolu[y, x]: continue
        q = hc[y, x][ac[y, x]]; m = np.bincount(q).argmax()
        koyu = q[PL[q] < PL[m] * .55]  # ince derz ve gölge çizgileri kaybolmasın
        idx[y, x] = np.bincount(koyu).argmax() if len(koyu) > .3 * len(q) else m
for y in range(1, H - 1):
    for x in range(1, W - 1):
        if not dolu[y, x]: continue
        n = [idx[y + j, x + i] for j, i in ((0, 1), (0, -1), (1, 0), (-1, 0)) if dolu[y + j, x + i]]
        if idx[y, x] not in n and len(n) == 4 and max(n.count(k) for k in n) == 4: idx[y, x] = n[0]
out = np.zeros((H, W, 4), np.uint8); out[..., :3] = np.round(P[idx] * 255); out[..., 3] = dolu * 255
for y in range(H):
    for x in range(W):
        if dolu[y, x]: continue
        g = lambda i, j: 0 <= y + j < H and 0 <= x + i < W and dolu[y + j, x + i]
        r, a, u, l = g(1, 0), g(0, 1), g(0, -1), g(-1, 0)
        if r or a or u or l: out[y, x] = ([0x5a, 0x40, 0x50] if (r or a) and not (l or u) else [0x38, 0x24, 0x3a]) + [255]
json.dump(dict(w=W, h=H, data=base64.b64encode(out.tobytes()).decode()), open(os.path.join(OUT, 'ev-blender.json'), 'w'))
print('TAMAM', out[..., 3].any(1).nonzero()[0][[0, -1]], out[..., 3].any(0).nonzero()[0][[0, -1]], len(pal), 'renk')
