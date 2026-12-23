"""Controles en otro motor de navegador (DECISIONES §2.57).

Corre con CESPAD_MOTOR=webkit (el motor de Safari) o firefox, además de
chromium. Pensado para la acción "Navegadores" de GitHub, que baja los motores;
en una compu con Playwright también anda: `CESPAD_MOTOR=webkit python
herramientas/medir/motores.py`.

Qué revisa, en la rama:
- Errores de JS y de consola, desborde horizontal, toques de menos de 24 px y
  (si está axe-core, AXE_JS=ruta) accesibilidad, en 375, 390, 820 y 1440 px.
- Hero: la marca y el resto terminan visibles.
- Deportes en el celu: deslizar la pista a fútbol marca la pestaña de fútbol,
  la tarjeta queda centrada y su foto cargada.
- Comparativa: en celu la franja responde a teclado y a toques en los bordes, y no fuera de ella; en tablet y compu va quieta.
- Cartas: la sección de abajo se hunde al taparla (con animation-timeline o
  con el respaldo en JS, según lo que tenga el motor).
Deja capturas por sección en salida/motores/<motor>/. Sale con 1 si algo falla.
"""
import os
import sys

from playwright.sync_api import sync_playwright

import comun

MOTOR = comun.MOTOR
SALIDA = comun.SALIDA / "motores" / MOTOR
TAM = [(375, 667), (390, 844), (820, 1180), (1440, 900)]
SECCIONES = [".hero", ".nosotros", ".deportes", ".parquizacion", ".por-que",
             ".comparativa", ".proceso", ".cierre", ".contacto", ".site-footer"]
AXE = os.environ.get("AXE_JS")

TOQUE = """() => { const out = [];
  document.querySelectorAll('a[href],button,input,select,textarea,[role=tab],[role=radio],[role=slider],[tabindex="0"]').forEach((e) => {
    if (e.closest('[hidden],[aria-hidden=true],[inert]')) return;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return;
    let r = e.getBoundingClientRect();
    if (e.type === 'radio') { const l = e.closest('label'); if (l) r = l.getBoundingClientRect(); }
    if (!r.width || !r.height) return;
    if (e.closest('p,li') && e.tagName === 'A' && cs.display === 'inline') return;
    if (r.width < 24 || r.height < 24) out.push(String(e.className || e.tagName).slice(0, 30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }); return out; }"""
DESBORDE = """() => document.documentElement.scrollWidth - document.documentElement.clientWidth"""


def ruido(texto):
    # Las fallas de carga se cuentan aparte por URL (abajo), sin el /_vercel/insights
    # que sólo existe en Vercel ni Clarity, que la prueba bloquea.
    return any(x in texto for x in ("clarity", "_clck", "_clsk", "ResizeObserver loop", "Failed to load resource", "ERR_FAILED", "net::"))


def abrir(browser, ancho, alto, **extra):
    ctx = comun.contexto(browser, ancho, **extra)
    ctx.set_default_timeout(20000)
    page = ctx.new_page()
    page.set_viewport_size({"width": ancho, "height": alto})
    errores = []
    page.on("pageerror", lambda e: errores.append("JS " + str(e)[:160]))
    page.on("console", lambda m: errores.append(m.text[:160]) if m.type == "error" and not ruido(m.text) else None)
    page.on("response", lambda r: errores.append(f"{r.status} {r.url[-60:]}")
            if r.status >= 400 and "/_vercel/" not in r.url else None)
    page.route("**/*clarity.ms*", lambda r: r.abort())
    return ctx, page, errores


