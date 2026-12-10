---
creado: 2026-12-10
estado: auditoría (sólo lectura, sin tocar el sitio)
tags: [fase-4, auditoria, ui, tipografia, espaciado, accesibilidad]
---

# Auditoría 2 · Interfaz al píxel, tipografía, espaciado, accesibilidad y copy

Rama `rediseno-visual` al 2026-12-10. Chromium (el de `herramientas/medir/comun.py`), anchos 375, 390, 820, 1280 y 1440. Los scripts quedaron en el scratchpad (`/tmp/claude-0/s/157147458242/scratchpad/aud-ui/`: `medir_ui.py`, `pass2.py`, `foco.py`, `fab.py`, `contraste.py`); ninguno es reutilizable tal cual, así que no se sumó nada a `herramientas/medir/`.

Convención: **[M]** = medido en el sitio. **[F]** = regla con fuente (URL al final). **[C]** = criterio propio, sin fuente. Los porcentajes de contraste se midieron sobre el píxel real (captura con el texto transparente, peor caso del fondo), no sobre el color de CSS.

## Lo que está bien (medido, no hace falta tocarlo)
- Contraste: todo el texto pasa AA. Mínimos [M]: `.deporte-colores-selected` 13 px 4,61:1 (390 px); `.deporte-detail-title` 64 px 3,86:1 (necesita 3:1); `.cierre-titulo` 128 px 5,86:1; el resto entre 6,4:1 y 17:1. Texto del botón lima 12,95:1.
- Foco: 3 px lima con 3 px de separación en todos lados salvo lo de abajo. Los campos de formulario cambian a línea lima de 2 px. Skip link, orden de tab y orden del DOM coinciden (skip, logo, menú, hero, tabs, formulario, footer, WhatsApp). El foco nunca queda bajo el header fijo.
- Sin desborde horizontal en ningún ancho (`scrollWidth - innerWidth = 0`). Ningún título pasa de 2 renglones. El botón principal del hero queda dentro de la primera pantalla en los 5 anchos (top 322 a 491 px).
- Espaciado: casi todo sale de tokens. Sólo quedan 5 valores crudos (`5.75rem` en `.sport-panel-content`, `6px` en el swatch, `5px` en `.nav-toggle`, `0.45em` en logos, `2px` en `.required-mark`).

## Hallazgos, por impacto

