# Mosaico sin costuras de img/textura-cesped.webp (césped sintético real, Pexels).
# 1) Se corre media baldosa (los bordes nuevos son columnas/filas vecinas de la
#    foto: empalman solos) y se cubre la cruz de costura del centro con la foto
#    original, fundida con conservación de contraste. 2) Se aplana la luz de
#    baja frecuencia (las manchas que se repetían en grilla).
import numpy as np, sys
from PIL import Image, ImageFilter
u = np.asarray(Image.open(sys.argv[1]).convert('L'), np.float32) / 255.0
M, N = u.shape
rol = np.roll(u, (M // 2, N // 2), axis=(0, 1))
y = np.abs(np.arange(M) - (M - 1) / 2)[:, None] / (M / 2)   # 0 centro, 1 borde
x = np.abs(np.arange(N) - (N - 1) / 2)[None, :] / (N / 2)
def ss(a, b, t): t = np.clip((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# w = 1 cerca del borde (rolled), 0 cerca del centro (original)
w = np.maximum(ss(0.45, 0.9, y), ss(0.45, 0.9, x))
mu = u.mean()
out = (w * (rol - mu) + (1 - w) * (u - mu)) / np.sqrt(w ** 2 + (1 - w) ** 2) + mu
def blur_wrap(a, r):
    big = np.tile(a, (3, 3))
    im = Image.fromarray(np.clip(big * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im, np.float32)[M:2 * M, N:2 * N] / 255.0
lo = blur_wrap(out, float(sys.argv[3]))
flat = out / np.maximum(lo, 1e-3) * mu
flat = (flat - flat.mean()) / flat.std() * u.std() + mu
Image.fromarray(np.clip(flat * 255 + 0.5, 0, 255).astype(np.uint8)).save(sys.argv[2])
