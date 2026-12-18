---
creado: 2026-12-09
actualizado: 2026-12-09
estado: propuesta
tags: [fase-2, cejas, comparacion, capturas, grupo-cespad]
---

# Fase 2 · Cejas: Hoy, A y B en el navegador

Comparación visual y medida de las dos estrategias de `cejas-propuesta.md`. Todo se simuló en el navegador (Playwright, Chromium) sobre `index.html` de la rama `rediseno-visual`, cambiando DOM y estilos en memoria. No se tocó ningún archivo del sitio. Scripts en `/home/claude/audit/fase2/`.

## Qué muestra cada imagen

Cada imagen tiene tres columnas: **Hoy | A (fundir y sacar) | B (entrada en negrita)**, una fila por sección.

- `docs/fase-2/img/cejas-celu-1.webp`: celu (390 px de ancho, capturado a 2x y reducido a 0,7). Hero, Nosotros y Deportes (encabezado más el arranque de la tarjeta).
- `docs/fase-2/img/cejas-celu-2.webp`: celu. Parquización, Por qué elegirnos y Proceso.
- `docs/fase-2/img/cejas-compu.webp`: compu (1440 px, reducido a 0,52 para quedar en 2367 px de ancho). Hero, Deportes y Parquización.

En las capturas de sección el header fijo y el botón de WhatsApp se ocultan, salvo en el hero, donde son parte de lo que ve el visitante.

## Mediciones

Líneas de cada `.section-title` (alto ÷ line-height, redondeado). Cada celda es **Hoy / A / B**.

| Título | 375 px | 390 px | 1440 px |
|---|---|---|---|
| Nosotros: El detalle es lo que dura. | 1 / 1 / 1 | 1 / 1 / 1 | 1 / 1 / 1 |
| Deportes (Hoy: Cada uno pide... / A y B: Cada deporte pide una cancha distinta) | 2 / 2 / 2 | 2 / 2 / 2 | 1 / 1 / 1 |
| Parquización (Hoy y B: con el mismo césped de los clubes / A: para tu casa) | 3 / 1 / 3 | 2 / 1 / 2 | 2 / 1 / 2 |
| Por qué elegirnos | 1 / 1 / 1 | 1 / 1 / 1 | 1 / 1 / 1 |
| Cancha estándar vs cancha CESPAD | 2 / 2 / 2 | 2 / 2 / 2 | 1 / 1 / 1 |
| De la consulta al primer partido | 2 / 2 / 2 | 1 / 1 / 1 | 1 / 1 / 1 |
| Pedí tu presupuesto sin cargo | 2 / 2 / 2 | 2 / 2 / 2 | 2 / 2 / 2 |

Hero en celu: `bottom` más bajo de los `.sport-panel-label` contra el alto de la ventana.

| Versión | Ventana | bottom de los nombres | Alto de ventana | bottom del botón | Renglones de la frase del H1 |
|---|---|---|---|---|---|
| hoy | 375x667 | 575 | 667 | 381 | 2 |
| A | 375x667 | 575 | 667 | 392 | 2 |
| B | 375x667 | 575 | 667 | 392 | 2 |
| hoy | 390x844 | 752 | 844 | 440 | 2 |
| A | 390x844 | 752 | 844 | 450 | 2 |
| B | 390x844 | 752 | 844 | 450 | 2 |

Los nombres de deporte quedan dentro de la primera pantalla en las tres versiones y en las dos ventanas (575 de 667 y 752 de 844). La frase del H1 ocupa 2 renglones en Hoy, A y B; en A y B mide 21 px más que hoy y empuja el botón 10 px hacia abajo (392 contra 381 en 375x667; 450 contra 440 en 390x844).

Desborde horizontal: `scrollWidth` igual a `clientWidth` en las tres versiones a 375, 390 y 1440. No hay desborde.

## Lo que se ve mejor y peor

**A · Fundir y sacar**
- Mejor: el hero gana jerarquía. Marca grande, frase legible en minúscula y 500, sin las mayúsculas espaciadas a 12 px que hoy se cortan en 2 renglones.
- Mejor: los títulos quedan solos y más limpios en todas las secciones; "Parquización para tu casa" baja de 3 renglones a 1 en 375.
- Mejor: no suma elementos ni texto inventado.
- Peor: en Por qué elegirnos y Proceso el título queda más cerca del borde superior de la sección, porque se pierde el margen de la ceja. Hay que compensarlo con padding.
- Peor: Nosotros, Por qué elegirnos y Proceso quedan sin ningún texto de apoyo sobre el título; es limpio, pero más seco.

**B · Entrada en negrita**
- Mejor: Nosotros, Parquización y Contacto conservan un hilo narrativo ("También en tu casa.") dentro del párrafo.
- Peor: en celu la negrita en tiza se distingue poco del resto de la bajada, que ya sube a blanco con peso 600; pasar a 700 casi no cambia lo que se ve.
- Peor: Por qué elegirnos y Proceso reciben una bajada nueva ("Lo que sostenemos en cada obra.", "La consulta no tiene costo.") que suma un renglón y se lee como relleno.
- Peor: Parquización conserva el título largo, que da 3 renglones a 375 px.

## Problemas encontrados

1. **Parquización a 375 px da 3 renglones en Hoy y en B.** La propuesta midió 2. La diferencia viene del método: la propuesta reemplazó el texto, y la página real parte el título en palabras (`.tw`, clase `is-split`) y eso cambia el corte. Medido sin partir el título da 2, con el título partido da 3. B incumple el máximo de 2 renglones a 375 px. A lo resuelve por acortar el título.
2. **Proceso a 375 px da 2 renglones** (la propuesta decía 1) por el mismo motivo. A 390 da 1. Sigue dentro del máximo.
3. **Contacto da 2 renglones en todas las versiones y anchos**, incluido 1440. Está dentro del máximo, pero la propuesta no lo había medido.
4. Los títulos que cambian de texto (Deportes en A y B, Parquización en A) se simularon con texto plano y sin la animación por palabras, así que su medición no incluye el efecto del `.tw`. Deportes da lo mismo que hoy (2 / 2 / 1); Parquización en A da 1 renglón y conviene reverificarla ya implementada.
5. Lo que no se simuló tal cual: la compensación del `margin-bottom` de la ceja con padding de sección, y la reducción de los `data-reveal-delay`. En las capturas de A y B el espacio superior es el que queda sin esos ajustes. B usa `font-weight: 700` en las entradas por una clase agregada en el navegador (`cj-entrada`); a 1440 la bajada no se llevó a 18 px porque ya usa `--text-lg` (18 px).
6. El hero cumple la condición pedida (nombres dentro de la primera pantalla), con margen de 92 px en ambas ventanas.

## Lectura de las capturas

A se ve mejor: el hero y los encabezados quedan más limpios y no hay texto nuevo que sostener. B sólo gana en Nosotros y Parquización y pierde en Por qué elegirnos y Proceso por la bajada inventada. Coincide con la recomendación de la propuesta.
