"""Reel «Antes de todo, la cancha» — compositor cuadro a cuadro.
1080x1920, 24 fps, 120 BPM (12 cuadros = 1 pulso).
Uso: REEL_DIR=<carpeta con fr/ mt/ mi/ f/ H.npy> python componer.py toma [cuadros|todo]
"""
import cv2, numpy as np, os, sys
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1)
S = os.environ['REEL_DIR']
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
W, H = 1080, 1920
SX, SS = f'{S}/f/sofia-sans-extra-condensed-italic.ttf', f'{S}/f/sofia-sans.ttf'
hexa = lambda h: np.float32([int(h[i:i+2], 16) / 255 for i in (5, 3, 1)])
FONDO, TIZA, LIMA, SUAVE = map(hexa, ('#0e1410', '#ebebe5', '#c8f135', '#b9bcae'))
# toma: (inicio en cuadros, duración)
TOMAS = dict(padel=(0, 48), tenis=(48, 36), futbol=(84, 48), rugby=(132, 36), hockey=(168, 36),
             vacia=(204, 60), marca=(264, 48), colores=(312, 60), cierre=(372, 72))

# ---------- utilidades ----------
clamp = lambda x, a=0., b=1.: max(a, min(b, x))
eo = lambda t: 1 - (1 - clamp(t)) ** 4                       # frenado
def back(t, s=1.4):
    t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1    # pasa y vuelve
def leer(p, g=1): return cv2.imread(p, g).astype(np.float32) / 255
def cuadro(c, i): return leer(f'{S}/fr/{c}/{i:03d}.jpg')
def fuente(p, sz, w):
    f = ImageFont.truetype(p, sz); f.set_variation_by_axes([w]); return f
def letras(txt, alto, x, y, peso=900, ancho=None, aire=0, p=SX):
    """Máscaras por letra con altura de mayúscula `alto`, borde izq x, línea de base y."""
    f = fuente(p, 1000, peso); b = f.getbbox('H'); f = fuente(p, int(1000 * alto / (b[3] - b[1])), peso)
    asc = f.getbbox('H')[3]; tot = f.getlength(txt) + aire * (len(txt) - 1)
    k = ancho / tot if ancho else 1.
    out = []
    for i, ch in enumerate(txt):
        im = Image.new('L', (W * 3, H)); px = f.getlength(txt[:i]) + aire * i
        if ch != ' ':
            ImageDraw.Draw(im).text((x + px, y - asc), ch, font=f, fill=255)
        m = np.asarray(im, np.float32) / 255
        m = cv2.warpAffine(m, np.float32([[k, 0, x * (1 - k)], [0, 1, 0]]), (W, H), flags=cv2.INTER_AREA) if ancho else m[:, :W]
        out.append(m)
    return out, tot * k
def ancho_txt(txt, alto, peso=900, p=SX, aire=0):
    f = fuente(p, 1000, peso); b = f.getbbox('H'); f = fuente(p, int(1000 * alto / (b[3] - b[1])), peso)
    return f.getlength(txt) + aire * (len(txt) - 1)
def linea(txt, alto, x, y, centro=False, tope=None, **k):
    if tope: alto = min(alto, alto * tope / ancho_txt(txt, alto, k.get('peso', 900), k.get('p', SX), k.get('aire', 0)))
    if centro: x = x - ancho_txt(txt, alto, k.get('peso', 900), k.get('p', SX), k.get('aire', 0)) / 2
    return np.maximum.reduce(letras(txt, alto, x, y, **k)[0])
def mover(m, dx=0, dy=0, e=1., cx=W/2, cy=H/2):
    if not dx and not dy and e == 1: return m
    return cv2.warpAffine(m, np.float32([[e, 0, cx*(1-e)+dx], [0, e, cy*(1-e)+dy]]), (W, H), flags=cv2.INTER_LINEAR)
def moverb(m, fpos, n=6):
    """desenfoque de movimiento: promedio de sub-posiciones dentro del obturador"""
    a, b = fpos(0), fpos(.6); n = int(min(28, max(n, max(abs(a[0]-b[0]), abs(a[1]-b[1])) / 9)))
    P = [fpos(k / n * .6) for k in range(n)]
    if max(abs(P[0][0]-P[-1][0]), abs(P[0][1]-P[-1][1])) < .7: return mover(m, *P[0])
    return sum(mover(m, *p) for p in P) / n
