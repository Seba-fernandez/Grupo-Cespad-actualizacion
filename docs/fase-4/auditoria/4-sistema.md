---
creado: 2026-12-10
estado: auditoría, sólo lectura
tags: [fase-4, auditoria, sistema-de-diseno, grupo-cespad]
---

# Auditoría 4: sistema de diseño y escalabilidad del CSS

Rama `rediseno-visual`. Conteos hechos con grep y scripts sobre `styles.css` (4127 líneas, 113 KB), el `<style>` crítico de `index.html` (673 líneas, 20 KB) y `design-system/`. "Dato" = medido en el repo. "Criterio" = opinión mía. Las fuentes externas las cito de memoria y no las reabrí en esta sesión.

## 1. Estado medido

| Familia | Estado | Dato |
|---|---|---|
| Espaciado | Sano | Escala de 11 pasos; casi todo va por `var(--space-*)`. Sólo 6 crudos en padding/margin/gap (`styles.css:318,632,2094,2419,2559,3888`). |
| Radios | Casi sano | 34 `border-radius`; 10 `radius-md`, 6 `radius-lg`, 5 `radius-sm`. Crudos: `4px` x4 (`styles.css:3659,3711,3812,4009`; el del botón es 3659), `2px`, `999px` x1 (hay `--radius-pill`), `50%` x7 (círculos, legítimo). |
| Tamaño de letra | Mixto | 10 tokens `text-*` con 55 usos; 11 `clamp()` sueltos (hero, cierre, nosotros y otros). Sólo `title-lg/sm` están tokenizados. |
| Interlineado | Sin escala | 13 valores distintos (1, 1.75 x4, 1.6 x3, 1.5, 1.4, 1.7, 1.55, 1.3, 1.25, 1.1, 1.05, 0.92, 0.9). Cero tokens. |
| Color de marca | Sano | `color-accent` 62 usos, `accent-rgb` 28; 24 `rgba(var(--accent-rgb)…)` coherentes. |
| Color neutro | Roto | ~120 `rgba(...)` crudos de 144 totales. Los más repetidos: `rgba(0,0,0,.18)` x4, `rgba(255,255,255,.10/.08/.07)` x3 c/u, `rgba(0,0,0,.45/.35)` x3, `rgba(10,10,10,*)` x8 en 5 opacidades, `rgba(10,14,8,*)`/`rgba(8,12,6,*)` x7 (dos tintas casi iguales). |
| Hex crudos fuera de `:root` | 13 valores | `#0a0a0a` x11 (texto sobre lima: debería ser `--color-ink`), `#000` x14 (máscaras: legítimo), `#0e1410` x5, `#112e9c` x2, `#c41815`, `#7f4628`, `#4e544d`, `#25d366`, `#141414`, `#0d130c`. |
| Sombras | Parcial | 3 tokens; 6 sombras crudas con `rgba(0,0,0,…)` (`0 6px 18px`, `0 14px 34px`, `0 1rem 2rem`, etc.). |
| Duraciones | Casi | 42 `--transition-fast`, 14 `normal`. Crudos: `0.9s`, `0.5s`, `0.6s`, `0.35s` (`styles.css:3402`), `1.2s`, `0.46s cubic-bezier(.34…)`. README dice "tres duraciones y nada más": hay 9. |
| `!important` | Limpio | 6; 1 es `display:none` (238), 1 anula `transition` en reduced-motion (3416), 4 son el bloque `prefers-reduced-motion` (legítimos). |
| Breakpoints | Disperso | 12 `@media` distintos, 10 cortes: 380, 599/600, 760, 767/768, 991/992, 1380. `min-width: 992px` x8 es el dominante. |

El conteo de la escala de espaciado es lo mejor del sistema: la lección de "un sistema que no cubre los casos reales no se usa" (README) se cumplió. El color neutro y el interlineado repiten el error de antes.

## 2. Hallazgos por impacto

**A. Alto: la fuente de verdad ya no es una sola.**
1. Los tokens están en tres lugares: `styles.css:32` (66 tokens), `<style>` de `index.html:47` (61) y `tokens.json`. Sin script que compare los dos primeros. Hoy coinciden salvo los 6 que el crítico no necesita (`glass-*`, `title-*`, `radius-pill`); coinciden por disciplina, no por control.
2. Segundo `:root` en `styles.css:3650` (Bloque 16) con `--color-ink` y un `--hairline` que **pisa** el de la línea 63: `rgba(239,237,228,.1)` contra `rgba(255,255,255,.06)`. `tokens.json:89` y el crítico dicen `.06`. `verificar.py` lee sólo el primer `:root` (regex no-greedy con `re.S`), así que da "OK" con un token mal documentado y `--color-ink` ausente del sistema. Es el hallazgo más concreto.
3. `README.md` y `componentes.md` mienten en cosas visibles: el botón dice `radius-md` 16 px y hoy es `4px` (`styles.css:3659`); "hoy da 39 tokens" (son 44); describe el vidrio como receta vigente cuando el Bloque 18 lo apagó. Regla propia violada: "si no, el sistema pasa a mentir".

