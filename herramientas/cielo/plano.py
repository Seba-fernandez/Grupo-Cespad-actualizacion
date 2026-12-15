# Precalcula el campo de nubes en el plano del cielo (X lateral, Z hacia el horizonte).
import numpy as np, sys, os
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from render import perlin3

def fbm2(x, z, oct, f0, seed):
    v = np.zeros_like(x); a = 0.5; f = f0; nrm = 0
    for k in range(oct):
        v += a * perlin3(x * f + k * 17.3 + seed, z * f - k * 9.1, np.full_like(x, k * 3.7 + seed * 0.1))
        nrm += a; a *= 0.5; f *= 2.03
    return v / nrm

def campo(x, z, esc):
    x = x * esc; z = z * esc
    qx = fbm2(x, z, 3, 0.9, 11.0); qz = fbm2(x + 5.2, z + 1.3, 3, 0.9, 23.0)
    n = fbm2(x + 0.55 * qx / 1.6, z + 0.55 * qz / 1.6, 7, 1.6, 0.0)
    g = fbm2(x, z, 2, 0.35, 40.0)
    return n + 0.55 * g

def plano(X0, X1, Z0, Z1, s, esc, out):
    xs = np.arange(X0, X1, s, dtype=np.float32); zs = np.arange(Z0, Z1, s, dtype=np.float32)
    P = np.empty((len(zs), len(xs)), np.float32)
    paso = max(1, 4_000_000 // len(xs))
    for i in range(0, len(zs), paso):
        zz, xx = np.meshgrid(zs[i:i + paso], xs, indexing='ij')
        P[i:i + paso] = campo(xx, zz, esc)
    np.savez(out, P=P, X0=X0, Z0=Z0, s=s)
    return P

if __name__ == '__main__':
    X0, X1, Z0, Z1, s, esc = map(float, sys.argv[1:7])
    P = plano(X0, X1, Z0, Z1, s, esc, sys.argv[7])
    print(P.shape, P.min(), P.max(), P.mean(), P.std())
