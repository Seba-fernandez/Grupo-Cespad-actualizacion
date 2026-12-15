# Arma cuadros del cielo muestreando el plano precalculado (con mipmaps y perspectiva).
import numpy as np, sys, os
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from render import srgb2lin, lin2srgb, hexrgb

class Plano:
    def __init__(self, path):
        d = np.load(path); P = d['P']; self.X0 = float(d['X0']); self.Z0 = float(d['Z0']); self.s = float(d['s'])
        self.lv = [P]
        while min(self.lv[-1].shape) > 64 and len(self.lv) < 7:
            p = self.lv[-1]; h, w = p.shape[0] // 2 * 2, p.shape[1] // 2 * 2
            p = p[:h, :w]
            self.lv.append(0.25 * (p[0::2, 0::2] + p[1::2, 0::2] + p[0::2, 1::2] + p[1::2, 1::2]))
    def bil(self, L, X, Z):
        p = self.lv[L]; sc = self.s * (2 ** L)
        fx = (X - self.X0) / sc - 0.5 * (2 ** L - 1) / (2 ** L); fz = (Z - self.Z0) / sc - 0.5 * (2 ** L - 1) / (2 ** L)
        fx = np.clip(fx, 0, p.shape[1] - 1.001); fz = np.clip(fz, 0, p.shape[0] - 1.001)
        ix = fx.astype(np.int32); iz = fz.astype(np.int32); ax = fx - ix; az = fz - iz
        a = p[iz, ix]; b = p[iz, ix + 1]; c = p[iz + 1, ix]; d = p[iz + 1, ix + 1]
        return (a + (b - a) * ax) + ((c + (d - c) * ax) - (a + (b - a) * ax)) * az
    def muestra(self, X, Z, lod):
        lod = np.clip(lod, 0, len(self.lv) - 1.001)
        out = np.zeros_like(X)
        for L in range(len(self.lv) - 1):
            m = (lod >= L) & (lod < L + 1)
            if not m.any(): continue
            f = lod[m] - L
            out[m] = self.bil(L, X[m], Z[m]) * (1 - f) + self.bil(L + 1, X[m], Z[m]) * f
        return out

ARRIBA = srgb2lin(hexrgb('#0f2a52')); ABAJO = srgb2lin(hexrgb('#3b6fa6'))
NUBE = srgb2lin(hexrgb('#e4eaf1')); SOMBRA = srgb2lin(hexrgb('#5f7aa0'))

def cuadro(PL, W, H, t, T, prm):
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    u = (u + 0.5) / W; v = (v + 0.5) / H
    asp = W / H
    vh = prm.get('vh', 1.32); zk = prm.get('zk', 1.6); ax = prm.get('ax', 1.0)
    ref = prm.get('ref', asp)          # ancho de referencia del plano (mismo cielo en vertical)
    dist = 1.0 / (vh - v)
    X = (u - 0.5) * asp * dist * ax + prm.get('ox', 0.0)
    Z = dist * zk
    pxu = asp * ax / W                 # avance en X por píxel / dist
    fX = pxu * dist; fZ = zk * dist * dist / H
    lod = np.log2(np.maximum(np.maximum(fX, fZ * prm.get('anis', 0.6)), 1e-9) / PL.s)
    vx = prm.get('vel', 0.02)
    a = t / T
    nrm = np.sqrt((1 - a) ** 2 + a ** 2)
    m0 = prm.get('media', 0.0)
    def dens(Zo):
        A = PL.muestra(X - vx * t, Z + Zo, lod)
        B = PL.muestra(X - vx * (t - T) + prm.get('bx', 1.7), Z + Zo + prm.get('bz', 0.9), lod)
        return ((1 - a) * (A - m0) + a * (B - m0)) / nrm + m0
    c0, c1 = prm['c0'], prm['c1']
    def umbral(n):
        d = np.clip((n - c0) / (c1 - c0), 0, 1); return d * d * (3 - 2 * d)
    d = umbral(dens(0.0))
    cl = prm.get('claro')
    if cl is not None:
        cx, cy, rx, ry, k = cl
        r = np.sqrt(((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2)
        s = np.clip((r - 0.35) / 0.65, 0, 1); s = s * s * (3 - 2 * s)
        d = d * (1 - k * (1 - s))
    sh = np.zeros_like(d)
    for st, w in prm.get('luzpasos', ((0.03, 0.4), (0.07, 0.3), (0.12, 0.2), (0.2, 0.1))):
        nn = dens(st)
        sh += (np.clip((nn - c0) / (c1 - c0), 0, prm.get('rawmax', 1.0)) if prm.get('raw') else umbral(nn)) * w
    luz = np.exp(-prm.get('kluz', 2.2) * sh)
    if prm.get('det'):
        # relieve: lo fino del campo (nivel actual menos dos niveles más gruesos)
        f0 = PL.muestra(X - vx * t, Z, lod); f2 = PL.muestra(X - vx * t, Z, lod + 2.0)
        g0 = PL.muestra(X - vx * (t - T) + prm.get('bx', 1.7), Z + prm.get('bz', 0.9), lod)
        g2 = PL.muestra(X - vx * (t - T) + prm.get('bx', 1.7), Z + prm.get('bz', 0.9), lod + 2.0)
        rel = ((1 - a) * (f0 - f2) + a * (g0 - g2)) / nrm
        luz = np.clip(luz * (1 + prm['det'] * rel), 0, 1.2)
    cielo = ARRIBA + (ABAJO - ARRIBA) * (v[..., None] ** prm.get('gam', 1.15))
    nube = SOMBRA + (NUBE - SOMBRA) * (luz[..., None] ** 0.9)
    borde = np.clip(d * (1 - d) * 4, 0, 1) * luz
    nube = nube * prm.get('nubek', 1.0) + prm.get('filo', 0.1) * borde[..., None] * NUBE
    alpha = (1 - np.exp(-prm.get('dk', 3.0) * d))[..., None] * prm.get('amax', 0.95)
    aire = np.clip((v - 0.5) / 0.5, 0, 1)[..., None] ** 1.5
    nube = nube + (cielo - nube) * prm.get('aire', 0.45) * aire
    col = cielo + (nube - cielo) * alpha
    return col   # lineal

def a8(col, rng=None):
    c = lin2srgb(col) * 255
    if rng is not None: c = c + (rng.random(c.shape) - rng.random(c.shape))   # dither triangular
    return np.clip(c + 0.5, 0, 255).astype(np.uint8)
