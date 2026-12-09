# Plan de identidad visual — de "hecho con IA" a sitio con criterio propio

Creado 2026-12-09 · actualizado 2026-12-09 · rama `rediseno-visual` · estado: **en curso** (fase 1 hecha, fase 3 parcial, fase 2 próxima). Decisiones y descartes: `docs/DECISIONES.md`.
Herramientas: taste-skill (lint, inspector y dirección "un motivo"), art-direction, mirada-cliente.

## 1. Dónde estamos (medido)

Medido con el inspector de taste-skill (navegador real, 1440, 768 y 390 px) y su linter:

- **12 FAIL y 7 WARN** en el inspector, **120 patrones** marcados por el linter.
- Con cualquier FAIL abierto, la regla de puntaje de la skill pone el techo en **6,0 / 10**. Ese es el "6/10" que ves.

Lo que hace que se lea como sitio de IA, en orden de peso:

1. **La pareja Bebas Neue + DM Sans sobre negro con verde lima neón.** Es una de las combinaciones más repetidas en sitios generados.
2. **Vidrio y brillos:** 39 desenfoques de fondo, 31 sombras, botones con resplandor y píldoras con degradé.
3. **Cejas:** la palabrita chica en mayúsculas espaciadas arriba de cada título ("DEPORTE POR DEPORTE", "NUESTRO DIFERENCIAL"). Hay 8 y otras 23 etiquetas chicas en mayúsculas.
4. **Numeración decorativa** 01 / 02 / 03 / 04 en Proceso y en los botones de Deportes.
5. **Rebordes de 1 px** en cajas y tarjetas, y líneas finas en el marquee y el footer.
6. **17 tamaños de letra distintos** (lo sano son unos 5) y texto de cuerpo en 15 px.
7. **Tres tarjetas iguales con ícono arriba** en "Por qué elegirnos".

Cosas que ya están bien y se quedan: fotos reales de canchas, el selector de color de césped (es la "cosa viva" de la página, lo que la skill pide), el formulario que arma el WhatsApp, el contraste del texto gris (6,5:1, pasa AA), la estructura de secciones y la velocidad.

## 2. La idea

> En esta página, **la línea pintada de la cancha** se vuelve **el marco de cada foto, la forma de los botones y el corte entre secciones**, y **los colores de césped del catálogo** (verde, azul, ladrillo, negro) se vuelven **los colores de fondo de cada capítulo**.

Prueba del competidor: cualquier instalador tiene líneas de cancha. Lo propio de CESPAD es el catálogo de colores que ya está en la web y que cada deporte tenga su campo de color. Por eso la idea va con las dos mitades juntas.

## 3. Dirección de arte

### 3.1 Tipografía

**Actualizado 2026-12-09:** Sebas pidió letras con más carácter deportivo. La primera tanda (Mona Sans, Big Shoulders, Archivo, en `docs/img/comparacion-tipografia.webp`) quedó como referencia. La comparación nueva está en `docs/img/tipografias-deportivas.webp`: seis letras deportivas puestas sobre el texto real (título, botones de deportes y un número grande), cada título ajustado a dos líneas. Todas tienen licencia SIL Open Font License: gratis, también para uso comercial, y se alojan en el propio sitio.

| | Letra | Referencia deportiva | Título en 2 líneas a 390 px | Peso |
|---|---|---|---|---|
| Hoy | Bebas Neue | — | 51 px | 14 KB |
| 1 | Anybody, ancha e itálica | Autos de carrera, indumentaria técnica | 20 px | 62 KB |
| 2 | Big Shoulders Stencil | Esténcil de estadio y de obra: números y marcas pintadas | 41 px | 60 KB |
| **3** | **Sofia Sans Extra Condensed, itálica** | **Camiseta e indumentaria: letra comprimida, negra e inclinada** | **46 px** | **41 KB** |
| 4 | Saira, angulosa e itálica | Tecnología deportiva, cronómetros | 44 px | 116 KB por estilo |
| 5 | Teko | Tablero de resultados | 43 px | 15 KB |
| 6 | Tourney, itálica | Carteles de campeonato | 33 px | 32 KB |

**Elección de Sebas (2026-12-09, corregida):** Anybody, Tourney y Sofia Sans. Big Shoulders Stencil queda descartada.

Anybody tiene ancho variable (de 50 % a 150 %), así que se usa en dos anchos:

