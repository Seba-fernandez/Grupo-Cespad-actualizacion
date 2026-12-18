"""Corre la verificación completa de un bloque: pruebas, layout, métricas y capturas.

Uso:  python herramientas/medir/todo.py [--tandas 3] [--sin-capturas]
Al final corre también design-system/verificar.py.
"""
import argparse
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]

ap = argparse.ArgumentParser()
ap.add_argument("--tandas", default="3")
ap.add_argument("--sin-capturas", action="store_true")
args = ap.parse_args()

pasos = [["pruebas.py"], ["layout.py"], ["metricas.py", "--tandas", args.tandas]]
if not args.sin_capturas:
    pasos.append(["capturas.py"])
fallas = 0
for paso in pasos:
    print(f"\n######## {' '.join(paso)}", flush=True)
    fallas += subprocess.run([sys.executable, str(AQUI / paso[0]), *paso[1:]]).returncode != 0
print("\n######## design-system/verificar.py", flush=True)
fallas += subprocess.run([sys.executable, str(RAIZ / "design-system" / "verificar.py")], cwd=RAIZ).returncode != 0
sys.exit(1 if fallas else 0)
