# -*- coding: utf-8 -*-
"""
Verifica que el sistema de diseno diga la verdad y que la deuda no crezca.

    python design-system/verificar.py                  tokens: tokens.json vs styles.css vs <style> critico
    python design-system/verificar.py --estricto       lo anterior + trinquete contra base.json
    python design-system/verificar.py --actualizar-base   reescribe base.json con los conteos de hoy

Tokens: se lee el valor efectivo (el ultimo que gana) de los :root de nivel
superior de styles.css y del <style> de index.html. Los :root dentro de un
@media no se comparan (son variantes por ancho, no el valor base).
Trinquete: cuenta los valores crudos (hex, rgba, font-size, line-height,
duraciones, radios, !important, cortes de @media) fuera de :root y falla con
--estricto solo si alguno SUBE respecto de base.json. Si baja, avisa.

Sale con codigo 1 si encuentra una diferencia.
"""
import io
import json
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FAMILIAS = ('color', 'spacing', 'radius', 'shadow', 'motion')

# Los accent-* se escriben en CSS como rgba(var(--accent-rgb), a); el JSON lleva
# el valor resuelto. Se normaliza antes de comparar.
ACCENT_RGB = '200, 241, 53'
# color-pasto no es un token: esta escrito directo en .bg-pasto.
SIN_TOKEN = {'color-pasto': 'esta hardcodeado en .bg-pasto, no en :root'}
# Tokens que se explican en prosa (el formato no admite gradientes ni filtros)
# o que no son valores de diseno.
PROSA = {'accent-rgb', 'font-display', 'font-body', 'font-tab', 'font-num', 'reveal-delay',
         'glass-frost', 'glass-sheen', 'glass-rim', 'glass-filter', 'title-lg', 'title-sm', 'display-deporte',
         'cinta-frase', 'cinta-marca'}


def normalizar(v):
    v = ' '.join(v.split())
    v = v.replace('var(--accent-rgb)', ACCENT_RGB)
    v = re.sub(r'(\d)0+(?=[,)\s])', r'\1', v)  # 0.20 == 0.2
    return v.replace(' ', '')


def sin_comentarios(t):
    return re.sub(r'/\*.*?\*/', '', t, flags=re.S)


def roots_efectivos(css):
    """Tokens de los :root de nivel superior; si se repite, gana el ultimo."""
    t = sin_comentarios(css)
    res, depth, ini, desde = {}, 0, None, 0
    for i, c in enumerate(t):
        if c == '{':
            if depth == 0 and t[desde:i].strip() == ':root':
                ini = i + 1
            depth += 1
            desde = i + 1
        elif c == '}':
            depth -= 1
            if depth == 0 and ini is not None:
                for m in re.finditer(r'--([a-z0-9-]+)\s*:\s*([^;]+);', t[ini:i]):
                    res[m.group(1)] = ' '.join(m.group(2).split())
                ini = None
            desde = i + 1
        elif c == ';' and depth == 0:
            desde = i + 1
    return res


def critico(html):
    m = re.search(r'<style>(.*?)</style>', html, re.S)
    return roots_efectivos(m.group(1)) if m else {}


# ---- trinquete -------------------------------------------------------------

def fuera_de_root(css):
    return re.sub(r':root\s*\{[^{}]*\}', '', sin_comentarios(css))


def declaraciones(t):
    return re.findall(r'([a-z-]+)\s*:\s*([^;{}]+)(?=[;}])', t)


def contar(css):
    t = fuera_de_root(css)
    decl = declaraciones(t)
    c = dict.fromkeys(('hex', 'rgba', 'font_size', 'line_height', 'duraciones',
                       'radios', 'important', 'cortes_media'), 0)
    for prop, v in decl:
        c['hex'] += len(re.findall(r'#[0-9a-fA-F]{3,8}\b', v))
        c['rgba'] += len(re.findall(r'rgba?\((?!\s*var\(--accent-rgb)', v))
        if prop == 'font-size' and 'var(' not in v:
            c['font_size'] += 1
        if prop == 'line-height' and 'var(' not in v and v.strip() not in ('inherit', 'normal'):
            c['line_height'] += 1
        if prop in ('transition', 'transition-duration', 'animation', 'animation-duration'):
            c['duraciones'] += len(re.findall(r'(?<![\w.-])\d*\.?\d+m?s\b', re.sub(r'var\([^)]*\)', '', v)))
        if (prop == 'border-radius' or re.fullmatch(r'border-\w+-\w+-radius', prop)) \
                and 'var(' not in v and v.strip() not in ('0', '50%', '100%', 'inherit'):
            c['radios'] += 1
    c['important'] = len(re.findall(r'!important', t))
    c['cortes_media'] = len(set(re.findall(r'\((?:min|max)-width:\s*([\d.]+)px\)', t)))
    return c


