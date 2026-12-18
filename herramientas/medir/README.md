# Medir — verificación de cada bloque

Scripts con Playwright para Python que comparan la rama de trabajo contra `main`.
Cada script levanta los dos sitios solo: la rama desde este checkout en el
puerto 8101 y `main` desde un worktree temporal en el 8102 (se borra al
terminar). No se publican: `herramientas/` está en `.vercelignore`.

## Preparar (una vez)

```bash
pip install playwright
```

Usa el Chromium de `/opt/pw-browsers/chromium` si existe; si no, el que trae
Playwright (`python -m playwright install chromium`).

## Correr

Todo junto, más `design-system/verificar.py` (unos 5 minutos):

```bash
python herramientas/medir/todo.py
```

O por partes. `--sitio rama|main|ambos` (por defecto `ambos`).

| Script | Qué mide | Tiempo |
|---|---|---|
| `metricas.py [--tandas 3]` | CLS (carga y carga + scroll), LCP y fps al scrollear, CPU 4x más lenta, 390 y 1440 px, main y rama intercaladas | ~1,5 min |
| `pruebas.py` | Formulario: vacío marca los 4 obligatorios; completo arma `api.whatsapp.com` con el número `5491131496374` y los datos. Tabs de Deportes: vuelta entera con flecha derecha y una izquierda (selección, foco y panel visible). "Reducir movimiento": cero animaciones corriendo, reveals visibles, sin cancha viva, scroll sin suavizado. En 390 y 1440 px. Sale con código 1 si algo falla | ~30 s |
| `layout.py` | Títulos (`h1` por partes, `h2`, cierre) de más de 2 renglones y desborde horizontal, en 375, 390, 820, 1280 y 1440 | ~40 s |
| `capturas.py [--escala 2]` | Una captura por sección en los 5 anchos, sin el menú fijo ni el botón de WhatsApp encima. Escala 1 para revisar, 2 para mostrar | ~2 min |
| `motores.py` | Con `CESPAD_MOTOR=chromium`, `webkit` (Safari) o `firefox`: errores de JS y consola, desborde, toques chicos y axe (con `AXE_JS`) en 375, 390, 820 y 1440; hero visible; Deportes en el celu (deslizar a fútbol, pestaña, tarjeta centrada, foto); comparativa con Fin e Inicio; cartas que se hunden (con animation-timeline o con el respaldo en JS). Capturas en `salida/motores/<motor>/`. Sale con 1 si algo falla | ~2 min |

Las capturas quedan en `herramientas/medir/salida/capturas/<sitio>/<ancho>/`
(ignorada por git).

Cómo se mide: CLS y LCP con `PerformanceObserver` hasta 2,5 s después de
`load`; fps contando cuadros de `requestAnimationFrame` durante un scroll de
arriba abajo en 4 s. Servidor local sin caché, así que los números absolutos de
LCP salen más bajos que en producción: sirven para comparar main contra rama
en la misma tanda, no contra mediciones de otra máquina. LCP varía ±50 ms entre
tandas: eso es ruido.

## Última corrida (2026-12-10)

`main` = `origin/main`; rama = `rediseno-visual` al empezar esta sesión
(después del bloque 18b, sin cambios de diseño).

**Métricas** (3 tandas, mediana; LCP con mín–máx)

| | CLS | CLS + scroll | LCP ms | fps |
|---|---|---|---|---|
| main 390 px | 0 | 0 | 276 (260–316) | 60,1 |
| rama 390 px | 0 | 0 | 276 (256–300) | 60,2 |
| main 1440 px | **0,061** | 0,061 | 264 (252–284) | 60,2 |
| rama 1440 px | 0 | 0 | 260 (244–316) | 60,1 |

**Pruebas:** formulario hasta WhatsApp, tabs con teclado y "reducir
movimiento": OK en main y rama, en 390 y 1440 px.

**Layout**

| | Títulos de más de 2 renglones | Desborde horizontal |
|---|---|---|
| main | 1 en 375, 390, 1280 y 1440 ("Parquización con el mismo césped de los clubes", 3 renglones); 0 en 820 | 0 en los 5 anchos |
| rama | 0 en los 5 anchos | 0 en los 5 anchos |

**Capturas:** 12 secciones visibles en la rama, 11 en main (la rama suma la
franja de cierre).

**`design-system/verificar.py`:** OK, 44 tokens coinciden.

## WebKit y Firefox

`pruebas.py` y `motores.py` toman `CESPAD_MOTOR` (por defecto `chromium`). La
acción **Navegadores** de GitHub (`.github/workflows/navegadores.yml`) los corre
en los tres motores en cada pedido de cambio y en cada push a `rediseno-visual`
o a una rama `pruebas-*`. En una compu propia:

```bash
python -m playwright install webkit firefox
CESPAD_MOTOR=webkit python herramientas/medir/motores.py
```

WebKit en Linux no es el Safari de un iPhone (cambian fuentes, GPU y scroll):
sirve para encontrar lo que el motor no soporta o rompe, no para ver el
teléfono.
