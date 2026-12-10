---
creado: 2026-12-10
estado: v3, con las respuestas de Sebas (DECISIONES §2.16)
tags: [fase-4, plan, grupo-cespad]
---

# Plan de la fase 4: firma, verdad, recorrido y sistema

> **v3 (respuestas de Sebas, DECISIONES §2.16) manda sobre lo de abajo:**
> no se borra contenido oculto (A3 sale); la Comparativa es un versus
> disruptivo con su copy actual y la repetición queda (D2–D4 cambian); el
> marquee se queda y se rediseña como cinta premium (D6 cambia); el
> formulario no se toca; S1 es la cancha que se dibuja en el fondo al elegir
> el deporte; base Córdoba con obras en todo el país, sin local; fotos
> ilustrativas, sin sincericidio (las preguntas de fotos y de respaldo de
> afirmaciones salen). A futuro: embudo con panel de admin para Marcelo.

Sale de `BRIEF.md`, las cuatro auditorías (`auditoria/`, citadas [A1]…[A4]) y
la crítica independiente (`CRITICA.md`, [K]). La v1 era casi toda corrección
(27 de 30 ítems) y no construía lo que hace distinto a CESPAD [K §1]. Esta
versión suma un bloque de firma, cambia la forma de la Comparativa y ordena el
trabajo para no hacerlo dos veces.

## 0. Criterio de éxito
- **Se reconoce en tres segundos** por lo que nadie del rubro hace: el color de
  la cancha como decisión, la cancha dibujada a escala real y el mismo nivel del
  club a la casa [A1 §3]. En lo que revisó [A1], ninguno de los tres
  competidores trabaja el color ni dibuja la cancha.
- **Cero slop:** ningún recurso de plantilla sin función; ninguna frase que no
  se pueda respaldar.
- **Verdad:** nada en el HTML, visible u oculto, que Marcelo no confirme.
- **Escala:** sumar un deporte, una obra o una sección siguiendo una receta
  escrita, con un verificador que frena la deuda nueva.
- **Se mide:** clics a WhatsApp, CLS 0, LCP ≤ `main`, 60 fps, WCAG 2.2 AA.

## 1. Orden de trabajo
**A → C1–C4 → S (firma) y decisión de B7 → D sobre el sistema → C5–C6 en lo
que quede → resto de B.** Así la Comparativa nueva nace en tokens y con la
escala tipográfica final, y no se limpia CSS que después se tira [K §5.1].

## 2. Bloques

### A · Verdad, contacto y medición (casi invisible; primero)
| # | Qué | Origen |
|---|---|---|
| A1 | Número y links de WhatsApp escritos en el HTML; `main.js` los sigue completando desde `CONFIG`. Prueba del formulario hasta `api.whatsapp.com` | A3 §1 |
| A2 | Alt de Nosotros con lo que se ve; alt de Deportes que cambia con el color | A2 #2–3 |
| A3 | Sacar del HTML publicado lo oculto de relleno ("Drenaje", "Homologación", stats y fichas de ejemplo, alts `[Cliente…]`); guardarlo en `docs/plantillas/`. Proyectos sigue en pausa | A3 §3 |
| A4 | `aria` (Comparativa sin "premium", `role="group"`, nombres duplicados, "Ir a Nosotros") | A2 #13 |
| A5 | Meta: `twitter:card`, `og:image:*`, `og:site_name`, `color-scheme: dark`, `translate="no"` en la marca | A3 §4 |
| A6 | JSON-LD con lo confirmado: `WebSite`, subtipo de obra, `contactPoint`. `hasOfferCatalog` y `priceRange` esperan las respuestas de Sebas | A3 §5, K §6.2 |
| A7 | `Cache-Control` inmutable en `/fonts/`; `lastmod` real al publicar | A3 §6–7 |
| A8 | **Medir clics a WhatsApp** (evento propio sin script inline, respetando la CSP; verificar qué permite el plan de Vercel) | K §6.5 |
| A9 | "Respuestas en menos de 24hs": sale o se corrige con el plazo que confirme Marcelo | A2 #15 |

### C1–C4 · Sistema base (invisible: capturas idénticas)
| # | Qué | Origen |
|---|---|---|
| C1 | `verificar.py` lee todos los `:root` y el CSS crítico; docs del sistema al día | A4 §2A |
| C2 | Trinquete: `base.json` y `--estricto` que falla si suben los valores sueltos. Reemplaza la migración total de `rgba` | A4 §5, K §7.2 |
| C3 | Tokens de rol que se van a usar en S y D: `--color-ink`, `--scrim-*`, `--lh-*`, duraciones con nombre | A4 §4 |
| C4 | Campo de césped como superficie del sistema (`--cesped-*`, una sola mezcla) y **línea de cancha como ilustración del sistema** (componente con sus medidas) | A4 §2C, K §3.3 |

### S · Firma (visible; se muestra antes que el resto de D)
| # | Qué | Origen |
|---|---|---|
| S1 | **Cancha dibujada por deporte:** en cada panel de Deportes, el dibujo de su cancha con la pintura lisa de `img/linea/` y medidas reglamentarias **con link a la federación** (sólo las verificadas) | K §1.1, A1 §3.2 |
| S2 | **El nombre del deporte como momento display** sobre su campo de color; protegido de la escala B7 | K §1.1, §2.3 |
| S3 | Pasada corta de referentes de fichas técnicas dibujadas (superficies deportivas, estudios de obra) antes de maquetar S1 | K §1.3 |

