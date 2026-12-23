# Contexto — Landing Grupo CESPAD

Este archivo es autosuficiente: alcanza con leerlo para retomar el proyecto sin
conocer conversaciones anteriores. Si algo cambia, se actualiza acá.

---

## 0. Estado actual (leer primero) — actualizado 2026-12-23

- **Comparativa en celu, segunda vuelta (2026-12-23, §2.64):** título grande a la vista, tabla en una pantalla, nombre vertical en el lado cerrado, botón blanco, efectos reducidos. Pendiente: Sebas elige las sugerencias de copy del resto de la web.
- **Comparativa rehecha (2026-12-23, `rediseno-visual`, §2.62):** franja sólo en el celu (se toca o arrastra desde cualquier altura); en tablet y compu, las dos canchas enfrentadas y quietas. Íconos Tabler, rojo #d6382b. Falta que Sebas la pruebe en su A34 y decida el merge.
- **Toques que responden (2026-12-23, §2.63):** foto entera del hero y links con 44 px táctiles.
- **Integración (2026-12-16, rama `integracion-qa`, sobre ronda 9):** el rediseño cerró; ahora se corrige e integra encima, sin rehacer lo aprobado. Comparativa en una sola tabla con franja (§2.40), menú del celu acoplado con barrido y brillo holográfico en los botones (§2.41), formulario con opciones a la vista (§2.42), pruebas con Chromium (§2.43) y ronda 2 de pulido: botones con la letra del menú y esquinas continuas, sombras en capas, Deportes en celu y modo liviano para equipos modestos (§2.44); ronda 3: hero sin cambio de forma, arranque ordenado en celus lentos y Deportes con cartas apiladas (§2.45); detalles de la revisión de cliente incógnito (§2.46). Pasa a `rediseno-visual` sólo con el sí de Sebas.
- **Revisión integral (2026-12-16, rama `revision-integral` desde `rediseno-visual` c2936b7):** informe punto por punto en un Claude Doc; formulario del celu sin hueco entre campos y botón (§2.47). Sebas eligió la comparativa A (dos columnas desde la mitad, titulares cortos, tirador con flechas y pasada sola al entrar) y el orden nuevo del formulario en el celu (§2.48). Las secciones ocultas siguen ocultas hasta tener datos de Marcelo.
- **Ronda 2026-12-16 noche (rama `ronda-comparativa-deportes`, §2.49):** Deportes de costado sin cartas ni blur, comparativa con desenfoque sólo junto a la línea y titulares con la letra de los botones. Falta decidir qué hace el deslizador en compu.
- **Control general 2026-12-17 (§2.50):** Lighthouse celu 96 / 100 / 100 / 100, compu 100 en las cuatro; axe 0 en 14 tamaños. Antes y después en compu, destildar en el formulario, nota bajo el botón. Lo que necesita el panel: `docs/PANEL-DATOS.md`.
- **Rama `mejoras-control-general` (§2.51, sin mergear):** recomendaciones del control chocadas contra lo decidido; quedan privacidad, enlace al presupuesto al cierre de la comparativa y control automático en GitHub Actions. Entrada del hero en CSS y fotos angostas de 180 px: celu mediana 97, compu 100.
- **Rama de trabajo:** `rediseno-visual` (bloques 12 a 18b y fase 3). `main` es lo
  publicado. El merge lo decide Sebas.
- **Rediseño en curso:** plan por fases en `docs/PLAN-IDENTIDAD.md`. Fases 1
  (tipografía), 2 (sin marcas de IA, bloques 17 a 18b) y 3 (color) hechas.
  Quedan 2 FAIL del inspector, explicados en `DECISIONES.md` §2.11.
- **Deportes en compu (2026-12-11, `DECISIONES.md` §2.20 punto 5):** el nombre del deporte vuelve a ser display, `--display-deporte` (72 a 112 px) en la columna de 18,5 rem. La cancha dibujada (punto 3) queda pendiente, Sebas la redefine.
- **Comparativa V2 (2026-12-12, `DECISIONES.md` §2.21 "Aplicado (Comparativa V2)"):** lado estándar en gris frío con óxido (`--color-oxido`), problemas tachados con trazo de tiza (`linea-h-oxido.webp`), 5 filas (Uniones, Base, Estructura, Iluminación, Postventa); "Tono y brillo" y "Desgaste" ocultas (`hidden`) hasta que Marcelo confirme.
- **Fase 3, hecha (2026-12-10):** cierre en azul pleno con el área de una
  cancha pintada arriba, y Deportes que toma el color de césped elegido
  (verde de siempre en reposo). Ver `DECISIONES.md` §2.13 y §2.14. Sigue la
  fase 4.
  Skills del proyecto en `.claude/skills/` (ponytail, web-design-guidelines).
- **Deportes en compu (2026-12-11, sin commitear):** foto de 1,2 a 1,4:1 con el
  texto, los colores y el botón en una columna al costado, sin viñeta. Ver
  `DECISIONES.md` §2.17.
- **Fase 4, bloque B (2026-12-11, sin commitear):** foco y flechas en los colores de césped, títulos de pieza a 1,1, Proceso 2 x 2 en tablet, áreas táctiles de 44 px, WhatsApp que no tapa tabs ni colores, etiquetas a 14 px. Ver `DECISIONES.md` §2.18.
- **Cinta (2026-12-12, sin commitear, `DECISIONES.md` §2.21):** la cinta bajo el hero pasa de la ficha técnica a la línea de cal (franja tiza, marca y frases de la web, `aria-hidden`, botón de pausa aparte). Tokens `color-cal`, `cinta-frase`, `cinta-marca`.
- **Animaciones de aparición con GSAP (2026-12-12, sin commitear, `DECISIONES.md` §2.21 "Aplicado (animaciones)"):** `vendor/gsap` (gsap + SplitText, `defer` antes de `main.js`). Hero letra por letra (izquierda) y bajada por palabras (derecha); títulos por renglón con máscara; bloques 10 px + fundido o desde su lado (`data-reveal="izq|der"`). El CSS ya no oculta nada: sin GSAP/JS o con reducir movimiento todo se ve (`GSAP_OK` en `main.js`).
- **Cancha pintada de fondo en Deportes (2026-12-12, `DECISIONES.md` §2.21 "No aplicado (cancha)"):** construida y medida, NO aplicada: en 1440 con CPU 4x cae a 54,2 fps (59,0 sin cancha) por el desvanecido; en 390 mantiene 59. Código listo en `docs/fase-4/cancha-pintada/`. Decide Sebas.
- **Ronda 5 (2026-12-12, rama `pulido-ronda-5`, `DECISIONES.md` §2.22):** vidrio flotante en íconos (`vidrio.js`), íconos redibujados, Comparativa en filas sin tachado, formulario en 3 pasos, cancha pintada aplicada (opción 1), barrido de colores en el título del hero, nubes en Parquización (`nubes.js`). Falta medir fps/LCP/CLS con `herramientas/medir`. El merge a `rediseno-visual` lo decide Sebas.
- **Ronda 6 (2026-12-12, rama `ronda-6`, `DECISIONES.md` §2.23 a §2.25):** título del hero tipo DiaTextReveal fino, hover de íconos como en `main`, cancha de Deportes con textura de cal, cielo animado en Parquización, Proyectos como Simple Marquee (sigue oculta; se ve con `?ver=proyectos`, fotos de prueba a confirmar). El merge a `rediseno-visual` lo decide Sebas.
- **Ronda 7 (2026-12-12, rama `ronda-7`, `DECISIONES.md` §2.26 y §2.27):** esqueletos con la forma de cada foto y llegada directa a cualquier ancla (sin deslizamiento inicial, sin `cv-auto` en secciones visibles, nada visible se esconde con GSAP); formulario de a un paso en celu (≤767 px) con barra de progreso y botón pegado abajo. Merge a `rediseno-visual` lo decide Sebas.
- **Ronda 8, íconos (2026-12-12, rama `r8-iconos`, `DECISIONES.md` §2.29):** sprite en Hugeicons Free (MIT), pala de pádel adaptada de la misma familia, trazo fino por contexto (hero 0,8, tabs 1). Quedan propios arena, rollo, bulto y estructura.
- **Ronda 8, inmersión (2026-12-12, rama `r8-inmersion`, `DECISIONES.md` §2.33):** secciones como cartas (la siguiente sube con esquinas y sombra, la anterior se hunde con `view()`), viaje propio a las anclas que llega exacto pegado al header, microinteracciones en todo lo que se toca, hero en una sola partitura desde el barrido de la marca, `body` con `overflow-x: clip`.
- **Ronda 8 completa (2026-12-15, rama `ronda-8`, `DECISIONES.md` §2.28 a §2.35):** título del hero fiel a la demo de Magic UI, íconos Hugeicons, Comparativa en dos bloques en celu, Deportes deslizable con tabs abajo en celu, secciones como cartas y anclas exactas, cancha colgando del borde de arriba pintada con tiza al bajar, foto protagonista en compu, cielo en video HD y césped real en Por qué elegirnos. El merge a `rediseno-visual` lo decide Sebas.
- **Estándar general (NEXUS, `07-diseno-ux/`):** antes de diseñar, leer `oficio-web.md`, `accesibilidad.md`, `seo-geo.md` y el checklist de revisión. Lo de acá es específico de CESPAD; lo general vive en NEXUS.
- **Competencia (2026-12-15):** `docs/COMPETENCIA-2026-12.md`. Lo que falta en todo el rubro es prueba verificable: obras con lugar, deporte y año, testimonios con nombre, cifras que Marcelo respalde. Guía para Proyectos, Contador y Testimonios.
- **Resumen de una página:** `docs/CONTEXTO-ACTUAL.md`.
- **Qué se eligió, qué se descartó, con números y por qué:**
  **`docs/DECISIONES.md`**. Leerlo antes de proponer algo visual.
