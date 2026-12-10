---
creado: 2026-12-10
estado: auditoría, sólo lectura (nada aplicado)
tags: [fase-4, seo, ia, perfil-de-empresa, grupo-cespad]
---

# Auditoría 3: SEO técnico, Perfil de Empresa y visibilidad en IA

Alcance: `index.html` de `rediseno-visual`, `robots.txt`, `sitemap.xml`, `vercel.json`. Marcas: **[F]** dato con fuente, **[C]** criterio propio, **[E]** especulativo. Sin datos de volumen de búsqueda (no tengo acceso a Search Console ni a Keyword Planner); no hay cifras inventadas.

## Lo que ya está bien
Canonical al dominio nuevo, `lang="es"`, un solo `h1` con marca + qué + dónde, jerarquía h1/h2/h3 limpia, OG completo con `og:image` jpg 1200x675, `robots.txt` abierto con sitemap, apex a www con 308, HSTS, fuentes propias con fallback medido, JSON-LD `ProfessionalService` con `sameAs` a Instagram. No hay `noindex` ni bloqueo a bots.

## Hallazgos por impacto

### 1. El teléfono y el contacto no están en el HTML estático (alto)
- **Dónde:** Contacto (`index.html` ~1660). `<span data-wa-display></span>` queda vacío hasta que corre `main.js`; los enlaces son `href="#"`/`#contacto`. El footer no tiene teléfono, ciudad ni mail.
- **Por qué:** un lector agente o un crawler que no ejecuta JS ve una web sin teléfono ni forma de contactar. El único teléfono legible está dentro del JSON-LD. [C] (Google renderiza JS, pero no todos los bots de IA; no hay documentación oficial que lo garantice para todos [E]).
- **Cambio:** poner el número escrito en el HTML: `<a data-wa-link href="https://api.whatsapp.com/send?phone=5491131496374" ...><span data-wa-display>+54 9 11 3149-6374</span></a>`. `main.js` lo sobrescribe igual; el número sigue viniendo de `CONFIG` para el resto. Agregar una línea de texto con la ciudad y zonas en el footer.

### 2. Coherencia de nombre, dirección y teléfono (alto) [C, apoyado en F: Google pide datos consistentes]
- Teléfono: +54 9 **11** (Buenos Aires). JSON-LD `address`: **Córdoba**. Contacto visible: "Buenos Aires y Córdoba". Meta y title: Córdoba. Tres señales distintas de dónde está el negocio.
- **Cambio:** decidir con Sebas/Marcelo una sola descripción de base (ver preguntas 1 a 3) y repetirla igual en JSON-LD, Contacto, footer, Perfil de Empresa e Instagram. Hasta que se decida, no tocar el `addressLocality`.
- Palabra "Córdoba" en el cuerpo visible aparece sólo en una línea de Contacto; el `h1` dice "toda Argentina". Para "césped sintético Córdoba" conviene una frase en texto, no sólo en title/meta. Propuesta (a validar con Marcelo, no inventa nada): en Nosotros o Contacto, "Trabajamos desde Córdoba y Buenos Aires, y llegamos a todo el país." Sin cifras ni años.

### 3. Texto oculto con palabras prohibidas y afirmaciones sin respaldo (medio-alto)
- `index.html` ~1403: bloque `hidden` "Drenaje optimizado" ("Cero pozos ni encharcamientos"). "Drenaje" está en la lista de prohibidas. Hidden no es garantía de que no se indexe ni de que un agente no lo lea.
- Stats `hidden` con "15 canchas, 5 años, 98%" de ejemplo (según `CONTEXTO_CLAUDE.md` línea 833), fichas `[Ej: Acero 3mm]`, `[Ej: Templados TÜV 12mm]`, Proyectos con `alt="[Cliente, deporte y ubicación del proyecto 1]"`, Testimonios.
- **Cambio:** sacar del HTML publicado todo lo que está oculto y es de relleno, hasta que haya datos reales. Se recupera de git. Es lo que más reduce el riesgo de que Google o un asistente cite una cifra inventada.

### 4. Falta etiqueta Twitter/X y datos de imagen en OG (medio, trivial)
- No hay `twitter:card`. Agregar:
```html
<meta name="twitter:card" content="summary_large_image" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="675" />
<meta property="og:image:alt" content="Cancha de césped sintético, Grupo CESPAD" />
```
- (`og:site_name` "Grupo CESPAD" también falta.) El `alt` del OG tiene que describir la imagen real; verificalo contra `img/og-image.jpg`.

