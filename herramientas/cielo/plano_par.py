import numpy as np, sys, os
AQUI = os.path.dirname(os.path.abspath(__file__))
from multiprocessing import Pool
sys.path.insert(0, AQUI)
from plano import campo
X0, X1, Z0, Z1, s = -3.4, 5.1, 1.0, 6.4, 0.0008
xs = np.arange(X0, X1, s, dtype=np.float32); zs = np.arange(Z0, Z1, s, dtype=np.float32)
def trozo(i0):
    i1 = min(i0 + 64, len(zs))
    zz, xx = np.meshgrid(zs[i0:i1], xs, indexing='ij')
    return i0, campo(xx, zz, 1.0).astype(np.float32)
if __name__ == '__main__':
    P = np.empty((len(zs), len(xs)), np.float32)
    with Pool(4) as p:
        for i0, blk in p.imap_unordered(trozo, range(0, len(zs), 64)):
            P[i0:i0 + blk.shape[0]] = blk
    np.savez(AQUI + '/plano-hi.npz', P=P, X0=X0, Z0=Z0, s=s)
    print(P.shape, P.mean(), P.std())
