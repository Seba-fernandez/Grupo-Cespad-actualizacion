"""Reel «Recambio de césped» 1080x1920, 24 fps, 576 cuadros. REEL_DIR=... python componer.py toma [todo|"range(a,b)"]
Sin caras: planos de pelota, césped, piernas y espaldas lejanas. Usa las herramientas de ../reel-falta-la-cancha."""
import sys, os, cv2, numpy as np, importlib.util
aqui = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('falta', os.path.join(aqui, '..', 'reel-falta-la-cancha', 'componer.py')); C = importlib.util.module_from_spec(sp); sp.loader.exec_module(C)
W, H, FONDO, TIZA, LIMA = C.W, C.H, C.FONDO, C.TIZA, C.LIMA; clamp, eo, back, leer, bl, poner, moverb = C.clamp, C.eo, C.back, C.leer, C.bl, C.poner, C.moverb
D3 = C.B.S + '/r3'; yy, xx = C.yy, C.xx
TOMAS = dict(pique=(0, 96), fibras=(96, 36), arena=(132, 42), enfrente=(174, 42), recambio=(216, 72), nivel=(288, 36), uniones=(324, 42), control=(366, 48), marca=(414, 36), cierre=(450, 126))

def foto(n, z=1.):
    a = cv2.imread(f'{D3}/{n}.jpg'); return cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
def titulo(c, k, lineas):
    """lineas: (texto, alto, base, ancho, color)"""
    if k not in c: c[k] = [(C.letras(t, a, 66, y, ancho=w, aire=3)[0] if w else C.letras(t, a, 68, y, aire=4)[0], col) for t, a, y, w, col in lineas]
    return c[k]
def escribir(im, T, f, ent=(0, 6), sale=None, tapa=None, sombra=.42):
    """letras que caen a su lugar con rebote corto y desenfoque continuo; `tapa` = lo que pasa por delante"""
    for i, (L, col) in enumerate(T):
        s = np.zeros((H, W), np.float32)
        for j, l in enumerate(L):
            t0 = ent[min(i, len(ent) - 1)] + j * .45
            pos = lambda u: (0, (1 - back((f + u - t0) / 7, 1.1)) * (-380 if i % 2 == 0 else 380) + (0 if sale is None else -1500 * clamp((f + u - sale) / 6) ** 2.2))
            if f < t0 - .5: continue
            s = np.maximum(s, moverb(l, pos) * clamp((f - t0 + 1) / 2))
        if tapa is not None: s = s * (1 - tapa)
        im = poner(im * (1 - sombra * bl(s, 20)[..., None]), s, col)
    return im

# ---------- cancha gastada, misma cámara que la nueva ----------
def gastada(c):
    if 'g' in c: return c['g']
    ref = C.clip('padel', 0); v = foto('vieja'); g = lambda i: cv2.GaussianBlur(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY), (0, 0), 2)
    M = np.float32([[1, 0, 0], [0, 1, 0]]); z = np.zeros((H, W), np.uint8); z[330:640] = 255; z[640:1010, :330] = 255; z[640:1010, 880:] = 255
    _, M = cv2.findTransformECC(g(ref), g(v), M, cv2.MOTION_AFFINE, (3, 200, 1e-6), z, 5)
    v = cv2.warpAffine(v, M, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
    lim = np.mean([C.clip('padel', i) for i in (28, 29, 30)], 0).astype(np.float32); w = np.clip((620 - xx) / 24, 0, 1); rel = lim * w[..., None] + C.mover(v, -140) * (1 - w[..., None])
    rel = rel * (np.array([cv2.GaussianBlur(v, (0, 0), 3)[600:960, r].mean((0, 1)) for r in (slice(200, 330),)])[0] / rel[600:960, 200:330].mean((0, 1))).astype(np.float32)
    m = np.zeros((H, W), np.float32); cv2.circle(m, (540, 795), 196, 1., -1); m = cv2.GaussianBlur(m, (0, 0), 7)[..., None]; c['g'] = v * (1 - m) + rel * m; return c['g']
def redonda(al):
    """deja sólo el círculo de la pelota (la paleta que pasa por atrás no se pega)"""
    d = cv2.distanceTransform((al > .5).astype('u1'), cv2.DIST_L2, 5); _, r, _, (x, y) = cv2.minMaxLoc(d); z = np.zeros(al.shape, np.float32); cv2.circle(z, (x, y), int(r * 1.05), 1., -1, cv2.LINE_AA); return al * cv2.GaussianBlur(z, (0, 0), 1.5)
def bola(c, i):
    """pelota real recortada: imagen, máscara y centro"""
    if 'cen' not in c: c['cen'] = C._cen(); c['b'] = {}
    if i not in c['b']:
        a = leer(f'{C.D}/pel/padel/{i:03d}.png', -1); cx, cy, L = c['cen'][i]; al = np.clip((a[..., 3] - .22) / .7, 0, 1); al = redonda(cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3))), (0, 0), .8)); mo = cv2.moments(al)
        c['b'][i] = (a[..., :3], al, (mo['m10'] / mo['m00'], mo['m01'] / mo['m00']), (cx - L / 2 + mo['m10'] / mo['m00'], cy - L / 2 + mo['m01'] / mo['m00']))
    return c['b'][i]
