# Cielo de Parquización: render offline de nubes con perspectiva, para video en loop.
import numpy as np, sys, os

def hexrgb(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)])

def srgb2lin(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def lin2srgb(c):
    c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)

ARRIBA = srgb2lin(hexrgb('#0f2a52')); ABAJO = srgb2lin(hexrgb('#3b6fa6'))
NUBE = srgb2lin(hexrgb('#e4eaf1')); SOMBRA = srgb2lin(hexrgb('#5f7aa0'))

rng = np.random.default_rng(7)
PERM = np.tile(rng.permutation(256), 2).astype(np.int32)
G3 = np.array([[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],
               [0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1],[1,1,0],[-1,1,0],[0,-1,1],[0,-1,-1]], np.float32)

def fade(t): return t * t * t * (t * (t * 6 - 15) + 10)

def perlin3(x, y, z):
    xi = np.floor(x).astype(np.int32); yi = np.floor(y).astype(np.int32); zi = np.floor(z).astype(np.int32)
    xf = x - xi; yf = y - yi; zf = z - zi
    xi &= 255; yi &= 255; zi &= 255
    u = fade(xf); v = fade(yf); w = fade(zf)
    def g(ix, iy, iz, dx, dy, dz):
        h = PERM[PERM[PERM[ix] + iy] + iz] & 15
        gr = G3[h]
        return gr[..., 0] * dx + gr[..., 1] * dy + gr[..., 2] * dz
    x1 = (xi + 1) & 255; y1 = (yi + 1) & 255; z1 = (zi + 1) & 255
    n000 = g(xi, yi, zi, xf, yf, zf); n100 = g(x1, yi, zi, xf - 1, yf, zf)
    n010 = g(xi, y1, zi, xf, yf - 1, zf); n110 = g(x1, y1, zi, xf - 1, yf - 1, zf)
    n001 = g(xi, yi, z1, xf, yf, zf - 1); n101 = g(x1, yi, z1, xf - 1, yf, zf - 1)
    n011 = g(xi, y1, z1, xf, yf - 1, zf - 1); n111 = g(x1, y1, z1, xf - 1, yf - 1, zf - 1)
    a = n000 + u * (n100 - n000); b = n010 + u * (n110 - n010)
    c = n001 + u * (n101 - n001); d = n011 + u * (n111 - n011)
    e = a + v * (b - a); f = c + v * (d - c)
    return e + w * (f - e)

def fbm(x, y, z, oct, fw):
    """fbm con antialias: fw = tamaño de un píxel en unidades de ruido (por píxel)."""
    v = 0.0; a = 0.5; f = 1.0; norm = 0.0
    for k in range(oct):
        # atenúa las octavas más finas que dos píxeles (evita el titileo y el "pixelado")
        att = np.clip(1.6 - f * fw * 2.2, 0, 1)
        v = v + a * att * perlin3(x * f + k * 17.3, y * f - k * 9.1, z * (1 + 0.35 * k) + k * 3.7)
        norm += a; a *= 0.5; f *= 2.03
    return v / norm

def campo(X, Z, t, fw, sem):
    """Densidad sin umbral en el plano de nubes (X a lo ancho, Z hacia el horizonte)."""
    vx = 0.020 * t                     # deriva lateral (unidades de plano por segundo)
    ev = 0.012 * t                     # evolución de la forma
    x = X + vx + sem; z = Z
    # domain warp suave: formas orgánicas sin aspecto de textura corrida
    qx = fbm(x * 0.9, z * 0.9, ev + 11, 3, fw * 0.9)
    qz = fbm(x * 0.9 + 5.2, z * 0.9 + 1.3, ev + 23, 3, fw * 0.9)
    n = fbm(x * 1.6 + 0.55 * qx, z * 1.6 + 0.55 * qz, ev, 7, fw * 1.6)
    g = fbm(x * 0.35, z * 0.35, ev * 0.5 + 40, 2, fw * 0.35)   # agrupa: claros de cielo
    return n + 0.55 * g

def render(W, H, t, T, cob=0.10, claro=None):
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    u = (u + 0.5) / W; v = (v + 0.5) / H            # v = 0 arriba
    asp = W / H
    vh = 1.32                                       # horizonte un poco debajo del borde
    dist = 1.0 / (vh - v)                           # distancia al punto del plano
    X = (u - 0.5) * asp * dist * 1.0
    Z = dist * 1.6
    fw = (dist / H) * np.maximum(asp * 1.0, 1.6 * dist)    # tamaño aprox. del píxel en el plano
    fw = fw.astype(np.float32)
    a = t / T
    def dens(Xs, Zs):
        A = campo(Xs, Zs, t, fw, 0.0)
        B = campo(Xs, Zs, t - T, fw, 0.0)
        m = (1 - a) * A + a * B
        return m / np.sqrt((1 - a) ** 2 + a ** 2)
    n = dens(X, Z)
    c0 = 0.04 - cob; c1 = 0.30 - cob
    d = np.clip((n - c0) / (c1 - c0), 0, 1); d = d * d * (3 - 2 * d)
    if claro is not None:
        cx, cy, rx, ry, k = claro
        r = np.sqrt(((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2)
        s = np.clip((r - 0.45) / 0.55, 0, 1); s = s * s * (3 - 2 * s)
        d = d * (1 - k * (1 - s))
    # luz: se mira hacia el horizonte (la luz viene de la puesta, abajo)
    sh = np.zeros_like(d)
    for i, step in enumerate((0.035, 0.08, 0.14, 0.22)):
        ni = dens(X, Z + step)
        di = np.clip((ni - c0) / (c1 - c0), 0, 1)
        sh += di * (0.40, 0.28, 0.20, 0.12)[i]
    luz = np.exp(-2.2 * sh)
    borde = np.clip(d * (1 - d) * 4, 0, 1) * luz          # filo iluminado
    cielo = ARRIBA[None, None] + (ABAJO - ARRIBA)[None, None] * (v[..., None] ** 1.15)
    nube = SOMBRA[None, None] + (NUBE - SOMBRA)[None, None] * (luz[..., None] ** 0.9)
    nube = nube + 0.10 * borde[..., None] * NUBE[None, None]
    alpha = (1 - np.exp(-3.0 * d))[..., None] * 0.95
    # las nubes lejanas se funden con el aire del horizonte (perspectiva aérea)
    aire = np.clip((v - 0.55) / 0.45, 0, 1)[..., None] ** 1.5
    nube = nube + (cielo - nube) * 0.45 * aire
    col = cielo + (nube - cielo) * alpha
    return lin2srgb(col)

if __name__ == '__main__':
    W, H, t = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3])
    img = render(W, H, t, 12.0)
    from PIL import Image
    Image.fromarray((img * 255 + 0.5).astype(np.uint8)).save(sys.argv[4])
