---
creado: 2026-12-10
estado: para elegir
tags: [fase-4, comparativa, versus, marquee, cinta, maqueta]
---

# Impacto: Comparativa en versus y cinta premium (maquetas)

Maquetas inyectables. No tocan `index.html`, `styles.css`, `main.js` ni `vercel.json`.
Capturas: `img/versus-1440.webp`, `img/versus-390.webp`, `img/cinta.webp`, `img/recorrido.webp`.

## Versus

Copy: las ocho afirmaciones, el título, la bajada y el pie son los de hoy, sin tocar.
Se suman sólo cuatro rótulos de fila **[COPY]**: Estructura, Instalación, Iluminación, Postventa.
Sin ✕ ni ✓: la diferencia la marca la piel de cada lado.

**V1 · Choque frontal** (recomendada). La sección se parte en dos mitades de cancha a sangre:
- Estándar: gris sin verde, la textura real (`textura-cesped.webp`) en gris y con calvas (máscara), íconos en aro de tiza punteado, texto apagado.
- CESPAD: campo verde con franjas de corte, la misma textura en soft-light, íconos en aro de tiza lleno, raya lima arriba (lo elegido).
- Al medio, la línea de mitad de cancha (trazo de `img/linea/`) cortada por el círculo central con el "VS" en Anybody ancha. El título se parte en las dos mitades (Sofia Sans Extra Condensed itálica, hasta 108 px).
- Las filas se alinean de lado a lado (subgrid) y los íconos miran a la línea.
- Al entrar, las dos mitades "chocan" contra la línea y el VS cae (animación ligada al scroll, sin JS; nada con "reducir movimiento").
- Celu: título apilado (estándar / VS / CESPAD), mitad gris arriba y mitad verde abajo, cada una con su nombre visible.
- Luz que sigue al cursor: cada mitad lleva `comparativa-col`; el oyente de `main.js` ya setea `--mx/--my` (verificado).

**V2 · La cancha se da vuelta.** Un solo campo. Dos botones ("Cancha CESPAD" / "Cancha estándar", `aria-pressed`, `aria-controls`) cambian la piel entera: fondo verde con franjas ↔ gris gastado, aros llenos ↔ punteados, y la mitad del título que se enciende. Por defecto CESPAD; la flecha del botón estándar empuja tres veces hasta el primer gesto. La cara nueva entra girando (rotateY, 550 ms). Con teclado: Tab + Enter o Espacio (verificado). En producción el toggle va a `main.js` (12 líneas).