- **Comprimida (60 %)** para títulos: entra en dos líneas a 86 px en compu y 44 px en un celular de 390 px.
- **Ancha (135 %)** sólo para números y palabras sueltas: en títulos largos queda en 20 px en el celular.

Tres combinaciones (`docs/img/combinaciones-anybody-tourney-sofia.webp`, compu y celu). Las tres usan Anybody ancha para los números grandes y Sofia Sans para el texto corrido.

| | Títulos y menú | Botones de deportes | Números grandes | Texto |
|---|---|---|---|---|
| **A · Velocidad (recomendada)** | Anybody comprimida | Tourney | Anybody ancha | Sofia Sans |
| B · Camiseta | Sofia Sans Extra Condensed | Tourney | Anybody ancha | Sofia Sans |
| C · Campeonato | Tourney | Sofia Sans Extra Condensed | Anybody ancha | Sofia Sans |

Por qué A: títulos y números son la misma familia en dos anchos, y ese juego (comprimida para leer, ancha para golpear) es la firma de la página. Tourney aparece sólo en los botones de deportes, donde su aire de campeonato suma sin cansar. Sofia Sans queda para leer.

Peso: Anybody 62 KB + Tourney 32 KB + Sofia Sans 40 KB = 134 KB (con Sofia Sans Extra Condensed, 41 KB más en B y C). Alojadas en el sitio, con precarga de la de títulos.

**Elegida: B · Camiseta** (Sebas, 2026-12-09). Aplicada en el Bloque 15 (fase 1).

Reglas:

- Cinco tamaños en toda la página: display, título, bajada, cuerpo (17-18 px) y chico (14 px).
- Títulos en mayúsculas con interlineado 0,9. Texto en minúscula normal, nunca en mayúsculas espaciadas.
- Cada título entra en dos líneas como máximo, a cualquier ancho.
- La fuente se precarga y lleva una fuente de respaldo con métricas ajustadas, así el cambio de fuente no mueve nada (CLS).

### 3.2 Color

Se queda la base oscura y el verde lima de la marca. Cambia cómo se usan:

| Rol | Color | Uso |
|---|---|---|
| Suelo | `#0e1410` verde noche | Fondo general. Un negro con un poco de verde, como una cancha de noche |
| Tinta | `#efede4` blanco tiza | Títulos y texto principal. Es el blanco de la pintura de línea |
| Tinta suave | `#b9bcae` | Texto secundario |
| Acento | `#c8f135` lima (el de hoy) | **Sólo** el botón principal y el color activo. Plano, sin brillo |
| Campos | verde `#3c7a2a`, azul `#1f4aa8`, ladrillo `#b3532b`, negro `#1b1d1a` | Los colores del catálogo de césped. Cada deporte o capítulo toma uno como campo de color entero |

> ⚠️ Pendiente: confirmar los cuatro colores contra las muestras reales del césped que vende CESPAD.

**Aplicado en el Bloque 16 (2026-12-09):** suelo, tinta y lima por roles. La tinta quedó en `#ebebe5` (tiza neutra; el `#efede4` se leía crema). El botón lleva la fibra del césped. Los campos de color siguen pendientes.

### 3.3 Profundidad y textura

La profundidad sale de material real y de capas planas. El vidrio y los brillos se van.

- **Campos de color con textura de césped real:** la foto `textura-pasto.webp` fundida sobre el campo al 15 %. Se lee como césped de verdad, no como ruido digital.
- **Superposición:** la foto se monta sobre el campo de color y sobre la línea pintada, corrida unos píxeles. Esas tres capas dan la profundidad.
- **La línea de cancha:** trazo blanco tiza de 6 px, el grosor de la pintura real, formando esquinas de cancha alrededor de las fotos. Es el único "adorno" de la página y siempre representa algo real.
- **Separación por tono:** las superficies se distinguen por un escalón de color. Sin rebordes de 1 px ni sombras en reposo.

### 3.4 Componentes

| Componente | Hoy | Propuesta |
|---|---|---|
| Botón principal | Píldora con degradé y resplandor | Rectángulo de esquinas de 4 px, lima con fibra de césped (hecho en los bloques 16 y 16b). La cancha es un rectángulo |
| Botón secundario | Borde de 1 px | Texto con subrayado grueso blanco tiza |
| Ceja sobre títulos | 8 en la página | Se eliminan. Si la ceja decía algo útil, pasa al título o a la bajada |
| Numeración 01-04 | Proceso y Deportes | Proceso pasa a lista ordenada real, donde el orden lo cuenta el tamaño (pasos que crecen). Deportes sin números |
| Tarjetas de "Por qué elegirnos" | 3 iguales con ícono y vidrio | Tres frases grandes en fila con una foto real cada una, sin caja |
| Header | Con desenfoque | Barra plana verde noche. Es la única pieza fija |

