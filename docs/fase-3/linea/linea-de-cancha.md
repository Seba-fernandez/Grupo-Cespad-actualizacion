# Fase 3 · La línea de cancha como marco (PLAN §3.3)

Tres hojas CSS que se suman encima de `styles.css`. No tocan `styles.css`, `index.html`, `main.js`, `vercel.json` ni el logo. Sólo pseudo-elementos absolutos: sin cambios de layout, sin animación.

## La línea
Trazo tiza `#e9eae1` de 6 px, el grosor de la pintura real. Sale de tres imágenes con alfa (en esta carpeta, 14 KB en total): `linea-h.webp` y `linea-v.webp` (tiras tileables con borde irregular, grano de fibra, agujeros y tono desparejo) y `linea-semicirculo.webp` (sólo C). Se generaron mirando la foto de Pexels: línea blanca algo rota, con fibra, nunca un borde liso. La primera prueba con `mask-image` sobre un borde de CSS se veía como un trazo punteado sobre un borde recto, y se descartó.

## Opciones
| | Qué hace | Archivo |
|---|---|---|
| A · Esquinas | Dos L opuestas por foto. Nosotros: arriba a la derecha y abajo a la izquierda (abajo a la derecha está la tarjeta "Los mejores materiales"). Parquización: arriba a la izquierda y abajo a la derecha, afuera de la foto. Deportes: adentro de la foto, porque en celu la foto llega al borde de la tarjeta. | `a-esquinas.css` |
| B · Marco corrido | Rectángulo de línea completo detrás de la foto, corrido 10 px (celu) o 14 px (compu) abajo a la derecha. Sólo asoman dos lados. Deportes sólo en compu (en celu y tablet queda sin marco). | `b-marco-corrido.css` |
| C · Separador | Fotos intactas. Entre Deportes y Parquización: línea de mitad de cancha con el círculo central. Entre Proceso y el Cierre: línea de fondo con el área grande y su arco. | `c-separador.css` |

## Qué se ve bien y qué no
**A.** La más discreta y la que mejor se lee como "esquina de cancha". Funciona igual en celu y compu. Contra: las L quedan chicas contra las fotos de esquinas redondeadas (24 px) y en celu quedan a 9 px del borde de la pantalla; en Deportes de celu la L de arriba a la izquierda roza un farol de la foto.

**B.** Es la que da profundidad (foto apoyada sobre la línea) y la que más se nota. Contra: el rectángulo es de esquinas rectas detrás de fotos redondeadas, y en Parquización queda abarcando los puntos del carrusel. En Deportes de compu obliga a dejar `overflow: visible` en `.deportes-card` y en el hero. En celu y tablet Deportes queda sin marco: un rectángulo adentro de la foto chocaba con la pastilla de colores y el título, así que es la opción con más excepciones.

**C.** Es la que más "habla de cancha": se entiende como pitch sin que nadie lo explique, y no toca ninguna foto ni tiene excepciones por pantalla. Contra: son dos ornamentos aislados; el área del Cierre se parece más a un dibujo de arco que a una línea de marco, y no cumple la parte "marco de cada foto" del plan.

**Juicio.** Ninguna convence sola. Mi lectura: C en el Cierre y en el corte de Parquización más A en las fotos (las dos son discretas y sin excepciones) dan el resultado más prolijo. B es la más forzada por el layout de Deportes.

## Cómo probar
Con `python -m http.server` en la raíz, pegá la hoja en la consola:

```js
fetch('/docs/fase-3/linea/a-esquinas.css').then(r=>r.text()).then(t=>document.head.append(Object.assign(document.createElement('style'),{textContent:t})))
```

Capturas:

```bash
python herramientas/medir/capturas.py --sitio rama --anchos 390,1440 \
  --css docs/fase-3/linea/b-marco-corrido.css --salida /tmp/b
```

Las hojas piden las imágenes por ruta absoluta `/docs/fase-3/linea/...`. Si se elige una opción hay que mover los `.webp` a `img/` y cambiar la ruta.

Hojas comparativas: `img/comparacion-1440.webp`, `img/comparacion-390.webp`, `img/detalle.webp` (zoom 2x).

## Verificado
`layout.py --sitio rama` sin hoja: 0 títulos largos y 0 desborde. Con cada hoja inyectada, `scrollWidth === clientWidth` en 375, 390, 820, 1280 y 1440 px. Sin medir todavía: CLS, LCP y fps con cada hoja. Cada una pide 2 o 3 imágenes de 4 a 6 KB sólo al cargar la página.
