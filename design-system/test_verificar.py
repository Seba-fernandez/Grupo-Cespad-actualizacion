# -*- coding: utf-8 -*-
"""python design-system/test_verificar.py  (sin dependencias)"""
import contextlib
import io
import json
import os
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import verificar

ROOT = ':root { --color-bg: #0e1410; }\n'
TOKENS = {'color': {'tokens': [{'name': 'color-bg', 'value': '#0e1410'}]},
          'spacing': {'tokens': []}, 'radius': {'tokens': []},
          'shadow': {'tokens': []}, 'motion': {'tokens': []}}
HTML = '<style>' + ROOT + '</style>'


def correr(css, base):
    """Arma un repo chico y corre --estricto. Devuelve el codigo de salida."""
    with tempfile.TemporaryDirectory() as d:
        os.mkdir(os.path.join(d, 'design-system'))
        for ruta, txt in (('styles.css', css), ('index.html', HTML),
                          ('design-system/tokens.json', json.dumps(TOKENS)),
                          ('design-system/base.json', json.dumps(base))):
            io.open(os.path.join(d, ruta), 'w', encoding='utf-8').write(txt)
        with contextlib.redirect_stdout(io.StringIO()):
            return verificar.main(['--estricto'], raiz=d)


CSS = ROOT + '.a { color: #fff; border-radius: 4px; }\n@media (min-width: 600px) { .a { color: #000; } }\n'
base = verificar.contar(CSS)
assert base['hex'] == 2 and base['radios'] == 1 and base['cortes_media'] == 1, base

assert correr(CSS, base) == 0                                   # igual a la base: pasa
assert correr(CSS + '.b { color: #abc; }\n', base) == 1         # un hex de mas: falla
assert correr(CSS + '.b { margin: 0 !important; }\n', base) == 1
assert correr(CSS.replace('#000', 'var(--color-bg)'), base) == 0  # baja: pasa (solo avisa)
assert correr(CSS.replace('#0e1410', '#111111'), base) == 1  # token distinto al JSON: falla

print('OK: 5 pruebas')
