"""CLS, LCP y fps con CPU 4x más lenta, en 390 y 1440 px, intercalando main y rama.

Uso:  python herramientas/medir/metricas.py [--tandas 3]

Cada tanda carga main y después la rama (o al revés, alternando) en los dos
anchos, para que el ruido de la máquina pegue parejo. LCP varía ±50 ms entre
tandas: eso es ruido.
"""
import argparse
import json
import statistics

from playwright.sync_api import sync_playwright

import comun

OBSERVADORES = """
window.__cls = 0; window.__lcp = 0;
new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
  .observe({type: 'layout-shift', buffered: true});
new PerformanceObserver(l => { const e = l.getEntries(); if (e.length) window.__lcp = e[e.length - 1].startTime; })
  .observe({type: 'largest-contentful-paint', buffered: true});
"""

# Scroll suave de arriba abajo en ~4 s, contando cuadros con requestAnimationFrame.
FPS = """
() => new Promise(res => {
  const alto = document.documentElement.scrollHeight - innerHeight;
  const dur = 4000; let cuadros = 0; const t0 = performance.now();
  const paso = t => {
    cuadros++;
    const p = Math.min(1, (t - t0) / dur);
    scrollTo(0, alto * p);
    if (p < 1) requestAnimationFrame(paso);
    else res(cuadros / ((t - t0) / 1000));
  };
  requestAnimationFrame(paso);
})
"""


def medir(browser, url, ancho):
    ctx = comun.contexto(browser, ancho)
    page = ctx.new_page()
    page.add_init_script(OBSERVADORES)
    comun.cpu_lenta(page, 4)
    page.goto(url, wait_until="load")
    page.wait_for_timeout(2500)
    cls_carga = page.evaluate("window.__cls")
    lcp = page.evaluate("window.__lcp")
    fps = page.evaluate(FPS)
    page.wait_for_timeout(500)
    cls_total = page.evaluate("window.__cls")
    ctx.close()
    return {"cls": round(cls_carga, 3), "cls_scroll": round(cls_total, 3), "lcp": round(lcp), "fps": round(fps, 1)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tandas", type=int, default=3)
    args = ap.parse_args()

    datos = {(s, a): [] for s in ("main", "rama") for a in (390, 1440)}
    with comun.sitios() as urls, sync_playwright() as pw:
        browser = comun.navegador(pw)
        for t in range(args.tandas):
            orden = ("main", "rama") if t % 2 == 0 else ("rama", "main")
            for ancho in (390, 1440):
                for sitio in orden:
                    r = medir(browser, urls[sitio], ancho)
                    datos[(sitio, ancho)].append(r)
                    print(f"tanda {t + 1} · {sitio:4} · {ancho:4} px · {json.dumps(r)}", flush=True)
        browser.close()

    print("\nResumen (mediana; LCP también mín–máx)")
    print(f"{'sitio':5} {'ancho':>5} {'CLS':>6} {'CLS+scroll':>10} {'LCP ms':>16} {'fps':>5}")
    for (sitio, ancho), filas in datos.items():
        med = lambda k: statistics.median(f[k] for f in filas)
        lcps = [f["lcp"] for f in filas]
        print(f"{sitio:5} {ancho:5} {med('cls'):6.3f} {med('cls_scroll'):10.3f} "
              f"{round(med('lcp')):5} ({min(lcps)}–{max(lcps)}) {med('fps'):5.1f}")


if __name__ == "__main__":
    main()
