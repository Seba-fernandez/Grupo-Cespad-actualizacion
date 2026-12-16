"""Pruebas de funcionamiento: formulario hasta WhatsApp, tabs de Deportes con
teclado y "reducir movimiento". En 390 y 1440 px.

Uso:  python herramientas/medir/pruebas.py [--sitio rama|main|ambos]
Sale con código 1 si algo falla.
"""
import argparse
import sys
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import sync_playwright

import comun

CAPTURAR_OPEN = "window.__abierto = null; window.open = (u) => { window.__abierto = u; return {}; };"


def _elegir(page, campo, n):
    """Elige la opción n de un campo: <select> (main) u opciones a la vista (§2.42)."""
    if page.locator(f"select#{campo}").count():
        page.select_option(f"#{campo}", index=n)
    else:
        page.locator(f"#{campo} input").nth(n - 1).check()


def _marcados(page):
    return page.locator("#contact-form [aria-invalid=true]").count()


def formulario(page):
    page.add_init_script(CAPTURAR_OPEN)
    page.reload(wait_until="load")
    form = page.locator("#contact-form")
    form.scroll_into_view_if_needed()
    siguiente = form.locator("[data-form-siguiente]")
    enviar = form.locator("button[type=submit]")
    deporte = "Pádel" if page.locator("select#deporte").count() else None
    if siguiente.count() and siguiente.is_visible():
        if page.locator("#nombre").is_visible():
            # Orden viejo (§2.27): datos, proyecto, opcional.
            siguiente.click(); page.wait_for_timeout(400)
            if _marcados(page) != 2:
                return False, f"paso 1 vacío: {_marcados(page)} marcados (esperaba 2)"
            page.fill("#nombre", "Prueba Medición"); page.fill("#ciudad", "Córdoba")
            siguiente.click(); page.wait_for_timeout(500)
            siguiente.click(); page.wait_for_timeout(400)
            if _marcados(page) != 2:
                return False, f"paso 2 vacío: {_marcados(page)} marcados (esperaba 2)"
            _elegir(page, "deporte", 2); _elegir(page, "proyecto", 1)
            if _marcados(page) != 0:
                return False, "elegir una opción no limpió el error"
            siguiente.click(); page.wait_for_timeout(500)
            if not enviar.is_visible():
                return False, "no llegó al paso 3"
        else:
            # Orden nuevo (§2.48): proyecto, opcional, datos y enviar.
            siguiente.click(); page.wait_for_timeout(400)
            if _marcados(page) != 2:
                return False, f"paso 1 vacío: {_marcados(page)} marcados (esperaba 2)"
            _elegir(page, "deporte", 2); _elegir(page, "proyecto", 1)
            if _marcados(page) != 0:
                return False, "elegir una opción no limpió el error"
            siguiente.click(); page.wait_for_timeout(500)
            page.fill("#mensaje", "Mensaje de prueba")
            siguiente.click(); page.wait_for_timeout(500)
            if not enviar.is_visible() or not page.locator("#nombre").is_visible():
                return False, "no llegó al paso de datos"
            enviar.click(); page.wait_for_timeout(400)
            if _marcados(page) != 2 or page.evaluate("window.__abierto"):
                return False, f"datos vacíos: {_marcados(page)} marcados (esperaba 2)"
            page.fill("#nombre", "Prueba Medición"); page.fill("#ciudad", "Córdoba")
    else:
        # 1) Vacío: tienen que aparecer los 4 errores y no abrirse WhatsApp.
        enviar.click()
        page.wait_for_timeout(500)
        if _marcados(page) != 4 or page.evaluate("window.__abierto"):
            return False, f"envío vacío: {_marcados(page)} campos marcados (esperaba 4)"
        page.fill("#nombre", "Prueba Medición")
        page.fill("#ciudad", "Córdoba")
        _elegir(page, "deporte", 2)
        _elegir(page, "proyecto", 1)
    # 2) Completo: arma el link con el número y los datos.
    if page.locator("#mensaje").is_visible():
        page.fill("#mensaje", "Mensaje de prueba")
    enviar.click()
    page.wait_for_timeout(300)
    url = page.evaluate("window.__abierto")
    if not url:
        return False, "no se abrió WhatsApp"
    q = parse_qs(urlparse(url).query)
    texto = q.get("text", [""])[0]
    faltan = [v for v in ("Prueba Medición", "Córdoba", "Mensaje de prueba", "Pádel", "Club / complejo deportivo") if v not in texto]
    if q.get("phone", [""])[0] != comun.WHATSAPP or faltan:
        return False, f"link mal armado: phone={q.get('phone')} faltan={faltan}"
    return True, f"{urlparse(url).netloc} · phone {comun.WHATSAPP} · datos ok"


