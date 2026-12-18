---
creado: 2026-12-10
estado: maqueta (espera que Sebas elija)
tags: [fase-4, firma, S1, alto-natural]
---

# Firma S1 · La cancha se dibuja en el fondo

## Qué hace
Al elegir un deporte, las líneas reglamentarias de su cancha (vista desde
arriba) se dibujan todas a la vez detrás del panel de Deportes en 1 s,
`ease-out`; las del deporte anterior se apagan en 0,18 s. Trazo tiza `#ebebe5`
al 26 %, 1,6 px, liso como `img/linea/`. Con "reducir movimiento" aparece entera
sin animar. Pádel se dibuja una sola vez, cuando la sección entra en pantalla.

- **Dónde cae:** la cancha va entre la bajada y el pie de la sección. Una línea
  corre en el aire entre la bajada y el panel y la otra debajo del panel; las
  transversales (red, saque, áreas) cruzan el vidrio del panel y la zona libre
  debajo de la foto. Tabs, foto, pastilla de colores y textos quedan encima:
  el título y la pastilla nunca tienen trazo encima. En celu la cancha va
  vertical.
- **Con el campo de color (§2.13):** el trazo es tiza sobre cualquier campo;
  ver "Tenis · césped terracota" en la hoja de 1440.
- **Cómo está hecho:** un SVG por deporte, armado por JS en metros reales y
  escalado sin deformar. Se anima sólo `stroke-dashoffset` (`pathLength=1`) y
  `opacity`. El dibujo va en tres capas con las mismas coordenadas (detrás del
  panel, sobre su vidrio y sobre el fondo de la card) para que se lea como una
  sola cancha. La de atrás se recorta alrededor del panel y en compu se apaga,
  así el vidrio (`backdrop-filter`) no se recalcula en cada cuadro. Escucha
  `aria-selected` de los tabs con MutationObserver: clic y flechas, sin tocar
  `main.js`.

## Medidas y fuentes
| Deporte | Lo dibujado | Fuente |
|---|---|---|
| Pádel | 20 × 10 m interior; red al medio; líneas de servicio a 6,95 m de la red; central de saque que pasa 0,20 m la de servicio | FIP, Reglamento de Juego (rev. 28-05-2021), §Dimensiones: https://www.fmpadel.com/docs/FIP-Reglamento-Juego.pdf |
| Tenis | 23,77 × 10,97 m (dobles), laterales de individual a 8,23 m; servicio a 6,40 m de la red; central de servicio; marca central de 10 cm | ITF, Reglas del Tenis 2026, regla 1: https://www.itftennis.com/media/7223/2026-rules-of-tennis-spanish.pdf |
| Fútbol | 105 × 68 m (dentro del rango internacional 100–110 × 64–75); área grande 16,5 m; área chica 5,5 m; punto penal a 11 m; arco y círculo central de 9,15 m; arco de esquina de 1 m | IFAB, Reglas de Juego, Regla 1: https://www.theifab.com/laws/latest/the-field-of-play/ |
| Rugby | Juego 100 × 70 m (máximos); in-goal de 10 m (rango 6–22 m); líneas de 22 m, mitad, líneas de 10 m cortadas en trazos de 5 m; marca de 0,5 m en la mitad | World Rugby, Ley 1: https://passport.world.rugby/laws-of-the-game/laws-by-number/1-the-ground |
| Hockey | 91,40 × 55,00 m; líneas de 22,90 m; área: recta de 3,66 m a 14,63 m del fondo con cuartos de círculo de 14,63 m; línea cortada a 5 m (trazos de 300 mm, huecos de 3 m); punto penal a 6,475 m; punto central | FIH, Rules of Hockey 2026, regla 1 y plano: https://www.fih.hockey/static-assets/pdf/fih-Rules-of-hockey-2026-final.pdf |

**Simplificado o elegido, no medido:**
- Pádel: el rectángulo es el cerramiento (paredes y vidrio); en la cancha real
  no se pinta.
- Fútbol: 105 × 68 es una elección dentro del rango de la IFAB, no una medida única.
- Rugby: el in-goal de 10 m es una elección dentro del rango. La Ley 1 da el
  largo de cada trazo (5 m) pero no el del hueco: usé 5 m. Faltan las líneas
  cortadas a 5 y 15 m del lateral y a 5 m del ingoal (con trazos de 5 m a 1440
  ensucian más de lo que suman).
- Hockey: faltan las marcas de 300 mm sobre laterales y fondo. La FIH anuncia
  Rules 2027 desde el 1-11-2026: no las revisé; si cambian el campo, se ajusta.
- Todo: el grosor del trazo es fijo en pantalla (1,6 px), no proporcional a los
  5–12 cm reales; los puntos (penal, centro) van de 1,8 px.

## Cómo probarla
```bash
python herramientas/medir/capturas.py --sitio rama --anchos 390,1440 \
  --js docs/fase-4/firma/s1-cancha.js --css docs/fase-4/firma/s1-cancha.css
```
En el navegador: pegar `s1-cancha.js` en la consola y agregar `s1-cancha.css`.

Hojas (escala 1):
- `img/s1-deportes-1440.webp` y `img/s1-deportes-390.webp`: los 5 deportes,
  tenis con terracota y la tira de pádel al 0, 33, 66 y 100 %. En 1440 la tira
  es un recorte a escala 1 de la red, porque la sección entera achicada no deja
  ver el trazo.

## Velocidad
CPU 4x, 4 cambios de tab seguidos (1,2 s cada uno), cuadros contados con rAF,
3 tandas. Sólo la rama, con y sin la maqueta.

| | sin S1 | con S1 | peor cuadro | tareas largas |
|---|---|---|---|---|
| 390 (dpr 2) | 60 / 60 / 60 | 59,6 / 59,4 / 59,6 | 33 ms | 0 |
| 1440 | 60 / 60 / 60 | 58,6 / 57,9 / 59,8 | 33–50 ms | 0 |

En compu pierde 1–2 cuadros por cambio: el dashoffset se repinta en la CPU
(este entorno no tiene GPU). La primera versión daba 54 fps; recortar la capa
de atrás alrededor del panel la subió. Sin desborde horizontal en 375 y 1440;
flechas del teclado y "reducir movimiento" probados.

## Alto natural (ejemplo para Sebas)
`alto-natural.css`: Por qué elegirnos y Proceso miden lo que pide su contenido,
más 112 px arriba y abajo, en vez de una pantalla entera. Sólo compu y tablet.
Captura: `img/alto-natural-1440.webp` (Parquización → Cierre, hoy contra alto
natural). En una línea: la página se acorta 333 px (Por qué pasa de 900 a
662 px y Proceso de 900 a 806 px) y desaparece el aire vacío arriba y abajo
de esas dos secciones.
