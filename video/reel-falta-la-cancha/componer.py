"""Reel «Pelota tenés. Te falta la cancha.» 1080x1920, 24 fps, 120 BPM (12 cuadros = 1 pulso), 540 cuadros.
Uso: REEL_DIR=<carpeta de trabajo> python componer.py toma [todo|"range(a,b)"]. Usa las herramientas del reel anterior."""
import sys, os, json, cv2, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reel-antes-de-todo'))
import componer as B
from componer import W, H, FONDO, TIZA, LIMA, SUAVE, SS, SX, clamp, eo, back, leer, linea, letras, moverb, mover, poner, bl, camara, golpe, salida, final, Granos
D = B.S + '/r2'; R = B.R
TOMAS = dict(pelotas=(0, 60), falta=(60, 48), padel=(108, 36), tenis=(144, 36), futbol=(180, 36), rugby=(216, 36), hockey=(252, 36),
             marca=(288, 36), producto=(324, 84), cierre=(408, 132))
clip = lambda c, i: leer(f'{D}/fr/{c}/{i+1:03d}.jpg')
mate = lambda c, i: leer(f'{D}/mat/{c}/{i:03d}.png', 0)
yy = np.arange(H, dtype=np.float32)[:, None]; xx = np.arange(W, dtype=np.float32)[None]

def entre(a, b, t, extra=None):
    """cuadro intermedio por flujo óptico; `extra` son máscaras que viajan con la misma deformación"""
    if t < .02: return (a, extra[0]) if extra else a
    g = lambda i: cv2.resize((cv2.cvtColor(i, cv2.COLOR_BGR2GRAY) * 255).astype('u1'), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
    d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); A, Z = g(a), g(b)
    F = [cv2.resize(d.calc(p, q, None), (W, H)) * 2 for p, q in ((A, Z), (Z, A))]
    X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    w = lambda i, f, k: cv2.remap(i, X - f[..., 0] * k, Y - f[..., 1] * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    m = lambda p, q: w(p, F[0], t) * (1 - t) + w(q, F[1], 1 - t) * t
    return (m(a, b), m(*extra)) if extra else m(a, b)

def moverb(m, fpos, n=0):
    """desenfoque continuo: posición media del obturador + promedio direccional"""
    a, b = fpos(0), fpos(.6); m = mover(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); kx, ky = int(abs(a[0] - b[0])) | 1, int(abs(a[1] - b[1])) | 1
    return cv2.blur(m, (kx, ky), borderType=cv2.BORDER_CONSTANT) if kx > 1 or ky > 1 else m

_L = {}
def marca_agua(im, a=1.):
    """isotipo oficial, chico, desde el primer cuadro"""
    if not _L:
        L = cv2.imread(f'{R}/img/logo/logo-cespad-512.png', -1).astype(np.float32) / 255; al = L[..., 3]; z = 88 / L.shape[1]
        M = np.float32([[z, 0, 58], [0, z, 262]]); _L['c'] = cv2.warpAffine(cv2.GaussianBlur(L[..., :3] * al[..., None], (0, 0), 2), M, (W, H)); _L['a'] = cv2.warpAffine(cv2.GaussianBlur(al, (0, 0), 2), M, (W, H))
        _L['s'] = bl(_L['a'], 10)
    im = im * (1 - .35 * a * _L['s'][..., None])
    return im * (1 - _L['a'][..., None] * a) + _L['c'] * a

# ---------- pelotas ----------
PEL = dict(padel=(0, 24, 560, 5), tenis=(0, 20, 560, 7), futbol=(0, 18, 660, 6), rugby=(28, 46, 760, 0), hockey=(0, 18, 420, 9))   # desde, hasta, tamaño, giro propio
def sprite(c, i):
    a = cv2.imread(f'{D}/pel/{c}/{i:03d}.png', -1).astype(np.float32) / 255; al = np.clip((a[..., 3] - .2) / .75, 0, 1); al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3))), (0, 0), .8)
    m = cv2.moments(al); return a[..., :3], al, (m['m10'] / m['m00'], m['m01'] / m['m00'])