def general(browser, url, ancho, alto):
    ctx, page, errores = abrir(browser, ancho, alto)
    page.goto(url, wait_until="load")
    page.wait_for_timeout(3500)   # entrada del hero
    hero = page.evaluate("""() => {
      const m = document.querySelector('.hero .hero-brand');
      const k = document.querySelector('.hero .hero-kicker');
      return { marca: m ? +getComputedStyle(m).opacity : 0, kicker: k ? +getComputedStyle(k).opacity : 0 };
    }""")
    comun.recorrer(page)
    page.wait_for_timeout(600)
    axe = []
    if AXE and os.path.exists(AXE):
        page.add_script_tag(path=AXE)
        axe = page.evaluate("""async () => (await axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa']}))
          .violations.map((v) => v.id + '(' + v.nodes.length + '): ' + v.nodes[0].target.join(' '))""")
        # Falso positivo conocido (§2.47): el texto de la estándar tapado por la capa CESPAD.
        axe = [x for x in axe if not x.startswith("color-contrast(1): .vs-t--e")]
    toque = page.evaluate(TOQUE)
    desborde = page.evaluate(DESBORDE)
    if ancho in (390, 1440):
        SALIDA.mkdir(parents=True, exist_ok=True)
        for sel in SECCIONES:
            el = page.query_selector(sel)
            if el:
                el.scroll_into_view_if_needed()
                page.wait_for_timeout(700)
                page.screenshot(path=str(SALIDA / f"{ancho}-{sel[1:]}.png"))
    ctx.close()
    bien = not errores and not toque and desborde <= 0 and not axe and hero["marca"] > 0.99 and hero["kicker"] > 0.99
    return bien, (f"errores {errores or 0} · toques<24 {toque or 0} · desborde {desborde} px · "
                  f"axe {axe or ('ok' if AXE else 'sin correr')} · hero marca {hero['marca']} kicker {hero['kicker']}")


def deportes(browser, url):
    ctx, page, errores = abrir(browser, 390, 844)
    page.goto(url, wait_until="load")
    page.wait_for_timeout(1200)
    page.evaluate("document.querySelector('#deportes').scrollIntoView()")
    page.wait_for_timeout(1500)
    page.evaluate("""() => { const p = document.querySelector('#deportes .deportes-card');
      const d = p.querySelectorAll('.deporte-detail'); p.scrollTo({ left: d[2].offsetLeft - d[0].offsetLeft, behavior: 'smooth' }); }""")
    page.wait_for_timeout(2500)
    r = page.evaluate("""() => {
      const tab = document.querySelector('#deportes [role=tab][aria-selected=true]');
      const f = document.querySelector('#panel-futbol').getBoundingClientRect();
      const img = document.querySelector('#panel-futbol .deporte-detail-img');
      return { tab: tab ? tab.id : null, izq: Math.round(f.left), der: Math.round(innerWidth - f.right),
               foto: !!(img && img.complete && img.naturalWidth), transform: getComputedStyle(document.querySelector('#panel-futbol')).transform };
    }""")
    page.screenshot(path=str(SALIDA / "390-deportes-futbol.png"))
    ctx.close()
    bien = r["tab"] == "tab-futbol" and abs(r["izq"] - r["der"]) <= 3 and r["foto"] and not errores
    return bien, f"pestaña {r['tab']} · márgenes {r['izq']}/{r['der']} px · foto {'ok' if r['foto'] else 'NO'} · reposo {r['transform']} · errores {errores or 0}"


def comparativa(browser, url, ancho, alto):
    """Celu: teclado, toque en el borde de la pantalla y lejos del círculo, y
    toque fuera de la franja (no mueve). Desde 768 px: quieta y sin franja."""
    ctx, page, errores = abrir(browser, ancho, alto)
    page.goto(url, wait_until="load")
    page.wait_for_timeout(1200)
    page.evaluate("document.documentElement.style.scrollBehavior='auto'; scrollBy(0, document.querySelector('.cmp').getBoundingClientRect().top - 120)")
    page.wait_for_timeout(3000)
    if ancho >= 768:
        r = page.evaluate("""() => ({ franja: document.querySelector('.cmp-riel').offsetParent !== null,
          textos: [...document.querySelectorAll('.cmp-capa--e .cmp-t--e:not(.cmp-abierta), .cmp-capa--c .cmp-t--c:not(.cmp-abierta)')]
            .filter(t => t.offsetHeight && getComputedStyle(t).opacity === '1').length })""")
        ctx.close()
        return not r["franja"] and r["textos"] == 10 and not errores, f"quieta · {r['textos']} textos a la vista · errores {errores or 0}"
    valor = lambda: page.evaluate("+document.querySelector('.cmp [role=slider]').getAttribute('aria-valuenow')")
    pasos = []
    def paso(nombre, accion, ok):
        accion()
        page.wait_for_timeout(1300)
        pasos.append((nombre, valor(), ok(valor())))
    page.focus(".cmp [role=slider]")
    alto_, bajo, medio = (lambda v: v > 68), (lambda v: v < 32), (lambda v: 48 <= v <= 52)
    paso("Fin", lambda: page.keyboard.press("End"), alto_)
    paso("tira CESPAD", lambda: page.mouse.click(ancho - 4, alto * 0.7), medio)
    paso("izq de la línea", lambda: page.mouse.click(ancho / 2 - 34, alto * 0.3), alto_)
    paso("Inicio", lambda: page.keyboard.press("Home"), bajo)
    paso("tira estándar", lambda: page.mouse.click(4, alto * 0.7), medio)
    paso("fuera", lambda: page.mouse.click(ancho * 0.8, alto * 0.5), medio)
    ctx.close()
    return all(p[2] for p in pasos) and not errores, " · ".join(f"{n} {v}" for n, v, _ in pasos) + f" · errores {errores or 0}"