| # | Sección / ancho | Valor medido | Regla y fuente | Corrección |
|---|---|---|---|---|
| 1 | Deportes, swatches de color, **1280 y 1440** | El foco de un swatch no activo es `1px rgba(239,237,228,.45)`, igual que sin foco. El swatch activo enfocado es igual que sin foco (3 px lima). `.color-swatch` (línea 3981) pisa al `:focus-visible` global | WCAG 2.4.7 Foco visible [F1] y 1.4.11 contraste no textual [F1]. Con teclado no se sabe en qué color estás | Agregar tras la línea 3992: `.color-swatch:focus-visible{outline:3px solid var(--color-white);outline-offset:3px}` (en celu ya existe la versión de 2,5 px blanca) |
| 2 | Nosotros, foto, todos | `alt="Equipo de Grupo CESPAD trabajando en obra"`. La foto (`img/nosotrosfoto.webp`) muestra dos palas de pádel y pelotas amarillas sobre césped verde con líneas blancas. No hay personas ni obra | WCAG 1.1.1 [F1]; el alt describe lo que se ve [F9][F10]. Hoy afirma algo que la foto no muestra (y que Sebas no puede respaldar: regla de no inventar) | `alt="Dos palas de pádel y pelotas de tenis sobre césped sintético verde con líneas blancas"`. Preguntar a Sebas si la foto es propia: en `padel-verde.webp` se ve un logo "WPT" y en `parquizacion-2.webp` un patio que no parece local; si son de banco, no darles alt de "nuestra obra" |
| 3 | Deportes, imagen del detalle, todos | `main.js:315` cambia `img.src` al elegir color y el `alt` queda "Cancha de pádel" (verde, azul o roja). El alt de tenis, fútbol, rugby y hockey es sólo "Cancha de X" | [F1][F9]. SEO de imágenes: alt descriptivo, sin rellenar [F10] | En el mismo `if` de `main.js:315`: `img.alt = 'Cancha de ' + deporte + ' con césped ' + swatch.dataset.color.toLowerCase()`. Pádel inicial: `alt="Cancha de pádel panorámica con césped verde, red y luminarias"` |
| 4 | Nosotros, `.nosotros-desc`, **820** | 109 caracteres por renglón (2 renglones). A 1280/1440: 71 a 72 | Butterick: 45 a 90 [F2] | `.nosotros-desc{max-width:36rem;margin-inline:auto}` (unos 65 a 70 caracteres a 17 px) |
| 5 | Contacto, `.contacto-desc`, **820** | 86 caracteres, un renglón corta en "…una propuesta concreta para" | [F2] (en el borde) | `.contacto-desc{max-width:38rem}` igual que `.section-desc`; con eso 1280/1440 (62) queda igual |
| 6 | Proceso, **820** | 4 columnas de 189 px: 14 a 18 caracteres por renglón, 4 renglones, tres de cuatro descripciones terminan con 1 palabra ("nosotros.", "detallado.", "cuidado.") | [F2] (45 a 90 en texto corrido; columnas angostas toleran 30 a 40) y viudas [F2b] | `@media (min-width:600px) and (max-width:899px){.proceso-steps{grid-template-columns:repeat(2,1fr);row-gap:var(--space-48)}}` y ocultar el conector horizontal ahí. Alternativa: 4 columnas sólo desde 900 |
| 7 | Por qué elegirnos y Proceso, títulos de pieza, **820** | `.por-que-title`, `.proceso-step-title`, `.comparativa-heading`: `line-height:1.6` (heredado del body) en letra condensada de 24 a 35 px. "Presupuesto sin / cargo" parte en 2 renglones con 1,6 y deja viuda | [F2c] interlineado 120 a 145 % para texto; títulos en mayúscula condensada son [C]: 1,05 a 1,1, como `.section-title` | `.por-que-title,.proceso-step-title,.comparativa-heading,.deporte-detail-title{line-height:1.1;text-wrap:balance}` |
| 8 | Cuerpo en todo el sitio | **50 elementos a 16 px**, 5 a 17, 14 a 18; `.deporte-detail-desc-inline` 15,2 px en celu y tablet; 12 y 13 px en etiquetas. El plan (§3.1) fija cuerpo 17 a 18. Interlineados de cuerpo en uso: 1,4 / 1,5 / 1,55 / 1,6 / 1,75 (5 valores) | Butterick: 15 a 25 px en web y 120 a 145 % [F2d][F2c]. Apple HIG y Material fijan cuerpo en 17 pt y 16 sp [F4][F5] (el piso de 17 es de iOS) | Ver escala propuesta abajo: `--text-md` 16 pasa a 17 y todo el cuerpo a `line-height:1.5` |
| 9 | Cantidad de tamaños | 15 tamaños distintos a 390 px y 16 a 1440 (meta del plan: 5). Pesos: 5 (400, 600, 700, 800, 900) y 4 familias | Plan §3.1 [M] | Escala propuesta abajo |
| 10 | WhatsApp flotante (FAB), **390 y 820** | Tapa un control en 1 de cada ~20 posiciones de scroll por ancho: `.deportes-tab` (390, y=1688) y tab más `.color-swatch` (820, y=1770). Tapa texto en 4 posiciones de 375 y 390 (cartas de Por qué y de Comparativa, `.parquizacion-desc`, `.contacto-desc`) y en 1 de 1280. En 1440 no tapa nada | WCAG 2.4.11 Foco no oculto [F1] (el foco puede quedar bajo el FAB); [C] que flote sobre un control no tapa el texto de lectura pero sí el toque | Ocultar o correr el FAB mientras `#deportes .deportes-tabs` o `.deporte-colores` están en pantalla (IntersectionObserver ya usado para `is-oculto`), o subirlo `bottom: calc(1.25rem + var(--tap))` en esa franja |
| 11 | Cortes feos de línea, 375 a 820 | Termina el renglón en preposición o artículo: "De la consulta al / primer partido" (h2 Proceso, 375 y 390); "Presupuesto sin / cargo" (820); botones "Quiero mi presupuesto de / parquización" y "Enviar consulta por / WhatsApp" (375); figcaption "Los mejores / materiales"; listas de la Comparativa en 375 ("…calculada para jugar de noche sin / zonas oscuras"). `text-wrap:pretty` está en `.por-que-desc` y `.proceso-step-desc` y no evita las viudas (por-que 820 deja 1 palabra) | Vercel: `text-wrap: balance/pretty` y espacios no cortables [F6]; MDN [F7]; Butterick sobre viudas [F2b] | `.btn,.por-que-desc,.proceso-step-desc,.comparativa-list li,.nosotros-fl{text-wrap:balance}` (balance sólo actúa en bloques de hasta 6 renglones). En el HTML: `al&nbsp;primer partido`, `sin&nbsp;cargo`, `Los&nbsp;mejores materiales`, `Enviar consulta por&nbsp;WhatsApp` |
| 12 | Áreas táctiles bajo 44 px, todos | `a.logo` 155×36 (375 a 820) y 222×51 en compu; `a.footer-brand` 161×38; teléfono de Contacto 136×26; link "Deportes" de la Comparativa 64×19 (en línea, exento) | WCAG 2.5.8 mínimo 24 px [F1] (pasan). Apple 44 pt [F4] y Material 48 dp [F5] (no pasan). `--tap` ya vale 44 | `.logo,.footer-brand{min-height:var(--tap);display:inline-flex;align-items:center}`; `.contacto-info a[href^="tel"]{display:inline-flex;align-items:center;min-height:var(--tap)}` |
| 13 | `aria` dudosos, todos | (a) `div.sport-selector aria-label="Deportes que trabajamos"`: un `div` sin rol no admite nombre. (b) `<section aria-label="Comparación estándar vs premium">`: dice "premium", palabra que el sitio no usa, y no coincide con el h2 visible. (c) 8 `<section aria-label>` = 8 regiones de lectura, la mayoría duplica su h2. (d) `a.scroll-arrow aria-label="Ver más"`: ambiguo. (e) los 4 swatches (`role=radio`) entran todos al Tab; el patrón pide uno solo y flechas | ARIA 1.2: nombre prohibido en `generic` [F8]; APG radio group [F11]; WCAG 2.4.6 y 2.5.3 [F1] | (a) `role="group"`. (b) `aria-labelledby` al id del h2. (c) dejar nombre sólo donde no hay h2 (hero, marquee). (d) `aria-label="Ir a Nosotros"`. (e) `tabindex="-1"` en los no marcados, con flechas en `main.js` (ya hay un manejador de flechas para tabs, línea 294) |
| 14 | Hero h1, 375 y 390 | h1 de 3 renglones: "Grupo CESPAD / Canchas de césped / sintético en toda Argentina"; kicker 18 px con "sintético en toda Argentina" (27 caracteres) | [C] Bien armado; sólo se anota que la bajada del kicker corta con "césped / sintético" | `.hero-kicker{text-wrap:balance}` ya está; agregar `césped&nbsp;sintético` |
| 15 | Copy, Contacto | "Respuestas en menos de 24hs por nuestros asesores" | RAE: la abreviatura de hora es `h`, no `hs` [F12]. Plazo sin respaldo en el repo: confirmar con Marcelo | `24&nbsp;h`. Si no se puede asegurar, "Respondemos el mismo día hábil" también necesita confirmación |
| 16 | Etiquetas de 12 y 13 px, celu | `.deportes-tab-label` 12 px, `.deporte-colores-selected` 13 px (4,61:1), `.footer-copy` 13, `.label-opcional` 13 | Material pide mínimo 12 sp [F5]; el plan fija "chico 14" | Subir los 4 a `--text-sm` (14) |
| 17 | Meta/HTML | 0 resultados para `color-scheme`, `translate="no"`, `&nbsp;`, `-webkit-tap-highlight-color`, `overscroll-behavior`; `touch-action` aparece 1 vez | Vercel: `color-scheme:dark`, nombres de marca con `translate="no"`, nbsp [F6] | `html{color-scheme:dark}` (scrollbars y `select` oscuros en Windows); `translate="no"` en `.hero-brand`, `.logo span` y `.footer-brand` |

