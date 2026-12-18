---
creado: 2026-12-10
estado: vivo
tags: [fase-4, brief, auditoria, grupo-cespad]
---

# Brief para la auditoría y el plan de la fase 4

Lo leen todos los agentes antes de trabajar. Si algo choca con el repo, gana el repo.

## A dónde quiere llegar Sebas con CESPAD
1. **Ganarle a la competencia en lo visual y en claridad**, sin parecer hecho por
   IA (nada de "slop": recursos de plantilla, frases de relleno, adornos sin función).
2. **Marcar terreno para escalar**: que sumar una sección, una obra o un deporte
   no obligue a rediseñar. El sistema de diseño (`design-system/`) puede
   evolucionar; lo que no se negocia es la calidad y la coherencia.
3. **Estándar de diseñador profesional**, con fuentes reales (manuales y guías
   de referencia, sitios y landings que funcionan), nunca números inventados.
   Si una cifra no tiene fuente, se dice que es criterio propio.
4. **Pixel perfect y legible**: posición y largo de títulos y bajadas, alturas,
   márgenes, gaps, saltos de línea, visibilidad, ergonomía visual, textos
   alternativos.
5. **SEO y visibilidad en IA**: buscadores, Perfil de Empresa de Google,
   lectores agentes y recomendaciones de asistentes de IA, con el contexto del
   negocio al día y sin inventar datos.

## El negocio (resumen)
- Grupo CESPAD instala canchas de césped sintético (pádel, tenis, fútbol, rugby,
  hockey) y hace parquización. Córdoba, con obras en Buenos Aires. Empresa de
  Marcelo; la web la hace Sebas.
- Única conversión: el clic a WhatsApp `5491131496374`.
- Perfiles: dueño de complejo (ticket más alto), familia con jardín,
  arquitecta o paisajista.
- Competencia de referencia: Atlantis Sport (atlantissport.com.ar).
  `CONTEXTO_CLAUDE.md` §12 dice qué hacen mejor. Consigna: mejorar lo nuestro,
  no copiarlos.
- Pendientes fuera del código ya identificados: `CONTEXTO_CLAUDE.md` §"Después
  del dominio" (Perfil de Empresa, Search Console, medir clics a WhatsApp, etc.).

## Estado del sitio (rama `rediseno-visual`)
- Leé `docs/CONTEXTO-ACTUAL.md` y `docs/DECISIONES.md` (qué se eligió y qué se
  descartó, con números). No propongas de nuevo algo descartado sin decir por qué
  ahora sería distinto.
- Orden de secciones: hero, marquee, nosotros, deportes, parquización, por qué
  elegirnos, comparativa, proceso, cierre (azul con área de cancha), contacto,
  footer. Proyectos, insumos y testimonios están ocultos (esperan fotos y datos
  reales; Proyectos queda en pausa por decisión de Sebas).

## Lo que Sebas ya dijo de esta etapa
- **Por qué elegirnos le gusta como está**: es "la insignia de calidad". En
  compu, horizontal, "se ve espectacular"; en celu la columna larga de 3 cuadros
  también le gusta. Le encantan los íconos SVG, los textos y los efectos al
  pasar y clickear. **No fusionarla** salvo que el plan lo justifique con
  estándares profesionales.
- **La Comparativa pasa desapercibida**: hay que pensar su forma y su orden.
- Diagnóstico ya hecho (maquetas en `docs/fase-4/`): de Parquización a Proceso
  hay 4 secciones seguidas con la misma forma (tarjeta oscura centrada); hay
  frases repetidas ("Equipos técnicos capacitados" en Por qué, Comparativa y
  Proceso; "sin cargo" en Por qué y Proceso 1; "postventa" en Comparativa y
  Proceso 4).
- Le gustan: el cierre azul con el área de cancha, Deportes que cambia de color
  con el césped elegido, la tipografía B, el botón lima con fibra.

## Reglas que no se rompen
- No inventar datos, obras, clientes, testimonios, cifras ni reseñas.
- Palabras prohibidas en el sitio: garantía, especialistas, homologación,
  drenaje, equipo propio / cuadrilla propia / sin tercerizar, "visitamos el lugar".
- No tocar el `onload` inline ni los hashes de la CSP (`vercel.json`); no
  recolorear el logo.
- Velocidad: PageSpeed 90+ y CLS < 0,1. Se mide con `herramientas/medir/`.
- Español rioplatense, definiciones directas (nada de "no es X, es Y").

## Herramientas
- `python herramientas/medir/todo.py` (métricas, pruebas, layout, capturas;
  README en esa carpeta). `capturas.py` acepta `--css`, `--js`, `--estado`.
- Skills del proyecto en `.claude/skills/` (ponytail, web-design-guidelines) y
  las del entorno (taste-skill / design-taste-frontend, mirada-cliente,
  web-review, accessibility-review, seo-audit, seo-ai-visibility, design-system).