**Por qué V1.** V2 esconde la mitad del mensaje detrás de un clic, y el que no clickea nunca ve la comparación: NN/g documenta que el contenido detrás de tabs y acordeones recibe menos atención ([Tabs, Used Right](https://www.nngroup.com/articles/tabs-used-right/)). Sebas quiere que la Comparativa resuma por si se saltearon Por qué: V1 lo dice entero sin pedir nada. V2 queda bien si Sebas prefiere el juego (es lo que le gusta de Deportes).

**Ubicación: en su lugar** (después de Por qué, antes de Proceso). En `recorrido.webp` se ve: ahí corta la meseta de tarjetas oscuras (Parquización, Por qué, *versus*, Proceso). Antes del cierre, la meseta vuelve (Parquización, Por qué, Proceso seguidas) y el verde queda pegado al azul del cierre, dos campos plenos que compiten.

## Cinta (marquee)

Las tres: alto fijo (sin CLS), velocidad en px/s (calma pareja con cualquier largo), pausa al pasar el mouse, quieta con "reducir movimiento" (styles.css ya la apaga), copia con `aria-hidden`.

**A · Ficha técnica** (recomendada). Entre dos líneas de banda pintadas (`linea-h.webp`), cada deporte con su medida reglamentaria y la sigla de quien la fija. 38 px/s. Es información nueva, así que la primera copia se lee.

| Deporte | Medida | Fuente |
|---|---|---|
| Pádel | 20 × 10 m | [FIP, Reglas del Pádel](https://www.padelfip.com/wp-content/uploads/2025/12/FIP_Reglas-del-Padel.pdf) |
| Tenis | 23,77 × 10,97 m (dobles) | [ITF, Rules of Tennis 2025, regla 1](https://itftennis.com/media/7221/2025-rules-of-tennis-english.pdf) |
| Fútbol | 105 × 68 m (recomendada) | [FIFA, Football Stadiums Guidelines 5.3](https://publications.fifa.com/es/football-stadiums-guidelines/technical-guideline/stadium-guidelines/pitch-dimensions-and-surrounding-areas) (la regla 1 de IFAB admite un rango) |
| Hockey | 91,40 × 55 m | [FIH, especificaciones de campo](https://www.fih.hockey/static-assets/pdf/fih-field-lighting-and-equipment-specifications-_-commonwealth-games-2026-ver-01b.pdf) |
| Rugby | 100 × 70 m (máximo) | [World Rugby, Ley 1](https://passport.world.rugby/laws-of-the-game/laws-by-number/1-the-ground) |

Por qué: el dato exacto con la sigla de la federación es una señal de rigor que no se puede fingir con adjetivos; dice "conocemos el reglamento" sin prometer nada. Encaja con la línea de cancha del cierre y con la cancha dibujada por deporte del plan. [Criterio, apoyado en Kansei: *preciso* es un descriptor sensorial y se traduce directo a números tabulares y trazos exactos; *confiable* es simbólico y se apoya en esas señales, Åkerskog et al. 2026, citado en la skill kansei.]

**B · Rollo de césped.** Las cinco muestras reales de `img/pastos/` corren como un rollo, con el nombre del color. Pone por delante el diferencial que la auditoría marcó (§3.1: el color como decisión). Costo: 63 KB de imágenes justo debajo del hero; el rojo y el azul compiten con los paneles del hero. [Criterio.]

**C · Línea de cal.** Una franja tiza, como una línea de cancha pintada, con la marca en Anybody ancha y frases que ya están en la web (Del club profesional al patio de tu casa, El detalle es lo que dura, Proyectos llave en mano, Tu cancha, lista para jugar). Es la de más impacto visual. Riesgo: repite frases (la auditoría §5 ya marcó la cinta que repite como relleno) y el blanco pleno debajo del hero tira la mirada lejos del botón. [Criterio.]

## Contraste medido sobre píxel real

Captura con el texto transparente, fondo = percentil 95 de luminancia detrás de cada texto (el peor caso, con textura y franjas), contra el color del texto. Todo pasa AA: 4,5:1 en texto, 3:1 en títulos de 24 px o más.

| Pieza | Texto | Contraste |
|---|---|---|
| V1 estándar | texto 18 px / rótulo 24 px / título | 6,48 / 4,58 / 3,74 |
| V1 CESPAD | texto / rótulo / título lima | 5,35 / 5,90 / 5,19 |
| V1 bajada / pie / link | | 5,76 / 5,27 / 5,33 |
| V1 390 px | texto estándar / texto CESPAD / link | 6,24 / 5,55 / 5,35 |
| V2 CESPAD | texto / título lima / título apagado / botón | 5,51 / 5,25 / 3,20 / 11,11 |
| V2 Estándar | texto / rótulo / títulos | 5,51 / 3,87 / 8,15 y 4,92 |
| Cintas A, B, C | | 9,65 a 17,20 |

## Verificado (servidor local, base = HEAD de la rama)
- Sin desborde de 375 a 1440 (375, 390, 820, 1280, 1440) en V1, V2 (los dos estados), V1 antes del cierre y las tres cintas.
- "Reducir movimiento": 0 animaciones corriendo en versus y cinta; marquee quieto.
- Teclado en V2: Tab llega al botón, Enter y Espacio cambian de cara y `aria-pressed`.
- Pausa al pasar el mouse en la cinta; cinta A con alto fijo (88 px).
- `design-system/verificar.py`: OK. CLS, LCP y fps no se miden en maqueta inyectada: se miden al aplicar la elegida.

## Riesgos
- La cinta, como la de hoy, sólo se pausa con mouse o con "reducir movimiento". Para cumplir del todo WCAG 2.2.2 (pausar contenido que se mueve solo) haría falta un botón de pausa o que se detenga sola; vale para cualquiera de las tres.
- Cinta A: la medida de fútbol (105 × 68) es recomendación FIFA; si Marcelo hace sobre todo fútbol 5, puede preferir sacarla o cambiarla por pádel y tenis solos.
- V1 suma dos íconos al sprite (estructura y luz, los mismos de la maqueta O2).

## Cómo probar
```bash
I=docs/fase-4/impacto
# V1 en su lugar + cinta A
python herramientas/medir/capturas.py --sitio rama --anchos 390,1440 \
  --js $I/versus.js,$I/usar/v1.js,$I/cinta.js,$I/usar/cinta-a.js --css $I/versus.css,$I/cinta.css
# V2: usar/v2.js (y usar/v2-estandar.js para el otro estado); antes del cierre: sumar usar/antes-del-cierre.js
# Cintas B o C: usar/cinta-b.js o usar/cinta-c.js
```
En el navegador: pegar `versus.js` y `cinta.js` en la consola, sumar los CSS y llamar `__versus('v1')`, `__cinta('a')`.