def cartas(browser, url):
    ctx, page, errores = abrir(browser, 1440, 900)
    page.goto(url, wait_until="load")
    page.wait_for_timeout(1200)
    soporte = page.evaluate("CSS.supports('animation-timeline: view()')")
    # Deportes tapa a Nosotros: se baja hasta que Deportes cubra media pantalla.
    y = page.evaluate("document.querySelector('.deportes').getBoundingClientRect().top + scrollY - innerHeight * 0.5")
    for k in range(1, 9):
        page.mouse.wheel(0, 0)
        page.evaluate(f"window.scrollTo(0, {y} * {k} / 8)")
        page.wait_for_timeout(80)
    page.wait_for_timeout(900)
    r = page.evaluate("""() => { const n = document.querySelector('.nosotros');
      const v = n.querySelector('.carta-velo');
      return { t: getComputedStyle(n).transform, velo: v ? +getComputedStyle(v).opacity : null }; }""")
    ctx.close()
    hundida = r["t"] not in ("none", "matrix(1, 0, 0, 1, 0, 0)") or (r["velo"] or 0) > 0.02
    return hundida and not errores, (f"animation-timeline {'sí' if soporte else 'no (respaldo JS)'} · "
                                    f"Nosotros {r['t']} · velo {r['velo']} · errores {errores or 0}")


def reveals(browser, url, ancho):
    """Con "reducir movimiento", todo lo que aparece al bajar tiene que quedar visible."""
    ctx, page, errores = abrir(browser, ancho, comun.ALTOS.get(ancho, 900), reduced_motion="reduce")
    page.goto(url, wait_until="load")
    page.wait_for_timeout(800)
    comun.recorrer(page)
    page.wait_for_timeout(1500)
    pos = page.evaluate("[Math.round(scrollY), document.documentElement.scrollHeight, innerHeight]")
    r = page.evaluate("""() => {
      const ocultos = [...document.querySelectorAll('[data-reveal]')].filter((e) =>
        !e.closest('[hidden]') && parseFloat(getComputedStyle(e).opacity) < 0.99);
      return { n: ocultos.length, cuadros: window.gsap ? gsap.ticker.frame : -1,
        ej: ocultos.slice(0, 4).map((e) => String(e.className).slice(0, 30) + ' op=' + getComputedStyle(e).opacity +
          ' vis=' + e.classList.contains('is-visible') + ' top=' + Math.round(e.getBoundingClientRect().top)) };
    }""")
    ctx.close()
    return r["n"] == 0 and not errores, (f"ocultos {r['n']} · scroll {pos} · cuadros de GSAP {r['cuadros']} · "
                                        f"{r['ej']} · errores {errores or 0}")


def main():
    fallas = 0
    with comun.sitios() as urls, sync_playwright() as pw:
        browser = comun.navegador(pw)
        url = urls["rama"]
        print(f"motor: {MOTOR} {browser.version}")
        resultados = [(f"general {a}x{h}", *general(browser, url, a, h)) for a, h in TAM]
        resultados.append(("deportes celu", *deportes(browser, url)))
        resultados += [(f"comparativa {a}", *comparativa(browser, url, a, h)) for a, h in ((384, 832), (820, 1180), (1440, 900))]
        resultados.append(("cartas 1440", *cartas(browser, url)))
        resultados += [(f"reducir movimiento {a}", *reveals(browser, url, a)) for a in (390, 1440)]
        browser.close()
    for nombre, ok, detalle in resultados:
        fallas += not ok
        print(f"{'OK   ' if ok else 'FALLA'} {MOTOR} · {nombre}: {detalle}")
    sys.exit(1 if fallas else 0)


if __name__ == "__main__":
    main()