def poner_bola(im, c, i, x, y, ang=0., ex=1., ey=1.):
    rgb, al, (cx, cy), _ = bola(c, i); M = np.float32(cv2.getRotationMatrix2D((cx, cy), ang, 1)); S = np.float32([[ex, 0, x - ex * cx], [0, ey, y - ey * cy], [0, 0, 1]]); M = (S @ np.vstack([M, [0, 0, 1]]))[:2]
    o = cv2.warpAffine(rgb, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); a = np.clip(cv2.warpAffine(al, M, (W, H), flags=cv2.INTER_CUBIC), 0, 1); return im * (1 - a[..., None]) + o * a[..., None], a
PISO = 35                                                                                          # cuadro del clip en que la pelota toca el césped
def pique(f, n, c):
    v = gastada(c); toca = 69; (px, py) = bola(c, PISO)[3]
    if f < 44:                                                                                     # flota y gira lento
        k = f / 44 * 6; i = int(k); a = [poner_bola(np.zeros((H, W, 3), np.float32), c, j, *bola(c, j)[3]) for j in (i, i + 1)]
        q, m = C.entre(a[0][0], a[1][0], k - i, (a[0][1], a[1][1])); y = bola(c, i)[3][1]
    elif f < toca:
        i = int(round(6 + (f - 44) * (PISO - 6) / (toca - 44))); x, y = bola(c, i)[3]; q, m = poner_bola(np.zeros((H, W, 3), np.float32), c, i, x, y)
    else:                                                                                          # pique muerto: sube apenas, vuelve a caer y queda
        t = f - toca; h = 0.; ex, ey = 1., 1.
        for t0, d, a in ((1, 11, 74), (12, 6, 17), (18, 4, 4)):
            if t0 <= t < t0 + d: u = (t - t0) / d; h = a * 4 * u * (1 - u)
        if t < 2: ex, ey = 1.035, .94
        y = py - h + (1 - ey) * 140; x = px + 34 * (1 - np.exp(-t / 9)); q, m = poner_bola(np.zeros((H, W, 3), np.float32), c, PISO, x, y, -26 * (1 - np.exp(-t / 9)), ex, ey)
    alto = clamp((py - y) / 480); x = bola(c, PISO)[3][0] if f < toca else x
    cen = (x - 60 - 200 * alto, py + 128); sh = np.exp(-(((xx - cen[0]) / (150 + 60 * alto)) ** 2 + ((yy - cen[1]) / (20 + 10 * alto)) ** 2)) * (.72 - .62 * alto) * (yy > 1045)
    im = v * (1 - sh[..., None]); im = im * (1 - m[..., None]) + q
    e = 1.02 + .05 * f / n; M = lambda i: C.recorte(i, e, 540, 1000)
    im, m = M(im), np.clip(M(m), 0, 1)
    A = titulo(c, 'A', [('TUS JUGADORES', 190, 590, 945, TIZA), ('YA SE DIERON CUENTA', 190, 1290, 945, LIMA)]); Z = titulo(c, 'Z', [('LA PELOTA', 170, 570, 700, TIZA), ('PICA DISTINTO', 200, 800, 945, LIMA)])
    if f < 56: im = escribir(im, A, f, (-3, 12), 48, m)
    if f >= 50: im = escribir(im, Z, f, (51, 60), None, m)
    im = im * (1 + .5 * np.exp(-f / 1.6))
    if toca <= f < toca + 5: d = (toca + 5 - f) / 5; im = C.camara(im, 1.012, 0, 9 * d * (-1) ** f)
    return C.salida(C.marca_agua(im), f, n)

def capas(c, n, x):
    """foto separada en frente y fondo, para que la cámara tenga profundidad real"""
    if n not in c: c[n] = foto(n); c[n + 'm'] = leer(f'{D3}/{n}-m.png', 0) if os.path.exists(f'{D3}/{n}-m.png') else None
    return c[n], c[n + 'm']