### Dónde está el copy y cómo se lee
- **Bajada de Deportes** ("Seleccioná tu deporte de interés y conocé los detalles de cada uno"): es una instrucción, no un argumento; ocupa el lugar de mayor atención bajo el título. [C]
- **Pie de la Comparativa** ("lo ves arriba en la sección de Deportes"): "arriba" son tres secciones; mejor un botón o link al tab: "Mirá los datos por deporte". [C]
- **Frases repetidas** (Brief): "Instalación" es h3 en Por qué y en Proceso; "Equipos técnicos capacitados" aparece 3 veces; no se tocó, ya está en el diagnóstico. La auditoría de copy es de otro frente.
- **Alturas de sección**: en 390 px, Nosotros mide 1280 px, Comparativa 1534 y Contacto 1667. Cada sección suma 224 px de relleno (112 arriba y 112 abajo), 29 % del ancho de la pantalla en cada borde. [M] El README dice "el ritmo no se toca": se anota como pregunta, no como corrección.

## Ritmo vertical: valores reales [M]
| Dónde | Valor | Token |
|---|---|---|
| Padding de sección (todas) | 112 / 112 | `--space-112` |
| Excepciones | hero 0; marquee 16; footer 32; **Deportes ≥992: 112 arriba y 40 abajo** | `--space-16`, `--space-32`, `--space-40` |
| h2 → bajada | 16 | `--space-16` |
| Cabecera de sección → contenido | 64 (Deportes ≥992: 32) | `--space-64` / `--space-32` |
| Hero: marca → kicker → subtítulo → botón | 12 → 32 → 0 (botón pegado al subtítulo con 32 de margen del `p`) | sin token para 12 (`--space-12` existe) |
| Cierre: título → texto → botón | 24 → 40 | `--space-24` / `--space-40` |
| Parquización: carrusel → texto | 32 | `--space-32` |
| Comparativa: grilla → pie | 32 | `--space-32` |
| Contacto: cabecera → formulario | 64 | `--space-64` |
Es una escala coherente (10 de los 11 tokens aparecen). Lo único suelto son los 5 crudos de arriba y la excepción de Deportes (40), que vale como excepción documentada: pasa a llamarse `--section-pb-dense`.