def trinquete(css, base):
    hoy = contar(css)
    suben = {k: (base.get(k, 0), v) for k, v in hoy.items() if v > base.get(k, 0)}
    bajan = {k: (base.get(k, 0), v) for k, v in hoy.items() if v < base.get(k, 0)}
    return hoy, suben, bajan


# ---- tokens ----------------------------------------------------------------

def verificar_tokens(raiz):
    css = io.open(os.path.join(raiz, 'styles.css'), encoding='utf-8').read()
    html = io.open(os.path.join(raiz, 'index.html'), encoding='utf-8').read()
    reales, crit = roots_efectivos(css), critico(html)
    ds = json.load(io.open(os.path.join(raiz, 'design-system', 'tokens.json'), encoding='utf-8'))
    exc = ds.get('excepciones', {})

    ok, problemas = 0, []
    documentados = set()
    for fam in FAMILIAS:
        for t in ds[fam]['tokens']:
            n, v = t['name'], t['value']
            documentados.add(n)
            if n in SIN_TOKEN:
                continue
            if n not in reales:
                problemas.append('  --%s esta en tokens.json pero NO en styles.css' % n)
            elif normalizar(reales[n]) != normalizar(v):
                problemas.append('  --%s: tokens.json=%s | styles.css=%s'
                                 % (n, ' '.join(v.split()), reales[n]))
            else:
                ok += 1

    for n in sorted(set(reales) | set(crit)):
        e = exc.get(n, {})
        if n in reales and n not in crit:
            if e.get('solo') != 'styles':
                problemas.append('  --%s esta en styles.css pero NO en el <style> critico '
                                 '(si es a proposito: "excepciones" en tokens.json)' % n)
        elif n in crit and n not in reales:
            if e.get('solo') != 'critico':
                problemas.append('  --%s esta en el critico pero NO en styles.css' % n)
        elif normalizar(reales[n]) != normalizar(crit[n]):
            if normalizar(e.get('critico', '')) != normalizar(crit[n]):
                problemas.append('  --%s: styles.css=%s | critico=%s' % (n, reales[n], crit[n]))

    sin_doc = sorted(n for n in set(reales) - documentados - PROSA if not n.startswith('text-'))
    print('Tokens documentados que coinciden con styles.css: %d (styles.css tiene %d, el critico %d)'
          % (ok, len(reales), len(crit)))
    if sin_doc:
        problemas.append('Sin documentar en tokens.json: ' + ', '.join('--' + n for n in sin_doc))
    return problemas


def main(argv, raiz=RAIZ):
    estricto = '--estricto' in argv
    problemas = verificar_tokens(raiz)
    css = io.open(os.path.join(raiz, 'styles.css'), encoding='utf-8').read()
    ruta_base = os.path.join(raiz, 'design-system', 'base.json')

    if '--actualizar-base' in argv:
        io.open(ruta_base, 'w', encoding='utf-8', newline='\n').write(
            json.dumps(contar(css), indent=2) + '\n')
        print('base.json actualizado: %s' % contar(css))

    if estricto:
        base = json.load(io.open(ruta_base, encoding='utf-8'))
        hoy, suben, bajan = trinquete(css, base)
        print('Conteos crudos: ' + ', '.join('%s=%d' % kv for kv in hoy.items()))
        for k, (b, h) in suben.items():
            problemas.append('  SUBE %s: %d -> %d (base.json). Usar un token o bajarlo.' % (k, b, h))
        for k, (b, h) in bajan.items():
            print('  baja %s: %d -> %d. Bien: corre --actualizar-base para fijar el nuevo piso.' % (k, b, h))

    if problemas:
        print('\nPROBLEMAS:\n' + '\n'.join(problemas))
        return 1
    print('OK: tokens.json, styles.css y el critico dicen lo mismo.' +
          (' Nada crudo subio.' if estricto else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