**B. Alto: capas de override apiladas (el CSS se escribe encima, no se edita).**
4. Hay cuatro tandas de ajustes al final: Bloque 13 (3137), 15 (3570), 16 (3645), 18 (3919). Bloque 18 vuelve a apagar lo que las secciones 07-14 todavía definen: 6 `backdrop-filter: none` contra 12 usos de `var(--glass-filter)` definidos antes; 14 `box-shadow: none`; `::before { content: none }` en 5 selectores (3927). Eso es vidrio muerto que se descarga, se parsea y confunde: `.deportes-tab` aparece en 6 bloques, `.deporte-detail-body` en 6, `.whatsapp-fab` en 5 (85 selectores repetidos de 479). Criterio: leer una regla obliga a seguir 4-6 bloques para saber qué gana.
5. Si se borrara el vidrio ya apagado se achica el archivo y se simplifica `README` regla 2. Sin cambio visual si se prueba con capturas idénticas.

**C. Medio: fase 3 entró afuera del sistema.**
6. Campos de color de Deportes (`styles.css:3397-3407`): 4 hex (`#112e9c`, `#c41815`, `#7f4628`, `#4e544d`) mezclados con `#0e1410` (que es `--color-bg` escrito a mano) en porcentajes distintos (80, 50, 55, 50). El selector `.deportes:has(… .color-swatch.is-active:is([data-color=…]))` se repite 3 veces con la lista de 4 colores. Sumar un color (p. ej. Gris) exige tocar 3 lugares, más el HTML. Los hex de césped ya existen en el HTML como swatches (`index.html:1167+`); es un 4.º lugar donde viven.
7. `.cierre` (3445): `color-mix(in srgb, #112e9c 90%, #0e1410)` es el mismo azul que Deportes-Azul con otro porcentaje: un color, dos mezclas. Variables locales `--h --v --d --s --dw --dh --aw --ah --v` (3470+) filtran nombres de una letra al scope de `.cierre`; `--v` choca con la idea de "vertical" y no hay prefijo.
8. Línea de cancha `img/linea/`: tres webp + medidas (`6px`, `9px`, `98/142px`). Bien resuelto como componente aislado; falta anotarlo en el sistema como "ilustración", con su regla (sólo en `.cierre`).

**D. Medio: componentes repetidos por sección.**
9. Se repite la receta "tarjeta" en `.por-que-item` (1687), `.comparativa-col` (1769), `.nosotros-float-card` (1047), `.deportes-panel`, `.parq-nav`, `.insumos` (1963) y `.proceso-step`: cada una con su fondo, su radio y su padding. Sin clase base. Dato: `var(--glass-bevel)` x9, `var(--glass-sheen)` x8, `var(--glass-frost)` x6 repetidos a mano.
10. Encabezado de sección sí está hecho una vez (`.section-title`, `.section-title--sm`, `.section-eyebrow`, 474-500), pero tiene 4 hermanos casi iguales (`.por-que-title` 1733, `.proceso-step-title` 1940, `.deporte-detail-title` 1359, `.cierre-titulo` 3516 y 3593) y el Bloque 15 los agrupa en una lista larga (3576) para igualarles letra. Ese agrupar es la señal de que faltaba un `.t-card`.
11. Íconos: `.icon` + sprite (288) está bien; 33 usos. Lista con ícono, tab y fila de comparación: cada uno escrito por sección, sin base común.

**E. Bajo: deuda chica.**
12. Reglas muertas (clase no está en HTML ni JS): `.btn--outline` (documentada como reservada), `.comparativa-badge`, `.section-eyebrow` (no aparece en `index.html`: se definió y nadie la usa), `.testimonio-autor`, `.testimonio-texto` (sección oculta, esperan datos reales). Sólo 5 de 189 clases: el CSS está bastante limpio.
13. Críticos: el `<style>` de `index.html` coincide con `styles.css` en token y valores (diferencia real: 0; las 6 "diferencias" que encontré son declaraciones que el CSS pisa más abajo con el Bloque 15/16, o sea el crítico ya adelanta el estado final). `--header-h` es 4rem y 5rem en ambos y en el mismo corte (`min-width: 992px`). Bien. Riesgo: el crítico tiene 57 selectores, 49 repetidos en `styles.css`; nada los sincroniza.
14. `rgba(239,237,228,.45)` x2 es la tinta `--color-text` con alfa; `rgba(10,14,8,*)` y `rgba(8,12,6,*)` y `rgba(10,10,10,*)` son tres "casi negros" distintos para lo mismo (velo oscuro).

