"""Títulos de más de 2 renglones y desborde horizontal, de 375 a 1440 px.

Uso:  python herramientas/medir/layout.py [--sitio rama|main|ambos]

Renglones: se cuentan las líneas reales del texto (rectángulos del Range por
altura distinta), así no engaña el padding. Desborde: ancho de la página mayor
que la ventana, y la lista de elementos visibles que se pasan del borde.
"""
import argparse

from playwright.sync_api import sync_playwright

import comun

TITULOS = """
() => {
  // Renglones reales: rectángulos de cada nodo de texto, agrupados cuando se
  // pisan en vertical (los títulos partidos en palabras traen un span por palabra).
  const renglones = el => {
    const rects = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      if (!w.currentNode.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(w.currentNode);
      rects.push(...[...r.getClientRects()].filter(x => x.width > 1));
    }
    rects.sort((a, b) => a.top - b.top);
    const lineas = [];
    for (const x of rects) {
      const u = lineas[lineas.length - 1];
      if (u && x.top < u.bottom - x.height * 0.3) u.bottom = Math.max(u.bottom, x.bottom);
      else lineas.push({bottom: x.bottom});
    }
    return lineas.length;
  };
  const salida = [];
  for (const h of document.querySelectorAll('h1, h2, .cierre-titulo')) {
    if (h.closest('[hidden]') || !h.getBoundingClientRect().height) continue;
    // Un h1 con partes en bloque (marca + bajada) se cuenta por parte.
    const partes = [...h.children].filter(c => /block|flex|grid/.test(getComputedStyle(c).display));
    for (const p of (partes.length > 1 ? partes : [h]))
      salida.push({texto: p.textContent.replace(/\\s+/g, ' ').trim().slice(0, 60), renglones: renglones(p)});
  }
  return salida;
}
"""

DESBORDE = """
() => {
  const w = document.documentElement.clientWidth;
  const fuera = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('[hidden], [aria-hidden=true], .marquee-specs')) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    let p = el.parentElement, recortado = false;
    while (p && p !== document.body) {
      const o = getComputedStyle(p).overflowX;
      if (o === 'hidden' || o === 'clip' || o === 'auto' || o === 'scroll') { recortado = true; break; }
      p = p.parentElement;
    }
    if (!recortado && (r.right > w + 1 || r.left < -1))
      fuera.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + [...el.classList].join('.')) + ` (${Math.round(r.left)}–${Math.round(r.right)})`);
  }
  return {pagina: document.documentElement.scrollWidth - w, fuera: fuera.slice(0, 8)};
}
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sitio", default="ambos", choices=["rama", "main", "ambos"])
    args = ap.parse_args()
    with comun.sitios() as urls, sync_playwright() as pw:
        browser = comun.navegador(pw)
        for sitio in comun.elegir(args.sitio):
            print(f"\n== {sitio} ==")
            for ancho in comun.ANCHOS:
                ctx = comun.contexto(browser, ancho)
                page = ctx.new_page()
                page.goto(urls[sitio], wait_until="load")
                comun.recorrer(page)
                page.evaluate("document.fonts.ready")
                largos = [t for t in page.evaluate(TITULOS) if t["renglones"] > 2]
                d = page.evaluate(DESBORDE)
                ctx.close()
                print(f"{ancho:4} px · títulos >2 renglones: {len(largos)} · desborde página: {d['pagina']} px"
                      f" · elementos afuera: {len(d['fuera'])}")
                for t in largos:
                    print(f"         {t['renglones']} renglones: {t['texto']}")
                for f in d["fuera"]:
                    print(f"         afuera: {f}")
        browser.close()


if __name__ == "__main__":
    main()
