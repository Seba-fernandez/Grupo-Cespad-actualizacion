# Renderiza el loop del cielo y lo guarda como master sin pérdida (FFV1 rgb48).
import numpy as np, sys, os, json, subprocess
AQUI = os.path.dirname(os.path.abspath(__file__))
from multiprocessing import Pool
sys.path.insert(0, AQUI)
from cuadro import Plano, cuadro
from render import lin2srgb
W, H, T, FPS = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4])
prm = json.load(open(sys.argv[5])); out = sys.argv[6]
PL = Plano(AQUI + '/plano-hi.npz')
N = int(round(T * FPS))
def hacer(i):
    col = cuadro(PL, W, H, i / FPS, T, prm)
    rng = np.random.default_rng(i)
    c = lin2srgb(col) * 65535 + (rng.random(col.shape) - rng.random(col.shape)) * 64  # dither 1/4 LSB de 8 bits
    return np.clip(c + 0.5, 0, 65535).astype('<u2').tobytes()
if __name__ == '__main__':
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb48le',
                           '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'ffv1', '-level', '3', out],
                          stdin=subprocess.PIPE)
    with Pool(4) as p:
        for k, b in enumerate(p.imap(hacer, range(N), chunksize=1)):
            ff.stdin.write(b)
            if k % 40 == 0: print(k, '/', N, flush=True)
    ff.stdin.close(); ff.wait(); print('listo', out)