- **Elegido por Sebas, no tocar:** tipografía B (Sofia Sans Extra Condensed +
  Sofia Sans + Tourney + Anybody), botón lima con fibra de césped, colores de
  césped dentro de la foto en celu y tablet.
- **Reglas de movimiento y velocidad:** `docs/ANIMACION-Y-VELOCIDAD.md`.
- **Cómo verificar cada bloque:** CLS, LCP y fps contra `main`; formulario
  hasta WhatsApp; tabs con teclado; "reducir movimiento"; sin desborde en
  375, 390, 820, 1280 y 1440; `python design-system/verificar.py`. Todo eso
  lo corre `python herramientas/medir/todo.py` (README en esa carpeta, con
  la última corrida contra `main`).

---

## 1. El negocio

Grupo CESPAD vende e instala canchas de césped sintético en **Córdoba,
Argentina**, con obras también en Buenos Aires. Deportes: pádel, tenis, fútbol,
rugby y hockey. Línea secundaria: **parquización** (jardines, quinchos, terrazas,
bares, espacios comerciales).

Es la empresa de **Marcelo**, el papá de Sebas. Sebas hace la web.

Ticket alto y decisión meditada, no compra impulsiva. Los proyectos van desde un
jardín particular hasta un club con varias canchas.

**Objetivo comercial del sitio:** que el visitante escriba por WhatsApp. No hay
checkout ni reserva online. La conversión ES el clic a WhatsApp.

Tres perfiles de cliente:
- **A — Dueño de complejo deportivo.** Busca garantía, plazos y ver obra grande
  terminada. Es el ticket más alto.
- **B — Familia con jardín o quincho.** Decisión más emocional, quiere ver "cómo
  va a quedar" en una casa parecida a la suya.
- **C — Arquitecta/paisajista.** Necesita ficha técnica y portfolio para
  especificar el material en proyectos de sus clientes.

---

## 2. Dónde vive el proyecto