def poner(im, m, col): return im * (1 - m[..., None]) + col * m[..., None]
def bl(m, s): 
    if s > 12:
        q = cv2.resize(m, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
        return cv2.resize(cv2.GaussianBlur(q, (0, 0), s/4), (m.shape[1], m.shape[0]))
    return cv2.GaussianBlur(m, (0, 0), s)
def ruido(seed, s=1.):
    n = np.random.default_rng(seed).normal(0, 1, (H, W)).astype(np.float32); n = cv2.GaussianBlur(n, (0, 0), s); return n / n.std()
class Granos:
    """arena / agua / caucho con gravedad, estela y foco variable"""
    def __init__(s, n, seed, x, y, vx, vy, g=900, r=(1.2, 4), col=(.6, .8, .9), t0=0.):
        q = np.random.default_rng(seed); u = lambda a: q.uniform(a[0], a[1], n)
        s.x, s.y, s.vx, s.vy, s.g, s.t0 = u(x), u(y), u(vx), u(vy), g, t0
        s.r = r[0] + (r[1]-r[0]) * q.power(.45, n); s.col = np.float32(col); s.b = q.uniform(.55, 1.15, n); s.piso = None
    def pintar(s, im, t):
        t -= s.t0
        if t < 0: return im
        capa = np.zeros((H, W), np.float32); tono = np.zeros((H, W), np.float32)
        for i in range(len(s.x)):
            p = lambda u: (s.x[i]+s.vx[i]*u, s.y[i]+s.vy[i]*u+.5*s.g*u*u)
            a, b = p(t), p(t + .012)
            if s.piso and a[1] > s.piso: continue
            if not (-60 < a[0] < W+60 and -60 < a[1] < H+60): continue
            r = s.r[i]; al = 1. if r < 5 else max(.35, 5 / r)
            q = tuple(int(v * 16) for v in a); z = tuple(int(v * 16) for v in b)
            cv2.line(capa, q, z, float(al), max(1, int(r * 2)), cv2.LINE_AA, 4)
            cv2.line(tono, q, z, float(s.b[i]), max(1, int(r * 2)) + 1, cv2.LINE_AA, 4)
        capa = cv2.GaussianBlur(capa, (0, 0), .8)
        return im * (1 - capa[..., None]) + (s.col * tono[..., None]) * capa[..., None]
def camara(im, e=1., dx=0., dy=0., rot=0.):
    M = cv2.getRotationMatrix2D((W/2, H*.44), rot, e); M[:, 2] += (dx, dy)
    return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def golpe(im, f, fuerza=1., zoom=.11, destello=.45):
    """entrada de toma: zoom que frena, desenfoque radial, sacudida y destello"""
    e = lambda f: 1 + zoom * fuerza * (1 - eo(f / 9))
    d = np.exp(-f / 3.2) * fuerza
    sh = (np.sin(f * 2.6) * 13 * d, np.cos(f * 3.3) * 17 * d, np.sin(f * 2.1) * .5 * d)
    base = 1 + .025 * min(1, fuerza)                          # margen para que la sacudida no muestre bordes
    if f < 5: im = sum(camara(im, base * e(f + k * .22), *sh) for k in range(5)) / 5
    else: im = camara(im, base * e(f), *sh)
    return im * (1 + destello * d * (f < 6))
def salida(im, f, n, dx=1, k=3):
    """últimos k cuadros: barrido de cámara con estela"""
    r = f - (n - k)
    if r < 0: return im
    L, D = ((50, 14), (170, 60), (380, 170))[min(2, r)]
    im = camara(im, 1.03, -dx * D)
    return cv2.blur(cv2.blur(im, (L, 1), borderType=cv2.BORDER_REFLECT), (L // 2, 1), borderType=cv2.BORDER_REFLECT)
def final(im, F, vig=.22, hal=.16, grano=.026):
    lum = im.max(2); b = np.clip(lum - .74, 0, 1)
    im = im + bl(b, 26)[..., None] * np.float32([.35, .6, 1.]) * hal * 3
    im = np.clip(im, 0, 1.2); im = np.where(im > .85, .85 + .15 * np.tanh((im - .85) / .15), im)
    im = im + .10 * (im - .5) * (1 - (2 * np.clip(im, 0, 1) - 1) ** 2)
    yy, xx = np.mgrid[-1:1:H*1j, -1:1:W*1j]
    im = im * (1 - vig * np.clip((xx**2*.55 + yy**2*.8), 0, 1.3) ** 1.6)[..., None].astype(np.float32)
    g = ruido(9000 + F, .75); Y = im.mean(2)
    im = im + (g * grano * (.55 + .9 * np.sqrt(np.clip(Y * (1 - Y) * 4, 0, 1)) * .5))[..., None]
    return np.clip(im, 0, 1)

# ---------- tomas ----------
def padel(f, n, c):
    k = f; im = cuadro('padel', k)
    if 'l' not in c:
        c['l'] = letras('ANTES DEL', 104, 0, 200, aire=9)
    ms, tot = c['l']; r0 = 355 + 45 * k / 105; cx, cy = 527 + 6 * k / 105, 786 + 2 * k / 48
    Rr = r0 + 60; capa = np.zeros((H, W), np.float32)
    f0 = fuente(SX, 1000, 900); b = f0.getbbox('H'); ft = fuente(SX, int(1000 * 104 / (b[3]-b[1])), 900)
    txt = 'ANTES DEL'; ini = -np.pi + .36 + .16 * f / n         # el texto gira con la pelota
    for i, ch in enumerate(txt):
        if ch == ' ': continue
        a0 = ft.getlength(txt[:i]) + 9 * i; w = ft.getlength(ch); xm = a0 + w / 2
        th = ini + xm / Rr; t = back((f - 1 - i * .7) / 7) if f < 16 else 1.
        rr = Rr + (1 - t) * 90
        M = cv2.getRotationMatrix2D((xm, 200), -np.degrees(th + np.pi/2), 1.); M[0, 2] += cx + rr*np.cos(th) - xm; M[1, 2] += cy + rr*np.sin(th) - 200
        capa = np.maximum(capa, cv2.warpAffine(ms[i], M, (W, H), flags=cv2.INTER_CUBIC) * clamp((f - i * .7) / 3))
    im = im * (1 - .28 * bl(capa, 9)[..., None]); im = poner(im, np.clip(capa, 0, 1), TIZA)
    if 'g' not in c:
        c['g'] = [Granos(170, 1, (420, 660), (1010, 1130), (-150, 150), (-60, 260), 700, (1.2, 3.6), (.55, .74, .86)),
                  Granos(90, 2, (240, 820), (560, 1050), (-900, 900), (-900, 500), 900, (1.2, 4.2), (.55, .74, .86))]
    for g in c['g']: im = g.pintar(im, f / 24 * .8)
    return salida(golpe(im, f, 1.15, destello=.18), f, n)

def tenis(f, n, c):
    k = f; im = cuadro('tenis', k); m = leer(f'{S}/mt/tenis/{k:03d}.png', 0)
    base, alto = 1105, 560
    if 'pie' not in c:                                            # el pie trasero queda siempre detrás de la palabra
        x = np.arange(W, dtype=np.float32)[None]; y = np.arange(H)[:, None]; c['pie'] = np.where(y < 480, 1, np.where(y < 940, np.clip((775 - x) / 30, 0, 1), np.clip((890 - x) / 20, 0, 1))).astype(np.float32)
    m = m * c['pie']
    if f < 10: m[1000:1110, 300:800] = 1                          # bajo la suela, entre la arena que salta
    if 'l' not in c:
        c['l'] = letras('ACE', alto, 62, base, ancho=935)[0]; c['a'] = np.maximum(linea('ANTES', 88, 92, base - alto - 148, aire=5), linea('DEL', 88, 70, base - alto - 38, aire=5))
        c['n'] = ruido(5, 1.6)
    capa = np.zeros((H, W), np.float32)
    for i, l in enumerate(c['l']):
        pos = lambda u, i=i: (0, (1 - back((f + u - i * 2) / 8, 1.1)) * (alto + 80))
        capa = np.maximum(capa, moverb(l, pos))
    yy = np.arange(H, dtype=np.float32)[:, None]
    corte = np.clip((base - 6 + c['n'] * 7 - yy) / 5, 0, 1)      # sale de la arena: borde inferior irregular
    capa = capa * corte * (1 - .55 * np.clip((yy - base + 150) / 150, 0, 1) ** 2)
    fondo = im.copy(); som = bl(capa, 22) * (yy > base - 190)
    im = im * (1 - .30 * som[..., None])
    luz = 1.02 - .20 * (yy - (base - alto)) / alto
    im = poner(im, capa * .97, LIMA * np.clip(luz, .75, 1.05)[..., None])
    a = clamp((f - 1) / 4); im = poner(im, moverb(c['a'], lambda u: ((1 - eo((f + u) / 8)) * -260, 0)) * a, TIZA)
    im = im * (1 - m[..., None]) + fondo * m[..., None]
    if 'g' not in c:
        A = (.13, .24, .56)
        c['g'] = [Granos(420, 11, (150, 820), (1100, 1190), (-380, 520), (-1150, -120), 1500, (1.2, 4.4), A),
                  Granos(110, 12, (60, 1020), (base-10, base+15), (-120, 120), (-800, -200), 1500, (1.4, 4), A)]
    for g in c['g']: im = g.pintar(im, f / 24 * .75)
    return salida(golpe(im, f), f, n, -1)

def futbol(f, n, c):
    A = 48; k = A + f; im = cuadro('futbol', k)
    if 'p' not in c:
        PW, PH = 1200, 900
        g = lambda t, h, x, y, w=None, **q: np.maximum.reduce(_plano(t, h, x, y, PW, PH, w, **q))
        c['p'] = np.maximum(g('GOL', 640, 20, 880, 1150), g('ANTES DEL', 130, 26, 190, None, aire=12))
        c['w'] = cv2.GaussianBlur(np.random.default_rng(4).normal(0, 1, (PH, PW)).astype('f'), (0, 0), 1.3); c['w'] /= c['w'].std()
        c['w2'] = cv2.GaussianBlur(np.random.default_rng(6).normal(0, 1, (PH, PW)).astype('f'), (0, 0), 26); c['w2'] /= c['w2'].std()
        q = np.float32([[150, 552], [850, 588], [925, 1040], [92, 992]])
        c['Q'] = cv2.getPerspectiveTransform(np.float32([[0, 0], [PW, 0], [PW, PH], [0, PH]]), q)
        c['H'] = np.load(f'{S}/H.npy')
    PH, PW = c['p'].shape; xx = np.arange(PW, dtype=np.float32)[None]
    av = eo((f + 1) / 15) * (PW + 260) - 60                      # se pinta de izquierda a derecha
    rev = np.clip((av + c['w2'] * 26 + c['w'] * 16 - xx) / 26, 0, 1)
    des = np.clip(1.12 + c['w'] * .13 + c['w2'] * .07, 0, 1)
    p = c['p'] * rev * des
    M = c['H'][f] @ c['Q']; a = cv2.warpPerspective(p, M, (W, H), flags=cv2.INTER_AREA)
    a = cv2.GaussianBlur(a, (0, 0), .8)
    Y = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); fib = Y / (bl(Y, 18) + 1e-3); sol = np.clip(bl(Y, 40) / .33, .55, 1.15)
    a = a * np.clip(.96 - .55 * np.clip(.92 - fib, 0, 1), 0, 1)    # las fibras oscuras asoman entre la pintura
    pint = (np.float32([.84, .90, .91]) * (np.clip(fib, .55, 1.35) ** .55 * sol)[..., None])
    im = poner(im, a, pint)
    return salida(golpe(im, f, .8, .08), f, n)
def _plano(t, h, x, y, PW, PH, ancho, aire=0):
    f = fuente(SX, 1000, 900); b = f.getbbox('H'); f = fuente(SX, int(1000 * h / (b[3]-b[1])), 900); asc = f.getbbox('H')[3]
    im = Image.new('L', (PW, PH)); d = ImageDraw.Draw(im); px = x; tot = f.getlength(t) + aire * (len(t)-1); 
    for ch in t: d.text((px, y - asc), ch, font=f, fill=255); px += f.getlength(ch) + aire
    m = np.asarray(im, np.float32) / 255
    if ancho: kx = ancho / tot; m = cv2.warpAffine(m, np.float32([[kx, 0, x*(1-kx)], [0, 1, 0]]), (PW, PH), flags=cv2.INTER_AREA)
    return [m]

def rugby(f, n, c):
    k = f; im = cuadro('rugby', k); m = leer(f'{S}/mi/rugby/{k:03d}.png', 0)
    base, alto = 815, 500
    if 'l' not in c:
        c['l'] = letras('TRY', alto, 74, base, ancho=885)[0]; c['a'] = linea('ANTES DEL', 88, 210, base - alto - 40, aire=6)
    Y = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    post = np.clip((Y - bl(Y, 14) - .045) / .10, 0, 1); z = np.zeros_like(post); z[235:905, 690:965] = 1; post = cv2.GaussianBlur(post * z, (0, 0), .7)
    capa = np.zeros((H, W), np.float32)
    pat = [0, 1, .15, .9, .4, 1]                                  # encendido de reflector
    for i, l in enumerate(c['l']):
        t = f - i * 3; v = 0 if t < 0 else (pat[t] if t < len(pat) else 1.)
        capa = np.maximum(capa, l * v)
    fondo = im.copy(); glow = bl(capa, 60) * .55 + bl(capa, 18) * .22
    im = im + glow[..., None] * np.float32([.62, .58, .52]) * .55
    yy = np.arange(H, dtype=np.float32)[:, None]
    grad = (.99 - .16 * (yy - (base-alto)) / alto)[..., None]
    im = poner(im, capa * .97, TIZA * grad)
    im = poner(im, c['a'] * clamp((f - 1) / 3), LIMA)
    ocl = np.clip(np.maximum(m, post), 0, 1)
    luzp = fondo * (1 - .30 * post[..., None])                    # los postes quedan a contraluz de la palabra
    im = im * (1 - ocl[..., None]) + luzp * ocl[..., None]
    if 'g' not in c:
        N = (.09, .10, .10)
        c['g'] = [Granos(230, 21, (150, 900), (1290, 1370), (-480, 480), (-1250, -150), 1500, (1.3, 5), N),
                  Granos(150, 22, (150, 900), (1290, 1370), (-420, 420), (-1100, -150), 1500, (1, 3), (.86, .86, .84))]
    for g in c['g']: im = g.pintar(im, f / 24 * .75)
    return salida(golpe(im, f, 1.25), f, n, -1)

def hockey(f, n, c):
    k = f; im = cuadro('hockey', k); m = leer(f'{S}/mt/hockey/{k:03d}.png', 0)
    base, alto = 690, 330
    if 'l' not in c:
        c['l'] = letras('CORTO', alto, 60, base, ancho=672)[0]; c['a'] = linea('ANTES DEL', 82, 112, base - alto - 38, aire=5)
    capa = np.zeros((H, W), np.float32)
    for i, l in enumerate(c['l']):
        pos = lambda u, i=i: (-(1 - eo((f + u - (4 - i) * 1.2) / 8)) * 1000, 0)
        capa = np.maximum(capa, moverb(l, pos, 9))
    fondo = im.copy()
    im = poner(im, capa * .94, FONDO * 1.0)
    im = poner(im, moverb(c['a'], lambda u: (-(1 - eo((f + u - 4) / 8)) * 700, 0)), FONDO)
    # gotas reales de la toma, por delante de la palabra
    Y = fondo.mean(2); got = np.clip((Y - bl(Y, 7) - .05) / .16, 0, 1); got[:330] *= .0
    im = im + (np.clip(fondo, 0, 1) * (got * np.maximum(capa, 0))[..., None]) * .9
    sol = bl(np.clip(fondo.min(2) - .86, 0, 1), 70); im = im + sol[..., None] * np.float32([.55, .8, 1.]) * 1.1
    im = im * (1 - m[..., None]) + fondo * m[..., None]
    if 'g' not in c:
        G = (1., .98, .95)
        c['g'] = [Granos(330, 31, (330, 720), (1080, 1180), (-900, 350), (-1250, -100), 1500, (1, 3.4), G)]
    for g in c['g']: im = g.pintar(im, f / 24 * .8)
    return golpe(im, f, 1., destello=.2)

def _cielo(im, q=.5):
    """oscurece el cielo del amanecer para que la frase respire; no toca el césped"""
    yy = np.arange(H, dtype=np.float32)[:, None, None]
    return im * (1 - q * np.clip((800 - yy) / 620, 0, 1) ** .8)
def vacia(f, n, c):
    im = _cielo(cuadro('vacia', f), .62)
    if 'l' not in c:
        c['l'] = [linea('ESTÁ', 120, W/2, 508, True, aire=4), linea('LA CANCHA', 214, W/2, 730, True, 900, aire=3)]
        c['g'] = Granos(46, 41, (80, 1000), (-300, 900), (-14, 14), (90, 190), 60, (1.3, 3.4), (.62, .84, 1.)); c['g'].piso = 1500
    for i, l in enumerate(c['l']):
        t = clamp((f - 2 - i * 7) / 9); t = t * t * (3 - 2 * t)
        l2 = mover(l, 0, (1 - t) * 16); im = im * (1 - .22 * t * bl(l2, 24)[..., None]); im = poner(im, l2 * t, TIZA)
    im = c['g'].pintar(im, f / 24)
    im = camara(im, 1.0 + .035 * f / n)
    if f > n - 7: im = im * (1 - .8 * ((f - n + 7) / 6) ** 2)     # respira a negro antes del golpe
    return im

def _aereas():
    o = f'{R}/img/_originales/'
    L = [leer(o + 'aereo-padel.jpg'), leer(o + 'aereo-tenis.jpg'), leer(o + 'aereo-futbol-2026.png'), leer(o + 'aereo-rugby.jpg'),
         cv2.rotate(leer(o + 'aereo-hockey-horizontal.jpg'), cv2.ROTATE_90_CLOCKWISE)]
    out = []
    for im in L:
        h, w = im.shape[:2]; e = max(470 / w, 2150 / h) if w * 2150 / h > 470 else 470 / w
        im = cv2.resize(im, None, fx=e, fy=e, interpolation=cv2.INTER_AREA if e < 1 else cv2.INTER_CUBIC)
        x = (im.shape[1] - 470) // 2; y = max(0, (im.shape[0] - 2150) // 2); out.append(im[y:y+2150, x:x+470])
    return out
def marca(f, n, c):
    if 'a' not in c:
        c['a'] = _aereas(); c['g'] = linea('GRUPO', 124, 100, 700, aire=4); c['l'] = letras('CESPAD', 360, 74, 1100, ancho=925, aire=16)[0]
    im = np.ones((H, W, 3), np.float32) * FONDO
    sl = .215; pw = 304                                    # misma inclinación que las piezas del logo
    xs = np.arange(W, dtype=np.float32)[None]; ys = np.arange(H, dtype=np.float32)[:, None]
    x0 = -415.
    for i, a in enumerate(c['a']):
        t = eo((f - i * 1.5) / 9); d = 1 if i % 2 else -1
        off = (1 - t) * d * 2100; der = d * (f * 1.6 - 40)
        izq = x0 + i * pw + (H - ys) * sl; m = np.clip(xs - izq - 4, 0, 1) * np.clip(izq + pw - 5 - xs, 0, 1)
        cen = x0 + i * pw + pw/2 + H/2 * sl
        of = off; v = abs(eo((f + .5 - i * 1.5) / 9) - t) * 2100          # recorrido en medio cuadro: desenfoque continuo
        M = np.float32([[1, -sl, cen - 235 + sl * H / 2], [0, 1, (H - a.shape[0]) / 2 + der + of]])   # la foto acompaña la inclinación
        q = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        vis = np.clip((ys - of) / 2 + .5, 0, 1) if d > 0 else np.clip((H + of - ys) / 2 + .5, 0, 1)
        k = int(v) | 1
        if k > 2: q = cv2.blur(q, (1, k)); vis = cv2.blur(vis, (1, k), borderType=cv2.BORDER_REPLICATE).reshape(H, 1)
        mm = (m * vis)[..., None]; im = im * (1 - mm) + q * mm
    im = im * (.80 - .16 * np.exp(-((ys - 860) / 330) ** 2))[..., None]
    t = eo((f - 3) / 8)
    g = moverb(c['g'], lambda u: ((1 - eo((f + u - 3) / 8)) * -500, 0)) * clamp((f - 2) / 3)
    capa = np.zeros((H, W), np.float32)
    for i, l in enumerate(c['l']):
        capa = np.maximum(capa, moverb(l, lambda u, i=i: (0, (1 - back((f + u - 3 - i) / 8, 1.)) * (520 if i % 2 else -520))) * clamp((f - 3 - i) / 3))
    s = np.maximum(capa, g); im = im * (1 - .5 * bl(s, 20)[..., None]); im = poner(im, capa, TIZA); im = poner(im, g, LIMA)
    return salida(golpe(im, f, 1.3), f, n)

COL = dict(azul=None, verde=(.10, .40, .19), terracota=(.14, .235, .60), negro=(.165, .16, .155))
def _tenir(im, m, Y, col):
    if col is None: return im
    c = np.float32(col); y = Y / .33
    r = c * np.clip(y, 0, 3)[..., None]; r = r + np.clip(y - 1.6, 0, 2)[..., None] * .10
    return im * (1 - m[..., None]) + r * m[..., None]
def colores(f, n, c):
    k = 60 + f; im = cuadro('vacia', k)
    b, g, r = im[..., 0], im[..., 1], im[..., 2]; yy = np.arange(H, dtype=np.float32)[:, None]; xx = np.arange(W, dtype=np.float32)[None]
    m = np.clip((b - r - .09) / .12, 0, 1) * np.clip((yy - 822) / 8, 0, 1); m = cv2.GaussianBlur(m, (0, 0), .8)
    Y = .45 * b + .35 * g + .2 * r
    seq = ['azul', 'verde', 'terracota', 'negro', 'azul']; T = [0, 12, 24, 36, 48]
    j = max(i for i, t in enumerate(T) if f >= t); base = _tenir(im, m, Y, COL[seq[j-1]] if j else None)
    if j:
        t = eo((f - T[j] + 1) / 11); rad = np.abs(xx - W/2) / np.maximum(5, (yy - 821)) # el color sale de la línea hacia afuera
        av = t ** 2 * 26; w = np.clip((av - rad) / .12 + .5, 0, 1) if f - T[j] < 8 else np.ones_like(rad); nuevo = _tenir(im, m, Y, COL[seq[j]])
        im = base * (1 - w[..., None]) + nuevo * w[..., None]
        if t < .97:
            filo = np.exp(-((rad - av) / .10) ** 2) * (yy > 826); im = im + filo[..., None] * LIMA * .55 * (1 - t) ** .35
    im = _cielo(im, .62)
    if 'l' not in c:
        c['l'] = [linea('CÉSPED SINTÉTICO', 170, W/2, 530, True, 900, aire=2), linea('PARA CADA DEPORTE', 170, W/2, 700, True, 900, aire=2)]
    for i, l in enumerate(c['l']):
        q = moverb(l, lambda u, i=i: ((1 - eo((f + u - i * 12) / 9)) * (900 if i else -900), 0)) * clamp((f - i * 12 + 1) / 3)
        im = im * (1 - .25 * bl(q, 20)[..., None]); im = poner(im, q, TIZA)
    e = 1.035 + .02 * f / n
    for t in T[1:]:
        if 0 <= f - t < 9: e += .035 * np.exp(-(f - t) / 2.6)
    return salida(golpe(camara(im, e), f, .7), f, n, 1) if f < 9 or f > n - 4 else camara(im, e * 1.025)

def cierre(f, n, c):
    if 'b' not in c:
        t = leer(f'{R}/img/_originales/verde.jpg'); t = cv2.resize(t, (2720, 2040), interpolation=cv2.INTER_AREA); c['b'] = t[0:2040, 780:780+1148]
        L = cv2.imread(f'{R}/img/logo/logo-cespad-512.png', -1).astype(np.float32) / 255; c['L'] = L
        f1 = fuente(SX, 1000, 900)
        c['cta'] = linea('PRESUPUESTO SIN CARGO', 62, W/2, 1043, True, peso=850, aire=2); c['n'] = linea('GRUPO CESPAD', 98, W/2, 900, True, aire=3)
        c['w'] = ancho_txt('PRESUPUESTO SIN CARGO', 62, 850, aire=2)
        c['u'] = linea('grupocespad.com', 42, W/2, 1186, True, peso=600, p=SS)
    e = 1.10 - .05 * eo(f / 60); b = c['b']
    M = np.float32([[e, 0, W/2 - e*b.shape[1]/2], [0, e, H/2 - e*b.shape[0]/2]]); im = cv2.warpAffine(b, M, (W, H), flags=cv2.INTER_AREA)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # luz rasante que barre el césped y queda abierta detrás del logo
    lx = -300 + eo(f / 30) * 840; luz = np.exp(-(((xx - lx) / 560) ** 2 + ((yy - 1500) / 620) ** 2))
    piso = np.clip((yy - 1120) / 560, 0, 1) ** 1.3
    im = im * (piso * (.16 + .95 * luz))[..., None] + FONDO * (1 - piso[..., None] * .75)
    im = im + (np.exp(-(((xx - 540) / 520) ** 2 + ((yy - 610) / 430) ** 2)) * .055)[..., None] * np.float32([.8, 1.1, .85])
    # logo original, sin tocar colores
    L = c['L']; t = eo(f / 8); z = 470 / L.shape[1] * (1 + .30 * (1 - t)); lx, ly = 540, 516
    M = np.float32([[z, 0, lx - z*L.shape[1]/2], [0, z, ly - z*L.shape[0]/2]])
    al = L[..., 3]; pre = L[..., :3] * al[..., None]
    q = cv2.warpAffine(pre, M, (W, H), flags=cv2.INTER_CUBIC); a = np.clip(cv2.warpAffine(al, M, (W, H), flags=cv2.INTER_CUBIC), 0, 1)
    op = clamp((f + 1) / 2); im = im * (1 - a[..., None] * op) + np.clip(q, 0, 1) * op
    im = poner(im, moverb(c['n'], lambda u: (0, 60 * (1 - eo((f + u - 3) / 8)))) * clamp((f - 3) / 4), TIZA)
    t = eo((f - 8) / 10); w2 = c['w'] / 2 + 52; sl = .215
    if f >= 8:
        iz = 540 - w2 + (1000 - yy) * sl; d = np.clip(xx - iz, 0, 1) * np.clip(iz + 2 * w2 * t - xx, 0, 1) * np.clip(yy - 944, 0, 1) * np.clip(1072 - yy, 0, 1)
        im = poner(im, d, LIMA); im = poner(im, c['cta'] * d * clamp((f - 11) / 4), FONDO)
    t = clamp((f - 16) / 8); im = poner(im, mover(c['u'], 0, 14 * (1 - eo(t))) * t, TIZA)
    return golpe(im, f, 1.0, .05) if f < 14 else camara(im, 1.025)

if __name__ == '__main__':
    nom = sys.argv[1]; ini, n = TOMAS[nom]; fs = range(n) if len(sys.argv) < 3 or sys.argv[2] == 'todo' else eval(sys.argv[2])
    os.makedirs(f'{S}/out', exist_ok=True); c = {}
    kw = dict(cierre=dict(hal=.05, vig=.1, grano=.016), vacia=dict(vig=.18, hal=.12), rugby=dict(hal=.10)).get(nom, {})
    for f in fs:
        im = final(globals()[nom](f, n, c).astype(np.float32), ini + f, **kw)
        cv2.imwrite(f'{S}/out/{ini+f:04d}.png', (im * 255 + .5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
