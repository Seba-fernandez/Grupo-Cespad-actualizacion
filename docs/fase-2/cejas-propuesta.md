---
creado: 2026-12-09
actualizado: 2026-12-09
estado: propuesta (falta que Sebas elija)
tags: [fase-2, cejas, copy, ux, grupo-cespad]
---

# Fase 2 · Qué hacemos con las cejas

Rama `rediseno-visual`. Esta propuesta no toca el sitio: sólo dice qué texto va
dónde. La pregunta de Sebas fue: "¿Tenés alternativa de dónde colocar la info o
el storytelling de los textitos de arriba de los títulos? ¿O simplemente los
sacás?"

**Respuesta corta:** de las 8 cejas, 5 no dicen nada que la página no diga ya y
se van sin reemplazo. 2 dicen algo útil ("Deporte por deporte" y "También en tu
casa") y esa información pasa al título. 1, la del hero, es la palabra clave del
H1 y se queda como frase normal debajo de la marca, ya no como etiqueta.

Medido con el navegador (Chrome, estilos calculados) sobre `index.html` de la
rama, en 375, 390, 820 y 1440 px.

---

## 1. Inventario de cejas visibles

Son 8, y coincide con el conteo del plan: 7 `.section-eyebrow` visibles más el
`.hero-kicker`. Las tres que están en secciones con `hidden` van aparte, en el
punto 7.

| # | Sección | Selector | Texto exacto | Título que acompaña | Bajada que sigue | Qué aporta |
|---|---|---|---|---|---|---|
| 1 | Hero | `.hero-kicker` dentro de `h1.hero-title` en `#hero` | Canchas de césped sintético en toda Argentina | Grupo CESPAD (`.hero-brand`) | Del club profesional, al patio de tu casa. Pádel, tenis, fútbol, rugby y hockey. | **Dato nuevo.** Es lo que vende la empresa y dónde. Es la palabra clave del H1 para buscadores. No se puede perder |
| 2 | Nosotros | `#nosotros .section-eyebrow` | Nuestra historia | El detalle es lo que dura. | En Grupo CESPAD hacemos canchas deportivas de alto nivel y proyectos de parquización que perduran en el tiempo... | **Nada.** El texto de abajo no cuenta una historia (no hay años ni hitos), así que la ceja promete algo que no está. El menú ya dice "Nosotros" |
| 3 | Deportes | `#deportes .section-eyebrow` | Deporte por deporte | Cada uno pide una cancha distinta | Seleccioná tu deporte de interés y conocé los detalles de cada uno. | **Orientación necesaria.** "Cada uno" no tiene a qué referirse sin la ceja: el "uno" es el deporte. Texto cerrado |
| 4 | Parquización | `#parquizacion .section-eyebrow` | También en tu casa | Parquización con el mismo césped de los clubes | La misma superficie que pisan los clubes, adaptada a la escala de tu casa. | **Orientación.** Dice para quién es (el hogar) y que es una segunda línea. Lo de "casa" ya está en la bajada; lo de "también" no |
| 5 | Por qué elegirnos | `section.por-que .section-eyebrow` (sin id) | Nuestro diferencial | Por qué elegirnos | No tiene bajada | **Nada.** Dice lo mismo que el título con una palabra más rebuscada |
| 6 | Comparativa | `section.comparativa .section-eyebrow` (sin id) | La diferencia se nota | Cancha estándar vs cancha CESPAD | El precio inicial no siempre refleja el costo real. Comparalo con lo que recibís cuando trabajás con nosotros. | **Nada.** El título ya dice "vs" y la bajada argumenta mejor. La frase es afirmación sin dato |
| 7 | Proceso | `section.proceso .section-eyebrow` (sin id) | Cómo trabajamos | De la consulta al primer partido | No tiene bajada (sigue una lista de 4 pasos) | **Orientación mínima.** El título ya se lee como recorrido y la lista numerada lo confirma |
| 8 | Contacto | `#contacto .section-eyebrow` | Hablemos | Pedí tu presupuesto sin cargo | Completá el formulario y te respondemos por WhatsApp, con una propuesta concreta para tu proyecto. | **Nada.** El título ya es la invitación |

Ancho real de los títulos hoy (`.section-title` y `.section-title--sm`): a 390 px
entran unos 27 caracteres por renglón en los títulos grandes (36 px) y unos 32 en
los chicos (30,4 px). La cifra de 18 del encargo es el piso prudente; todos los
títulos de esta propuesta cumplen también con 18.

---

## 2. Estrategia A · Fundir y sacar

La ceja desaparece. Lo que aportaba pasa al título o a la bajada. Lo que no
aportaba se va sin reemplazo. No se agrega ningún elemento nuevo.

### Texto final, sección por sección

**1. Hero** (idéntico en A y en B, porque es la palabra clave del H1)

- Se mantiene el texto exacto: `Canchas de césped sintético en toda Argentina`.
- Deja de ser etiqueta: minúscula normal, sin espaciado entre letras, Sofia Sans
  500, `clamp(1.125rem, 2.4vw, 1.5rem)`, color tinta.
- Pasa a ir **debajo** de la marca, no arriba. Arriba seguiría leyéndose como
  ceja aunque cambie el formato. En el HTML, `.hero-brand` va primero dentro del
  `h1` y `.hero-kicker` después.
- La bajada (`.hero-subtitle`) queda tal cual.
- Medido: a 375 y 390 px ocupa 2 renglones; a 1440 px, 1. Suma unos 24 px de alto
  en celu respecto de hoy: revisar que el hero siga entrando en `100svh`.

**2. Nosotros**

- Ceja: se va. Sin reemplazo.
- Título: `El detalle es lo que dura.` (sin cambios)
- Bajada: sin cambios.

**3. Deportes** (necesita OK explícito de Sebas: es texto cerrado)

- Ceja `Deporte por deporte`: se va.
- Título: **`Cada deporte pide una cancha distinta`** (antes: "Cada uno pide una
  cancha distinta"). Cambia una palabra, "uno" por "deporte", y así el título se
  entiende solo. La sustancia cerrada se conserva: deporte por deporte, cada uno
  con su cancha.
- Bajada, con las dos negritas cerradas: `**Seleccioná tu deporte** de interés y conocé los **detalles de cada uno**.` (sin cambios)
- No se enumeran los cinco deportes en el H2, como pide el contexto.

**4. Parquización**

- Ceja `También en tu casa`: se va.
- Título: **`Parquización para tu casa`** (antes: "Parquización con el mismo césped
  de los clubes"). Lo que decía la ceja ahora está en el título.
- Bajada: **`La misma superficie que pisan los clubes, adaptada a la escala de cada espacio.`**
  (antes: "...adaptada a la escala de tu casa"). Se cambia el final para que
  "casa" no aparezca dos veces seguidas.
- Lista de abajo sin cambios: "Verde todo el año, sin riego ni cortes", "Apto para
  chicos y mascotas", "Jardines, quinchos, terrazas, bares y locales".

**5. Por qué elegirnos**

- Ceja `Nuestro diferencial`: se va. Sin reemplazo.
- Título `Por qué elegirnos`: sin cambios. No tiene bajada y no se le agrega.

**6. Comparativa**

- Ceja `La diferencia se nota`: se va. Sin reemplazo.
- Título y bajada sin cambios.

**7. Proceso**

- Ceja `Cómo trabajamos`: se va. Sin reemplazo.
- Título `De la consulta al primer partido`: sin cambios.

**8. Contacto**

- Ceja `Hablemos`: se va. Sin reemplazo.
- Título y bajada sin cambios.

### Qué hay que tocar en el sitio (para el segundo agente)

- Borrar los 7 `<p class="section-eyebrow">` visibles y el `.hero-kicker` se
  reubica y reestiliza.
- Borrar también los 3 `section-eyebrow` de secciones ocultas (punto 7), para
  que no reaparezcan sin estilo cuando se reactiven.
- Los títulos llevaban `data-reveal-delay="1"` porque la ceja iba primero. Con la
  ceja afuera, el título pasa a ser lo primero que entra: conviene bajar los
  delays un paso.
- Sin la ceja se pierde su `margin-bottom` (`var(--space-12)`). El espacio de
  arriba del título lo tiene que dar el padding de la sección o el
  `.section-header`.

---

## 3. Estrategia B · Storytelling con otro recurso

### El recurso: la entrada de capítulo en negrita

La ceja desaparece. El hilo de la página (quiénes somos, qué hacemos por
deporte, también en casa, por qué elegirnos, comparación, proceso, contacto) lo
lleva **la primera frase de la bajada, en negrita y color tiza**, escrita como
frase completa y en minúscula normal.

Por qué este recurso y no otro:

- **Ya existe en el sitio.** Las negritas dentro de texto atenuado suben a blanco
  (`.section-desc strong`, `.parquizacion-desc strong`). No hay componente nuevo
  ni JS.
- **Es tiza sobre campo.** En la idea de la fase 2, lo blanco es lo pintado en la
  cancha. La entrada de capítulo es lo único pintado en tiza dentro de un
  párrafo en tinta suave.
- **No recrea la ceja.** Un adorno gráfico arriba de cada título (una raya, un
  punto, un sello) es otra marca de plantilla. Acá la información queda en el
  flujo de lectura y la lee también el lector de pantalla, en orden.
- **Se descartan** el marcador de capítulo en el menú y el índice lateral: el
  plan define el header como "la única pieza fija" y el lateral sumaría otra.
  Tampoco sirve el título partido en dos pesos: la ceja más el título darían
  cuatro renglones.

**Celu (375 a 390 px):** la entrada va **en línea**, al comienzo de la bajada, no
en un renglón propio. Mismo tamaño que la bajada (17 px), peso 700, color tiza.
No suma alto salvo en Comparativa. Entradas de hasta unos 24 caracteres caben en
el primer renglón.

**Compu (1440 px):** igual, dentro del ancho actual de la bajada (`max-width` de
46 caracteres, centrada en Deportes, Por qué, Comparativa y Proceso; alineada a
la izquierda en Nosotros, Parquización y Contacto). A 18 px.

### Texto final, sección por sección

**1. Hero:** igual que en A.

**2. Nosotros**

- Título: `El detalle es lo que dura.`
- Bajada: **`En Grupo CESPAD`** hacemos canchas deportivas de alto nivel y proyectos
  de parquización que perduran en el tiempo. Combinamos conocimiento y los
  mejores materiales en obras llave en mano, del proyecto a la entrega.
  - El texto es idéntico al actual. Sólo cambia la negrita: queda en "En Grupo
    CESPAD" y se sacan las de "perduran en el tiempo" y "llave en mano", para
    tener una sola negrita por párrafo.
  - El segundo párrafo queda como está, con su negrita "el estándar no se negocia".

**3. Deportes**

- Título: `Cada deporte pide una cancha distinta` (el mismo cambio de una palabra
  que en A: sin él, "cada uno" queda colgado).
- Bajada cerrada, sin cambios. Ya empieza con una entrada en negrita:
  **`Seleccioná tu deporte`** de interés y conocé los **detalles de cada uno**.
  Acá A y B son iguales.

**4. Parquización**

- Título: `Parquización con el mismo césped de los clubes` (sin cambios; hoy ocupa 2
  renglones a 375, 390 y 1440).
- Bajada: **`También en tu casa.`** Se adapta a la escala de cada espacio.
  (antes: "La misma superficie que pisan los clubes, adaptada a la escala de tu
  casa."). Se saca la repetición de "clubes", que ya está en el título.

**5. Por qué elegirnos** (agrega una bajada; hoy no tiene)

- Título: `Por qué elegirnos`
- Bajada nueva: **`Lo que sostenemos en cada obra.`**

**6. Comparativa**

- Título: `Cancha estándar vs cancha CESPAD`
- Bajada: **`El precio inicial no siempre refleja el costo real.`** Comparalo con lo
  que recibís cuando trabajás con nosotros. (Texto idéntico; sólo se mueve la
  negrita a la primera oración.)

**7. Proceso** (agrega una bajada; hoy no tiene)

- Título: `De la consulta al primer partido`
- Bajada nueva: **`La consulta no tiene costo.`**

**8. Contacto**

- Título: `Pedí tu presupuesto sin cargo`
- Bajada: **`Completá el formulario`** y te respondemos por WhatsApp, con una
  propuesta concreta para tu proyecto. (Texto idéntico; la negrita pasa de
  "WhatsApp" a la primera frase.)

### Qué hay que tocar en el sitio (para el segundo agente)

- Lo mismo que en A para borrar las cejas y reubicar `.hero-kicker`.
- Agregar `<strong>` en las bajadas indicadas. Para Por qué elegirnos y Proceso
  hay que crear un `<p class="section-desc">` nuevo; las otras bajadas ya existen.
- La regla CSS `.section-desc strong` ya sube la negrita a blanco.

---

## 4. Recomendación

**Elegir A.** Cinco de las ocho cejas no aportan nada, y B obliga a inventar
bajadas ("Lo que sostenemos en cada obra", "La consulta no tiene costo") sólo
para tener dónde poner la negrita, lo que contradice la regla 1 del sistema de
copy (síntesis drástica, sin relleno). La regla de UX que lo sostiene: el 79 %
de los visitantes escanea y no lee (NN/g), así que cada título tiene que
entenderse solo, y una etiqueta de 13 px en mayúsculas espaciadas es el primer
texto que el ojo ve y el último que alguien lee entero. En A los dos casos donde
la ceja sí informaba (Deportes y Parquización) se resuelven dentro del título. La
orientación general no se pierde: el menú ya nombra Nosotros, Deportes,
Parquización y Contacto, y cada `<section>` conserva su `aria-label`.

---

## 5. Riesgos

### Textos cerrados que toca cada estrategia

| Texto cerrado (`CONTEXTO_CLAUDE.md`, punto 7) | A | B | Cómo se respeta la sustancia |
|---|---|---|---|
| Deportes: ceja "Deporte por deporte" + H2 "Cada uno pide una cancha distinta" | Toca | Toca | Una palabra cambia ("uno" por "deporte"). "Deporte por deporte" sigue dicho dentro del título. **Lo decide Sebas**, como dice el punto 7 |
| Deportes: subtítulo con negritas en "Seleccioná tu deporte" y "detalles de cada uno" | No toca | No toca | Idéntico |
| Parquización: el mismo césped de clubes adaptado a jardines, quinchos, terrazas y comercios; chicos, mascotas, no regar | Toca título y bajada | Toca la bajada | La mención a los clubes queda en la bajada (A) o en el título (B). La lista con jardines, chicos, mascotas y "sin riego" no se toca |
| Nosotros: descripción ("perduran en el tiempo", "los mejores materiales") y sticker | No toca | Toca sólo las negritas | El texto queda palabra por palabra; el sticker no se toca |
| Por qué elegirnos: Alta durabilidad, Instalación, Presupuesto sin cargo | No toca | Suma una bajada | Las tres tarjetas quedan igual |
| Comparativa: 4 ítems por lado, cierra con postventa y seguimiento | No toca | Sólo cambia una negrita | Igual |
| Proceso: consulta = asesoramos sin costo | No toca | Suma una bajada que repite ese hecho | Es la misma sustancia, dicha dos veces (el paso 1 la repite) |

Ninguno de los textos nuevos usa una palabra de la lista prohibida del punto 7
(garantía, especialistas, homologación, drenaje, equipo propio, cuadrilla propia,
sin tercerizar, visitamos el lugar). Tampoco hay contrastes del tipo "no es X, es
Y", tricolon ni signos de exclamación.

### Títulos y renglones

Medido en el navegador reemplazando el texto del título en la página real:

| Título | 375 px | 390 px | 820 px | 1440 px |
|---|---|---|---|---|
| Cada deporte pide una cancha distinta | 2 | 2 | 1 | 1 |
| Parquización para tu casa (A) | 1 | 1 | 1 | 1 |
| Parquización con el mismo césped de los clubes (B, sin cambios) | 2 | 2 | 2 | 2 |
| El detalle es lo que dura. | 1 | 1 | 1 | 1 |
| Por qué elegirnos | 1 | 1 | 1 | 1 |
| Cancha estándar vs cancha CESPAD | 2 | 2 | 1 | 1 |
| De la consulta al primer partido | 1 | 1 | 1 | 1 |

Ninguno supera dos renglones. Observación: el plan anota que "Parquización con
el mismo césped de los clubes" da 3 líneas, pero con la tipografía B actual da 2,
así que acortarlo ya no es urgente; sólo es necesario en A porque el título pasa
a decir otra cosa.

### Otros riesgos

- **SEO del H1:** el H1 sigue conteniendo "Canchas de césped sintético en toda
  Argentina" y "Grupo CESPAD". Sólo cambia el orden: primero la marca. No se oculta
  texto.
- **Hero en celu:** la frase del H1 en minúscula ocupa 2 renglones y no 1. Hay
  que revisar que no empuje el botón "Pedí tu presupuesto" fuera del primer
  pantallazo y que el botón flotante de WhatsApp no tape nada.
- **Deportes sin la ceja:** el título "Cada deporte pide una cancha distinta" ya
  no depende de ningún texto de arriba, pero está a un renglón de los tabs. Verificar
  que el salto visual entre header de sección y tabs no cambie con CLS.
- **B, copy nuevo:** "Lo que sostenemos en cada obra" suena a promesa genérica y
  habría que probar que no pase la prueba del competidor ("si la frase funcionaría
  igual en la web de un competidor, se reescribe"). Probablemente no la pasa.
- **Por qué elegirnos con 4 tarjetas:** si se reactiva la tarjeta oculta, ninguna
  frase de B menciona "tres", así que no queda desfasada.

---

## 6. Las demás etiquetas chicas en mayúsculas

El plan habla de 23 etiquetas. El inspector no dejó el listado en el repo y no
pude reproducir esa cifra exacta; con estilos calculados en el navegador, estos
son todos los grupos de texto chico (12 a 14 px), en mayúsculas y con
espaciado entre letras, fuera de las 8 cejas. Cada grupo tiene decisión.

Formato común para las que quedan: **minúscula normal, sin espaciado entre
letras, mínimo 14 px** (el "chico" de la escala de cinco tamaños), peso 600,
color tinta suave.

| Grupo | Cantidad | Dónde | Hoy | Decisión |
|---|---|---|---|---|
| Rubros del marquee (`.marquee-item`) | 7 (14 con la copia que genera el JS) | Franja bajo el hero | 13 px, mayúsculas, 0,12 em | **Queda.** Son contenido de la página. En minúscula normal, 17 px, peso 600, sin espaciado. Se mueve igual |
| "Color de césped" (`.deporte-colores-label`) | 2 (`#panel-padel` y `#panel-tenis`) | Arriba de los colores de césped | 12 px, mayúsculas, 0,14 em | **Queda.** Rotula un control que se usa. En minúscula, 14 px |
| "Nuestro estándar" (`.comparativa-badge`) | 1 | Columna de CESPAD | 12 px, mayúsculas | **Se va.** Se confunde con "Cancha estándar", la otra columna; la columna ya se distingue por tono y raya lima |
| `.stat-label` (sección oculta) | 3 | Stats | 14 px, mayúsculas | Pasa a minúscula normal al reactivar. Los números siguen siendo de ejemplo: no reactivar sin datos reales |
| `.spec-label` (fichas ocultas) | 20 | Fichas técnicas de Deportes | 12 px, mayúsculas | Minúscula, 14 px, al reactivar |
| `.insumos-panel-head`, `.insumos-panel-pie`, `.insumo-unidad` (ocultos) | 2 + 3 | Insumos | 12 px, mayúsculas | Minúscula, 14 px, al reactivar |

Conteo: 17 visibles fuera de las cejas (14 del marquee, 2 del color de césped, 1
de la badge) y 28 ocultas. La cifra de 23 del inspector probablemente mezcla
ambos grupos.

No son etiquetas chicas y **no se tocan**: los nombres de deporte del hero y de
los tabs (25 px, Sofia Sans Extra Condensed y Tourney), los links del menú (24
px), los títulos de tarjetas y de pasos (24 a 35 px). Están en mayúsculas y
funcionan como títulos de tamaño legible.

---

## 7. Secciones con `hidden` (sólo mención)

Tienen ceja en el HTML y hay que sacarla en el mismo cambio, para que no
reaparezca sin estilo cuando se reactiven:

| Sección | Selector | Texto de la ceja | Título | Decisión |
|---|---|---|---|---|
| Insumos | `#insumos .insumos-intro .section-eyebrow` | Materiales · sin instalación | Insumos, sin instalación | Se va. Repite el título |
| Proyectos | `#proyectos .section-eyebrow` | Nuestro trabajo | Canchas instaladas en toda Argentina | Se va |
| Testimonios | `section.testimonios .section-eyebrow` | Lo que dicen | Clientes que ya confían | Se va |

---

## 8. Decisiones que necesita de Sebas

1. A o B (se recomienda A).
2. OK al cambio de una palabra en el título cerrado de Deportes ("uno" por
   "deporte").
3. OK a que Parquización pase a titularse "Parquización para tu casa" (en A).
4. Aprobar el hero con la frase en minúscula debajo de la marca.