## Escala tipográfica propuesta (5 tamaños; criterio propio sobre §3.1 del plan)
| Rol | Valor propuesto | Reemplaza (valores reales hoy) |
|---|---|---|
| **Chico** | `--text-sm` 14 px | 12 (tabs), 13 (eyebrow, pie, opcional, seleccionado), 14 (labels) |
| **Cuerpo** | `--text-base` 17 px, interlineado 1,5 | 15,2 (detalle de deporte), 16 (50 elementos), 17 (botones, inputs), 17,6 |
| **Bajada** | `--text-lg` clamp(1.125rem, 1.4vw, 1.25rem), 18 a 20 px, 1,5 | 18 (bajadas, cierre, contacto, hero-subtitle) |
| **Título de pieza** | `--text-xl` clamp(1.5rem, 2.2vw, 1.75rem), 24 a 28 px, 1,1 | 24 y 25,6 (Por qué, Proceso, tabs), 22,4 (logo), 35,2 (Comparativa), 40 a 64 (nombre de deporte) |
| **Título de sección y display** | `--title-sm` (hasta 48), `--title-lg` (hasta 64), `--display` clamp(3.5rem, 9vw, 8rem) para marca del hero, cierre y cifras | 30,4 a 64 (h2), 48 a 79 (número de paso), 56 a 160 (marca), 56 a 128 (cierre) |
Con esto los fijos quedan en 4 y los fluidos en 3 escalones con nombre (los títulos de sección ya eran `clamp`). Se borran `--text-2xs`, `--text-xs`, `--text-md`, `--text-2xl`, `--text-3xl`, `--text-4xl`: 35 usos pasan a un token vecino. Pesos: 400 (texto), 600 (botones, etiquetas), 800 (todo lo de Sofia Extra Condensed); 700 (Tourney) y 900 (Anybody, cierre) son propios de su familia. Eso deja 3 pesos de texto y 2 de familia, y se documenta como "un peso por familia".