### 5. JSON-LD: qué sobra, qué falta (medio)
Fuente: Google, datos estructurados de negocio local [F: https://developers.google.com/search/docs/appearance/structured-data/local-business]. Requeridos `name` y `address`; recomendados `geo`, `openingHoursSpecification`, `telephone`, `url`, `priceRange`. La página **no habla de áreas de servicio**.
- **Sobra o es dudoso:** `"priceRange": "$$$"` es un dato que no viene de Marcelo. Sacarlo o confirmarlo. `knowsAbout` es válido en schema.org pero no es usado por Google para nada documentado [E sobre su valor para IA; inofensivo].
- **Falta, sólo con datos reales (ver preguntas):** `openingHoursSpecification`, `geo`, `postalCode`/calle si hay local, `email`, `foundingDate`, `legalName`.
- **Se puede agregar ya, sin datos nuevos:**
  - Tipo más específico. Google recomienda el subtipo más específico y acepta arreglo [F]. Opciones reales en schema.org: `["HomeAndConstructionBusiness", "ProfessionalService"]` o `GeneralContractor`. [C] `ProfessionalService` es genérico; `GeneralContractor` o `HomeAndConstructionBusiness` describen mejor una obra. Elegir uno y no mezclar tres.
  - `areaServed` como ya está; sumar `"City": "Córdoba"` y `"City": "Buenos Aires"` es más claro que `State` + `Country` juntos. Si la base es Córdoba y obras en BA, tener `Country` es válido pero vago [C].
  - `hasOfferCatalog` con los 5 deportes + parquización como `Service` (sin precios): lista de servicios legible por máquina. [C]
  - Un bloque `WebSite` con `name` y `alternateName` (["CESPAD", "grupocespad.com"]): ayuda al nombre del sitio en resultados [F: https://developers.google.com/search/docs/appearance/site-names]. Sólo en la home; está permitido junto con el otro bloque.
  - `contactPoint` con `contactType: "customer service"`, `availableLanguage: "es"` y el mismo teléfono. [C]
  - `sameAs`: sumar Perfil de Empresa (URL del mapa) y los demás perfiles reales cuando existan; sólo URLs que existan.
- **No agregar:** `aggregateRating`/`review` (Google lo reserva a sitios que recogen reseñas de terceros y no a las propias [F, misma página]; además no hay reseñas reales cargadas). FAQPage: Google limitó los resultados enriquecidos de FAQ a sitios de gobierno y salud (según su documentación vigente de FAQPage [F: https://developers.google.com/search/docs/appearance/structured-data/faqpage]); el texto de FAQ sirve igual en la página, el marcado no rinde en Google [C].

### 6. `sitemap.xml` y `robots.txt` (medio-bajo)
- `lastmod` 2026-09-28 está viejo. Poner la fecha del último cambio real de contenido (al publicar el rediseño). Google usa `lastmod` sólo si es consistente y verificable [F: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap]; no ponerlo en "hoy" cada vez.
- `robots.txt` está bien. Para aparecer en ChatGPT hay que permitir `OAI-SearchBot` (hoy `User-agent: *` + `Allow: /` ya lo permite) [F: https://developers.openai.com/api/docs/bots]. `GPTBot` entrena modelos y se controla aparte; decisión de negocio de Marcelo, no hace falta bloquearlo. No agregar reglas por bot si no hay motivo.
- Sin página 404 propia: Vercel muestra la suya. No urge en una landing.

### 7. `vercel.json` y velocidad (medio-bajo)
- Seguridad de encabezados completa; no tocar CSP.
- **Caché:** no hay `Cache-Control` en `/fonts/*` ni `/img/*`. Vercel sirve estáticos con revalidación; las fuentes (4 woff2) y las imágenes se re-piden validando en visitas repetidas. Agregar un bloque `headers` aparte para `/fonts/(.*)` con `public, max-age=31536000, immutable` es seguro (las fuentes no cambian de contenido con el mismo nombre). Para `/img/*` con nombres que se reemplazan (por ejemplo `og-image.jpg`) conviene `max-age` corto (un día) o renombrar al cambiar. [C]; fuente del mecanismo: https://vercel.com/docs/project-configuration#headers. No afecta CLS ni LCP en primera visita; mejora repetidas. Medir contra `main` antes de aplicar.
- LCP: `<link rel="preload" as="image" href="img/aereo-tenis.webp" fetchpriority="high">` ya está. Los registros de `CONTEXTO_CLAUDE.md` marcan LCP 268-352 ms y CLS 0. No hay hallazgo.
- `main.js` y el script de Vercel Insights aparecen en `defer`; `styles.css` va por `preload` con `onload` inline (no tocar).

### 8. Alt y accesibilidad con efecto SEO (medio-bajo)
- `nosotrosfoto.webp`: `alt="Equipo de Grupo CESPAD trabajando en obra"` es falso según `CONTEXTO_CLAUDE.md` (la foto son paletas y pelotas de pádel). Un `alt` falso es información falsa para buscadores y asistentes. Cambiar a lo que se ve ("Paletas y pelotas de pádel sobre césped sintético") o poner `alt=""` si es decorativa. Mejor: sacar la foto o cambiarla por una de obra real.
- `alt="Cancha de pádel"`, `"Cancha de tenis"`: correctos pero pobres. [C] "Cancha de pádel de césped sintético verde, vista general" aporta más sin inventar. Los paneles del hero llevan `alt=""` (decorativos), bien.
- Los 5 paneles de Deportes son tabs: el contenido inactivo está en el DOM, bien para indexar. Los `<a>` "Consultar por cancha de..." tienen `href="#contacto"` con `target="_blank"`: sin JS abren la misma página en pestaña nueva. Tolerable porque JS lo corrige; vale anotarlo.

### 9. Contenido citable por IA (medio, es la palanca principal)
- Hoy el texto visible tiene pocas afirmaciones concretas que un asistente pueda citar: casi todo es "alta durabilidad", "máximo detalle". Un asistente recomienda lo que puede resumir en una frase verificable. [C]
- **Qué agregar sin inventar:** una sección corta "Qué hacemos" en texto plano con: los 5 deportes y qué instala Marcelo en cada uno (esto sólo lo sabe él; ver preguntas), si hace obra nueva o refacción de césped, en qué zonas trabaja, cómo se pide presupuesto (WhatsApp), qué se entrega. Párrafos de 2 o 3 renglones, un tema por párrafo.
- **Preguntas frecuentes reales:** las respuestas tienen que salir de Marcelo, no de nosotros: cuánto tarda una obra, qué pasa con la lluvia o el calor, qué mantenimiento lleva el césped, qué incluye el presupuesto, si viaja a otras provincias. Sin números hasta que él los dé. Se pueden armar con `<details>` accesible; es texto legible sin JS. [C]
- Fuente general: Google dice que la visibilidad en funciones de IA depende de SEO normal y de contenido único, y que no hace falta marcado ni archivos especiales [F: https://developers.google.com/search/docs/appearance/ai-features].

### 10. `llms.txt`: hoy no sirve (decisión: no hacerlo, o hacerlo sin esperar nada)
- Google: "no hace falta" y Search lo ignora [F: https://developers.google.com/search/docs/appearance/ai-features].
- Estudio de Ahrefs (mayo 2026, 137.210 sitios): 97 % de los `llms.txt` válidos no recibió ninguna visita en el mes [F: https://ahrefs.com/blog/llmstxt-study/]. John Mueller dijo en junio 2025 que ningún sistema de IA lo usa [F: https://www.seroundtable.com/google-llms-txt-39607.html]. Lo leen sobre todo agentes de programación.
- [C] Para una landing de una página no aporta. Si se quiere, son 10 líneas y no hace daño, pero no cuenta como tarea de SEO. Mejor tiempo en el Perfil de Empresa.

### 11. Enlaces internos y anclas (bajo)
- Nav y CTAs usan anclas válidas (`#nosotros`, `#deportes`, `#parquizacion`, `#contacto`). Los links ocultos de `#insumos` y `#proyectos` siguen en el nav con `hidden`; sin efecto.
- Sólo hay una URL indexable. Para crecer en búsquedas ("cancha de pádel precio", "césped sintético Córdoba") una landing con todo en una URL compite mal contra páginas dedicadas. [C] Cuando haya contenido real, páginas por deporte (`/canchas-de-padel`) rinden más que tabs. Es una decisión de arquitectura para el plan de fase 4; no se hace sin fotos y textos reales. Los tabs no tienen URL ni hash por deporte; un `#padel` compartible ayudaría aunque Google no indexe fragmentos [F: Google ignora fragmentos].

## Perfil de Empresa de Google: checklist para Marcelo y Sebas
Fuente general: https://support.google.com/business/answer/3038177 (editar perfil) y https://support.google.com/business/answer/7091 (ranking local: relevancia, distancia, prominencia; no se puede pagar por posición) [F].
1. **Titularidad:** crearlo con la cuenta de la empresa o la de Marcelo; Sebas como administrador. [F/C]
2. **Tipo de perfil:** si no hay local abierto al público, **negocio con área de servicio**: se oculta la dirección y se define el área. Un perfil por base. El área no debería pasar de unas 2 horas de manejo desde la base, "con excepciones" [F: https://support.google.com/business/answer/3038177]. Esto choca con "toda Argentina": el perfil de Córdoba cubre Córdoba y alrededores; las obras en Buenos Aires no se resuelven con un solo perfil salvo que haya base allá (pregunta 2).
3. **Nombre:** exactamente "Grupo CESPAD", igual que la señalética y la web. Sin palabras clave agregadas [F: guía de representación del negocio, https://support.google.com/business/answer/3039617].
4. **Categoría principal:** la que mejor describa el trabajo principal (la primera categoría es la principal; se pueden sumar hasta 9 más; no usarlas como palabras clave) [F]. [C] Revisar en el selector real de Google cuáles existen en español de Argentina; mi propuesta a probar: principal "Contratista de canchas deportivas" (o la equivalente que ofrezca el selector), secundarias "Paisajista" y "Proveedor de césped artificial" si aplican. No las doy como definitivas porque el catálogo cambia por país.
5. **Descripción:** hasta 750 caracteres, sobre el negocio, sin promociones ni precios ni URL [F]. Reusar el texto de la web para que coincida.
6. **Teléfono y WhatsApp:** el mismo +54 9 11 3149-6374; el enlace de chat por WhatsApp está disponible en algunas regiones [F]. Sitio web: `https://www.grupocespad.com/`. Instagram: `instagram.com/grupocespad` (una red por plataforma).
7. **Horarios:** los que Marcelo confirme (pregunta 4). Sin horarios el perfil rinde menos [F: ranking local].
8. **Fotos y videos:** obras reales terminadas (cancha entera, detalle de líneas, perímetro, iluminación), idealmente con la ciudad o el cliente en la descripción cuando haya permiso. Nada de fotos de banco. Subir de a pocas, seguido. [F: agregar fotos mejora el perfil; el tipo y la cantidad ideales son C]
9. **Servicios / productos:** cargar cada servicio (Cancha de pádel, tenis, fútbol, rugby, hockey, parquización) con descripción corta y sin precio inventado [F: el campo "servicios" existe en el perfil].
10. **Reseñas:** pedirles a clientes reales que dejen la suya (pasarles el enlace corto del perfil); responder todas. Nunca comprarlas ni escribirlas [F: prominencia incluye cantidad y calidad de reseñas]. 
11. **Publicaciones:** una obra por semana o quincena, con foto real (el feed de novedades del perfil). [C] Es más fácil sostener 1 por mes que 4 que se abandonan.
12. **Consistencia:** copiar los mismos datos en Instagram (bio, ciudad, teléfono, enlace) y en directorios gratuitos que usen los clientes en Argentina; verificar cuáles existen antes (pregunta 6). [C]
13. **Verificación:** hacerla apenas se cree; sin verificar no aparece.

## Visibilidad en asistentes de IA: qué es dato y qué criterio
- **Dato [F]:** ChatGPT busca con `OAI-SearchBot`; si el sitio lo permite, puede aparecer. Google dice que su IA sigue las reglas del SEO, sin marcado especial. Ninguna fuente oficial garantiza que el JSON-LD ni `llms.txt` influyan en la recomendación de Gemini, ChatGPT, Claude o Perplexity.
- **Criterio [C]:** los asistentes recomiendan negocios locales a partir de lo que hay en la web abierta y en mapas: Perfil de Empresa con reseñas, menciones en directorios, el sitio, Instagram. Lo más probable es que el peso grande esté en tener perfil completo, reseñas reales y texto claro en la web que repita los mismos datos. [E] No hay estudio con cifras que pueda citar para esto en un negocio local argentino.
- Lo que más ayuda y es medible: aparecer en el mapa, tener reseñas, y que cada dato (nombre, teléfono, zona, servicios) diga lo mismo en todos lados. Probar a mano cada mes preguntando a ChatGPT, Gemini, Perplexity y Claude "quién instala canchas de pádel en Córdoba" y anotar si aparece Grupo CESPAD y qué dicen.

## Palabras clave
Sin datos de volumen: no puedo medirlas desde acá. Para tenerlas: Search Console (consultas reales, después de unas semanas) y Google Keyword Planner (gratis con cuenta de Ads). Formas de búsqueda que la gente usa en Argentina, a validar con esas herramientas [E]:
- Intención de compra con precio: "cancha de pádel precio", "cuánto cuesta una cancha de pádel", "costo cancha de fútbol 5 césped sintético".
- Servicio + ciudad: "césped sintético Córdoba", "instalación de césped sintético Córdoba", "canchas de pádel en Córdoba", "parquización Córdoba".
- Hogar: "césped sintético para jardín", "césped sintético para patio", "césped sintético para mascotas".
- Atención: el sitio no publica precios. Quien busca "precio" aterriza sin respuesta. [C] Una sección honesta "De qué depende el precio de una cancha" (superficie, tipo de cerramiento, iluminación, base, zona), sin cifras, responde la búsqueda y empuja al WhatsApp. Cifras sólo si Marcelo las da.
- "Sintético" y "artificial" se usan en forma indistinta; mantener "césped sintético" como término principal y "césped artificial" una vez en texto. [C]

## Preguntas para Sebas (datos que faltan; no se inventan)
1. ¿Hay un local, depósito u oficina que atienda gente, o es negocio sin local? (define si el perfil oculta la dirección).
2. ¿Dónde está la base real de Marcelo: Córdoba o Buenos Aires? El teléfono es 11 y la web dice Córdoba. ¿Hay base en las dos?
3. ¿Cuáles son las zonas de obra reales (ciudades o provincias)? Para `areaServed` y el área del perfil.
4. Horarios de atención y días.
5. Años de trayectoria o fecha de inicio, y razón social/CUIT si se quiere mostrar (`foundingDate`, `legalName`). `CONTEXTO_CLAUDE.md` línea ~1051 menciona "primera fábrica, +30 años" como dato de otra empresa: confirmar si aplica a CESPAD antes de usarlo, porque hoy no figura en la web.
6. ¿Existe ya un perfil de Google, Facebook, MercadoLibre, directorios o páginas amarillas con el nombre CESPAD o "marceloferna"? Hay que unificarlos o reclamarlos.
7. Mail de contacto (`contacto@grupocespad.com` según el plan).
8. Qué deportes instalan hoy de verdad y cuáles no, y si venden sólo con instalación o también insumos.
9. Tiempos de obra, mantenimiento y qué incluye un presupuesto, para las preguntas frecuentes (con sus palabras).
10. Obras con permiso de mostrar: cliente, ciudad, deporte, fecha, para fotos, `alt` y publicaciones.
11. ¿Se confirma `priceRange`? Si no, se saca.

## Tareas fuera del código (orden de impacto)
1. Crear y verificar el Perfil de Empresa con el checklist de arriba.
2. Search Console: confirmar sitemap "Correcto", agregar a Marcelo como propietario, pedir indexación de la home después de publicar el rediseño y revisar "Consultas" a las 4 semanas.
3. Pedir reseñas a los clientes reales anteriores, con el enlace corto del perfil.
4. Pasar el link `grupocespad.com` a la bio de Instagram y alinear nombre, ciudad y teléfono; sumar publicaciones con obras reales.
5. Medir los clics a WhatsApp (único objetivo del sitio); hoy sólo se cuentan visitas.
6. Mail `@grupocespad.com`.
7. Prueba mensual de preguntas a los asistentes de IA y registro de resultados.

## Fuentes
- Google, negocio local (datos estructurados): https://developers.google.com/search/docs/appearance/structured-data/local-business
- Google, funciones de IA en Search: https://developers.google.com/search/docs/appearance/ai-features
- Google, nombre del sitio: https://developers.google.com/search/docs/appearance/site-names
- Google, FAQPage: https://developers.google.com/search/docs/appearance/structured-data/faqpage
- Google, sitemaps: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Ayuda del Perfil de Empresa: https://support.google.com/business/answer/3038177 , https://support.google.com/business/answer/7091 , https://support.google.com/business/answer/3039617
- OpenAI, bots: https://developers.openai.com/api/docs/bots
- Ahrefs, llms.txt: https://ahrefs.com/blog/llmstxt-study/ ; Search Engine Roundtable: https://www.seroundtable.com/google-llms-txt-39607.html
- Vercel, encabezados: https://vercel.com/docs/project-configuration#headers

Nota de verificación: las páginas de FAQPage, sitemaps y Vercel no las abrí en esta pasada (las cito por conocimiento previo, [E] hasta chequear); el resto sí fue leído.
