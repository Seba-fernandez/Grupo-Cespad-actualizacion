"""Piezas compartidas: servir la rama y main, abrir Chromium, anchos y CPU lenta.

La rama se sirve desde este checkout y `main` desde un worktree temporal
(`git worktree add --detach`), cada uno en su puerto. Así se comparan los dos
sitios con el mismo navegador, la misma máquina y la misma tanda.
"""
import contextlib
import functools
import http.server
import os
import subprocess
import tempfile
import threading
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SALIDA = Path(__file__).resolve().parent / "salida"
PUERTO_RAMA = 8101
PUERTO_MAIN = 8102
ANCHOS = [375, 390, 820, 1280, 1440]
ALTOS = {375: 667, 390: 844, 820: 1180, 1280: 720, 1440: 900}
# CESPAD_CHROMIUM: otro Chromium (por ejemplo el de @sparticuz/chromium en una sesión en la nube).
CHROMIUM = os.environ.get("CESPAD_CHROMIUM", "/opt/pw-browsers/chromium")
WHATSAPP = "5491131496374"


class _Silencioso(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        # Sin caché: cada carga mide la red local completa, igual en los dos sitios.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def _servir(carpeta, puerto):
    handler = functools.partial(_Silencioso, directory=str(carpeta))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", puerto), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


@contextlib.contextmanager
def sitios(ref_main="origin/main"):
    """Levanta la rama y main. Devuelve {'rama': url, 'main': url}."""
    tmp = Path(tempfile.mkdtemp(prefix="cespad-main-"))
    wt = tmp / "main"
    subprocess.run(["git", "-C", str(RAIZ), "fetch", "-q", "origin", "main"], check=False)
    subprocess.run(["git", "-C", str(RAIZ), "worktree", "add", "-q", "--detach", str(wt), ref_main], check=True)
    servers = [_servir(RAIZ, PUERTO_RAMA), _servir(wt, PUERTO_MAIN)]
    try:
        yield {"rama": f"http://127.0.0.1:{PUERTO_RAMA}/", "main": f"http://127.0.0.1:{PUERTO_MAIN}/"}
    finally:
        for s in servers:
            s.shutdown()
        subprocess.run(["git", "-C", str(RAIZ), "worktree", "remove", "--force", str(wt)], check=False)


# CESPAD_MOTOR: chromium (por defecto), webkit (el motor de Safari) o firefox.
# WebKit y Firefox los baja `python -m playwright install --with-deps webkit firefox`
# (lo hace la acción "Navegadores" en GitHub; ver README).
MOTOR = os.environ.get("CESPAD_MOTOR", "chromium")


def navegador(pw):
    if MOTOR != "chromium":
        return getattr(pw, MOTOR).launch()
    ruta = CHROMIUM if os.path.exists(CHROMIUM) else None
    return pw.chromium.launch(executable_path=ruta, args=["--no-sandbox", "--disable-dev-shm-usage"] if os.environ.get("CESPAD_CHROMIUM") else [])


def contexto(browser, ancho, escala=1, **extra):
    celu = ancho < 768
    opciones = dict(
        viewport={"width": ancho, "height": ALTOS.get(ancho, 900)},
        device_scale_factor=escala,
        has_touch=celu,
        **extra,
    )
    # Firefox no emula "celu" (is_mobile): queda el ancho y el toque.
    if MOTOR != "firefox":
        opciones["is_mobile"] = celu
    return browser.new_context(**opciones)


def cpu_lenta(page, factor=4):
    cdp = page.context.new_cdp_session(page)
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": factor})
    return cdp


def recorrer(page, paso=None, pausa=120):
    """Baja la página entera de a una pantalla para disparar reveals y lazy-load."""
    paso = paso or page.viewport_size["height"] * 0.8
    y = 0
    # El alto se vuelve a medir en cada paso: secciones con content-visibility
    # o fotos que cargan cambian el largo de la página mientras se baja.
    while y < page.evaluate("document.documentElement.scrollHeight"):
        page.evaluate(f"window.scrollTo(0, {y})")
        page.wait_for_timeout(pausa)
        y += paso
        alto = page.evaluate("document.documentElement.scrollHeight")
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(300)


def elegir(arg):
    return ["rama", "main"] if arg == "ambos" else [arg]
