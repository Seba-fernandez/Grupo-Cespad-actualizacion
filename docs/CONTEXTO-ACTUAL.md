---
creado: 2026-12-09
actualizado: 2026-12-10
estado: vivo
tags: [contexto, resumen, grupo-cespad]
---

# Grupo CESPAD — contexto actual en una página

Resumen para retomar rápido. La versión completa es `CONTEXTO_CLAUDE.md` en la
raíz del repo; las decisiones con números, `docs/DECISIONES.md`; el plan por
fases, `docs/PLAN-IDENTIDAD.md`. Si algo de acá choca con el repo, gana el repo.

## Negocio y objetivo
- Canchas de césped sintético (pádel, tenis, fútbol, rugby, hockey) y
  parquización. Empresa de Marcelo, papá de Sebas. Córdoba, con obras en Buenos
  Aires. Sebas hace la web.
- La única conversión es el clic a WhatsApp `5491131496374` (vive en `CONFIG`
  de `main.js`). No volver al número viejo de Córdoba (351).
- Perfiles: dueño de complejo, familia con jardín, arquitecta/paisajista.

## Dónde vive
- Repo `Seba-fernandez/Grupo-Cespad-actualizacion`. Publicado: `main` en
  https://www.grupocespad.com/ (Vercel, DNS en Cloudflare).
- Trabajo actual: rama **`rediseno-visual`** (bloques 12 a 18b). Claude sube a
  esa rama; el merge a `main` lo decide Sebas.
- Ramas viejas para que Sebas borre en GitHub: `bloque-12/13/14`,
  `ccr-fd170781-pkkidn`, `vercelignore-notas` (todo lo útil ya está en
  `rediseno-visual`; la sesión de Claude no puede borrar ramas remotas).
- El Proyecto de Claude sincroniza `main` desde GitHub. Lo de la rama llega
  cuando se mergea; mientras tanto, estos documentos de `notas-internas/` son
  la versión vigente.

## Stack
- HTML + CSS + JS vanilla, sin build. `index.html` (con CSS crítico inline que
  duplica a propósito header y hero), `styles.css` diferido, `main.js` en IIFEs,
  `cancha-viva.js` (WebGL de la franja de cierre, carga diferida).
- Fuentes propias en `fonts/` (OFL): Sofia Sans Extra Condensed itálica
  (títulos, menú), Sofia Sans (texto), Tourney (botones de deportes), Anybody
  ancha (cifras cortas). Respaldos con medidas ajustadas: CLS 0.
- `vercel.json`: CSP estricta. El único `onload` inline (carga de
  `styles.css`) va por hash: si se cambia su texto, hay que recalcular el hash.
- `.vercelignore`: notas, `docs/`, `design-system/` y originales no se publican.
- `design-system/` es la fuente de verdad de tokens; `python
  design-system/verificar.py` compara contra `styles.css`.

## Identidad hoy (rama `rediseno-visual`)
- Fondo verde noche `#0e1410`, superficies `#141b16` / `#1b231d`, texto tiza
  `#ebebe5`, texto suave `#b9bcae`.
- Lima `#c8f135` sólo para acción y lo elegido: botones, raya del tab activo,
  aro del color de césped, columna recomendada, links, asteriscos.
- Botón principal: rectángulo de 4 px, lima con fibra de césped (capa
  `::before`, soft-light 60 %, 240 px); la fibra se corre al pasar el mouse.
- Deportes en celu y tablet: colores de césped dentro de la foto, pastilla al
  55 %, círculos de 32 px con área táctil de 44 px; foto de alto fijo, botón
  siempre en el mismo lugar.
- Cancha viva (WebGL) sólo en "Tu cancha, lista para jugar"; se mueve 6 s y se
  queda quieta. Esa franja va en azul pádel pleno, con el área de una cancha
  de fútbol pintada arriba (medidas reales).
- Deportes: verde de siempre; al elegir Azul, Rojo, Terracota o Negro el
  fondo toma ese color con textura de césped real.
- Medición: `python herramientas/medir/todo.py`.

## Elegido por Sebas: no tocar sin preguntar
Tipografía B; botón lima con fibra de césped; colores de césped dentro de la
foto en celu y tablet; hero de 5 paneles; deep-link hero → tab; selector de
colores que cambia la foto; formulario que arma el WhatsApp; copy de la
Comparativa (referencia de tono).

## Lo que sigue
1. **Fase 2, hecha** (bloques 17, 18 y 18b): sin cejas, sin vidrio, sin
   sombras de reposo, Proceso 1–4, etiquetas en letra de lectura, WhatsApp que
   se corre para no tapar, sombra del hero mínima. Los 2 FAIL que quedan están
   explicados en `DECISIONES.md` §2.11.
2. **Fase 3, hecha:** cierre azul con el área de una cancha dibujada arriba,
   Deportes que sigue al césped elegido (`DECISIONES.md` §2.13 y §2.14). La
   línea como marco de fotos se probó y se descartó.
3. Fase 4: Por qué elegirnos sin tarjetas, Proceso con pasos que crecen.
4. Fase 5: fotos reales de obra (brief en `PLAN-IDENTIDAD.md` §3.6).

Colores de campo: los del catálogo cargado en la web (`img/pastos/`),
confirmado por Sebas el 2026-12-10.

## Cómo trabajar con Sebas
- Español rioplatense. Explicar con definiciones directas: nada de "no es X,
  es Y".
- Mostrar opciones con imágenes y que él elija. Cambios que se noten. Capturas
  fijas; videos sólo si los pide.
- Una variable por vez. Medir cada bloque contra `main`: CLS, LCP, fps,
  formulario hasta WhatsApp, tabs con teclado, "reducir movimiento", sin
  desborde de 375 a 1440 px.
- Un commit por paso en `rediseno-visual`, documentado en el mismo commit.
- No inventar datos ni pruebas (obras, años, clientes, testimonios).
- Palabras prohibidas en el sitio: garantía, especialistas, homologación,
  drenaje, equipo propio / cuadrilla propia / sin tercerizar, "visitamos el
  lugar".
- No tocar el `onload` inline ni los hashes del CSP; no recolorear el logo.

## Métricas (2026-12-10, `herramientas/medir/`, servidor local)
| | `main` | `rediseno-visual` |
|---|---|---|
| CLS compu | 0,061 | 0 |
| LCP celu / compu (mediana) | 304 / 340 ms | 312 / 276 ms |
| fps al scrollear | 60 | 60 |
| fps al cambiar de color en Deportes (compu) | 17,5 | 59,5 |
| Inspector taste-skill | 12 FAIL | 2 FAIL |