- **Local:** `D:\Desarrollo Web Sebas\GRUPO_CESPAD\` (se renombró el
  23-09-2026; antes era `GREENSET_COURT Paralelo para actualizar`)
- **Repo:** https://github.com/Seba-fernandez/Grupo-Cespad-actualizacion
- **Producción (rama `main`):** **https://www.grupocespad.com/**. El apex
  `grupocespad.com` redirige con 308 a `www`. La URL vieja
  https://grupo-cespad-actualizacion.vercel.app/ sigue andando como espejo,
  pero ya no es la canónica.
- **Ramas (2026-12-09):** `main` (publicado) y `rediseno-visual` (trabajo
  actual). Sebas pidió borrar las que no sirven (2026-12-09). Claude no puede
  borrar ramas en GitHub desde su sesión (el proxy lo rechaza con 403), así que
  **quedan para que Sebas las borre en GitHub → Branches:** `bloque-12/13/14`
  (todo su contenido está en `rediseno-visual`), `ccr-fd170781-pkkidn`
  (agregaba y revertía plugins: diferencia cero) y `vercelignore-notas` (su
  `.vercelignore` ya se pasó a `rediseno-visual`).
- **Sistema de diseño:** la carpeta `design-system/` del repo (ver punto 4b).
  **Se consulta antes de agregar cualquier cosa nueva.**
- **Diseño de Insumos, hecho aparte con Claude Design:**
  https://claude.ai/artifact/E2KyTd5CxJcSyHNtvnUvSH
- **`HANDOFF.md`** en la raíz: el registro de la sesión del 20 al 22-09-2026,
  con el detalle de cada bloque, las mediciones y las trampas del código. Este
  archivo dice **en qué estado está** el proyecto; el handoff dice **cómo se
  llegó ahí**.
- Cada rama pusheada genera su propio preview en Vercel. **Ojo:** los previews
  de rama están protegidos por Vercel Authentication (piden login), la URL de
  producción no. Si se audita "el deploy" sin aclarar cuál, es fácil terminar
  mirando `main` en vez de la rama en la que se está trabajando.

### Dominio, DNS y Google (conectado el 28-09-2026)

- **Dominio `grupocespad.com`**, comprado por Sebas. DNS en **Cloudflare**, en
  la cuenta de Sebas (él maneja la parte técnica; se puede sumar a Marcelo como
  miembro cuando haga falta).
- **Registros en Cloudflare.** Los dos primeros van en **"Solo DNS" (nube
  gris)**: con el proxy naranja, Vercel no puede verificar el dominio ni emitir
  el SSL.

  | Tipo | Nombre | Valor |
  |---|---|---|
  | A | `@` | `76.76.21.21` |
  | CNAME | `www` | `720c2a7974fdad06.vercel-dns-017.com` |
  | TXT | `@` | verificación de Google (la agregó Search Console sola) |

- **SSL:** Let's Encrypt; Vercel lo emite y lo renueva solo. En los primeros
  minutos después de conectar un dominio, Chrome muestra
  `ERR_CERT_COMMON_NAME_INVALID` ("La conexión no es privada") hasta que el
  certificado se emite. Es normal, no es un ataque.
- **Search Console:** propiedad de tipo **Dominio** (`grupocespad.com`, que
  cubre `www` y el apex), verificada vía Cloudflare con la cuenta de Sebas.
  El 28-09-2026 se envió el sitemap y se pidió la indexación de la home.
- `grupocespad.com.ar` **no está comprado**. Es opcional; si se compra, tiene
  que redirigir a `.com`.

---

## 3. Reglas de git (estrictas)

Sebas no domina git y quiere máxima prudencia.

- **Permitido para Claude:** `status`, `checkout -b`, `add`, `commit`, `branch`,
  `log`, `diff`, `show`.
- **PROHIBIDO para Claude:** `push`, `merge`, `rebase`, `reset --hard`,
  `branch -d/-D`, `checkout main` mientras se trabaja en una rama, y cualquier
  comando destructivo.
- Push, merge y borrado de ramas los hace **Sebas a mano** cuando aprueba.
- Cada bloque de rediseño trabaja en **su propia rama**.

---

## 4. Cómo trabajar con Sebas

- Español rioplatense.
- Archivos completos listos para pegar, no diffs sueltos.
- Cambios quirúrgicos: línea exacta + consecuencia.
- Antes/después con justificación en cada decisión.
- **No inventar contenido.** Si falta un dato, va placeholder explícito.
- Sin emojis en el código, sólo SVG del sprite.
- Código limpio, **sin sobreingeniería ni cosas que no pidió**.
- Bloque por bloque, paso a paso. Una variable por vez.
- No asumir que se aplicaron cambios anteriores: leer los archivos primero.
### Documentar no es opcional

**Todo cambio confirmado y commiteado se documenta en el mismo commit. Sin una
sola excepción.** No al final del bloque, no "después": en el commit que lo
introduce. Si el cambio no está documentado, el cambio no está terminado.

Dónde va cada cosa:

| Qué cambió | Dónde se documenta |
|---|---|
| Cualquier cambio confirmado | **`CONTEXTO_CLAUDE.md`**, punto 6: qué se hizo y **por qué** |
| Algo que el README afirma | **`README.md`**, en el mismo commit |
| Un token, un componente, una regla visual | **el sistema de diseño** (punto 4b) |
| Una decisión de contenido de Marcelo | punto 7: textos cerrados o palabras prohibidas |
| Algo que quedó pendiente o a medias | punto 9 |

Tres reglas que se rompen fácil:

1. **El README no puede afirmar nada que el repo no tenga.** No es un informe
   interno: está escrito en primera persona por Sebas para tech leads y
   recruiters de GitHub. Antes de tocarlo, verificar que cada cosa que dice
   exista de verdad. Ya pasó una vez: linkeaba a un dominio no comprado, a un
   `vercel.json` inexistente y a dos `preview-*.png` que no existían, o sea dos
   imágenes rotas en la portada del repo.
2. **Si cambia un token en `styles.css`, se actualiza el sistema de diseño.**
   Si no, el sistema pasa a mentir y deja de servir para lo único que sirve.
3. **Lo que se saca de pendientes también se documenta.** Un punto 9 que
   lista cosas ya hechas es peor que no tenerlo: hace perder tiempo.

El mensaje de commit es parte de la documentación: dice **qué** y **por qué**,
no sólo qué archivo se tocó.

---

## 4b. Sistema de diseño CESPAD

**La fuente de verdad es la carpeta `design-system/` del repo.** Ahí están el
README con las reglas, `tokens.json`, las guías de los cinco componentes y
`verificar.py`.

Vive en el repo a propósito: así **cualquier sesión de Claude que abra el
proyecto lo lee sola**, sin depender de la memoria de un entorno concreto, y se
le puede pasar la carpeta entera a un diseñador.

El artifact **https://claude.ai/artifact/7j4tHUo3cRS3DZTtkKnMPm** (privado) es
el visor, con preview en vivo de cada componente. Es cómodo para mirarlo o
mostrarlo, pero **si los dos no coinciden, manda la carpeta.**

Las cinco reglas que más se rompen:

1. **Un solo acento.** Si algo necesita destacarse y el acento ya está cerca,
   se cambia el peso o la superficie, no se suma un color.
2. **Sólo dos superficies:** elevada (flota) y hundida (recibe algo). No hay
   una tercera.
3. **Cuatro radios:** contenedor `lg`, tarjeta `md`, control `sm`, pastilla
   `pill`. **Excepción desde el Bloque 16:** los botones principales son
   rectángulos de 4 px (la cancha es un rectángulo).
4. **El ritmo no se toca:** `space-xl` arriba y abajo en todas las secciones.
5. **El lima es la señal de acción** (Bloque 16): botones, lo elegido y
   links. Adornos en tiza. Ver `docs/DECISIONES.md` §2.5.

**Si cambia un token en `styles.css`, se actualiza el sistema en el mismo
commit.** Para no tener que confiar en que se hizo:

```
python design-system/verificar.py
```

Compara `tokens.json` contra los `:root` de `styles.css` y sale con código 1 si
encuentra una diferencia.

---

## 5. Stack y archivos clave

HTML5 semántico + CSS3 con custom properties + JS vanilla en IIFEs.
**Sin frameworks, sin build step, sin librerías.** Se sirve tal cual.

| Archivo | Por qué importa |
|---|---|
| `index.html` | Todo el markup. Incluye el **sprite SVG** (`<defs>` con todos los íconos) y un bloque de **CSS crítico inline** en el `<head>` que duplica a propósito reglas de `styles.css` para el primer render. **Si tocás header o hero en `styles.css`, hay que tocar también el inline o se desincronizan.** |
| `styles.css` | Hoja principal, cargada diferida. Índice numerado arriba del archivo. Todo sale de tokens en `:root`. |
| `main.js` | Módulos IIFE independientes, cada uno hace early-return si su markup no existe (por eso se puede borrar una sección sin romper nada). Acá vive `CONFIG` con el número de WhatsApp: **es el único lugar donde se toca**, alimenta el FAB, el teléfono visible y los botones de cada deporte. **Número definitivo: `5491131496374` (+54 9 11 3149-6374, Buenos Aires).** Reemplazó al viejo de Córdoba (351); no volver a "corregirlo" a un 351. El único otro lugar donde aparece es el `telephone` del JSON-LD en `index.html`. |
| `img/_originales/` | Fuente de reprocesamiento, no se sirve. Incluye `logos/` con los logos viejos (ver punto 9). |

Fuentes alojadas en `fonts/` (Bloque 15, OFL): **Sofia Sans Extra Condensed**
itálica (títulos), **Sofia Sans** (texto), **Tourney** (botones de deportes) y
**Anybody** (cifras). Ya no se usa Google Fonts.
`IntersectionObserver` para reveals y contadores.

| Archivo nuevo del rediseño | Qué es |
|---|---|
| `cancha-viva.js` | Fondo de césped en WebGL de la franja de cierre. Se descarga sólo cerca de esa sección |
| `fonts/` | Las cuatro fuentes y sus licencias |
| `docs/` | Plan de identidad, decisiones, animación y velocidad, capturas de comparación |
| `.vercelignore` | Que Vercel no publique notas, `docs/`, `design-system/` ni originales |

### Convenciones de imágenes
- `pastos/*.webp` → 200px, q78
- `canchas/*.webp` → 1200px, q80
- `aereo-*.webp` (hero verticales) → 900px, q75-78
- `aereo-*-horizontal.webp` (cards deportes) → 1200px, q78
- `proyectos/*.webp` → 1200px, q80
- `textura-pasto.webp` → 1200px, q72
- `nosotrosfoto.webp` / `parquizacion*.webp` → 900-1200px, q78
- `og-image.jpg` → JPG obligatorio (WhatsApp/Facebook no leen WebP en OG)
- `favicon.png` → PNG obligatorio
- cwebp 1.4.0 en `C:\tools\libwebp\libwebp-1.4.0-windows-x64\bin`

---

## 6. Qué está hecho

**Performance (bloques 1, 2A-2D).** Payload de 12.6MB a ~3MB. Compresión de
imágenes, preload del LCP, CSS crítico inline, `content-visibility`, preload de
las 2 woff2 del above-the-fold. Resultado: **mobile PageSpeed 92** (FCP 0.9s,
LCP 2.8s), **desktop 90**. CLS desktop 0.191 en ese momento; **resuelto en
los bloques 13 y 15** (hoy 0 en `rediseno-visual`).

**Bloque 4A — Deportes.** Container de 90rem sólo en esta sección. Tabs
laterales en desktop con altura fija distribuidos en columna; en mobile, tabs
arriba en fila. Imagen con radios asimétricos, altura según el ratio real de
cada foto, `min-height: 280px` en mobile para las fotos panorámicas. Título y
descripción van en overlay sobre la foto. Deep-link: tocar un ícono de deporte
en el hero activa el tab correcto y hace scroll (2 clics hasta WhatsApp).

**Bloque 4B — Sistema visual glass.** `backdrop-filter` en tabs de Deportes,
panel de Deportes y cards de "Por qué elegirnos". Textura grain (SVG
feTurbulence inline, ~700 bytes, 0 requests) en Nosotros y Contacto. Pulse del
nav-cta y hover del FAB pasados a propiedades compositables.

**Bloque 4B.1 — Refinamiento del glass.** Sheen diagonal + inset highlight
superior que simula el filo de luz del vidrio, en vez de blur plano. Blur y
saturate más generosos. Fix de íconos del hero que se veían en miniatura en
mobile (el círculo no baja de 44px por accesibilidad, se redujo el padding
interno a 0.55rem).

**Bloque 11 — Escala de espaciado (23-09-2026).** Última deuda de
consistencia que quedaba de la auditoría, y la gemela de la tipografía.

Había **26 valores crudos distintos en 79 declaraciones**, contra 35 que sí
usaban token. El motivo no era descuido: la escala vieja tenía seis escalones
con nombres de talle (`2xs` a `xl`) y saltos de 2x a 4x entre uno y otro, o sea
que **no tenía los valores intermedios que un componente necesita**. Un sistema
que no cubre los casos reales no se usa.

La escala nueva tiene **once escalones nombrados por su valor en px**:
`--space-4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`, `64`, `112`. El
nombre te dice cuánto mide, así que elegir uno deja de requerir ir a buscar la
tabla. Y es extensible: sumar un escalón no rompe el orden de los nombres, que
es exactamente lo que le pasaba a la escala de talles.

109 valores crudos mapeados al escalón más cercano y 44 usos de los tokens
viejos renombrados, en `styles.css` y en el CSS crítico inline.

**Verificado midiendo la geometría antes y después**, a 390 y 1440px: el alto
total de la página cambió **-37px sobre 10162** (0.36%), ningún ancho cambió,
el ritmo de sección sigue en 112px exactos, y no hay desborde horizontal a 320,
390, 768 ni 1440. Los dos deltas más grandes son el botón (55 → 52px) y los
inputs (51 → 47px), los dos todavía **por encima de los 44px de área táctil**.

**Fotos de fútbol y textura de pasto (22-09-2026).** Sebas mandó una aérea
vertical nueva porque en la anterior se veía el pasto gastado. De ese único
archivo salen las dos versiones:

- **Hero** (`aereo-futbol.webp`): 500×964, q72, 56 KB. 500px de ancho es el
  estándar de las cinco verticales del hero, y el ratio 0.519 la deja alineada
  con tenis (0.518) y rugby (0.535).
- **Deportes** (`aereo-futbol-horizontal.webp`): 1200×858, q78, 132 KB (antes
  217 KB). Sale de rotar la vertical 90° y recortar el centro al ratio que
  declara el HTML, que es como estaban hechas las otras horizontales.

También se reemplazó **`textura-pasto.webp`**, el fondo de las secciones
`bg-pasto`, por la versión nueva. Va a **900×506 y q45**, no a los 1200/q72 de
la convención: el pasto es ruido de alta frecuencia y a 1200/q72 pesaba 140 KB
contra los 45 KB de la anterior. Vive bajo un velo del 60-88%, así que el
detalle no se ve y bajarla no cuesta nada visualmente. Quedó en 56 KB.

**Neto de las tres: 307 KB → 244 KB.**

Los originales van a `img/_originales/aereo-futbol-2026.png` y
`textura-pasto-2026.png`.

**Bloque 4A.11 a 4A.13 — Deportes en mobile y textura (22-09-2026).**

- **Un solo contenedor, no dos.** El panel tenía padding y adentro la card su
  propio fondo, borde y radio: dos cajas anidadas con la foto apretada en el
  medio. Ahora el panel es la única caja (padding 0, gap 0, overflow hidden) y
  los tres bloques —tabs, foto, colores— se apilan pegados y a todo el ancho.
  **El vidrio no se tocó:** sólo márgenes, radios y de quién es el padding.
- **El respiro de arriba sale del `padding-block` del tab**, no de un padding
  en el panel: un padding dejaría ver una franja de panel con las esquinas
  redondeadas encima de los tabs, y volvería la caja dentro de caja.
- **Los swatches encogen en vez de desbordar:** `flex: 0 1 var(--swatch-size)`
  más `aspect-ratio: 1`. La regla base tiene `flex-shrink: 0` y ancho fijo, que
  es lo que los desbordaba al subir el tamaño. Medido: de 56px a 320px hasta
  80px de 430 para arriba, siempre arriba de los 44px de área táctil.
- **El CTA de cada deporte pasó de `btn--outline` a `btn--primary`.** El hover
  que se pidió ya existía: el primario va de `--color-accent` a
  `--color-accent-dark`. `btn--outline` quedó sin uso; la variante se conserva
  y queda documentada como tal.
- **El FAB tenía glow verde, no sombra.** Sobre el CTA lima se sumaba verde
  sobre verde. Ahora lleva halo oscuro difuso + `--shadow-md` + el glow
  atenuado. **Difuso y no aro:** un borde duro alrededor de un círculo se lee
  como sticker troquelado.

**Bloque 4A.13 — Textura en las secciones planas (22-09-2026).** Parquización y
Proceso eran las dos únicas secciones sin ninguna textura, planas sobre negro
puro. Parquización además queda entre dos secciones de pasto, así que el
contraste la hacía leer como un hueco.

**No se tocó el color base.** Se evaluó subir `--color-bg` y se descartó: es el
piso de la página (body, hero, Proceso, Parquización) y levantarlo achica el
escalón contra `--color-surface`, que es justo lo que sostiene la alternancia
de tres fondos. Lo que faltaba no era luz, era superficie.

Reciben el mismo grain que Nosotros y Contacto, **pero con `mix-blend-mode:
screen` en vez de `overlay`**: sobre negro casi puro overlay no rinde, porque
la fórmula da `2 × fondo × fuente`. El primer intento fue con overlay y quedó
idéntica de plana. Queda documentado en el sistema de diseño.
**Bloque 6 — Insumos y materiales (22-09-2026).** Sección nueva entre Proceso y
Contacto, con "Insumos" sumado al nav. Público distinto al del resto del sitio:
compra material suelto, no obra llave en mano.

- **La lista es una lista de consulta, no una vidriera.** Cada fila tiene una
  casilla y lo marcado arma el mensaje de WhatsApp (módulo 10 de `main.js`).
  La idea salió de un diseño que armó Sebas aparte con Claude Design.
- **Salida explícita al funnel de obra** ("¿Buscás la obra completa?"), para que
  el que cayó ahí por error no tenga que scrollear para arriba.
- **Sin JS la sección sigue sirviendo**: el CTA ya trae href válido del módulo
  08 y el JS sólo lo reescribe cuando hay algo marcado.
- La casilla es un `<input type="checkbox">` real oculto visualmente, con el
  `<label>` envolviendo toda la fila: 145px de área táctil y teclado gratis.
- **Se oculta sola cuando no hay ningún insumo** (`:has()`), así que se puede
  publicar vacía. Misma idea que el `[hidden]` de Proyectos, pero automática.
- **Para sumar un insumo: un `<li>` más.** El id del input y su `for` tienen que
  coincidir, y `data-insumo` es el nombre que viaja en el mensaje.

**Falta para darla por cerrada:** la lista real de Marcelo, **la unidad de venta
de cada material** (hoy dice `[unidad de venta]` y es lo que sostiene el
concepto), una línea de especificación por ítem, y definir si el CTA va al mismo
WhatsApp o se deriva con `CONFIG.ruteo`.

**Bloque 5 — Headers de seguridad (21-09-2026).** `vercel.json` nuevo, con
CSP, XFO, COOP, CORP, nosniff, Referrer-Policy, Permissions-Policy y HSTS.

**Lo que hay que saber del CSP, porque es lo único de este proyecto que puede
tumbar el sitio entero sin que nadie se dé cuenta:**
- `script-src 'self'` sin `unsafe-inline`. Para lograrlo, el stub de Vercel
  Analytics dejó de ser un `<script>` inline y pasó al tope de `main.js`
  (módulo 00). El orden se mantiene porque los dos scripts son `defer` y los
  defer corren en orden de aparición.
- **El `onload` inline del `<head>` es intocable.** `onload="this.rel=
  'stylesheet'"` en el preload de `styles.css` carga el CSS diferido. (Hasta el
  Bloque 15 había otro, `this.media='all'`, en la hoja de Google Fonts; se fue
  con Google Fonts y su hash se sacó del CSP el 2026-12-09.) Al primer intento
  el CSP los bloqueó y la página quedaba sin estilos abajo del fold. Se
  resuelven con `'unsafe-hashes'` + el sha256 de cada handler, que está escrito
  en el `vercel.json`. **Si cambiás el texto de ese atributo, hay que recalcular
  su hash o el sitio se rompe.**
- `style-src` sí lleva `'unsafe-inline'`, y no hay forma de evitarlo: los
  swatches de color usan `style="--swatch: url(...)"` en el markup, y los
  hashes no aplican a atributos `style`. Es un riesgo mucho menor que el de
  `script-src`.
- `img-src` incluye `data:` por las texturas SVG inline (grain y frost).
- **No se puso `Cache-Control` inmutable en `/img/` a propósito:** Sebas
  reemplaza fotos conservando el nombre (pasó con las de tenis), y con un año
  de caché nadie vería la nueva.
- Verificado en navegador inyectando el CSP como `<meta>`: cero violaciones,
  el CSS diferido se aplica, las fuentes cargan, y tabs, carrusel y link de
  WhatsApp siguen andando.

También se agregó un **`.gitattributes`** que fija LF para los archivos de
texto. Sin eso Windows mete CRLF, y cualquier cosa que dependa del contenido
exacto (un hash de CSP, un diff limpio) se rompe sin avisar.

**Bloque 8 — Jerarquía y corrección de claims (20-09-2026).**
- **"Equipo propio" fuera de todo el sitio.** Los equipos de instalación no son
  propios. Estaba afirmado en la Comparativa y en el paso 03 del Proceso. Y
  había un problema peor: la columna "cancha estándar" le reprochaba a la
  competencia la instalación tercerizada, o sea que el reproche nos volvía.
  Ese ítem ahora apunta al **control**, que es el diferencial que sí se puede
  sostener: "Instalación sin control técnico: el resultado depende de quién la
  toque ese día". Ver la lista de prohibidas del punto 7.
- **Dos pesos de título.** Tokens `--title-lg` (hasta 64px) para las secciones
  donde el visitante decide algo — Deportes, Parquización, Proyectos, Contacto
  — y `--title-sm` (hasta 48px, con un punto más de letter-spacing porque
  Bebas se cierra al achicarse) para las que argumentan a favor de esa
  decisión: Nosotros, Por qué elegirnos, Comparativa, Proceso, Testimonios.
  Se aplica con la clase `.section-title--sm`.
- **Titular de Deportes.** El H2 enumeraba los cinco deportes y ocupaba dos
  renglones. Los nombres ya están en los tabs, en los H3 de cada panel, en el
  subtítulo del hero, en el marquee y en el JSON-LD, así que sacarlos del H2
  no cuesta SEO. Quedó "Deporte por deporte" + **"Cada uno pide una cancha
  distinta"**: un argumento en un renglón, que además explica por qué hay
  cinco construcciones distintas.

**Bloque 7 — Consistencia (20-09-2026).** Cierra los 3 hallazgos más fuertes
de la auditoría del punto 9b.
- **Escala tipográfica en tokens.** 39 declaraciones pasaron a `--text-*`
  (10 escalones, de `--text-2xs` a `--text-4xl`). Los `clamp()` de los títulos
  grandes quedan como están a propósito: ahí el tamaño es fluido por viewport,
  no un escalón. La escala está definida en los DOS `:root` (styles.css y el
  crítico inline), con los mismos valores.
- **De cuatro lenguajes de tarjeta a dos estados de superficie.** El sistema
  ahora distingue **ELEVADA** (`--glass-bevel` + canto + `backdrop-filter`:
  tarjetas, tabs, botones sobre foto) de **HUNDIDA** (`--glass-inset`: inputs
  del formulario y panel de swatches). Comparativa entró a la familia de
  cristal, y su columna premium usa el mismo recurso que el tab activo de
  Deportes: cristal teñido de acento con canto en acento.
- **Regla de radios:** contenedor = `--radius-lg`, tarjeta = `--radius-md`,
  control = `--radius-sm`, pastilla = `--radius-pill` (token nuevo). Los `2rem`
  y `1rem` sueltos se fueron.
- **Cero emojis en el markup.** Los 4 de Contacto y el check del sticker de
  Nosotros son 5 símbolos nuevos del sprite (`i-telefono`, `i-ubicacion`,
  `i-chat`, `i-reloj`, `i-check`). FCP local bajó de 476 a 432ms.

**Bloque 4B.2 — Cristal (20-09-2026).** El glass del 4B/4B.1 se leía como
"foto borrosa detrás de un rectángulo": blur parejo + borde plano de un solo
color. Se reemplazó por una receta de cristal en tokens de `:root`
(`--glass-frost`, `--glass-sheen`, `--glass-rim`, `--glass-filter`,
`--glass-bevel`): ruido finísimo en la superficie, especular concentrado
arriba-izquierda, canto con degradé pintado por `::before` + `mask-composite`,
y `contrast()`/`brightness()` en el filter para despegar la pieza del fondo.
Además se **bajó el tinte en todas**: con el tinte denso de antes no se veía
nada a través del vidrio, que era el problema real. Ahora los íconos del hero
toman el color del panel que tienen atrás y se leen como lentes.
Alcanza a: íconos de deporte del hero, contenedor de tabs en mobile, cada tab
en desktop, tarjetas de Por qué elegirnos, flechas del carrusel y el panel de
Deportes (su canto va al 55% para que los tabs le ganen en brillo).
**Para sumar una pieza de vidrio nueva:** agregá su selector al grupo del aro
(`...::before`) y al bloque `@supports not (mask-composite)`, y componé el
fondo con los tokens. El filo verde del tab activo ya no es `border-left`
sino `inset box-shadow`, porque el borde ahora es el canto.

**Pasada de redacción (20-09-2026).** Sin cambiar la sustancia ni sumar datos
nuevos: se sacó el humo ("superan toda expectativa", "materiales premium"),
se cortó la repetición (4 de 5 deportes abrían con "Superficies"; parquización
decía tres veces lo mismo entre H2, descripción y viñetas), se emparejaron los
largos para que las tarjetas de 3 columnas y los 4 pasos del Proceso cierren
parejos, y se marcaron negritas donde sirven para escanear. `.nosotros-desc
strong`, `.por-que-desc strong` y `.contacto-desc strong` se sumaron a la
regla que sube las negritas a blanco. El copy de **Comparativa no se tocó**:
sigue siendo la referencia de tono.

**Bloque 3 — Carrusel de Parquización (20-09-2026).** La foto fija pasó a
carrusel: flechas en desktop (ocultas abajo de 1024px), swipe de dedo en
mobile/tablet con resistencia en las puntas, dots como indicador de posición.
Sin loop: en la primera y la última la flecha se apaga. El alto del viewport es
la misma `clamp(17rem, 62vw, 26rem)` que tenía la foto, así que el layout no se
movió. El desplazamiento usa `translate` en px (compositable) y se recalcula en
`resize`. **Para sumar una foto alcanza con un `<li class="parq-slide">` más:**
los dots y el contador los arma `main.js` (módulo 09) según la cantidad de
slides, y con una sola slide hace early-return y vuelve a ser foto fija.
El swipe sólo escucha punteros que no sean mouse, para no pelear con el
arrastre nativo de la imagen.

**Fotos de tenis (20-09-2026).** `tenis-verde.webp` y `tenis-azul.webp` se
reemplazaron por versiones nuevas generadas por Sebas, ahora de 1200x617 (antes
586 y 583, así que el swatch ya no produce salto). Los PNG fuente quedaron en
`img/_originales/tenis-verde-2026.png` y `tenis-azul-2026.png`.

**Contenido definitivo (19-09-2026).** Ver punto 7.

**Dominio propio y SEO base (28-09-2026).** Se conectó `grupocespad.com` (ver
punto 2). Las seis URLs absolutas de `index.html` (`canonical`, `og:url`,
`og:image` y `@id`/`url`/`image` del JSON-LD) pasaron de `vercel.app` a
`https://www.grupocespad.com/`. Si no se cambiaban, Google indexaba la URL
vieja y la vista previa de WhatsApp/Instagram mostraba el dominio viejo. Se
sumaron `robots.txt` (permite todo y apunta al sitemap) y `sitemap.xml` (una
sola URL, porque es una landing). El HSTS del `vercel.json` no molestó: el SSL
se emitió antes de que hiciera falta. **Si algún día cambia el dominio
canónico, hay que tocar esas seis URLs y los dos archivos.**

**Bloque 12 — Pulido visual (09-12-2026), rama `bloque-12-pulido-visual`.**
Auditoría con Playwright en 1440x900, 1280x720, 820x1180, 390x844 y 375x667.
Cuatro cambios chicos, sin tocar copy, paleta, tipografía ni estructura:

1. **Tabs de Deportes sin cajas.** En desktop eran cinco piezas de vidrio
   con canto, cada una de 165px de alto: competían con la foto y estiraban la
   sección. Ahora son una lista tipográfica (número `01`-`05`, ícono, nombre)
   separada por líneas finitas, y el activo lo marca **un indicador que viaja**
   de un tab al otro (pastilla de acento con el filo izquierdo de siempre).
   En mobile el mismo indicador corre por debajo del control segmentado, con
   una raya de acento abajo. Se sacó el canto por tab (`.deportes-tab::before`
   salió de la lista del canto); el contenedor mobile lo conserva. Sobre los
   tabs de desktop hay una luz que sigue al cursor (sólo mouse, sólo opacidad).
   El indicador lo crea `initDeportes` en `main.js` y se mueve sólo con
   `transform`; sin JS el `.is-active` sigue marcando el tab.
2. **Deportes entra en una pantalla.** `.deporte-detail` pasó de
   `min-height: 54rem` fijo a `clamp(36rem, calc(100svh - 11rem), 54rem)`.
   Al llegar al módulo se ven tabs, foto, colores y botón sin scrollear.
   La sección bajó de 1361 a 1221px en 1440x900 y de 1361 a 1073px en 1280x720.
3. **Hero en notebooks bajas.** En 1280x720 medía 739px y los nombres de los
   deportes quedaban bajo el pliegue. `.hero-brand` usa
   `min(14vw, 18svh)` (también en el CSS crítico inline) y el padding de abajo
   en desktop pasó de 40svh a 38svh. Con 900px de alto o más no cambia.
4. **Línea del Proceso.** Era un trazo de 16px entre columnas que se leía como
   error de render. Ahora une cada número con el siguiente y se dibuja cuando
   el paso aparece (`scaleX`/`scaleY`, con el mismo escalón de delay).

Sobre 100vh por sección: se midió y **sólo el hero tiene que ocupar la
pantalla**. Forzar `min-height: 100dvh` en el resto agrega aire vacío en
desktop (Proceso mide 0.63 de pantalla) y en mobile no hace nada, porque el
contenido ya mide entre 1.2 y 2.6 pantallas. El hero sigue con `100svh` y no
`dvh` a propósito: `dvh` cambia de alto cuando la barra del navegador aparece
o se esconde, y eso hace saltar el hero mientras se scrollea.

**Bloque 13 — Rediseño visible (09-12-2026), rama `bloque-13-rediseno-visible`**
(sale de `bloque-12-pulido-visual` y la incluye). Sebas pidió que se note el
cambio: el Bloque 12 había quedado demasiado sutil. Movimiento, alturas y
números medidos en **`docs/ANIMACION-Y-VELOCIDAD.md`**.

1. **Secciones a pantalla completa:** `min-height: 100vh` en compu y tablet y
   `100dvh` en celu, con el contenido centrado en alto. El hero sigue en
   `100svh`. Deportes entra entera en una pantalla de 900 px: el detalle se ata
   al alto de la pantalla, los colores y el botón van en una fila, y la
   sección tiene 40 px abajo en vez de 112 (única excepción al ritmo).
2. **Tabs de Deportes con foto:** cada tab es la foto aérea de su cancha, la
   misma del hero, así que no suma descarga. Apagada en reposo y a color en el
   activo. El indicador que viaja quedó como la raya verde (izquierda en
   compu, abajo en celu). Reemplaza a la lista con número del Bloque 12.
3. **Movimiento:** la marca del hero hace una ola letra por letra, los títulos
   suben palabra por palabra, los botones verdes tienen imán (sólo con mouse) y
   todos se hunden al apretar. Por qué elegirnos y Comparativa tienen luz que
   sigue al cursor, y en Deportes hay franjas de corte de césped que se
   deslizan con el scroll.
4. **Proceso y Por qué elegirnos más grandes en compu**, para que la pantalla
   completa no quede vacía.
5. **CLS del hero arreglado:** el CSS crítico no tenía las reglas de desktop
   (header de 80 px, ancho máximo del hero), y la fuente de respaldo partía la
   marca en dos. `main` tenía CLS de 0,061 en compu; la rama da 0,016.

Verificado con Playwright: tabs (click, teclado, link del hero, cambio de
tamaño, movimiento reducido), colores, formulario hasta abrir WhatsApp, sin
errores de consola y sin desborde horizontal en 375, 390, 820, 1280 y 1440.
La rama la subió Claude porque Sebas lo pidió en el chat del 09-12-2026; el
merge a `main` sigue siendo de Sebas.

**Bloque 14 — Fondos vivos (09-12-2026), rama `bloque-14-fondos-vivos`**
(sale de `bloque-13-rediseno-visible` y la incluye). Sebas pidió fondos
animados del estilo de reactbits.dev/backgrounds/micro-slats para dar
profundidad. Se hizo la **cancha viva**: fibras de césped en perspectiva
con olas de viento y crestas verde lima, detrás de Deportes y Contacto.
Archivo nuevo `cancha-viva.js` (WebGL1, sin dependencias, se descarga sólo
cerca de esas secciones). Reglas, guardián de rendimiento y números en
`docs/ANIMACION-Y-VELOCIDAD.md` §2b. Si el fondo no puede correr, quedan
las franjas de corte quietas (Deportes) y el fondo liso (Contacto).
Verificado: botones de Deportes, formulario hasta WhatsApp con la cancha
detrás, movimiento reducido (no descarga el archivo) y CLS (0,016 / 0).

**Rama única desde el 09-12-2026:** Sebas pidió trabajar con una sola rama.
Se trabaja en **`rediseno-visual`**, con un commit por paso. Las ramas
`bloque-12/13/14` ya no sirven (ver punto 2: las borra Sebas en GitHub).

**Cancha viva, ajuste (09-12-2026):** se sacó de Deportes y Contacto
(competía con las fotos reales y con el formulario). Ahora vive sólo en una
franja de cierre nueva antes de Contacto: "Tu cancha, lista para jugar" +
"Pedí tu presupuesto" (mismo nombre que el botón del hero). Se mueve al
entrar y después se queda quieta y deja de dibujar.

**Bloque 15 — Tipografía deportiva (09-12-2026), rama `rediseno-visual`**
Fase 1 de `docs/PLAN-IDENTIDAD.md`, combinación **B** elegida por Sebas.
Fuentes alojadas en `fonts/` (OFL, licencias al lado), sin Google Fonts:
- Sofia Sans Extra Condensed itálica 800–900 en mayúscula: títulos, logo, menú.
- Sofia Sans: texto (cuerpo sube a 17px, bajadas a 18px, tarjetas a 16px).
- Tourney itálica angosta: sólo etiquetas de los botones de deportes.
- Anybody itálica ancha: sólo cifras cortas (pasos del Proceso, contador de tabs).
Respaldos con medidas ajustadas (`Titulos Respaldo`, `Texto Respaldo`) para
que el cambio de fuente no mueva nada. La CSP de `vercel.json` ya no permite
dominios de Google. `main.js` espera a Sofia Sans Extra Condensed para partir
"Grupo CESPAD" en letras.
Medido contra `main`: CLS 0 en celu y compu (main: 0,061 en compu), LCP igual
(≈350 ms), 60 fps. Inspector de gusto: 10 FAIL (main 12); los que quedan son
de la fase 2 (etiquetas sobre títulos, numeración, vidrio, sombras).

**Bloque 16 — Color con roles y Deportes estable (09-12-2026), rama `rediseno-visual`**
- El lima queda como señal de acción: botones principales, lo elegido (raya
  del tab, aro del color, columna recomendada) y links. Cejas, íconos,
  números, puntos y la línea del Proceso pasan a tiza. Medido: de ~60
  lugares con lima a 8.
- Botón principal: rectángulo de 4 px, lima con la fibra de
  `textura-pasto-tile.webp` en soft-light (opción B que se mostró a Sebas),
  sin brillo. Contacto del menú igual y sin el anillo que latía.
- Base verde noche `#0e1410`, superficies verdosas, texto tiza `#ebebe5`.
- Comparativa sin vidrio: la recomendada por tono y raya lima arriba.
- Deportes en celu/tablet: los colores de césped van arriba de la foto y la
  foto tiene alto fijo, así el botón queda en el mismo lugar en los cinco
  deportes (antes saltaba 170 px entre pádel/tenis y el resto).
Medido: CLS 0, LCP ≈310–350 ms, formulario y colores andando.

**Bloque 16b — Ajustes que pidió Sebas (09-12-2026)**
- **A Sebas le gusta** la selección de colores de césped **dentro de la foto**
  de cada deporte (celu y tablet, que se ven igual). Se mantiene así. Pidió
  que tape menos la foto: pastilla más transparente (55 %) y círculos
  visibles de 32 px, con el área táctil de 44 px intacta (padding
  transparente + aro con outline hacia adentro). En compu los colores siguen
  en el cuerpo de la tarjeta, como estaban.
- **A Sebas le gusta el lima con césped** y lo quiere pulido: la fibra va en
  una capa aparte (`::before`, soft-light al 60 %, 240 px) para conservar el
  lima de la marca sin ensuciarlo. Al pasar el mouse la fibra se corre un
  poco. Mismo tratamiento en Contacto del menú.

**Bloque 17 — Fase 2, cejas fuera y hero ordenado (09-12-2026)**
Sebas eligió la opción A de `docs/fase-2/cejas-propuesta.md` (capturas en
`docs/fase-2/img/`), armada por dos subagentes Sonnet encadenados.
- Se borraron las 10 cejas (7 visibles y 3 de secciones ocultas). Los títulos
  que iban detrás bajaron un paso de `data-reveal-delay`.
- Deportes: "Cada deporte pide una cancha distinta". Parquización: "Parquización
  para tu casa" (a 375 px el título viejo daba 3 renglones).
- Hero: la marca primero y debajo "Canchas de césped sintético en toda
  Argentina" en Sofia Sans 600, sin mayúsculas espaciadas, dentro del `h1`.
  Bajada reducida a una frase; la lista de deportes ya está en los paneles.
  Sebas pidió menos texto en el medio del hero sin perder SEO.
- SEO: `<title>` y `og:title` = "Canchas de césped sintético en Córdoba y
  Argentina | Grupo CESPAD"; meta descripción con qué, deportes, dónde y
  "presupuesto sin cargo"; `theme-color` verde noche.
Medido: ningún título pasa de 2 renglones (375/390/1440), nombres de deportes
del hero dentro de la primera pantalla (575 de 667, 752 de 844), CLS 0,
LCP 300–304 ms (main 316–352), formulario hasta WhatsApp, tabs y movimiento
reducido sin errores. Inspector: 8 FAIL (la ceja que queda es el badge).

**Bloque 18 — Fase 2, sin marcas de plantilla (09-12-2026)**
Sebas pidió sacar el cartel "Nuestro estándar" y seguir con la fase 2.
- Fuera el cartel "Nuestro estándar" (se confundía con "Cancha estándar").
- Proceso: números 1–4 sin el cero de relleno (la `<ol>` ya da el orden; el
  número es `aria-hidden`). Botones de deportes en compu sin contador 01–05.
- Sin vidrio en ningún lado: íconos del hero, tabs, panel y tarjetas de
  Deportes, Por qué elegirnos, flechas del carrusel y header al scrollear.
  Se separan por tono. Sin sombras en reposo salvo el botón de WhatsApp.
- Formulario: campos llenos en `surface-2` con línea de 2 px abajo (lima al
  enfocar), sin caja alrededor.
- Etiquetas chicas a letra de lectura: cinta de deportes en 16 px sin
  mayúsculas espaciadas, "Color de césped" a 14 px.
- Columna recomendada de la Comparativa: raya lima como borde superior.
- Links de texto con subrayado continuo (antes punteado). Sin rayas finas en
  la cinta ni en el pie: los separa el tono.
Medido: inspector de 8 FAIL a **2** (quedan la sombra de texto del hero, que
sostiene la lectura sobre las fotos, y los nombres del hero que tapa el
header o el botón de WhatsApp al scrollear). CLS 0 / 0,0008, LCP 268–284 ms
(main 328–340), formulario, tabs y movimiento reducido sin errores.

**Bloque 18b — WhatsApp que no tapa y sombra del hero (09-12-2026)**
Pedido de Sebas: "no debería tapar el WhatsApp" y "la sombra muy sutil y
profesional".
- `main.js` módulo 13 (`initFab`): el botón de WhatsApp se esconde mientras
  el hero o Contacto ocupan la franja del medio de la pantalla, y mientras un
  botón principal pasa por la franja de abajo (15 % inferior), donde vive el
  círculo. Sin JS aparece como antes. Escondido = `visibility: hidden` (sale
  del orden de tabulación). Sombra más corta y sin halo verde; en celu 52 px a
  16 px del borde, respetando la zona segura del iPhone.
- Hero: sombra de texto mínima (`0 1px 2px` al 30–35 %, más un difuso al 22 %
  en la marca) y una mancha oscura muy suave detrás del bloque de texto dentro
  del velo (`radial-gradient` al 42 %), que sostiene la lectura sin que se vea
  como forma. Inline y `styles.css` iguales.
Medido: CLS 0 / 0,0016, LCP 184–288 ms (main 312–356), formulario, tabs y
movimiento reducido sin errores. Inspector sigue en 2 FAIL: la sombra de
texto (ahora mínima, a pedido) y "texto tapado", que es el menú fijo pasando
por arriba de "Pádel" y "Hockey" al scrollear (logo a la izquierda, Contacto
a la derecha): comportamiento normal de un menú fijo.

### Qué NO tocar
Esto ya funciona y costó trabajo:
- Los **colores de césped sobre la foto** de Deportes en celu y tablet, y el
  **botón lima con fibra de césped**: los eligió Sebas (Bloque 16b).
- El **hero de 5 paneles** con selector de deporte. Es lo más distintivo del
  sitio, nadie en el rubro lo hace.
- El **deep-link** hero → tab de Deportes (medido: tab activo en 42ms).
- Los **swatches** de color de césped (cambian la foto). Es un configurador de
  producto en miniatura, un diferencial real.
- La **accesibilidad**: ARIA completo en los tabs, navegación por teclado,
  targets de 44px, contraste AA verificado.
- El **formulario** que arma el mensaje de WhatsApp con los datos estructurados.
- El copy de la **Comparativa**: es el de mejor voz de oficio del sitio, sirve de
  referencia de tono.

---

## 7. Contenido definitivo (cerrado por Marcelo/Sebas)

Definitivo **por ahora**: cuando haya ventas se suma más info técnica y datos.
No reescribir sin pedido explícito.

### Sistema de copy — cómo se escribe cualquier texto nuevo

Rol fijo para todo copy del sitio: **copywriter senior + estratega UX de marcas de
arquitectura, ingeniería deportiva y paisajismo premium.** Autoridad técnica y
estatus, cero relleno de IA.

1. **Síntesis drástica.** El texto entra en tarjetas de 3 columnas, etiquetas
   chicas, viñetas y tablas angostas de mobile. Nada de bloques densos. Si una
   ventaja se dice en 8 palabras, no van 15. Sin intros, sin "En resumen", sin
   transiciones obvias: directo al beneficio.
2. **Cero humo corporativo.** Vetadas: "calidad inigualable", "líderes en el
   mercado", "la solución definitiva", "un sinfín de opciones", "el cambiante
   mundo actual", "potenciar tu espacio", "experiencia única", "tecnología de
   punta". Para transmitir calidad se nombra el hecho de ingeniería o la
   propiedad física del material, no el adjetivo.
3. **Eje instalación = ancla de valor.** Nunca "expertos", "profesionales
   calificados" ni "atención especializada". Siempre **"técnicos capacitados en
   instalación"**, amplificado con lo que eso significa para la durabilidad:
   nivelación milimétrica, termosellado de uniones invisibles y control de
   alineación perimetral. **Nunca con "cuadrilla propia" ni "sin
   tercerizar":** ver la lista de prohibidas de abajo.
4. **Sin contrastes infantiles.** Prohibida la fórmula "No es solo X, es Y" y las
   metáforas épicas. El cliente (clubes, complejos, arquitectos, residencial
   alto) compra certezas operativas, durabilidad y valor de inversión.
5. **Ritmo de compresión.** Alternar frase corta y contundente (3-5 palabras) con
   frase técnica fluida. Verbos de acción fuertes, lectura veloz.
6. **Método de entrega.** Primero medir el espacio visual real (tarjeta, título,
   viñeta), después filtrar lista negra y relleno, y entregar el copy listo para
   producción con la opción más pulida primero, sin explicar antes lo que se hizo.

**Extras anti-cliché.** Nada de tricolon ("rápido, simple y confiable"), nada de
gerundio de apertura ("Brindando soluciones…"), el sujeto es la obra o el material
y no "nosotros", sin signos de exclamación, sin adjetivo decorativo cuando el
sustantivo solo alcanza. Prueba final: **si la frase funcionaría igual en la web de
un competidor, se reescribe.**

**Jerarquía.** Las palabras prohibidas de acá abajo y los textos ya cerrados por
Marcelo mandan sobre este sistema. "Los mejores materiales" es la excepción
explícita: está cerrado en Nosotros y en Pádel y no se toca, aunque la regla 2
vetaría ese tipo de frase en cualquier texto nuevo.

### Palabras prohibidas — no reintroducir en ningún lado
- **"instalación especializada" / "especialistas"** → no queremos dar a entender
  que hay especialistas. Se dice "equipos técnicos capacitados".
- **"homologación" / "homologado"** → se agrega más adelante, hoy en ningún lado.
- **"garantía"** → sacada por las dudas. Se habla de postventa y seguimiento.
- **"drenaje"** → todavía no comunicamos ese detalle.
- **"visitamos el lugar" / "nos acercamos a tu terreno"** → por las dudas. Se
  dice que asesoramos sin cargo, sin prometer visita.
- **"equipo propio" / "cuadrilla propia" / "sin tercerizar"** (20-09-2026) →
  **los equipos de instalación no son propios.** Y ojo con el efecto espejo:
  tampoco se le puede reprochar la tercerización a la competencia, porque el
  reproche vuelve. El diferencial que sí se puede afirmar es el **control**:
  "equipos técnicos capacitados y control de calidad en cada etapa".

### Confirmado por Sebas, no volver a marcarlo (20-09-2026)
- **"asesores"** está bien: son Marcelo y su hermano atendiendo. No es el
  "especialistas" de la lista de arriba.
- **"Respuestas en menos de 24hs"** está bien, lo sostienen.

### Textos cerrados
Los de abajo son la **sustancia**, que no se toca. La redacción exacta se
refinó el 20-09-2026 según el sistema de copy de arriba: si hay que volver a
escribir alguno, se respeta la sustancia listada acá, no la redacción vieja.
- **Nosotros (sticker):** "Los mejores materiales".
- **Nosotros (descripción):** "…proyectos de parquización que perduran en el
  tiempo. Combinamos conocimiento y los mejores materiales…".
- **Deportes (título):** H2 "Cada deporte pide una cancha distinta". (Hasta
  la fase 2 era eyebrow "Deporte por deporte" + "Cada uno pide una cancha
  distinta"; Sebas aprobó fundirlo el 2026-12-09.) **No volver a enumerar los cinco deportes en el H2**, se
  hace eterno y los nombres ya están en otros cinco lugares de la página.
- **Deportes (subtítulo):** "Seleccioná tu deporte de interés y conocé los
  detalles de cada uno", con negrita en "Seleccioná tu deporte" y "detalles de
  cada uno".
- **Pádel:** canchas panorámicas y full panorámicas de vidrio templado, césped
  con líneas incorporadas, estructura con los mejores materiales.
- **Tenis:** césped sintético con materiales de alto rendimiento y durabilidad.
- **Fútbol:** superficies profesionales para clubes y privados, de 5, 7, 9 y 11.
- **Rugby:** usos intensivos y la mejor absorción de impactos.
- **Hockey:** superficies de arena y de agua, todo tipo de partido, alto nivel.
- **Parquización:** el mismo césped de clubes adaptado a jardines, quinchos,
  terrazas y comercios. El gancho es chicos, mascotas y no regar. Desde la
  fase 2 el H2 es "Parquización para tu casa" y "la misma superficie que pisan
  los clubes" va en la bajada.
- **Hero:** h1 = "Grupo CESPAD" + "Canchas de césped sintético en toda
  Argentina" (debajo, en letra de lectura). Bajada: "Del club profesional al
  patio de tu casa." Los cinco deportes ya están nombrados en los paneles del
  hero, en la meta descripción y en el JSON-LD.
- **Por qué elegirnos:** Alta durabilidad / Instalación / Presupuesto sin cargo.
- **Comparativa:** 4 ítems por lado. El de CESPAD cierra con postventa y
  seguimiento.
- **Proceso:** consulta = asesoramos sin costo; instalación = máximo detalle y
  cuidado.

Las negritas dentro de texto atenuado suben a blanco vía CSS
(`.section-desc strong`, `.parquizacion-desc strong`, `.parquizacion-list
strong`), si no el bold no se nota sobre el gris.

---

## 8. Qué está oculto con `[hidden]` y por qué

El contenido queda en el HTML para reactivarlo después. `[hidden]` tiene
`display: none !important`, así que no deja hueco en grids ni en flex.

| Oculto | Motivo | Para reactivar |
|---|---|---|
| Las 5 fichas técnicas de Deportes (`.deporte-specs`) | La prioridad es la foto de la cancha + la descripción breve | Sacar `hidden` y **completar los `[Ej: ...]`**, que siguen sin llenar |
| Tarjeta "Drenaje optimizado" de Por qué elegirnos | Todavía no comunicamos drenaje | Sacar `hidden`, el grid vuelve solo a 4 columnas |
| Sección Stats | Los números (15 canchas, 5 años, 98%) son de ejemplo, no reales | Sacar `hidden` **sólo con números reales de Marcelo** |
| Sección Proyectos | No hay fotos de obra todavía | Subir fotos a `img/proyectos/` y sacar `hidden` |
| Sección Testimonios | No hay testimonios reales | Ídem |
| Link "Proyectos" del nav | Acompaña a la sección oculta | Sacar `hidden` junto con la sección |

El grid de "Por qué elegirnos" usa `repeat(auto-fit, minmax(13rem, 1fr))` desde
760px y 1 columna abajo. Salta de 1 a 3 columnas sin pasar por 2, justamente
para que 3 tarjetas nunca dejen una huérfana. Verificado: con 3 visibles ocupan
el ancho completo y la cuarta pista colapsa a 0px, sin hueco, en mobile, tablet
y desktop.

---

## 9. Qué falta

### Inmediato
- ~~**Logo.**~~ **Hecho:** el header y el footer usan
  `img/logo/logo-cespad-96.webp` (no se recolorea). Los logos viejos están en `img/_originales/logos/` (`Logo.png`,
  `Logo.jpg`, `logo1.jpeg`, `logo2.jpeg`) — rescatados de backups que se
  borraron, **son las únicas copias fuera del historial de git**.
- **README.** Quedó reescrito el 20-09-2026 en primera persona para GitHub.
  Antes afirmaba cosas falsas: dominio `grupocespad.com.ar` (no comprado),
  `vercel.json` y dos `preview-*.png` que no existían (dos imágenes rotas en
  la portada del repo), parallax en el hero (no existe) y contadores de Stats
  (sección oculta). Ahora los previews son reales (`preview-desktop.webp` y
  `preview-mobile.webp`). **Cada vez que cambie algo que el README afirma,
  se actualiza el README en el mismo commit.**
- ~~`image.png` e `image-1.png`~~ **borrados el 22-09-2026**, junto con
  `parquizacion-1.webp` (duplicado byte a byte de `parquizacion.webp`) y
  `textura-pasto2.webp`. Ninguno lo referenciaba nada: ~3 MB. Siguen en el
  historial de git si alguna vez hacen falta.

### Después del dominio (fuera del código, en orden de impacto)
Es lo que más consultas va a traer ahora, y casi nada es código.
1. **Google Business Profile.** En búsquedas como "césped sintético Córdoba",
   lo primero que aparece es el mapa, no las webs. Hay que crearlo **con la
   cuenta de la empresa o la de Marcelo** y sumar a Sebas como administrador,
   porque las reseñas son un activo del negocio. Cargar fotos de obra, el link
   a la web, el WhatsApp y **pedirles reseñas a clientes anteriores**.
2. **Search Console, seguimiento.** En unos días el sitemap tiene que pasar de
   "No se ha podido obtener" a "Correcto". Sumar a Marcelo como propietario
   (Configuración → Usuarios y permisos).
3. **Medir clics a WhatsApp.** Es la única conversión del sitio y hoy no se
   mide: Vercel Analytics cuenta visitas, no clics. Mientras tanto, Marcelo
   pregunta "¿cómo nos encontraste?" en cada consulta y lo anota.
4. **Mail `@grupocespad.com`** (por ejemplo `contacto@`) con Cloudflare Email
   Routing, que es gratis. Da más seriedad frente a clubes y arquitectas.
5. **Link en la bio de Instagram** a `grupocespad.com`. La cuenta es
   **`instagram.com/grupocespad`**: el 11-10-2026 Sebas renombró la cuenta vieja
   (`marceloferna`) a `grupocespad`. Footer y `sameAs` ya apuntan ahí.
6. **PageSpeed contra el dominio nuevo**, para confirmar el 92/90.
7. **Teléfono del tío de Sebas debajo del de Marcelo en Contacto.** Falta que
   Sebas pase el número. El lugar ya existe: en `main.js`, `CONFIG`, completar
   `whatsappSecundario` (formato `549...`, sin `+` ni espacios) y
   `whatsappSecundarioDisplay` (como se lee, ej. `+54 9 11 XXXX-XXXX`). Con eso
   la segunda línea de Contacto aparece sola, no hay que tocar el HTML.

### Fotos pendientes (bloquean secciones enteras)
- **Fotos de obra con nombre de cliente y ciudad** para activar Proyectos. Es lo
  que más falta: hoy se puede recorrer el sitio entero sin ver una prueba de que
  la empresa instaló algo alguna vez.
- La foto de **Nosotros** (`nosotrosfoto.webp`) son paletas y pelotas de pádel
  sobre el pasto, no el equipo trabajando, aunque el `alt` diga lo contrario.
- Las fotos de **Parquización** siguen sin mostrar un jardín de casa de familia,
  que es justo lo que haría sentir identificado al Perfil B. Hoy el carrusel
  tiene dos: `parquizacion.webp` (terraza comercial con muebles verdes) y
  `parquizacion-2.webp` (patio institucional con pista pintada). **Con una
  tercera foto de un jardín residencial real el carrusel gana solo**, no hay que
  tocar JS.
- Fotos aéreas horizontales reales de fútbol y hockey. Las dos siguen siendo
  verticales rotadas: la de fútbol se renovó el 22-09-2026 con una foto mejor,
  pero sigue siendo una rotación. Pedirlas cuando haya obra nueva con drone.

### Bloques pendientes (en orden)
- **Bloque 6 — Insumos: mergeado a `main` el 23-09-2026 pero OCULTO.** La
  sección está construida y andando (ver punto 6), pero va con `[hidden]`
  junto con su link del nav, porque publica placeholders. **Para activarla:**
  completar los `<li class="insumo">` con la lista real y sacar la palabra
  `hidden` de la `<section>` y del link del nav.
  **Lo que falta de Marcelo:** la lista de materiales, **la unidad de venta de
  cada uno** (hoy dice `[unidad de venta]` y es lo que sostiene todo el
  concepto), una línea de especificación por ítem, y si el CTA va al mismo
  WhatsApp o se deriva con `CONFIG.ruteo`.
  Idea abierta: un botón "Materiales para encargar" que lleve a una **página
  aparte** dedicada al catálogo, en vez de una sección.
### No bloqueante
- ~~CLS desktop 0.191~~ → resuelto: fuentes propias con `size-adjust` (Bloque 15).
- Verificar visualmente que el swatch de tenis terracota se ve bien contra el
  verde y el azul.

---

## 9b. Auditoría UX/UI (20-09-2026) — 3.6 → 4.3 → **4.5 / 5** tras el Bloque 8

Revisión de consistencia hecha con el sitio corriendo y midiendo, no a ojo.
El detalle largo está en la conversación; acá queda lo accionable.

### Lo que ya está bien y no hay que romper
- **Ritmo vertical:** las 9 secciones visibles usan `112px` arriba y abajo,
  sin una sola excepción.
- **Movimiento:** 32 de 32 transiciones salen de tokens. Sólo 3 duraciones en
  todo el sitio.
- **Botones:** una sola receta (mismo radio, padding, tamaño y familia) en las
  3 variantes.
- **Fondos:** alternancia disciplinada de 3 superficies (hoy `#0e1410`,
  `#141b16` y verde-pasto `#0d130c`; hasta el Bloque 16 eran `#0a0a0a` y
  `#141414`).
- **Accesibilidad:** `:focus-visible` global de 3px, skip link, ARIA de tabs,
  targets de 44px. **Contraste AA verificado midiendo el pixel real** detrás
  del texto atenuado sobre el vidrio nuevo: 6.5:1, el 4B.2 no lo rompió.

### RESUELTO en el Bloque 8
- ~~Sin jerarquía entre secciones~~ → dos pesos de título, `--title-lg` y
  `--title-sm`. Queda una sola desalineación: Parquización alinea a la
  izquierda y el resto al centro, **y está bien así**, porque es la única
  sección a dos columnas.

### RESUELTO en el Bloque 7
- ~~Tipografía sin tokens~~ → escala de 10 escalones en `--text-*`.
- ~~Cuatro lenguajes de tarjeta~~ → dos estados: elevada y hundida.
- ~~Los 4 emojis de Contacto~~ → 5 símbolos nuevos del sprite.
- ~~Radios fuera de token~~ → regla de 4 radios, con `--radius-pill` nuevo.

### Lo que sigue abierto
Ordenado por lo que más mueve la aguja. Los tres primeros no los toqué porque
**cambian decisiones de diseño o de negocio, no de consistencia**, y esas las
decide Sebas.

1. **El H1 es un nombre, no un argumento.** El `<h1>` real mide 32px y lo que
   domina es "GRUPO CESPAD" a 160px. El hero está en la lista de "no tocar"
   del punto 6, así que esto queda reportado, no propuesto.
2. **Formulario de 7 campos, 4 obligatorios**, para terminar abriendo un chat
   de WhatsApp. Es una decisión de negocio: cuántos datos vale perder un lead.
3. **Eyebrows con registro mezclado:** 4 de 9 arrancan con "Nuestro/a"
   (etiqueta), el resto son afirmaciones. **Es lo único de consistencia que
   queda abierto**, y es copy, no código.

~~Espaciado: los componentes usaban ~20 valores crudos~~ → **resuelto en el
Bloque 11** con una escala de once escalones nombrados por su valor en px.

Lo de "asesores" y las "respuestas en menos de 24hs" quedó **confirmado por
Sebas**: son Marcelo y su hermano, y el plazo lo sostienen. No volver a
marcarlo.

### Lo que era el diagnóstico original
1. **Tipografía sin tokens.** 29 valores distintos de `font-size` en 47
   declaraciones, y `:root` no tiene un solo token tipográfico mientras color,
   espaciado, radios, sombras y transiciones sí. Entre `0.7rem` y `0.95rem`
   hay once valores que el ojo no distingue pero que delatan que no hay regla.
   Los H3 usan 4 tamaños distintos (22.4 / 24 / 35.2 / 64px).
2. **Cuatro lenguajes de tarjeta.** Cristal (radio 16px), Comparativa (sólida
   `#1e1e1e`, radio 24px), inputs del formulario (sólida `#141414`, radio 8px)
   y swatches (translúcida sin vidrio, radio 16px). El 4B.2 unificó cinco
   componentes y dejó afuera a los otros tres. **Es el punto que más se nota.**
3. **Los 4 emojis de Contacto.** `📞` (x2), `📍` y `🚗` son multicolor en una
   marca de dos colores. Además violan la regla del punto 4 de este archivo.
   Es el arreglo más barato de todos: 3 símbolos nuevos en el sprite.
4. **Sin jerarquía entre secciones.** Los 9 H2 miden 64px. Deportes (el funnel
   principal) grita igual que Proceso. Y 8 están centrados y 1 a la izquierda.
5. **El H1 es un nombre, no un argumento.** El `<h1>` real mide 32px y lo que
   domina la pantalla es "GRUPO CESPAD" a 160px. Atlantis (punto 12) titula
   *"Césped sintético hecho por la fábrica que lo instala"*. El titular más
   grande del sitio no dice qué vendemos ni por qué.
6. **Formulario de 7 campos, 4 obligatorios**, para terminar abriendo un chat
   de WhatsApp. Mucha fricción para el único objetivo del sitio.

### Menores
- Espaciado: los tokens `--space-*` existen pero los componentes usan ~20
  valores crudos (`0.4`, `0.6`, `0.65`, `0.7`, `0.75`, `0.8`, `0.85`…).
- 3 radios fuera de token: `2rem`, `1rem` (duplica `--radius-md`) y `2px`.
- Eyebrows con registro mezclado: 4 de 9 arrancan con "Nuestro/a" (etiqueta),
  el resto son afirmaciones.
- "Respuestas en menos de 24hs por nuestros asesores": promete un plazo que
  nadie confirmó y usa "asesores", primo hermano de "especialistas".

### Orden sugerido para cerrar la brecha
Tokens tipográficos → unificar Comparativa y formulario al lenguaje de cristal
→ emojis a sprite → jerarquía de H2. Con eso el sitio llega a 4.5.
**Los tres primeros están hechos (Bloque 7). Falta la jerarquía de H2.**

---

## 10. Datos que faltan de Marcelo


- Obras reales con nombre de cliente y ciudad (aunque sean 5).
- Años de trayectoria y cantidad de canchas instaladas, reales, para Stats.
- Plazos reales de obra por tipo de proyecto.
- Datos técnicos de cada deporte para reactivar las fichas.
- Si existe o se quiere crear un programa/descuento para arquitectos.

---

## 11. Aprendizajes (leer antes de proponer rediseños)

**Hubo un intento de rediseño de identidad (llamado 4C) que Sebas rechazó
entero y se borró.** Cambiaba tipografía (Chivo en vez de Bebas), paleta,
radios, alineaciones, sacaba el marquee y reemplazaba el H1. A Sebas le pareció
**amateur** y dijo que lo prefería como lo tenía. Lo único que rescató fueron
los botones de deporte.

Qué aprender de eso:
- No cambiar muchas variables a la vez y mostrar el resultado completo. Una
  variable por vez, así se ve qué mejora y qué empeora.
- El gusto de Sebas manda sobre cualquier regla de manual de diseño.
- No aplicar recomendaciones de skills de diseño en masa. Se sintió como
  cambios "al pedo".

**Lo que funcionó en el rediseño de diciembre (2026-12-09):** mostrar
opciones con imágenes y que Sebas elija (tipografía, lima), cambios que se
noten (el Bloque 12 fue "demasiado sutil"), capturas fijas y no videos, y medir
cada bloque contra `main`. Detalle en `docs/DECISIONES.md` §3.

---

## 12. La competencia

**Atlantis Sport** — https://atlantissport.com.ar/
Se presentan como la primera fábrica de césped sintético de Argentina, +30 años.
Están consolidados y su sitio está bien hecho (Vite + Tailwind).

Lo que hacen mejor y conviene tener presente:
- Su H1 es un argumento, no un nombre: *"Césped sintético hecho por la fábrica
  que lo instala"*.
- Tienen tres números de prueba arriba de todo.
- Listan **13 obras con nombre de cliente y ciudad**. Y acá está la lección más
  útil: **sus fotos son mediocres y no importa.** Lo que vende es el "Club
  Sarmiento - San Luis" debajo de la foto. La procedencia le gana a la calidad
  de producción.
- Ponen un calificador de una pregunta en el hero, no un formulario al final.

**No copiarlos, MEJORAR LO NUESTRO SIN DAR INDICIOS DE DISEÑO QUE TIRA COMO OUTPUT GENERICO DE IAS, hacer investigacion firme de diseños en webs de altisimo nivel y adaptar la personalidad, no solo "lo mas bueno y correcto"** No se compite contra ellos en escala ni en "somos la fábrica".
Sirven como referencia de qué tan alta está la vara y de qué convenciones del
rubro conviene respetar, no como modelo a imitar.

---

Meta final: cerrar el deploy en +92 PageSpeed sin perseguir perfección infinita, la prioridad es que funcione rapida y pueda mantener un gran diseño original.