## Escala de espaciado propuesta (se mantiene la de 11; se agregan alias con nombre de rol)
`--space-4/8/12/16/20/24/32/40/48/64/112` sin cambios. Alias de rol, para que una sección nueva no invente: `--section-y: var(--space-112)`, `--section-pb-dense: var(--space-40)`, `--head-gap: var(--space-16)` (título a bajada), `--head-to-body: var(--space-64)` (32 en denso), `--block-gap: var(--space-32)`, `--cta-gap: var(--space-40)`. Los 5 crudos pasan a `calc(var(--tap) + var(--space-20))` o al token más cercano. Sin cambiar la proporción del sitio.

## Pendiente y no verificado
- Con teclado se probó en 390 y 1440; 820 comparte reglas de celu (≤991).
- Contraste sobre el fondo de Deportes en Azul, Rojo, Terracota y Negro no se midió pixel a pixel (cuenta estimada 6 a 8:1 sobre `--campo`).
- No se midió el lector de pantalla real (NVDA, VoiceOver); los puntos de `aria` salen de la especificación.
- La procedencia de las fotos (propias o de banco) no se puede saber desde el repo.

## Fuentes
- F1 WCAG 2.2: https://www.w3.org/TR/WCAG22/ (1.1.1, 1.4.3, 1.4.11, 2.4.6, 2.4.7, 2.4.11, 2.5.3, 2.5.8)
- F2 Butterick, longitud de línea: https://practicaltypography.com/line-length.html · F2b viudas: https://practicaltypography.com/widow-and-orphan-control.html · F2c interlineado: https://practicaltypography.com/line-spacing.html · F2d cuerpo: https://practicaltypography.com/point-size.html
- F4 Apple HIG, accesibilidad (44 x 44 pt): https://developer.apple.com/design/human-interface-guidelines/accessibility
- F5 Material 3, accesibilidad (48 dp): https://m3.material.io/foundations/designing/structure
- F6 Web Interface Guidelines (Vercel), copia en `.claude/skills/web-design-guidelines/references/command.md`: https://github.com/vercel-labs/web-interface-guidelines
- F7 MDN `text-wrap`: https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap
- F8 ARIA 1.2, nombre prohibido: https://www.w3.org/TR/wai-aria-1.2/#namefromprohibited
- F9 W3C WAI, tutorial de imágenes: https://www.w3.org/WAI/tutorials/images/
- F10 Google, alt descriptivo: https://developers.google.com/search/docs/appearance/google-images
- F11 APG radio group: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
- F12 RAE, abreviatura de hora: https://www.rae.es/dpd/hora
