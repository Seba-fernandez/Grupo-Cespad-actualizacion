# Animación y velocidad

Junta lo medido en este proyecto sobre animaciones, LCP y CLS. Leelo antes de
tocar cualquier animación, el hero o la carga de fuentes. Cada regla trae el
motivo al lado para que no se deshaga sin querer.

## 1. Reglas de oro

- Animá SOLO `transform` y `opacity`. Porque el resto repinta en cada cuadro.
- Lo que está arriba de todo (el hero) nunca arranca en `opacity: 0`. Porque el navegador cuenta el LCP recién cuando termina de aparecer.
- El hero usa `svh`, no `dvh`. Porque con `dvh` cambia de alto cuando aparece o se esconde la barra del navegador y hace saltar la página mientras scrolleás. Las demás secciones usan `100dvh` en el celu (son `min-height` y casi siempre miden más que la pantalla, así que no saltan).
- Si un texto se parte en letras o palabras, se parte **después** de que cargó Bebas, nunca antes. Porque cada letra es una caja propia y, si la fuente cambia después, todas se corren y eso suma CLS (pasó: 0,13 en compu).
- `document.fonts.load()` no sirve para saber si Bebas cargó: responde al toque si la hoja de Google Fonts todavía no llegó. Hay que buscar una Bebas con `status === 'loaded'` en `document.fonts` (ver `initMovimiento` en `main.js`).
- Las cajas del hero tienen ancho fijo (`width: 100%` con su `max-width`). Porque si se ajustan al texto cambian de ancho cuando la fuente de respaldo pasa a Bebas, y cada caja que se corre suma CLS.
- La marca del hero va en una sola línea (`white-space: nowrap`). Porque la fuente de respaldo es más ancha y la partía en dos; al llegar Bebas el hero se achicaba de golpe.
- Todo efecto que sigue al mouse (imán, luz) se activa sólo con `(hover: hover) and (pointer: fine)`. En el celu no se carga.
- Un solo oyente de `pointermove` por efecto y como máximo un cálculo por cuadro (`requestAnimationFrame`).
- Las animaciones atadas al scroll en CSS (`animation-timeline: view()`) van dentro de `@supports`, con un camino quieto para el resto. Safari iOS las tiene recién desde la 26.
- `prefers-reduced-motion`: sin movimiento, todo visible y usable. El JS de `initMovimiento` ni siquiera arranca.
- Una aparición nunca esconde lo que ya está en pantalla (ronda 7, `DECISIONES.md` §2.26). Se esconde sólo lo de abajo, recién con la página ubicada (ancla, recarga); lo que llega de golpe (menú, salto, subir) aparece directo. Porque al cargar en un ancla el contenido desaparecía y volvía a entrar.
- Nada de `content-visibility` en secciones visibles: con el alto estimado, el menú y las anclas erraban el destino (hasta 1468 px en celu).
- `body` va con `overflow-x: clip`, no `hidden` (ronda 8, `DECISIONES.md` §2.33). Con `html` y `body` en hidden el body es una caja con scroll que nunca scrollea: todo `view()` la toma de referencia y queda quieto (pasaba en compu) y `sticky` no se pega.
- Las cartas (bloque 23 de `styles.css`) mueven sólo la sección que se hunde, nunca la que entra: así el destino de un link nunca está corrido. Esquinas, filo y sombra son quietos; lo único atado al scroll es `transform` de la sección y `opacity` de su velo.
- Los links internos no usan el smooth del navegador: `irA` (main.js 03c) mide el destino en cada cuadro con `offsetTop` (sin transform). Si sumás un link o un botón que baja a una sección, con `href="#id"` alcanza; para hacerlo desde JS, `irA(elemento)`.
- El hero entra en una sola partitura desde el cuadro en que arranca la marca (evento `cespad:hero`); no vuelvas a colgar animaciones de `document.fonts.ready`, que espera todas las fuentes.
- Si tocás el hero o el header en `styles.css`, tocá también el CSS crítico de `index.html`. Si no coinciden, el hero se acomoda de golpe cuando llega `styles.css` (eso era el CLS de 0,06 que tenía `main`).

