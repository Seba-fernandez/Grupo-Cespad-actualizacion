"""Portada del reel desde las fotos en alta. REEL_DIR=... python portada.py padel|futbol salida.png"""
import sys, cv2, numpy as np, onnxruntime as ort
import importlib.util, os
sp = importlib.util.spec_from_file_location('reel', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'componer.py')); C = importlib.util.module_from_spec(sp); sp.loader.exec_module(C)
W, H = C.W, C.H; nom, sal = sys.argv[1:3]
z, cx, cy, caja = dict(padel=(1.0, 768, 1290, (430, 780, 1100, 1480)), futbol=(.86, 740, 1330, (300, 700, 1080, 1500)))[nom]   # escala, punto de la foto que va al centro, zona de la pelota
f = C.leer(f'{C.D}/{nom}.png'); M = np.float32([[z, 0, 540 - cx * z], [0, z, 960 - cy * z]])
x0, y0, x1, y1 = caja; q = f[y0:y1, x0:x1]; s = ort.InferenceSession('/root/.u2net/isnet-general-use.onnx')
y = s.run(None, {s.get_inputs()[0].name: (cv2.resize(q[:, :, ::-1], (1024, 1024)) - .5).transpose(2, 0, 1)[None].astype('f')})[0][0, 0]
m = np.zeros(f.shape[:2], np.float32); m[y0:y1, x0:x1] = cv2.resize(y, (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC); b = (m > .5).astype('u1'); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((61, 61), 'u1')))
m = np.clip((m - .1) / .8, 0, 1) * cv2.GaussianBlur(cv2.dilate((lab == 1 + np.argmax(st[1:, 4])).astype('f'), np.ones((31, 31))), (0, 0), 5)
im = cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT); m = np.clip(cv2.warpAffine(m, M, (W, H)), 0, 1); foto = im.copy()
yy = C.yy; im = im * (1 - .38 * np.exp(-((yy - 480) / 260) ** 2) - .42 * np.exp(-((yy - 1390) / 270) ** 2))[..., None]
a = np.maximum(C.linea('PELOTA', 250, 60, 600, ancho=500), C.linea('TENÉS', 250, 604, 600, ancho=416)); t = C.linea('TE FALTA', 112, 64, 1238, aire=4); c = C.linea('LA CANCHA', 260, 60, 1530, ancho=960)
for l, col in ((a, C.TIZA), (t, C.TIZA), (c, C.LIMA)): im = im * (1 - .45 * C.bl(l, 22)[..., None]); im = C.poner(im, l, col)
im = im * (1 - m[..., None]) + foto * 1.04 * m[..., None]
L = cv2.imread(f'{C.R}/img/logo/logo-cespad-512.png', -1).astype(np.float32) / 255; al = L[..., 3]; k = 132 / L.shape[1]; Q = np.float32([[k, 0, 884], [0, k, 1118]])
g = lambda i: cv2.warpAffine(cv2.GaussianBlur(i, (0, 0), 1.4), Q, (W, H)); A = g(al)[..., None]; im = im * (1 - .5 * C.bl(A[..., 0], 14)[..., None]); im = im * (1 - A) + g(L[..., :3] * al[..., None])
cv2.imwrite(sal, (C.final(im, 1, vig=.16, hal=.07, grano=.007) * 255 + .5).astype('u1'))