def pelota(im, c, i, x, y, ang=0., vx=0., e=1., som=True):
    rgb, al, (cx, cy) = sprite(c, i)
    q0 = sprite(c, PEL[c][0])[1]; k = PEL[c][2] / (q0.max(0) > .5).sum() if c != 'rugby' else PEL[c][2] / 420
    M = cv2.getRotationMatrix2D((cx, cy), ang, k * e); M[:, 2] += (x - cx, y - cy)
    o = cv2.warpAffine(rgb, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); a = np.clip(cv2.warpAffine(al, M, (W, H), flags=cv2.INTER_CUBIC), 0, 1)
    o = np.clip(o + .55 * (o - cv2.GaussianBlur(o, (0, 0), 2.2)), 0, 1)
    p = o * a[..., None]; n = int(abs(vx) * .55) | 1
    if n > 3: p = cv2.blur(cv2.blur(p, (n, 1), borderType=cv2.BORDER_CONSTANT), (n // 2 | 1, 1), borderType=cv2.BORDER_CONSTANT); a = cv2.blur(cv2.blur(a, (n, 1), borderType=cv2.BORDER_CONSTANT), (n // 2 | 1, 1), borderType=cv2.BORDER_CONSTANT)
    return im * (1 - a[..., None]) + p
LUZ = dict(padel=(.62, .26, .05), tenis=(.10, .24, .66), futbol=(.14, .46, .16), rugby=(.36, .22, .20), hockey=(.66, .42, .12))
CORTES = [('padel', 0, 18), ('tenis', 18, 28), ('futbol', 28, 38), ('rugby', 38, 48), ('hockey', 48, 60)]
def fondo_luz(col, a=1.):
    r = np.exp(-(((xx - 540) / 620) ** 2 + ((yy - 860) / 640) ** 2)); return FONDO * .75 + r[..., None] * np.float32(col) * .55 * a
def pelotas(f, n, c):
    if 'p' not in c:
        c['p'] = letras('PELOTA', 232, 66, 618, ancho=945, aire=4)[0]; c['t'] = letras('TENÉS', 232, 66, 1306, ancho=945, aire=4)[0]
        c['g'] = [Granos(120, 3, (200, 880), (500, 1200), (-160, 160), (-220, 60), 260, (1.2, 4.2), (.62, .74, .80)), Granos(60, 5, (100, 980), (300, 1300), (-60, 60), (-120, 20), 80, (1.2, 6), (.5, .6, .62))]
    j = next(i for i, (_, a, b) in enumerate(CORTES) if a <= f < b); nom, a, b = CORTES[j]; t = f - a
    col = np.float32(LUZ[nom]); 
    if j and t < 4: col = np.float32(LUZ[CORTES[j-1][0]]) * (1 - (t + 1) / 5) + col * (t + 1) / 5
    im = fondo_luz(col)
    for k, l in enumerate(c['p']):
        q = moverb(l, lambda u, k=k: (0, (1 - back((f + u - 2 - k * .7) / 7, 1.2)) * -420)) * clamp((f - 1 - k * .7) / 2); im = poner(im, q, TIZA)
    for k, l in enumerate(c['t']):
        q = moverb(l, lambda u, k=k: (0, (1 - back((f + u - 15 - k * .7) / 7, 1.2)) * 420)) * clamp((f - 14 - k * .7) / 2); im = poner(im, q, LIMA)
    for g in c['g']: im = g.pintar(im, .15 + f / 24)
    x = lambda i, f: _pos(i, f)
    for i in (j - 1, j, j + 1):
        if not 0 <= i < len(CORTES): continue
        cn, ca, cb = CORTES[i]; px, pv = x(i, f), x(i, f + .5) - x(i, f - .5)
        if abs(px - 540) > 1500: continue
        d, h, _, giro = PEL[cn]; s = d + int(clamp((f - ca + 2) * 1.15, 0, h - d - 1)); fl = 10 * np.sin((f - ca) * .22)
        im = pelota(im, cn, s, px, 868 + fl, -giro * (f - ca), pv, 1 + .05 * (f - ca) / (cb - ca) + (.35 * np.exp(-f / 2.2) if i == 0 else 0))
    return marca_agua(im) * (1 + .25 * np.exp(-f / 2))
def _pos(i, f):
    """barrido: entra frenando, flota y sale acelerando"""
    _, a, b = CORTES[i]; ent = 1.0 if i == 0 else clamp((f - a + 2) / 6); sal = clamp((f - b + 3) / 5)
    return 540 + 1500 * (1 - ent) ** 3 - 1500 * sal ** 2.4 - 26 * clamp((f - a) / (b - a))

# ---------- te falta la cancha ----------
def _cen(): return {int(k): v for k, v in json.load(open(f'{D}/pel/padel/centros.json')).items()}
def _bola(i, cen):
    a = leer(f'{D}/pel/padel/{i:03d}.png', -1)[..., 3]; cx, cy, L = cen[i]; M = np.float32([[1, 0, cx - L / 2], [0, 1, cy - L / 2]])
    return np.clip((cv2.warpAffine(a, M, (W, H)) - .2) / .75, 0, 1)
def falta(f, n, c):
    if 'c' not in c:
        c['c'] = _cen(); c['a'] = linea('TE FALTA', 92, 70, 478, aire=4); c['b'] = letras('LA CANCHA', 210, 66, 720, ancho=945, aire=3)[0]
        t = leer(f'{R}/img/_originales/azul.jpg'); c['tx'] = cv2.resize(t, (1500, 2000), interpolation=cv2.INTER_AREA)
    k = 8 * (f / 21) if f < 21 else 8 + (f - 21) * 27 / 26; i = int(k); im, m = entre(clip('padel', i), clip('padel', i + 1), k - i, (_bola(i, c['c']), _bola(i + 1, c['c'])))
    hz = 1036.; t = clamp((f - 20) / 17); av = hz + (H + 260 - hz) * t ** 2.1                       # el rollo avanza hacia la cámara
    r = 10 + 150 * t ** 1.6; luz = eo((f - 25) / 16)
    osc = fondo_luz(LUZ['padel'], .55 + .25 * np.sin(f * .3) * 0)
    piso = np.clip((av - yy) / 3, 0, 1) * (yy > hz - 6); arriba = np.clip((hz + 2 - yy) / 6, 0, 1)
    A = np.clip(piso * (t > 0) + arriba * luz, 0, 1)
    esc = im * A[..., None] * (.55 + .45 * luz) + osc * (1 - A[..., None])
    if 0 < t < 1:                                                                                  # cilindro de césped con fibra real
        u = (yy - av) / r; dentro = np.clip((1 - np.abs(u)) * r / 2, 0, 1); ang = np.arcsin(np.clip(u, -1, 1))
        ty = ((ang * r * 2.2 - av * 1.4) % 1990).astype(np.float32) @ np.ones((1, W), np.float32); tx = np.ones((H, 1), np.float32) @ ((xx - 540) * (1.5 - .8 * t) + 750).astype(np.float32)
        tex = cv2.remap(c['tx'], tx, ty, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); g = tex.mean(2, keepdims=True); tex = np.clip((g + (tex - g) * .62) * np.float32([.86, .98, .95]) + .02, 0, 1)
        sh = (.30 + 1.05 * np.clip(np.cos(ang + .75), 0, 1)); som = np.exp(-((yy - av - r) / (r * .8)) ** 2) * (yy > av + r)
        esc = esc * (1 - .6 * som[..., None]); esc = esc * (1 - dentro[..., None]) + tex * sh[..., None] * dentro[..., None]
    p = clamp((f + 1) / 5) if f < 5 else 1.
    q = moverb(c['a'], lambda u: ((1 - eo((f + u - 2) / 7)) * -400, 0)) * clamp((f - 1) / 3)
    s = np.zeros((H, W), np.float32)
    for g, l in enumerate(c['b']): s = np.maximum(s, moverb(l, lambda u, g=g: (0, (1 - back((f + u - 13 - g * .6) / 7, 1.2)) * -300)) * clamp((f - 12 - g * .6) / 2))
    esc = esc * (1 - .35 * luz * bl(np.maximum(q, s), 16)[..., None]); esc = poner(esc, q, TIZA); esc = poner(esc, s, LIMA)
    ex = 1500 * (1 - clamp((f + 2) / 7)) ** 3                                                       # entra con el mismo barrido
    bola = im * m[..., None]; mm = m
    if ex > 2:
        v = int(abs(1500 * (1 - clamp((f + 3) / 7)) ** 3 - ex) * .6) | 1; bola = mover(bola, ex); mm = mover(mm, ex)
        if v > 3: bola = cv2.blur(bola, (v, 1), borderType=cv2.BORDER_CONSTANT); mm = cv2.blur(mm, (v, 1), borderType=cv2.BORDER_CONSTANT)
    esc = esc * (1 - mm[..., None]) + bola
    return marca_agua(esc)

# ---------- deportes ----------
def recorte(im, z, cx, cy, li=cv2.INTER_CUBIC):
    if z == 1: return im
    x = np.clip(cx - W / 2 / z, 0, W - W / z); y = np.clip(cy - H / 2 / z, 0, H - H / z)
    return cv2.warpAffine(im, np.float32([[z, 0, -x * z], [0, z, -y * z]]), (W, H), flags=li, borderMode=cv2.BORDER_REPLICATE)
def sin_marcas(im, m):
    """borra logos e inscripciones que la IA dibuja en la ropa oscura y en el palo"""
    Y = im.max(2); sat = Y - im.min(2); el = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); K = el(29); ap = cv2.morphologyEx(Y, cv2.MORPH_OPEN, K)
    bola = cv2.dilate((cv2.morphologyEx(np.where((sat < .22) & (m > .5), Y, 0).astype(np.float32), cv2.MORPH_OPEN, el(61)) > .40).astype('u1'), np.ones((31, 31), 'u1')); s = np.zeros((H, W), np.float32)
    for thr in (.07, .20):                                                                         # dos umbrales: logos tenues y logos pegados a la piel
        cand = ((Y - ap > thr) & (ap < .38) & (m > .6) & (sat < .20)).astype('u1')
        if thr < .1: cand = cv2.morphologyEx(cand, cv2.MORPH_CLOSE, np.ones((5, 5), 'u1'))
        n, lab, st, ce = cv2.connectedComponentsWithStats(cand)
        for q in range(1, n):
            x, y, w, h, ar = st[q]; k = lab[y:y+h, x:x+w] == q; cy, cx = int(ce[q][1]), int(ce[q][0])
            if 15 < ar < 1600 and max(w, h) < 85 and not bola[cy, cx] and (Y - ap)[y:y+h, x:x+w][k].max() > (.16 if ap[cy, cx] < .2 else .34): s[y:y+h, x:x+w][k] = 1
    if not s.any(): return im
    z = cv2.dilate(s, np.ones((13, 13))); rel = cv2.inpaint((np.clip(im, 0, 1) * 255).astype('u1'), (z > 0).astype('u1'), 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
    z = cv2.GaussianBlur(z, (0, 0), 1.5)[..., None]; return im * (1 - z) + rel * z
def solo_pelota(im, m):
    """deja en la máscara sólo la pelota (el jugador del fondo queda detrás de las letras)"""
    b = (m > .5).astype('u1'); e = cv2.morphologyEx(b, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (151, 151))); n, lab, st, _ = cv2.connectedComponentsWithStats(e)
    if n < 2: return m * 0
    k = 1 + np.argmax(st[1:, 4]); return m * cv2.GaussianBlur(cv2.dilate((lab == k).astype(np.float32), np.ones((17, 17))), (0, 0), 3)
# por deporte: tramos (desde, hasta, cuadros, zoom, foco x, foco y), nombre, base, alto, color, velocidad del golpe
DEP = dict(
    padel=dict(tr=[(35, 51, 17, 1.18, 530, 1300), (95, 102, 19, 1.75, 600, 830)], t='PÁDEL', col=TIZA, dx=1),
    tenis=dict(tr=[(11, 45, 36, 1.22, 560, 1330)], t='TENIS', col=TIZA, dx=-1),
    futbol=dict(tr=[(14, 27, 14, 1.5, 395, 1180), (93, 114, 22, 1.23, 560, 1920)], t='FÚTBOL', col=LIMA, dx=1),
    rugby=dict(tr=[(13, 44, 36, 1.46, 385, 1000)], t='RUGBY', col=TIZA, dx=-1),
    hockey=dict(tr=[(41, 50, 10, 1.45, 480, 1230), (95, 120, 26, 1.27, 540, 1920)], t='HOCKEY', col=TIZA, dx=1))
def deporte(nom, f, n, c):
    d = DEP[nom]; a0 = 0; nom = d.get('clip', nom)
    for g, (a, b, q, z, cx, cy) in enumerate(d['tr']):
        if f < a0 + q: break
        a0 += q
    fl = f - a0; k = a + (b - a) * fl / max(1, q - 1); i = int(k + 1e-6); fr = k - i
    def cuad(i):
        im, m = clip(nom, i), mate(nom, i)
        if nom == 'rugby': z = m.copy(); z[:745] = 0; z[:, :620] = 0; im = sin_marcas(im, z)
        if nom in ('futbol', 'hockey') and g == 1:                                                 # sólo ropa y palo: nunca toca la cabeza
            y0 = dict(futbol=350, hockey=700)[nom]; z = m.copy(); z[:y0] = 0; im = np.concatenate([im[:y0], sin_marcas(im, z)[y0:]])
        if g == 0 and nom in ('padel', 'tenis', 'futbol', 'rugby'): m = solo_pelota(im, m)
        if nom == 'futbol' and i >= 110:                                                           # la pelota pateada va siempre adelante
            Y = im.max(2); b = cv2.morphologyEx(((Y > .16) & (im.max(2) - im.min(2) < .2) & (xx < 640) & (yy < 1010)).astype('u1'), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61)))
            cs = sorted(cv2.findContours(b, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
            if cs and cv2.contourArea(cs[-1]) > 20000: z0 = np.zeros((H, W), np.float32); cv2.ellipse(z0, cv2.fitEllipse(cv2.convexHull(cs[-1])), 1., -1, cv2.LINE_AA); m = np.maximum(m, cv2.GaussianBlur(z0, (0, 0), 7))
        if nom == 'rugby':                                                                         # repara la línea y el césped del pique con el pedazo de al lado
            for x0, x1, y0, y1, dx in ((395, 690, 1335, 1490, 330), (440, 640, 1020, 1250, -190)):
                w = np.zeros((H, W), np.float32); w[y0:y1, x0:x1] = 1; w = cv2.GaussianBlur(w, (0, 0), 10) * (1 - np.clip(m * 1.3, 0, 1)); im = im * (1 - w[..., None]) + mover(im, -dx) * w[..., None]
        if nom == 'padel' and g == 1:                                                              # saca la segunda pelota: la cámara está fija
            if 'pl' not in c: c['pl'] = np.median(np.stack([clip('padel', j)[1000:] for j in range(0, 121, 8)]), 0).astype(np.float32)
            w = np.clip((yy - 1046) / 10, 0, 1); w = np.maximum(w, np.clip((yy - 1008) / 8, 0, 1) * np.clip((585 - xx) / 10, 0, 1) * (np.clip(m, 0, 1) * 0 + 1) * (xx > 340)); P = im.copy(); P[1000:] = c['pl']; im = im * (1 - w[..., None]) + P * w[..., None]; m = m * (1 - w)
        return im, m
    im, m = cuad(i)
    if fr > .02: im2, m2 = cuad(i + 1); im, m = entre(im, im2, fr, (m, m2))
    zz = z * (1 + .035 * fl / q) if z > 1 else 1 + .03 * fl / q
    im = recorte(im, zz, cx or 540, cy or 800); m = np.clip(recorte(m, zz, cx or 540, cy or 800, cv2.INTER_LINEAR), 0, 1)
    if zz > 1.5: im = np.clip(im + .5 * (im - cv2.GaussianBlur(im, (0, 0), 2)), 0, 1)
    if 'l' not in c: c['l'] = letras(d['t'], 300, 66, 690, ancho=945, aire=5)[0]
    s = np.zeros((H, W), np.float32)
    pz = 5 if len(c['l']) == 2 else .6
    for j, l in enumerate(c['l']): s = np.maximum(s, moverb(l, lambda u, j=j: (0, (1 - back((f + u - j * pz) / 6, 1.1)) * -430)) * clamp((f + 1 - j * pz) / 2))
    s = s * (1 - m); fondo = im
    col = d.get('col0', d['col']) if g == 0 else d['col']
    im = im * (1 - (.30 if col is not FONDO else 0) * (bl(s, 24) * (1 - m))[..., None]); im = poner(im, s * .985, col)
    if 'col2' in d and len(c['l']) == 2:                                                           # segunda línea en otro color, con más sombra
        s2 = moverb(c['l'][1], lambda u: (0, (1 - back((f + u - pz) / 6, 1.1)) * -430)) * clamp((f + 1 - pz) / 2) * (1 - m); im = im * (1 - .45 * (bl(s, 14) * (1 - np.maximum(s, m)))[..., None]); im = poner(im, s2, d['col2'])
    im = golpe(im, f, .9, .07, .22)
    if a0: 
        if fl < 4: im = camara(im, 1 + .05 * (1 - fl / 4)) * (1 + .10 * (1 - fl / 4))
    return salida(marca_agua(im), f, n, d['dx'])

# ---------- producto y cierre ----------
def producto(f, n, c):
    if 'f' not in c:
        c['f'] = []
        for p in ('azul.jpg', 'verde.jpg', 'terracota.png', 'negro.jpg'):
            t = leer(f'{R}/img/_originales/{p}'); h, w = t.shape[:2]; e = max(1240 / w, 2200 / h); t = cv2.resize(t, None, fx=e, fy=e, interpolation=cv2.INTER_AREA if e < 1 else cv2.INTER_CUBIC); h, w = t.shape[:2]; c['f'].append(t[(h-2200)//2:(h-2200)//2+2200, (w-1240)//2:(w-1240)//2+1240])
        c['l'] = [linea('CANCHAS DE', 116, 70, 600, aire=4), linea('CÉSPED SINTÉTICO', 190, 66, 868, ancho=945), linea('EN TODA LA ARGENTINA', 116, 66, 1020, ancho=945)]
        c['y'] = [np.exp(-(((yy - y) / 200) ** 2)) for y in (600, 780, 970)]
    T = [0, 21, 42, 63]; j = max(i for i, t in enumerate(T) if f >= t)
    def foto(i, f): e = 1 + .09 * (f - T[i] + 4) / 30; M = np.float32([[e, 0, 540 - 620 * e], [0, e, 960 - 1100 * e - 1.6 * (f - T[i])]]); return cv2.warpAffine(c['f'][i], M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    im = foto(j, f); t = clamp((f - T[j] + 1) / 8)
    if j and t < 1:
        x = -460 + eo(t) * 2000 + (H - yy) * .215 - 200; w = np.clip(x - xx + .5, 0, 1); filo = np.clip(x + 26 - xx, 0, 1) * (1 - w); im = foto(j - 1, f) * (1 - w[..., None]) + im * w[..., None]; im = poner(im, filo, LIMA)
    lum = (.80 - .34 * np.exp(-(((yy - 820) / 360) ** 2))); im = im * lum[..., None]
    for l, t0, col, sg in zip(c['l'], (0, 17, 43), (TIZA, LIMA, TIZA), (-1, 1, -1)):
        q = moverb(l, lambda u: ((1 - eo((f + u - t0) / 8)) * sg * 900, 0)) * clamp((f - t0 + 1) / 3); im = im * (1 - .45 * bl(q, 18)[..., None]); im = poner(im, q, col)
    return salida(golpe(marca_agua(im), f, .6), f, n)
def cierre(f, n, c):
    im = B.cierre(f, n, c)
    if 'r' not in c: c['r'] = linea('Te respondemos en menos de 24 h', 34, W / 2, 1264, True, peso=600, p=SS)
    for t0 in (40, 92):                                                                            # brillo que cruza el botón
        t = (f - t0) / 16
        if 0 < t < 1: x = 60 + 1000 * t + (1000 - yy) * .215; im = im + (np.exp(-((xx - x) / 34) ** 2) * (yy > 938) * (yy < 1078) * (im[..., 1] > .55))[..., None] * .35
    t = clamp((f - 58) / 9); im = poner(im, mover(c['r'], 0, 14 * (1 - eo(t))) * t, LIMA)
    return camara(im, 1 + .018 * f / n)

if __name__ == '__main__':
    nom = sys.argv[1]; ini, n = TOMAS[nom]; fs = range(n) if len(sys.argv) < 3 or sys.argv[2] == 'todo' else eval(sys.argv[2])
    os.makedirs(f'{D}/out', exist_ok=True); c = {}
    fn = (lambda f, n, c: deporte(nom, f, n, c)) if nom in DEP else dict(pelotas=pelotas, falta=falta, marca=B.marca, producto=producto, cierre=cierre)[nom]
    kw = dict(cierre=dict(hal=.05, vig=.1, grano=.016), producto=dict(hal=.04, grano=.014), hockey=dict(hal=.04), rugby=dict(hal=.10)).get(nom, {})
    for f in fs:
        im = final(np.asarray(fn(f, n, c), np.float32), 2000 + ini + f, **kw); cv2.imwrite(f'{D}/out/{ini+f:04d}.png', (im * 255 + .5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
