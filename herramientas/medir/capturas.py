"""Capturas por sección en 375, 390, 820, 1280 y 1440 px.

Uso:  python herramientas/medir/capturas.py [--sitio rama|main|ambos] [--escala 2]
                                            [--css hoja.css] [--salida carpeta] [--anchos 390,1440]
                                            [--estado padel:Azul,tenis:Terracota] [--js a.js,b.js]

--css inyecta una hoja encima de styles.css; --estado hace clic en el tab y en el
swatch (deporte:Color) antes de capturar. --js ejecuta un archivo con page.evaluate
después de cargar y antes del CSS y del estado (maquetas que reordenan el DOM).

Salen en herramientas/medir/salida/capturas/<sitio>/<ancho>/NN-seccion.png.
Escala 1 para revisar; 2 para mostrarle a Sebas.
"""
import argparse
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

import comun

TAPAN = ".site-header, .whatsapp-fab { visibility: hidden !important; }"

SECCIONES = """
() => [...document.querySelectorAll('header, main > section, body > section, .marquee-specs, footer')]
  .filter(el => !el.hidden && el.getBoundingClientRect().height > 0)
  .map((el, i) => ({i, nombre: el.id || el.className.split(' ')[0] || el.tagName.toLowerCase()}))
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sitio", default="ambos", choices=["rama", "main", "ambos"])
    ap.add_argument("--escala", type=int, default=1)
    ap.add_argument("--css")
    ap.add_argument("--salida", default=str(comun.SALIDA / "capturas"))
    ap.add_argument("--anchos", default=",".join(map(str, comun.ANCHOS)))
    ap.add_argument("--estado")
    ap.add_argument("--js")
    args = ap.parse_args()
    anchos = [int(a) for a in args.anchos.split(",")]

    with comun.sitios() as urls, sync_playwright() as pw:
        browser = comun.navegador(pw)
        for sitio in comun.elegir(args.sitio):
            for ancho in anchos:
                carpeta = Path(args.salida) / sitio / str(ancho)
                carpeta.mkdir(parents=True, exist_ok=True)
                for viejo in carpeta.glob("*.png"):
                    viejo.unlink()
                ctx = comun.contexto(browser, ancho, args.escala)
                page = ctx.new_page()
                page.goto(urls[sitio], wait_until="load")
                if args.js:
                    for js in args.js.split(","):
                        page.evaluate(Path(js).read_text())
                if args.css:
                    for css in args.css.split(","):
                        page.add_style_tag(content=Path(css).read_text())
                if args.estado:
                    deporte, color = args.estado.split(":")
                    page.click(f'.deportes-tab[data-sport="{deporte}"]')
                    page.click(f'.deporte-detail[data-detail="{deporte}"] .color-swatch[data-color="{color}"]')
                comun.recorrer(page)
                secciones = page.evaluate(SECCIONES)
                todas = page.locator("header, main > section, body > section, .marquee-specs, footer")
                visibles = [i for i in range(todas.count())
                            if todas.nth(i).evaluate("el => !el.hidden && el.getBoundingClientRect().height > 0")]
                for n, (idx, sec) in enumerate(zip(visibles, secciones), 1):
                    nombre = re.sub(r"[^a-z0-9-]", "", sec["nombre"].lower()) or "seccion"
                    el = todas.nth(idx)
                    es_header = el.evaluate("el => el.tagName === 'HEADER'")
                    # El menú fijo y el botón flotante tapan el borde de cada sección: fuera, salvo en el header.
                    el.screenshot(path=str(carpeta / f"{n:02d}-{nombre}.png"), animations="disabled",
                                  style="" if es_header else TAPAN)
                ctx.close()
                print(f"{sitio:4} · {ancho:4} px · {len(visibles)} secciones → {carpeta}")
        browser.close()


if __name__ == "__main__":
    main()