## 2. Qué se mueve y cómo (Bloque 13)

| Efecto | Dónde | Cómo | Celu |
|---|---|---|---|
| Ola de la marca | Hero, "Grupo CESPAD" | Cada letra sube 0,14 em y vuelve, 45 ms entre letras. Arranca y termina en reposo. Al terminar la marca vuelve a ser texto plano. | Sí |
| Títulos palabra por palabra | Todos los `.section-title` | Cada palabra sube desde atrás de su borde (`overflow: hidden`), 70 ms entre palabras, al entrar en pantalla | Sí |
| Indicador que viaja | Tabs de Deportes | Una sola pieza que se mueve con `transform` al tab elegido | Sí |
| Tabs con foto | Tabs de Deportes | La foto aérea del deporte: apagada (0,18) en reposo, a color en el activo, con un zoom que se asienta | Sí |
| Franjas de corte | Fondo de Deportes | Las franjas de la cortadora de césped se deslizan con el scroll | Sólo donde hay `animation-timeline` |
| Imán | Botones verdes | Se corren hasta 8 px hacia el cursor y vuelven con un rebote mínimo | No |
| Apretado acolchonado | Todos los botones | Se hunden a 0,97 en 120 ms y vuelven en 460 ms | Sí |
| Luz de cursor | Por qué elegirnos, Comparativa | Un halo verde sigue al mouse dentro de la tarjeta | No |
| Línea del proceso | Proceso | Se dibuja de un número al siguiente cuando aparece el paso | Sí |
| Cartas (ronda 8) | Todas las secciones | La siguiente sube con esquinas redondeadas y sombra; la anterior baja un 16 % de pantalla más lento, se achica al 94 % y se apaga al 55 %, atado al scroll (`view()`, rango `exit`) | Sí |
| Viaje a las anclas (ronda 8) | Menú, botones, flecha, footer, íconos del hero | Deslizamiento propio de 0,45 a 1,3 s, ease-in-out cúbica, llega pegado al header | Sí |
| Microinteracciones (ronda 8) | Foco, menú, logo, links, campos, errores, WhatsApp, Instagram, flecha, pausa | Aro que crece, raya que entra, apretón de 120 ms y vuelta con `--soltar`, colores en 240 ms | Sí (sin hover) |

Las fotos de los tabs son las mismas del hero (`img/aereo-*.webp`), que ya
están en caché cuando se llega a Deportes: **no suman descarga**.

## 2b. Cancha viva: fondo animado con WebGL (Bloque 14)

**Actualizado 2026-12-09:** se sacó de Deportes y de Contacto. Ahí competía
con las fotos reales y con el formulario. Vive sólo en la **franja de cierre**
(antes de Contacto), donde es el contenido y no un fondo detrás de otra cosa.
Se mueve 6 s al entrar en pantalla (2,5 s más cada vez que pasa el mouse),
frena hasta quedarse quieta y deja de dibujar: quieta no gasta nada
(medido: 0 cuadros en 2 s).

Qué es: una pared de fibras de césped (píldoras de
4x14 px) vista en perspectiva, con olas de viento que la recorren. En la
cresta la fibra se alarga, se inclina y se prende en verde lima. El cursor
levanta las fibras que tiene cerca (sólo con mouse). Idea tomada de
"Micro Slats" de React Bits (David Haz, MIT + Commons Clause); el código de
`cancha-viva.js` es propio, sin dependencias.

Reglas del fondo, con su motivo:

