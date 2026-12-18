# Fase 3 · La línea de cancha como marco (PLAN §3.3)

Tres hojas CSS que se suman encima de `styles.css`. No tocan `styles.css`, `index.html`, `main.js`, `vercel.json` ni el logo. Sólo pseudo-elementos absolutos: sin cambios de layout, sin animación.

## Decisión de Sebas
A (esquinas) y B (marco corrido) quedan descartadas: "las líneas están raras". No se tocan; sus hojas quedan como registro. C le pareció interesante y se pulió. Esa versión pulida es la que hay que mostrarle de nuevo.

## La línea (v2)
Trazo de pintura blanca `#ebebe5` de 6 px, el grosor de la pintura real. La v1 salía granulada, como tiza o estática (se ve en `img/detalle.webp`). La v2 imita la foto de Pexels: pintura casi lisa y pareja.
- Alfa de 92 a 100 % adentro, sin agujeros que se lean a escala 1.
- Borde con ondulación de baja frecuencia de 0,5 px como máximo, más un deshilachado mínimo.
- Textura interna muy leve: tono ±2 niveles, alfa 0,92 a 1.
- Se genera a 2x (tiras de 16 px de alto) y se muestra a la mitad, así que queda nítida en pantallas 2x.
- Script del trazo: no se versiona; los parámetros están en este párrafo. Si hace falta regenerar, se pide.

Imágenes (en esta carpeta, 7 KB en total; la v1 pesaba 14 KB): `linea-h.webp` y `linea-v.webp` (tiras), `linea-semicirculo.webp` (círculo central, sólo C), `linea-d-grande.webp` y `linea-d-chica.webp` (la D del área, dos tamaños). A y B usan `linea-h` y `linea-v` con el trazo nuevo; no se re-probaron.

## Opciones
| | Qué hace | Archivo |
|---|---|---|
| A · Esquinas (descartada) | Dos L opuestas por foto. | `a-esquinas.css` |
| B · Marco corrido (descartada) | Rectángulo de línea detrás de la foto, corrido hacia abajo a la derecha. | `b-marco-corrido.css` |
| C · Separador (a pulir) | Fotos intactas. Entre Deportes y Parquización: línea de mitad de cancha con el círculo central. Arriba del Cierre: línea de fondo con área grande, área chica, punto de penal y D. | `c-separador.css` |
| C2 · Solo cierre | Sólo el dibujo del Cierre. Sin corte entre Deportes y Parquización. | `c2-solo-cierre.css` |

**Proporciones del Cierre.** Medidas reales de fútbol: área grande 40,32 x 16,5 m, área chica 18,32 x 5,5 m, punto a 11 m, D de 9,15 m de radio desde el punto (un arco de 14,6 m de cuerda y 3,65 m de flecha, no un semicírculo). `--s` son los px por metro: 6 px en celu y en compu bajas (área grande de 242 x 99 px), 9 px en compu de 768 px de ancho y 800 de alto o más (363 x 148 px). El dibujo termina siempre arriba del título; el alto del dibujo más el título se midió en cada ancho.

## Cuál conviene
C2. El área con la D arriba del azul es lo que se entiende como cancha sin explicar y es el único lugar donde la línea tiene fondo plano que la sostiene. El corte Deportes → Parquización es una línea con un medio círculo suelto sobre fondo oscuro: se ve como adorno aislado y no suma. C queda por si Sebas quiere los dos cortes.

## Cómo probar
Con `python -m http.server` en la raíz, pegá la hoja en la consola:

```js
fetch('/docs/fase-3/linea/c2-solo-cierre.css').then(r=>r.text()).then(t=>document.head.append(Object.assign(document.createElement('style'),{textContent:t})))
```

Cambiá `c2-solo-cierre.css` por `c-separador.css` para la otra. Capturas:

```bash
python herramientas/medir/capturas.py --sitio rama --anchos 390,1440 \
  --css docs/fase-3/linea/c2-solo-cierre.css --salida /tmp/c2
```

Las hojas piden las imágenes por ruta absoluta `/docs/fase-3/linea/...`. Si se elige una opción hay que mover los `.webp` a `img/` y cambiar la ruta.

Hojas: `img/separador-v2.webp` (Hoy · C anterior · C nueva · C2, con el corte del Cierre en 1440 y 390 y el corte Deportes → Parquización) y `img/separador-detalle-v2.webp` (zoom 2x del trazo viejo y el nuevo). `img/comparacion-1440.webp`, `img/comparacion-390.webp` e `img/detalle.webp` son el registro de la primera ronda (A, B, C con trazo granulado).

## Verificado
Con `c-separador.css` y con `c2-solo-cierre.css` inyectadas: `scrollWidth === clientWidth` en 375, 390, 820, 1280 y 1440 px. El dibujo del Cierre termina siempre arriba del título (holgura mínima 17 px en 375 x 568, 53 px en 1280 x 720, 67 px en 375 x 667, 71 px en 1440 x 900); el botón queda debajo del título. La cancha viva sigue visible alrededor. Sin medir todavía: CLS, LCP y fps con cada hoja. C2 pide 4 imágenes de 1 a 1,5 KB sólo al cargar la página.
