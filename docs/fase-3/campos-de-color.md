# Fase 3 · Campos de color por capítulo

Tres hojas CSS que se suman encima de `styles.css`. Cambian una sola cosa: el fondo de sección. No tocan `styles.css`, `index.html`, `main.js`, `vercel.json` ni el logo. Sin línea de cancha como marco (otro paso).

Todas arman el campo igual: el color del catálogo mezclado con el verde noche (`color-mix`) y la textura `img/textura-pasto-tile.webp` al 15 % en un `::after`. El lima del botón no se toca.

## Las opciones

| | Qué hace | Archivo |
|---|---|---|
| A · Un color por capítulo | Deportes azul `#102980`, Parquización verde `#373e20`, Cierre terracota `#4e301d`. | `opciones/a-capitulos.css` |
| B · El fondo sigue la elección | El fondo de Deportes toma el color del césped elegido en el panel visible (`:has()` sobre `.deporte-detail:not([hidden]) .color-swatch.is-active[data-color]`). Verde `#373e20`, azul `#102980`, rojo `#691612`, terracota `#4e301d`, negro grafito. Transición de 0,35 s en `background-color`, apagada con "reducir movimiento". Parquización verde; el resto igual. | `opciones/b-sigue-eleccion.css` |
| C · Un solo campo pleno | Sólo el Cierre, en azul pádel `#102d92` (90 % del catálogo). El resto igual. | `opciones/c-campo-pleno.css` |

A y B además aclaran el panel de cristal de Parquización (`rgba(14,20,16,.42)`): era un rectángulo opaco que tapaba el campo y dejaba sólo un marco verde.

## Contraste (WCAG)

Medido sobre píxeles reales de la captura, tomando el fondo más claro (percentil 95, textura incluida), sin texto encima. Cuerpo ≥ 4,5:1, títulos ≥ 3:1. El lima es el `#c8f135` del botón y los links.

| Fondo | Tiza `#ebebe5` | Suave `#b9bcae` | Lima |
|---|---|---|---|
| Hoy · Deportes | 9,5 | 5,9 | 8,7 |
| A · Deportes azul (= B azul) | 9,4 | 5,8 | 8,6 |
| A · Parquización verde (= B) | 7,9 | 4,9 | 7,3 |
| A · Cierre terracota | 9,3 | 5,8 | 8,6 |
| B · Deportes verde | 8,1 | 5,0 | 7,4 |
| B · Deportes rojo | 9,2 | 5,7 | 8,4 |
| B · Deportes terracota | 8,6 | 5,4 | 7,9 |
| C · Cierre azul | 9,5 | 5,9 | 8,7 |

Todo pasa AA. La primera versión (verde y terracota al 70 %) daba suave 3,8 a 4,3 y se oscureció al 55 %. El rojo catálogo puro daba tiza 5,0 y suave 3,1: por eso va al 50 %. Parquización mide antes de oscurecer el panel; con el panel da más.

## Qué se ve bien y qué no

**A.** El azul de Deportes es el golpe de color más fuerte y se lee bien. El terracota del Cierre queda cálido y el lima resalta. Contra: la página pasa por tres colores sin relación entre sí; el azul de Deportes desentona con las fotos de cancha verde del panel y con el tab de pádel.

**B.** Es el que tiene idea: tocás Azul y el campo cambia, el color elegido manda. Verde por defecto se parece a hoy, por lo que la página no se desordena en reposo. Contra: el verde por defecto (`#373e20`) es más claro y oliva que el fondo actual y el rojo se ve fuerte detrás de un panel que ya tiene fotos; el negro queda como gris. Cambia el color de toda la sección cuando se hace clic: hay que ver si a Sebas le parece movimiento de más. Las hojas no cubren hockey/fútbol/rugby más allá del verde (así lo pide la consigna).

**C.** El más prolijo: una sola franja de color y todo lo demás intacto. Contra: el azul del Cierre con las fibras lima de la cancha viva vibra (azul contra lima) y compite con el botón; no choca técnicamente (la textura va debajo del canvas, que sigue encendido) pero el botón pierde peso frente a las fibras. Es la opción que menos aprovecha la idea de "campo por capítulo".

## Cómo probar

Con `python -m http.server` en la raíz, abrí la página y pegá la hoja en la consola:

```js
fetch('/docs/fase-3/opciones/b-sigue-eleccion.css').then(r=>r.text()).then(t=>document.head.append(Object.assign(document.createElement('style'),{textContent:t})))
```

Capturas (usa `--css`, `--salida`, `--anchos` y `--estado`, agregados a `capturas.py`):

```bash
python herramientas/medir/capturas.py --sitio rama --anchos 390,1440 \
  --css docs/fase-3/opciones/b-sigue-eleccion.css --salida /tmp/b --estado padel:Azul
```

Las rutas de textura son absolutas desde la raíz del sitio (`/img/...`), así que la hoja sirve inyectada o enlazada desde `index.html`. Hojas comparativas en `docs/fase-3/img/`: `comparacion-1440.webp`, `comparacion-390.webp`, `pagina-entera.webp`, `b-estados.webp`.

Verificado: `layout.py --sitio rama` da 0 títulos largos y 0 desborde de 375 a 1440 px (sin hoja inyectada); `design-system/verificar.py` OK.

## B2 · B con textura de césped sintético real (2026-12-10)

Sebas pasó una foto de Pexels (licencia libre, uso comercial sin atribución):
<https://www.pexels.com/es-es/foto/campo-hierba-cesped-deporte-21327105/>.
Es césped sintético con líneas pintadas, el producto que vende CESPAD.

- **Textura:** `img/textura-cesped.webp` (460 × 377, 69 KB).
  Recorte de la zona cercana de la foto, sin líneas, pasado a gris y
  centrado en gris medio. Va en `soft-light` al 40 %, así toma el color de
  cada campo (verde, azul, rojo o terracota). La zona lejana de la foto
  quedaba con vetas horizontales, como agua: se descartó.
- **Verde más oscuro que en B** (48 % en vez de 55 %): la textura real aclara
  y el texto suave había quedado en 4,3:1.
- **Contraste** (píxel claro, percentil 95, sobre el campo con textura):

| Campo | Tiza | Suave | Lima |
|---|---|---|---|
| Verde (Deportes) | 7,5 | 4,6 | — |
| Verde (Parquización) | 7,3 | 4,5 | — |
| Azul | 8,4 | 5,2 | 7,7 |
| Rojo | 8,3 | 5,1 | 7,6 |
| Terracota | 7,5 | 4,7 | 6,9 |
| Negro | 7,9 | 4,9 | 7,3 |

- Hojas: `docs/fase-3/img/b2-estados.webp` (compu) y `b2-estados-390.webp`.
- La parte de la foto con líneas queda reservada para el paso de la línea
  de cancha como marco.

## Aplicado (2026-12-10)

Sebas eligió el cierre de C y Deportes que sigue al color (B2) con el verde
común en reposo; Parquización queda como estaba. Está en `styles.css`.
Capturas: `docs/fase-3/img/aplicado-deportes-1440.webp`,
`aplicado-390.webp`, `aplicado-cierre-1440.webp`. Números en
`docs/DECISIONES.md` §2.13.