- **Dos pasadas.** Primero el viento se calcula una vez por fibra, en una textura de un píxel por fibra (unos 10.000 píxeles). Después la pantalla sólo dibuja las píldoras leyendo esa textura. Porque cada fibra ocupa unos 130 píxeles: calcular el viento por píxel costaba 100 veces más. Medido: en celu con CPU 4x pasó de 19 fps y 2,4 s de tareas largas a 60 fps y 0.
- **Se descarga tarde.** `main.js` pide `cancha-viva.js` recién cuando la franja de cierre está a 600 px de entrar en pantalla. La carga inicial no paga nada (verificado: al cargar arriba no se pide).
- **Dibuja sólo lo que se ve.** Un IntersectionObserver corta el loop cuando la sección sale de pantalla, y `visibilitychange` lo corta con la pestaña oculta.
- **Resolución tope:** dpr 1 en celu (las fibras de 4 px se ven nítidas igual) y 1.5 en compu. El celu dibuja a 30 cuadros por segundo.
- **Guardián.** Mide el ritmo real: si promedia más de 34 ms por cuadro en compu o 50 ms en celu (60 cuadros), baja la resolución a la mitad. Si igual no llega, apaga la cancha con un fundido y queda el fondo de siempre.
- **No arranca** con movimiento reducido, con ahorro de datos, sin WebGL, con 2 núcleos o menos o con 2 GB o menos. Si el navegador pierde el contexto de WebGL, el canvas se saca solo.
- **Legibilidad.** Una máscara ovalada la apaga detrás del título, el texto y el botón de la franja.

> ⚠️ Pendiente: probar en un celular real de gama media y en una compu sin placa de video. En este entorno el WebGL lo dibuja la CPU (SwiftShader). Sirve como peor caso en celu, pero no mide la compu: ahí hasta `main` scrollea a 15 fps sin canvas.

## 3. Números medidos (2026-12-09)

Chromium con Playwright, CPU con throttling 4x, servido en local, `main` y la
rama intercaladas, mediana de 3 corridas. Los fps se miden scrolleando 240
cuadros por script.

| Perfil | Versión | LCP | fps al scrollear | CLS |
|---|---|---|---|---|
| Celu 390, dpr 2 | `main` | 340 ms | 60,1 | 0 |
| Celu 390, dpr 2 | Bloque 13 | 384 ms | 60,0 | 0 |
| Compu 1440, dpr 1 | `main` | 340 ms | 60,0 | 0,061 |
| Compu 1440, dpr 1 | Bloque 13 | 324 ms | 60,1 | 0,016 |

- El LCP se mueve ±50 ms entre tandas (en otra tanda dio 452 contra 396 ms en celu). La diferencia está dentro del ruido.
- El CLS de compu **bajó** de 0,061 a 0,016. Lo que queda es el menú y los nombres de los deportes cambiando de fuente, igual que en `main`.
- CLS por ancho, sin la parte del scroll, dos corridas: 1440 → 0,016 / 0,018 · 1280 → 0 / 0,019 · 820 → 0 / 0,026 · 390 → 0,006 / 0,006 · 375 → 0,005 / 0.

> ⚠️ Pendiente: medir en un celular real (gama media) con la vista previa de Vercel.

## 4. Probado y descartado

- **Letras partidas en el HTML desde el inicio**, con entrada desde abajo. CLS de 0,13 en compu: al cambiar la fuente, cada letra se corría. Se reemplazó por la ola que se arma después de la carga.
- **Esperar Bebas con `document.fonts.load()`.** Respondía antes de que existiera la Bebas y las letras se partían en la fuente de respaldo (CLS de 0,02 a 0,06 según la corrida).
- **Deportes con 112 px abajo.** Con la sección a pantalla completa no entraba en 900 px. Ahora tiene 40 px abajo, sólo en compu. Es la única sección que rompe el ritmo de `space-112`, y es a propósito.

### Bloque 14 (2026-12-09), celu 390 con CPU 4x y WebGL por CPU (peor caso)

| Versión | LCP | fps quieto en Deportes | fps al scrollear | Tareas largas | CLS |
|---|---|---|---|---|---|
| `main` | 332 ms | 60,1 | 59,7 | 0 ms | 0 |
| Bloque 14 | 368 ms | 60,2 | 54,3 | 0 ms | 0 |

CLS sin la parte del scroll: 1440 → 0,016 · 390 → 0.