### B7 · Escala tipográfica (decisión antes de D)
Meta: **ningún tamaño fuera de un token**, no "5 tamaños". Cuatro fijos (chico
14, cuerpo 17 con 1,5, bajada 18–20, título de pieza 24–28), tres fluidos con
nombre (título de sección, display, `--display-deporte`). Commit propio, con
`todo.py` completo y el h1 del hero verificado en 375 [A2, K §2.3, §5.3].

### D · Recorrido y forma (visible; lo maqueta un agente fuerte con taste-skill)
| # | Qué | Origen |
|---|---|---|
| D1 | **Orden:** hero, nosotros, deportes, parquización, por qué elegirnos, proceso, **comparativa**, cierre, contacto | A1 §2 |
| D2 | **Comparativa como "planilla de obra":** "Antes de firmar, preguntá esto". Cuatro filas numeradas, la pregunta grande y la respuesta de CESPAD debajo, sin ✕ ni ✓, raya de tiza entre filas, campo verde a sangre. Contesta el precio sin acusar a nadie. Se maqueta junto al versus para comparar | K §2.1 |
| D3 | **Cada respuesta de CESPAD la confirma Marcelo** ("dimensionadas por ingeniería", "LED calculada", etc.); lo que no confirme, se va | K §6.1 |
| D4 | Frases repetidas: decidir dónde queda "Equipos técnicos capacitados" (Por qué o Comparativa) y reescribir Proceso 1 y 4 [COPY] | A1 §2, K §3.1 |
| D5 | **Sólo si Sebas quiere verlo:** Por qué y Proceso con alto natural en vez de pantalla completa, al lado de hoy | K §1.2 |
| D6 | Marquee fuera (repite el hero) | A1 §5 |
| D7 | Bajada de Deportes como argumento, no instrucción [COPY] | A2 |
Proceso no cambia de forma (los "pasos que crecen" son el patrón por defecto de
los generadores): sólo B4 y el copy de D4 [K §2.2].

### C5–C6 · Limpieza sobre lo que sobrevive (invisible)
C5 quitar el vidrio apagado; C6 `.card` / `.t-card` empezando por Por qué
elegirnos, con capturas idénticas en reposo, al pasar y al clickear [A4, K §3.2].

### B · Píxel y accesibilidad restante
B1 foco en colores de césped y radio con flechas; B2 interlineado de títulos de
pieza y `&nbsp;` en cortes feos; B3 medida de lectura en Nosotros y Contacto;
B4 Proceso en 2×2 entre 600 y 899; B5 áreas táctiles de 44 px; B6 el WhatsApp
flotante no tapa tabs ni colores [A2].

### C8 · Receta escrita (cierra la fase)
`componentes.md` con: **cuatro formas de sección** con nombre (centrada, eje a
un lado, a sangre con foto, campo de color) y la regla "dos seguidas no repiten
forma" (si es barato, `verificar.py` la chequea con `data-forma`); **los 6
lugares para sumar un deporte** (tab, panel, colores, campo, JSON-LD, Perfil de
Empresa); **ficha de obra** con campos obligatorios (cliente con permiso,
ciudad, deporte, fecha, foto propia, alt) y su tarjeta lista, oculta [K §4].

### E · Contenido real (Marcelo; nada se inventa)
Respuestas a las preguntas del §4; después: línea visible de base y zonas, "De
qué depende el precio de una cancha" sin cifras, preguntas frecuentes en
`<details>`, un dato concreto por tarjeta de Por qué, entrada para arquitectas.

### F · Fuera del código
Perfil de Empresa de Google (checklist en [A3]), reseñas reales, Search Console,
link en Instagram, mail `@grupocespad.com`, prueba mensual en asistentes de IA.

## 3. Lo que no se hace
`llms.txt`, marcado `FAQPage`, `aggregateRating` [A3]; fusionar Por qué
elegirnos (decisión de Sebas, sin regla con fuente en contra); unificar cortes
de pantalla (no puede dar capturas idénticas) [K §5.2]; Proceso con pasos que
crecen [K §2.2]; migrar todos los `rgba` (alcanza con el trinquete) [K §7.2];
build, Stylelint, `@layer`; páginas por deporte sin contenido real [A3 §11].

## 4. Lo que necesita Sebas
**Decisiones (con capturas cuando toque):**
1. Cancha dibujada en cada deporte (S1), o sólo en el cierre.
2. Comparativa: planilla "Antes de firmar, preguntá esto" o versus (D2).
3. "Equipos técnicos capacitados": en Por qué (la insignia) o en la Comparativa (D4).
4. ¿Ver Por qué y Proceso con alto natural? (D5)
5. Marquee fuera (D6).
6. Formulario con 2 campos obligatorios en vez de 4: mejora de conversión según
   [A1 §1, §4], pero el formulario lo elegiste vos y no se toca sin tu sí.
**Datos de Marcelo:** base real (Córdoba o Buenos Aires), zonas de obra, local o
no, horarios, años, mail, qué deportes hace hoy, plazos, obras con permiso,
`priceRange`, perfiles existentes, qué afirmaciones de la Comparativa respalda.
**Fotos:** cuáles son propias (pádel con logo WPT, patio de parquización, Nosotros).