def fibras(f, n, c):
    a, m = capas(c, 'zapa', 0); t = eo(f / 40); e0, e1 = 1.05 + .05 * t, 1.05 + .10 * t; fr = 26 * np.exp(-f / 4.5)          # la zapatilla frena
    fondo = C.recorte(a, e0, 560, 1130); s = cv2.warpAffine(a * m[..., None], np.float32([[e1, 0, 600 * (1 - e1) - fr], [0, e1, 1150 * (1 - e1)]]), (W, H), flags=cv2.INTER_CUBIC); q = np.clip(cv2.warpAffine(m, np.float32([[e1, 0, 600 * (1 - e1) - fr], [0, e1, 1150 * (1 - e1)]]), (W, H)), 0, 1)
    im = fondo * (1 - q[..., None]) + s
    if 'p' not in c: c['p'] = [C.Granos(150, 8, (330, 900), (1130, 1200), (-60, 420), (-420, -40), 520, (.8, 2.6), (.62, .76, .86)), C.Granos(26, 9, (420, 900), (1120, 1190), (0, 380), (-470, -120), 520, (1.4, 3.2), (.62, .36, .10))]
    for p in c['p']: im = p.pintar(im, f / 24 * .8)
    T = titulo(c, 'T', [('SE SUELTAN', 120, 1350, 520, TIZA), ('LAS FIBRAS', 180, 1556, 945, LIMA)])
    return C.salida(C.golpe(C.marca_agua(escribir(im, T, f, (0, 8), None, q)), f, .8, .05, .15), f, n, -1)
def arena(f, n, c):
    a, m = capas(c, 'arena', 0); e = 1.03 + .11 * (f / n) ** .9; im = C.recorte(a, e, 700, 1050)
    if 'p' not in c: c['p'] = [C.Granos(110, 14, (300, 900), (1000, 1500), (40, 220), (-60, 10), 26, (.7, 2.1), (.66, .80, .90))]
    for p in c['p']: im = p.pintar(im, .2 + f / 24)
    return C.salida(C.golpe(C.marca_agua(escribir(im, titulo(c, 'T', [('LA ARENA SE VA', 160, 555, 860, TIZA), ('A LOS COSTADOS', 190, 775, 945, LIMA)]), f, (0, 12))), f, .7, .05, .12), f, n)
def enfrente(f, n, c):
    a, _ = capas(c, 'enfrente', 0)
    if 'q' not in c: b = cv2.GaussianBlur(a, (0, 0), 2.2); z = cv2.GaussianBlur(((yy > 860) & (yy < 1080) & (xx > 230)).astype(np.float32), (0, 0), 14)[..., None]; c['q'] = a * (1 - z) + b * z
    a = c['q']; on = lambda t0: 0. if f < t0 else (1. if f - t0 > 5 else (.75, .12, .9, .4, 1., 1.)[int(f - t0)])                 # el reflector titubea y prende
    izq, der = on(5), on(9); L = np.clip((420 - xx) / 500 + .5, 0, 1); luz = (.07 + .93 * (izq * L + der * (1 - L)))[..., None]
    im = a * luz * np.where(luz < .3, np.float32([1.3, 1., .8]), 1.); im = im + bl(np.clip(im.max(2) - .6, 0, 1), 40)[..., None] * np.float32([1., .95, .9]) * .8
    e = 1.02 + .16 * (f / n) ** 1.2; im = C.recorte(im, e, 520, 1000)
    im = escribir(im, titulo(c, 'T', [('Y RESERVAN', 170, 565, 760, TIZA)]), f, (3,)); T = titulo(c, 'U', [('ENFRENTE.', 250, 1500, 945, LIMA)])
    im = escribir(im, T, f, (12,)); return C.marca_agua(im) * (1 - clamp((f - n + 5) / 5)) ** 1.5

