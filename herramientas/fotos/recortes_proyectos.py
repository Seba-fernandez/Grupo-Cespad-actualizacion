# -*- coding: utf-8 -*-
"""
Arma las versiones chicas de las fotos de Proyectos para las tiras.

    python3 herramientas/fotos/recortes_proyectos.py

Por cada original img/proyectos/<nombre>.webp escribe en img/proyectos/tira/:
    <nombre>-s.webp   escalada para cubrir 320x214 (celu, pantallas comunes)
    <nombre>-m.webp   escalada para cubrir 576x384 (compu, pantallas 2x)
No recorta: la tira recorta con object-fit: cover y el visor usa la versión
chica como base mientras baja el original, así que tiene que tener la misma
forma que el original. Nunca agranda. Pisa lo que haya.
Necesita Pillow (pip install pillow).
"""
import glob
import os

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIGEN = os.path.join(RAIZ, 'img', 'proyectos')
DESTINO = os.path.join(ORIGEN, 'tira')
CAJAS = (('s', 320, 214), ('m', 576, 384))

os.makedirs(DESTINO, exist_ok=True)
for ruta in sorted(glob.glob(os.path.join(ORIGEN, '*.webp'))):
    nombre = os.path.splitext(os.path.basename(ruta))[0]
    im = Image.open(ruta).convert('RGB')
    w, h = im.size
    for suf, cw, ch in CAJAS:
        s = min(1, max(cw / w, ch / h))
        chica = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
        salida = os.path.join(DESTINO, '%s-%s.webp' % (nombre, suf))
        chica.save(salida, 'WEBP', quality=74, method=6)
        print('%s  %dx%d  %d KB' % (os.path.relpath(salida, RAIZ), chica.width, chica.height,
                                     os.path.getsize(salida) // 1024))