def tabs(page):
    lista = page.locator('[role="tablist"]').first
    lista.scroll_into_view_if_needed()
    tabs = page.locator('.deportes-tab[role="tab"]')
    n = tabs.count()
    activo = lambda: page.evaluate(
        "[...document.querySelectorAll('.deportes-tab[role=tab]')].findIndex(t => t.getAttribute('aria-selected') === 'true')")
    foco = lambda: page.evaluate(
        "[...document.querySelectorAll('.deportes-tab[role=tab]')].indexOf(document.activeElement)")
    panel_ok = lambda: page.evaluate("""() => {
      const t = document.querySelector('.deportes-tab[aria-selected=true]');
      const p = document.getElementById(t.getAttribute('aria-controls'));
      return !!p && !p.hidden && p.getBoundingClientRect().height > 0;
    }""")
    tabs.nth(activo()).focus()
    inicio = activo()
    recorrido = []
    for _ in range(n):  # una vuelta entera con flecha derecha
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(150)
        recorrido.append((activo(), foco(), panel_ok()))
    page.keyboard.press("ArrowLeft")
    page.wait_for_timeout(150)
    vuelta = activo()
    esperado = [((inicio + k + 1) % n) for k in range(n)]
    bien = [a for a, f, p in recorrido] == esperado and all(a == f and p for a, f, p in recorrido)
    bien = bien and vuelta == (inicio - 1) % n
    return bien, f"{n} tabs · flechas, foco y panel {'ok' if bien else 'MAL: ' + str(recorrido)}"


def reducido(browser, url, ancho):
    ctx = comun.contexto(browser, ancho, reduced_motion="reduce")
    page = ctx.new_page()
    page.goto(url, wait_until="load")
    comun.recorrer(page)
    page.wait_for_timeout(500)
    r = page.evaluate("""() => ({
      largas: document.getAnimations().filter(a => a.playState === 'running' &&
        (a.effect?.getComputedTiming().duration || 0) > 50).length,
      ocultos: [...document.querySelectorAll('[data-reveal]')].filter(e =>
        !e.closest('[hidden]') && parseFloat(getComputedStyle(e).opacity) < 0.99).length,
      cancha: !!document.querySelector('script[src*="cancha-viva"]') || !!document.querySelector('.has-cancha'),
      scroll: getComputedStyle(document.documentElement).scrollBehavior,
    })""")
    ctx.close()
    bien = r["largas"] == 0 and r["ocultos"] == 0 and not r["cancha"] and r["scroll"] != "smooth"
    return bien, (f"animaciones corriendo {r['largas']} · reveals sin mostrar {r['ocultos']} · "
                  f"cancha viva {'cargada' if r['cancha'] else 'no'} · scroll {r['scroll']}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sitio", default="ambos", choices=["rama", "main", "ambos"])
    args = ap.parse_args()
    fallas = 0
    with comun.sitios() as urls, sync_playwright() as pw:
        browser = comun.navegador(pw)
        for sitio in comun.elegir(args.sitio):
            for ancho in (390, 1440):
                ctx = comun.contexto(browser, ancho)
                page = ctx.new_page()
                page.goto(urls[sitio], wait_until="load")
                resultados = [("tabs con teclado", *tabs(page)), ("formulario → WhatsApp", *formulario(page))]
                ctx.close()
                resultados.append(("reducir movimiento", *reducido(browser, urls[sitio], ancho)))
                for nombre, ok, detalle in resultados:
                    fallas += not ok
                    print(f"{'OK  ' if ok else 'FALLA'} {sitio:4} · {ancho:4} px · {nombre}: {detalle}")
        browser.close()
    sys.exit(1 if fallas else 0)


if __name__ == "__main__":
    main()