def recambio(f, n, c):
    v = gastada(c); toca = 60; k = f / 36 * 8 if f < 36 else (8 + (f - 36) * (PISO - 8) / (toca - 36) if f <= toca else PISO + (f - toca)); i = int(k + 1e-6); fr = k - i
    m0 = [redonda(C._bola(j, bola(c, 0) and c['cen'])) if j <= 36 else C.mate('padel', j) for j in (i, i + 1)]
    im, m = C.entre(C.clip('padel', i), C.clip('padel', i + 1), fr, tuple(m0)) if fr > .02 else (C.clip('padel', i), m0[0])
    if f > toca: m = C.solo_pelota(im, m)
    hz = 1036.; t = clamp((f - 33) / 18); av = hz + (H + 260 - hz) * t ** 2.1; r = 10 + 150 * t ** 1.6; luz = eo((f - 36) / 14)
    A = np.clip(np.clip((av - yy) / 3, 0, 1) * (yy > hz - 6) * (t > 0) + np.clip((hz + 2 - yy) / 6, 0, 1) * luz, 0, 1); esc = im * A[..., None] + v * (1 - A[..., None])
    if 0 < t < 1:
        if 'tx' not in c: c['tx'] = cv2.resize(leer(f'{C.R}/img/_originales/azul.jpg'), (1500, 2000), interpolation=cv2.INTER_AREA)
        u = (yy - av) / r; den = np.clip((1 - np.abs(u)) * r / 2, 0, 1); an = np.arcsin(np.clip(u, -1, 1)); ty = ((an * r * 2.2 - av * 1.4) % 1990).astype(np.float32) @ np.ones((1, W), np.float32); tx = np.ones((H, 1), np.float32) @ ((xx - 540) * (1.5 - .8 * t) + 750).astype(np.float32)
        tex = cv2.remap(c['tx'], tx, ty, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); g = tex.mean(2, keepdims=True); tex = np.clip((g + (tex - g) * .62) * np.float32([.86, .98, .95]) + .02, 0, 1)
        som = np.exp(-((yy - av - r) / (r * .8)) ** 2) * (yy > av + r); esc = esc * (1 - .6 * som[..., None]); esc = esc * (1 - den[..., None]) + tex * (.30 + 1.05 * np.clip(np.cos(an + .75), 0, 1))[..., None] * den[..., None]
    esc = esc * (1 - m[..., None]) + im * m[..., None]
    if f < 42: esc = escribir(esc, titulo(c, 'A', [('LA CANCHA', 190, 590, 860, TIZA), ('YA LA TENÉS', 190, 1290, 945, TIZA)]), f, (0, 10), 33, m)
    if f >= 36: esc = escribir(esc, titulo(c, 'Z', [('CAMBIALE', 170, 565, 700, TIZA), ('EL CÉSPED', 200, 815, 945, LIMA)]), f, (38, 46), None, m)
    if f >= toca: esc = C.golpe(esc, f - toca, .8, .05, .22)
    return C.salida(C.marca_agua(esc), f, n)

C.DEP.update(nivel=dict(tr=[(11, 45, 36, 1.30, 560, 1500)], clip='tenis', col=TIZA, col2=LIMA, dx=1), uniones=dict(tr=[(41, 50, 11, 1.45, 480, 1230), (95, 120, 31, 1.27, 540, 1920)], clip='hockey', col=TIZA, col2=LIMA, dx=-1), control=dict(tr=[(14, 28, 17, 1.5, 395, 1180), (93, 114, 31, 1.23, 560, 1920)], clip='futbol', col=TIZA, col2=LIMA, dx=1))
TXT = dict(nivel=[('NIVELACIÓN', 120, 1350, 600), ('MILIMÉTRICA', 180, 1556, 945)], uniones=[('UNIONES', 120, 1350, 440), ('TERMOSELLADAS', 180, 1556, 945)], control=[('CONTROL', 120, 1350, 440), ('EN CADA ETAPA', 180, 1556, 945)])
def ventaja(nom, f, n, c):
    if 'l' not in c: c['l'] = [np.maximum.reduce(C.letras(t, a, 66, y, ancho=w, aire=3)[0]) for t, a, y, w in TXT[nom]]
    return C.deporte(nom, f, n, c)

if __name__ == '__main__':
    nom = sys.argv[1]; ini, n = TOMAS[nom]; fs = range(n) if len(sys.argv) < 3 or sys.argv[2] == 'todo' else eval(sys.argv[2]); os.makedirs(f'{D3}/out', exist_ok=True); c = {}
    fn = (lambda f, n, c: ventaja(nom, f, n, c)) if nom in TXT else dict(pique=pique, fibras=fibras, arena=arena, enfrente=enfrente, recambio=recambio, marca=C.B.marca, cierre=C.cierre)[nom]
    kw = dict(cierre=dict(hal=.05, vig=.1, grano=.014), enfrente=dict(hal=.06, grano=.016)).get(nom, dict(hal=.08, grano=.016))
    for f in fs: im = C.final(np.asarray(fn(f, n, c), np.float32), 5000 + ini + f, **kw); cv2.imwrite(f'{D3}/out/{ini+f:04d}.png', (im * 255 + .5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