### 3.5 Movimiento

Se queda lo que guía la lectura: la raya que viaja al deporte elegido, los títulos que entran palabra por palabra, el apretado de los botones y la cancha viva sólo en la franja de cierre. Se va el brillo pulsante del botón Contacto del menú.

### 3.6 Fotos (lo que más sube el nivel)

Hoy hay pocas fotos propias y no hay fotógrafo. Brief corto para que Marcelo o quien vaya a la obra saque fotos con el celular:

1. **La cancha terminada desde una esquina**, a la altura de los ojos y con la línea en primer plano. Horizontal y vertical.
2. **El detalle del césped**: la mano apoyada sobre las fibras, bien de cerca.
3. **El proceso**: base, rollos de césped, la pintura de las líneas. Tres fotos.
4. **Un video de 10 segundos** caminando por la cancha terminada, sin hablar, con el celular quieto.

Luz de mañana temprano o de atardecer, sin gente posando. Con eso se cubren el hero, Proceso y Por qué elegirnos.

## 4. Revisión desde el cliente (mirada-cliente)

| Problema | Quién lo sufre | Regla | Corrección |
|---|---|---|---|
| Texto de cuerpo en 15 px | Mayores de 55 | Cuerpo de 16 a 18 px | Cuerpo a 17 px en celu y 18 px en compu |
| Títulos de 3 líneas ("Parquización con el mismo césped de los clubes") | Todos, en celu | Títulos que se entiendan solos y en dos líneas | Acortar: "Parquización con césped de club" |
| Los nombres "Pádel" y "Hockey" del hero quedan tapados por el botón de WhatsApp en algún momento del scroll | Celu | Nada tapa un título | Correr el botón flotante o darle aire al pie del hero |
| 23 etiquetas chicas en mayúsculas | Mayores, lectura rápida | El 79 % escanea: títulos claros | Pasar a minúscula a tamaño legible o sacarlas |

## 5. Qué no se toca

Orden y contenido de las secciones, formulario y validación, número de WhatsApp, enlaces del hero a cada deporte, IDs y anclas, SEO, la CSP de `vercel.json` y la velocidad (PageSpeed 90+ y CLS por debajo de 0,1 en todas las fases).

## 6. Fases (un commit por fase en `rediseno-visual`)

Cada fase se verifica con el inspector, capturas en 375, 390 y 1440 px, el formulario hasta WhatsApp y CLS y LCP contra `main`.

1. **Tipografía:** fuente elegida alojada en el sitio, cinco tamaños y cuerpo a 17-18 px. Se actualizan `design-system/` y el CSS crítico de `index.html`.
2. **Limpieza de marcas de IA:** sin cejas, sin numeración, sin vidrio, sin brillos ni degradés, sin rebordes de 1 px. Botones rectos.
3. **Color y profundidad:** suelo verde noche, tinta tiza, campos de color con textura en Deportes, Parquización y la franja de cierre, y la línea de cancha como marco de fotos.
4. **Secciones que cambian de forma:** "Por qué elegirnos" sin tarjetas y Proceso con pasos que crecen.
5. **Fotos reales** cuando estén (brief del punto 3.6).

## 7. Meta

La escala de la skill copia la del jurado de Awwwards, y ahí los "sitio del día" sacan entre 7,5 y 8. Un 10 no existe en la práctica. La meta realista es **8 o más, con cero FAIL en el inspector**. Estimación (no medida todavía): las fases 1 a 4 lo llevan a unos 7,5 y las fotos reales de la fase 5 son lo que lo empuja a 8 o más. Se mide con el inspector al cerrar cada fase.

## 8. Lo que Sebas tiene que decidir

1. ~~Tipografía~~ → elegida la B (2026-12-09).
2. Cejas sobre los títulos: fundirlas en título y bajada o reemplazarlas por otro recurso de storytelling (propuesta en `docs/fase-2/`).
3. Si los colores de campo salen del catálogo real (hay que mirar las muestras).
4. Si Marcelo puede sacar las fotos del punto 3.6 en la próxima obra.