## 3. Qué dice la fuente (dato con fuente) y qué es criterio

- Dato (W3C DTCG): un token es nombre + valor + tipo; hay tipos color, dimension, duration, cubicBezier, shadow, typography. Hoy `tokens.json` sólo agrupa por familia y no declara tipo (https://www.designtokens.org/tr/drafts/format/).
- Dato (Material 3, Polaris, Primer): los tres separan **referencia/primitivo** (valor crudo: `green-500`) de **rol/semántico** (`color-text-muted`, `surface`, `action`) y los componentes consumen sólo el rol. (https://m3.material.io/foundations/design-tokens/overview, https://polaris.shopify.com/design/colors, https://primer.style/foundations/primitives). Aplicado acá: el rol ya existe para marca y texto; falta para velos, tintas de sombra y campos de césped.
- Dato (Refactoring UI, Wathan y Schoger, 2018): definir una escala acotada para tamaños, espaciado, sombras y opacidades en vez de elegir valores a ojo (https://www.refactoringui.com).
- Dato (MDN): `@layer` fija el orden de cascada sin pelear especificidad (https://developer.mozilla.org/en-US/docs/Web/CSS/@layer); `color-mix()` calcula variantes de un color base (https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix).
- Dato (Stylelint): `declaration-strict-value` / `color-no-hex` permiten prohibir valores crudos por propiedad (https://stylelint.io/user-guide/rules/color-no-hex). Es una herramienta nueva; en este repo habría que usar un script de Python como `verificar.py`, sin sumar build.
- Criterio mío: tres capas (primitivo, rol, componente) es demasiado para un sitio de una landing. Con ponytail alcanza **dos**: tokens de rol en `:root` y 4-5 clases base. No instalar Stylelint ni Style Dictionary.

## 4. Sistema mínimo propuesto (criterio)

**Colores por rol, 4 nuevos y 0 hex sueltos.**
- `--color-ink: #0e1410` pasa al primer `:root` y reemplaza los 11 `#0a0a0a` (texto sobre lima). Cambia 0,03 de luminancia: verificar con captura, o dejar `#0a0a0a` como `--color-ink` si se quiere cero cambio.
- `--scrim-*`: 3 velos oscuros (`--scrim-20 / -45 / -90` sobre `10,14,8`) en lugar de los tres casi-negros.
- `--shadow-ink: rgba(0,0,0,.45)` como base de sombra; las 6 crudas usan `--shadow-sm/md/lg` o una `--shadow-pop`.
- **Campos de color (fase 3):** un token por césped en `:root`, `--cesped-azul: #112e9c`, `--cesped-rojo: #c41815`, `--cesped-terracota: #7f4628`, `--cesped-negro: #4e544d`, y la mezcla escrita una vez: `--campo: color-mix(in srgb, var(--cesped) var(--campo-pct, 60%), var(--color-bg))`. Cada swatch del HTML ya tiene `data-color`; la regla pasa a `.deportes[data-campo="azul"] { --cesped: var(--cesped-azul); --campo-pct: 80% }` (un selector corto por color, sin `:has` de 3 niveles). Hace falta un atributo que el JS ya puede poner; si no se quiere tocar JS, mantener `:has` pero con una sola lista. `.cierre` usa el mismo `--cesped-azul` con su porcentaje.

**Escalas (cerrar lo que falta).**
- Interlineado: 4 tokens, `--lh-tight: 1` (títulos), `1.25`, `1.5`, `1.7` (lectura). Los 13 valores actuales caen en esos 4 con cambio < 1 px en la mayoría; los que no (`0.9`, `0.92`) son display y se dejan como excepción documentada.
- Duración: sumar `--transition-reveal: 0.9s var(--ease-out)` y `--transition-hero: 1.2s var(--ease-out)`. El resto crudo (0.35, 0.46, 0.5, 0.6) se lleva a `fast/normal` sólo si la captura queda idéntica; si no, se documentan como excepciones.
- Breakpoints: dos cortes oficiales, 600 y 992 (más 1380 como "pantalla ancha"). 760, 767/768, 599 y 380 se unifican a 600/992 caso por caso con captura 375/390/820/1280 (el brief ya lo mide). Un `@media` no admite variables CSS; se deja como comentario en `:root` y como lista en el README.
- Tipografía: un `--title-xl` para el `clamp()` que repiten hero y cierre y dejar el resto como excepción fluida.

**Componentes base (5, no 20).**
1. `.card`: fondo `--color-surface`, radio `--radius-md`, padding `--space-24`. Las 7 tarjetas lo componen y sólo declaran lo propio.
2. `.t-card`: título de tarjeta (hoy 5 copias).
3. `.lista-icono`: ícono + texto alineados (comparativa, por qué elegirnos, proceso).
4. `.tab`: Deportes y Parquización (hoy `.deportes-tab` y `.parq-nav`).
5. `.fila-comparacion`: la Comparativa y un eventual Insumos.
Sumar una sección = elegir fondo (3 existentes), `.section-title(--sm)`, y componer. Sumar un deporte = un `.deporte-detail` en HTML con `data-color` (ya funciona sin tocar CSS salvo el campo de color). Sumar una obra = una `.card` más. Falta documentarlo: `componentes.md` cubre 5 (Superficie, Botón, Tarjeta, Etiqueta, Título de sección) pero no dice "cómo agrego un deporte"; y no tiene Tab ni Lista con ícono.

## 5. verificar.py: qué cubre y qué no

Cubre: 44 tokens del primer `:root` contra `tokens.json` (valor y existencia, color/espaciado/radio/sombra/movimiento).
No cubre (todo medido arriba):
- segundo `:root` y overrides (hallazgo A2),
- el `<style>` crítico contra `styles.css` (tokens y duplicados),
- hex o `rgba()` nuevos fuera de `:root` (hoy 13 hex, ~120 rgba),
- tamaños de letra, interlineados, duraciones y radios crudos,
- clases del CSS que no existen en el HTML,
- cantidad de cortes de `@media`,
- que el README y `componentes.md` coincidan con el código.

Propuesta (50 líneas Python más, sin dependencias): `--estricto` que cuente los crudos por familia y falle sólo si **suben** respecto de un archivo `design-system/base.json` con los números de hoy. Es un trinquete: no obliga a migrar todo, sólo frena que crezca. Mismo criterio para los 6 `!important`.

## 6. Plan de migración (cada paso = capturas idénticas con `herramientas/medir/capturas.py` en 375, 390, 820, 1280, 1440; un commit por paso)

1. **Arreglar el verificador y la documentación** (sin tocar CSS): que lea todos los `:root` y el crítico; documentar `--color-ink`, `--hairline` real (`.10`), botón 4 px, 44 tokens, vidrio como historia. Captura: n/a.
2. **Trinquete**: `base.json` con los conteos de §1 y el modo `--estricto`. Captura: n/a.
3. **`--color-ink`**: 11 `#0a0a0a` y el segundo `:root` al primero (y al crítico). Si cambia el pixel, usar `#0a0a0a` como valor del token. Captura idéntica obligatoria.
4. **Velos y sombras**: tres `--scrim-*` y `--shadow-*`, reemplazo 1:1 del valor exacto más repetido primero (`rgba(0,0,0,.18)` x4, `rgba(10,10,10,.9)`). Captura idéntica.
5. **Campos de color**: 4 tokens `--cesped-*`, una sola mezcla; `.cierre` los consume. Captura idéntica con cada swatch (Azul, Rojo, Terracota, Negro) en Deportes y el cierre.
6. **Quitar el vidrio apagado** (los 12 `glass-filter`, `frost`, `sheen`, `rim` sin efecto visible tras Bloque 18): borrar la regla anterior y el `none` que la anula, de a una sección. Captura idéntica; medir CLS y LCP contra `main`.
7. **Interlineado y duraciones**: sólo los valores cuyo token coincide exacto; los distintos se anotan, no se cambian.
8. **Una tarjeta base** (`.card`): empezar por Por qué elegirnos (la que Sebas quiere intacta: captura idéntica con su hover y clic). Después Comparativa y Proceso; cada una un commit.
9. **Breakpoints 760/767/768/599/380** a 600/992, uno por uno, con captura en 599/600/767/768/991/992 (donde el corte se nota).
10. **Documentar "cómo sumo un deporte / obra / sección"** en `componentes.md` y la decisión en `docs/DECISIONES.md` y en el punto 0 de `CONTEXTO_CLAUDE.md`.

No cambia el aspecto en ningún paso. No se propone: preprocesador, build, Style Dictionary, Stylelint, ni `@layer` hasta que los pasos 6 y 8 reduzcan el apilado; si después sigue incómodo, `@layer` es la herramienta correcta para ordenar 13/15/16/18 sin pelear especificidad.

## 7. Qué no revisé

No corrí `capturas.py` ni medí CLS/LCP; no abrí las fuentes web de nuevo; el recuento de "clases muertas" no ve clases armadas por JS con concatenación (revisé `js/` y `*.js` por texto literal).
