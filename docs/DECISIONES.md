---
creado: 2026-12-09
actualizado: 2026-12-10
estado: vivo
tags: [decisiones, rediseño, métricas, grupo-cespad]
---

# Registro de decisiones del rediseño

Qué se eligió, qué se descartó, con qué números y por qué. Se lee antes de
proponer cualquier cambio visual: si una idea ya se probó y se descartó, está
acá. El plan por fases está en `docs/PLAN-IDENTIDAD.md`; las reglas de
movimiento y velocidad, en `docs/ANIMACION-Y-VELOCIDAD.md`.

Las mediciones se hacen siempre igual: Playwright con CPU 4x más lenta,
`main` y la rama intercaladas, en celu 390 px y compu 1440 px. LCP varía unos
±50 ms entre tandas; eso es ruido. Desde el 2026-12-10 los scripts viven en
`herramientas/medir/` (`python herramientas/medir/todo.py`); la última
corrida contra `main` está en su README.

---

## 1. Estado en una mirada (2026-12-09)

| | `main` (publicado) | `rediseno-visual` |
|---|---|---|
| CLS compu | 0,061 | 0 – 0,002 |
| CLS celu | 0 | 0 |
| LCP celu / compu | ≈340–420 / 330–390 ms | ≈310–380 / 330–390 ms |
| fps al scrollear | 60 | 60 |
| Inspector taste-skill | 12 FAIL, 7 WARN | 2 FAIL, 3 WARN (Bloque 18) |
| Lugares con lima | ~60 | 8 |

Meta: 8/10 o más en la escala de la skill y cero FAIL. Con FAIL abiertos el
techo es 6,0. Los FAIL que quedan son de la fase 2.

---

## 2. Decisiones tomadas

### 2.1 Una sola rama de trabajo
- **Elegido:** `rediseno-visual`, un commit por paso. Claude sube a esa rama;
  el merge a `main` lo decide Sebas.
- **Descartado:** una rama por bloque (`bloque-12/13/14`). Se juntaban ramas
  encadenadas que nadie iba a mergear por separado. Su contenido entero está
  en `rediseno-visual`; quedan para que Sebas las borre en GitHub (la sesión
  de Claude no tiene permiso para borrar ramas remotas).
- **Por qué:** Sebas pidió una sola rama; con cambios encadenados, varias
  ramas sólo suman confusión.

### 2.2 Secciones a pantalla completa (Bloque 13)
- **Elegido:** `100vh` en compu y tablet, `100dvh` en celu; hero en `100svh`.
- **Descartado antes (Bloque 12):** sólo el hero a pantalla completa. Sebas
  lo había pedido explícito y el Bloque 12 quedó "demasiado sutil".
- **Por qué `svh` en el hero:** `dvh` cambia de alto cuando aparece o se
  esconde la barra del navegador y hace saltar el hero.

### 2.3 Fondo vivo (cancha viva, Bloque 14)
- **Elegido:** fibras de césped en WebGL sólo en la franja de cierre "Tu
  cancha, lista para jugar". Se mueve 6 s al entrar y deja de dibujar.
- **Descartado:** detrás de Deportes y de Contacto. Competía con las fotos
  reales y con el formulario, y bajaba el scroll de 59,7 a 54,3 fps.
- **Descartado:** viento calculado por píxel. 19 fps en celu. Con dos pasadas
  (viento por fibra, después dibujo) llega a 60 fps.
- **Seguro:** guardián que baja resolución o lo apaga; no arranca con 2
  núcleos o 2 GB de memoria, ni con "reducir movimiento" o ahorro de datos.

### 2.4 Tipografía (Bloque 15)
- **Elegido: combinación B · Camiseta.** Sofia Sans Extra Condensed itálica
  (títulos y menú), Sofia Sans (texto), Tourney (botones de deportes), Anybody
  ancha (cifras cortas). Alojadas en `fonts/`, licencia OFL.
- **Descartado:** Bebas Neue + DM Sans (la pareja más repetida en sitios
  hechos con IA); Mona Sans, Archivo y la primera tanda (poco carácter
  deportivo); Big Shoulders Stencil ("horrible", Sebas); Saira (116 KB por
  estilo); Teko; combinaciones A (Anybody en títulos) y C (Tourney en títulos).
- **Números:** título en dos líneas a 390 px: Sofia XC 46 px, Bebas 51,
  Anybody ancha 20 (por eso Anybody sólo va en cifras cortas). Peso total
  175 KB, con precarga sólo de las dos del primer pantallazo.
- **Resultado:** CLS de compu de 0,061 a 0 gracias a las fuentes de respaldo
  con medidas ajustadas.

### 2.5 Color con roles (Bloque 16)
- **Elegido:** el lima `#c8f135` queda como señal de acción: botones
  principales, lo elegido (raya del tab, aro del color, columna recomendada),
  links y asteriscos obligatorios. Adornos (cejas, íconos, números, puntos,
  línea del Proceso) en tiza.
- **Por qué:** con un solo color que pide acción, el botón se ve primero
  (efecto de aislamiento). Con el lima en 60 lugares, nada se destacaba.
- **Base:** verde noche `#0e1410`, superficies `#141b16` / `#1b231d`, texto
  `#ebebe5`, texto suave `#b9bcae`.
- **Descartado:** tinta `#efede4`. El inspector la marcó como crema y se leía
  amarillenta.

### 2.6 Botón lima con césped (Bloques 16 y 16b)
Opciones mostradas a Sebas (`docs/img/opciones-lima.webp`):

| Opción | Resultado |
|---|---|
| A · lima plano | Correcto pero genérico |
| **B · lima con césped** | **Elegida por Sebas** |
| C · fibra marcada (overlay) | Demasiado ruidosa |
| D · lima con línea tiza abajo | Se leía como sombra |

Refinado en el 16b (Sebas lo quiso "más pulido", `docs/img/lima-refinado.webp`):

| Variante | Resultado |
|---|---|
| Soft-light directo en el fondo, 300 px | Verde más saturado que el lima de marca |
| **Capa `::before`, soft-light 60 %, 240 px** | **Elegida:** conserva el lima, fibra visible y prolija |
| Capa al 40 %, 200 px | Casi plano |
| Multiply | Lima sucio, oliva |

Al pasar el mouse la fibra se corre 18 px. Rectángulo de 4 px, sin brillo.

### 2.7 Deportes en celu y tablet (Bloques 16 y 16b)
- **Problema medido:** el botón saltaba 170 px (564 → 395 px desde los tabs)
  porque pádel y tenis tienen colores de césped y el resto no. Su ancho
  variaba con el texto (285–301 px).
- **Elegido:** colores de césped dentro de la foto, arriba a la derecha, en
  una pastilla al 55 %; círculos visibles de 32 px con área táctil de 44 px.
  La foto tiene alto fijo (`clamp(17.5rem, 72vw, 26rem)`). Botón a todo el
  ancho en celu, alineado a la izquierda en tablet.
- **A Sebas le gustó** (2026-12-09). No tocar. Captura: `docs/img/deportes-celu-bloque16.webp`.
- **Compu:** los colores siguen en el cuerpo de la tarjeta.

### 2.8 Comparativa (Bloque 16)
- **Elegido:** sin vidrio. La columna de CESPAD se distingue por tono y una
  raya lima arriba; la estándar queda en la superficie baja.
- **Descartado:** cristal teñido de lima con canto degradé y resplandor.

### 2.9 Cejas y hero (Bloque 17, fase 2)
- **Elegido: A · fundir y sacar.** Las 10 cejas se van; lo que aportaban pasa
  al título (Deportes, Parquización) o al `h1` del hero.
- **Descartado: B · entrada de capítulo en negrita.** Obligaba a inventar dos
  bajadas ("Lo que sostenemos en cada obra", "La consulta no tiene costo") que
  se leían como relleno, y dejaba Parquización en 3 renglones a 375 px.
- **Hero:** de 4 bloques de texto (ceja, marca, 2 renglones de bajada) a 3
  (marca, qué y dónde, una frase). Los deportes siguen nombrados en los
  paneles, la meta descripción y el JSON-LD.
- **SEO:** el `<title>` pasó de "Canchas Deportivas Premium" (sin la palabra
  que se busca ni lugar) a "Canchas de césped sintético en Córdoba y
  Argentina | Grupo CESPAD".
- **Proceso:** dos subagentes Sonnet encadenados por archivos del repo (copy →
  capturas en navegador), Sebas eligió con las capturas.

### 2.10 Sin marcas de plantilla (Bloque 18, fase 2)
- **Elegido:** superficies por tono, sin vidrio, sombras de reposo ni
  rebordes de 1 px; sombra sólo en el botón de WhatsApp (flota de verdad).
- **Proceso:** se quedan los números 1–4 porque el orden es información real
  (cuatro pasos de obra); se va el cero de relleno, que era adorno. Los
  botones de deportes pierden el 01–05 porque ahí no hay orden.
- **Formulario:** línea abajo en vez de caja; la línea es la convención de
  "acá se escribe" y la única línea que la skill acepta.
- **Se dejó a propósito:** la sombra de texto del hero (sin ella la marca
  pierde lectura sobre las fotos claras de tenis y fútbol). Queda como FAIL
  conocido; la salida es un velo más oscuro detrás del texto, a probar.
- **Resultado:** inspector de 8 a 2 FAIL; LCP 268–284 ms.

### 2.11 Botón de WhatsApp y sombra del hero (Bloque 18b)
- **WhatsApp:** se esconde sobre el hero (ya tiene su botón y el círculo
  tapaba "Hockey"), sobre Contacto (el formulario ya manda a WhatsApp) y
  cuando un botón principal pasa por la franja de abajo. Así nunca tapa una
  acción. **Descartado:** achicarlo o moverlo a la izquierda; seguía tapando
  los botones a todo el ancho del celu.
- **Sombra del hero:** mínima y una mancha oscura suave detrás del texto.
  **Descartado:** sacarla del todo (la marca pierde lectura sobre tenis y
  fútbol) y la sombra anterior de 16 px al 55 % (se veía como halo).
- **FAIL que quedan y por qué:** sombra de texto (decisión de Sebas: sutil, no
  cero) y el menú fijo que pasa sobre los nombres del hero al scrollear
  (propio de un menú fijo).

---

### 2.12 Scripts de medición en el repo (2026-12-10)
- **Elegido:** `herramientas/medir/` con Playwright para Python: métricas
  (CLS, LCP, fps), pruebas (formulario → WhatsApp, tabs con teclado, "reducir
  movimiento"), layout (títulos de más de 2 renglones, desborde) y capturas
  por sección en 375, 390, 820, 1280 y 1440. Fuera de Vercel por
  `.vercelignore`; las salidas, fuera de git.
- **Por qué:** cada bloque se medía con scripts armados de cero en cada
  sesión. Con los mismos scripts, los números de un bloque y otro se comparan.
- **Primera corrida (rama sin cambios de diseño):** CLS compu main 0,061 /
  rama 0; LCP 250–320 ms en los dos (servidor local, más bajo que en
  producción); 60 fps; pruebas OK en los dos; main tiene 1 título en 3
  renglones (Parquización), la rama 0; sin desborde en ninguno.

### 2.13 Campos de color: cierre azul y Deportes que sigue al césped (fase 3, 2026-12-10)
- **Opciones mostradas** (`docs/fase-3/img/comparacion-1440.webp`,
  `pagina-entera.webp`, `b2-estados*.webp`): A · un color por capítulo; B ·
  el fondo de Deportes sigue el césped elegido; B2 · B con textura real; C ·
  sólo el cierre a color pleno.
- **Elegido por Sebas:** el cierre de C (azul pádel `#112e9c` al 90 % sobre
  verde noche, con la cancha viva encendida) y Deportes que se adapta al
  color elegido (B2), con el verde común de hoy en reposo.
- **Descartado:** A (tres colores sin relación; el azul peleaba con las fotos
  verdes); el verde oliva de B como reposo; tocar Parquización.
- **Textura:** foto de Pexels que pasó Sebas (césped sintético real, licencia
  libre), recorte cercano sin líneas, en gris, soft-light al 40 %:
  `img/textura-cesped.webp` (69 KB). Se pide sólo al tocar un color: 0
  descargas al cargar la página. La parte con líneas queda para la línea de
  cancha como marco.
- **Campos (contraste AA, tabla en `docs/fase-3/campos-de-color.md`):** azul
  80 %, rojo 50 %, terracota 55 %, negro 50 %, todos sobre `#0e1410`.
- **Números** (6 tandas, CPU 4x): CLS 0 en los dos anchos (main 0,061 en
  compu); LCP 312 / 276 ms (main 304 / 340); 60 fps al scrollear. Al cambiar
  de color 4 veces seguidas: 59,5 fps, peor cuadro 33 ms, sin tareas largas
  (main en compu cae a 17,5 fps por el vidrio).
- **Descartado como herramienta:** Impeccable. Todo lo que hace ya está
  cubierto (taste-skill, web-design-guidelines, `herramientas/medir/`) y
  necesita compilar un ejecutable; se reconsidera en la fase 4.

### 2.14 Línea de cancha (fase 3, 2026-12-10)
- **Opciones mostradas** (`docs/fase-3/linea/img/comparacion-*.webp`): A ·
  esquinas en L alrededor de las fotos; B · marco corrido detrás de la foto;
  C · la línea como corte entre secciones (mitad de cancha, área sobre el
  cierre).
- **Descartadas A y B** (Sebas: "las líneas están raras"). Además B no
  entraba en Deportes de celu y encerraba los puntos del carrusel, y la foto
  de Nosotros ya trae líneas reales.
- **C le interesó.** El primer trazo se veía granulado (tiza/estática); se
  rehizo como pintura lisa (alfa 92–100 %, borde ±0,5 px, 5 KB en
  `img/linea/`). Comparación: `docs/fase-3/linea/img/separador-v2.webp`.
- **Aplicado: C2, sólo arriba del cierre.** Línea de fondo, área grande y
  chica, punto de penal y la D, con medidas reales (40,32 × 16,5 m; 18,32 ×
  5,5 m), justo antes de "Tu cancha, lista para jugar": ahí la cancha tiene
  sentido. **Descartado:** el corte Deportes → Parquización (un semicírculo
  suelto que no suma). Sebas pidió que todo lo que haya tenga sentido de
  estar.
- **Números** (6 tandas, CPU 4x): CLS 0; LCP 294 / 264 ms (main 296 / 312);
  60 fps; pruebas, layout y `verificar.py` OK. Captura:
  `docs/fase-3/linea/img/aplicado-cierre.webp`.

### 2.15 Fase 4: se planifica y se audita antes de tocar (2026-12-10)
- **Pedido de Sebas:** estándar profesional con fuentes, plan primero y un
  agente paralelo que lo critique contra la visión (ganarle a la competencia,
  cero slop, escalar, sistema que evoluciona).
- **Por qué elegirnos se queda** como está: es "la insignia de calidad".
  **Descartado:** fusionarla con la Comparativa (maquetas O2/O3 de
  `docs/fase-4/orden-y-comparativa.md`).
- **Proceso:** brief (`docs/fase-4/BRIEF.md`), cuatro auditorías en paralelo
  (`docs/fase-4/auditoria/`), plan v1, crítica independiente
  (`docs/fase-4/CRITICA.md`), plan v2 (`docs/fase-4/PLAN.md`). La crítica
  cambió el plan: suma un bloque de firma (cancha dibujada por deporte),
  reemplaza el versus por una "planilla de obra" y reordena para no hacer
  trabajo dos veces.
- **Hallazgos que no podían esperar:** alt falso en Nosotros, HTML oculto con
  palabras prohibidas y cifras de ejemplo, contacto que depende de JS,
  ubicación contradictoria (teléfono BA, datos Córdoba).

### 2.16 Respuestas de Sebas al plan v2 (2026-12-10)
- **Contenido oculto:** no se borra. Está guardado a propósito.
- **Medir clics a WhatsApp:** sí.
- **Cancha dibujada:** al elegir un deporte, sus líneas reglamentarias se
  dibujan en el fondo, sutiles y rápidas, una por deporte.
- **Comparativa:** versus, disruptivo, marketing que entra por los ojos.
  **Descartado:** la "planilla de obra" (demasiado moderada; mandaba a
  consultar a otro). La repetición de conceptos es a propósito: la
  Comparativa resume lo importante por si se lo saltearon. El copy actual de
  la Comparativa se mantiene (ya era referencia de tono).
- **Marquee:** se queda. Se busca una cinta más estratégica que sume
  percepción premium (detalle, animación, psicología de la web).
- **Formulario:** no se toca. A futuro, embudo con panel de admin para
  Marcelo.
- **Datos:** Marcelo está en Córdoba y viaja a donde sea; el teléfono es de
  Buenos Aires. No hay local (quizá un depósito a futuro): comunicarlo con
  ingenio, sin prometer ni inventar. Los deportes publicados se adaptan a la
  demanda. Las fotos son ilustrativas. **Regla: no hacer sincericidio**; lo
  armado fue pensado, se refina detalle y estructura. Trayectoria: pendiente.
- **Alto natural de secciones:** Sebas pide ver un ejemplo antes de opinar.

### 2.17 Deportes en compu: foto sana, sin viñeta (2026-12-11)
- **Problema medido:** la foto se mostraba en 948 × 283 px a 1440×900 (3,35:1)
  y 804 × 263 a 1280×720; pádel perdía más de la mitad de la altura. La viñeta
  tapaba la mitad de abajo y a 1280×720 la sección no entraba (panel hasta
  800 px).
- **Elegido (sólo >= 992 px, `styles.css`, bloque final):** la foto ocupa todo
  el alto del módulo y título, descripción, colores y botón van en una columna
  de 18,5 rem a la derecha, sin texto ni degradé sobre la cancha. Caja de la
  foto: 500 × 412 (1280×720), 586 × 432 (1366×768), 644 × 512 (1440×900 y
  1920×1080), de 1,21:1 a 1,36:1 y la misma en los 5 deportes y todos los
  colores. Radio `--radius-md` (el de los tabs), sin líneas ni sombras.
- **Contraste:** el texto queda sobre la superficie `#141b16`: descripción
  9,07:1, título 16,2:1, igual con cualquier color de césped.
- **Costo:** en pantallas de menos de 800 px de alto los tabs bajan de 88 a 76
  px para que todo entre en 720; con más alto quedan como estaban. De 992 a
  1199 px la columna no deja ancho: foto arriba (1,86:1) y texto y botón
  debajo. Celu y tablet idénticos (0 píxeles de diferencia a 390 y 820).
- **Hoja:** `docs/fase-4/deportes-compu.webp`.

### 2.18 Fase 4, bloque B: píxel y accesibilidad (2026-12-11)
- **Foco y teclado:** el color de césped enfocado en compu muestra aro blanco
  de 3 px (antes igual que sin foco). Los 4 colores son un solo grupo de radio:
  un Tab entra, las flechas mueven y eligen (cambia la foto), `tabindex="-1"`
  en los no marcados.
- **Títulos de pieza** (Por qué, Proceso, Comparativa): interlineado 1,1 (era
  1,6) y `text-wrap: balance`; `&nbsp;` en "al primer partido", "sin cargo",
  "Los mejores materiales", "por WhatsApp", "de parquización" y "césped
  sintético" del hero. Por qué elegirnos: sólo interlineado y cortes. Por qué
  a 820 px pasó de 1088 a 1053 px de alto en 375 (-35) y Proceso -48.
- **Medida de lectura:** `.nosotros-desc` 36 rem y `.contacto-desc` 38 rem,
  centradas.
- **Proceso en 600 a 899 px:** 2 x 2 sin conector horizontal (antes 4 columnas
  de 189 px). De 900 en adelante no cambia.
- **Áreas táctiles de 44 px** en logo, marca del footer y teléfono de Contacto
  con un `::before` invisible: no se mueve nada.
- **WhatsApp flotante:** se esconde (mecanismo `is-oculto`) mientras
  `.deportes-tabs` o `.deporte-colores` pasan por el 15 % de abajo de la
  pantalla. Barrido de scroll en 390, 820 y 1440: 0 superposiciones con tabs o
  colores (antes 1 de cada ~20 posiciones).
- **Etiquetas a 14 px:** pie, "(opcional)", "Color: X" y tabs de Deportes en
  celu y tablet. Se midió: el rótulo más largo (Hockey) mide 41 px en tabs de
  65 px de ancho, no rompe el renglón; los tabs suben 4 px de alto. En compu
  los tabs siguen en 25,6 px.
- **No se tocó:** Comparativa, cinta, cancha dibujada, alto natural, escala
  tipográfica general (B7).
- **Hoja:** `docs/fase-4/bloque-b.webp`.

### 2.19 El verificador dice la verdad y la deuda no crece (2026-12-11)
- **Qué cubre ahora `design-system/verificar.py`:** todos los `:root` de nivel
  superior de `styles.css` (gana el último: el `--hairline` y el `--color-ink`
  del Bloque 16 ya cuentan) y el `<style>` crítico de `index.html`. Compara
  `tokens.json`, `styles.css` y el crítico y dice dónde difiere cada token.
  Antes leía sólo el primer `:root` y daba OK con un token mal documentado.
- **`tokens.json` al día, sin tocar CSS:** `color-ink` agregado, `hairline` real
  (`rgba(239,237,228,.1)`), sección `excepciones` para lo que difiere o vive en
  un solo lado a propósito. Deuda real que quedó a la vista: el crítico sigue
  con `hairline` `.06`; se iguala cuando se toque `index.html`.
- **Trinquete (`--estricto`):** `design-system/base.json` guarda los conteos
  fuera de `:root` (hex, `rgba()`, `font-size`, `line-height`, duraciones,
  radios, `!important`, cortes de `@media`). `python design-system/verificar.py
  --estricto` sale con 1 sólo si alguno **sube**; si baja, avisa y se corre
  `--actualizar-base` en el mismo commit. Sin `--estricto` todo sigue como
  antes (OK/FAIL de tokens), así `herramientas/medir/todo.py` no cambia.
- **Prueba:** `python design-system/test_verificar.py` (asserts, sin
  dependencias): un hex de más falla, igual a la base pasa.
- **Docs corregidos:** botón de 4 px, 45 tokens documentados (67 en
  `styles.css`), vidrio como historia, y agregados campos de color (§2.13),
  línea de cancha sólo en el cierre (§2.14) y Deportes en compu (§2.17).

### 2.20 Las cinco decisiones pendientes (Sebas, 2026-12-11)
Elegidas desde otra sesión con "Pasá las cinco":
1. **Comparativa:** V1 "Choque frontal" en su lugar actual (media cancha
   gris, media verde, VS al medio). Maqueta: `docs/fase-4/impacto/`.
2. **Cinta:** A, ficha técnica con la medida reglamentaria de cada deporte y
   botón chico de pausa. Pendiente: Marcelo confirma la medida de fútbol
   (105 × 68 m es de fútbol 11; si trabaja más fútbol 5, se cambia).
   **Aplicado:** `.marquee-specs` pasó a la ficha A (5 deportes, medida + sigla,
   entre dos líneas de banda; copia con `aria-hidden`, la primera se lee) con
   botón "Pausar cinta"/"Reanudar cinta" (texto cambia, foco lima hacia adentro),
   pausa también con el mouse. 38 px/s (52 s en compu, 40 s en celu), alto fijo
   88/76 px, sólo `transform`. Con "reducir movimiento" no hay cinta ni botón: las
   fichas quedan en renglones centrados. Medido: CLS 0, LCP 276 ms (main 288) y 256
   (main 320), fps 60,3 con CPU 4x y la cinta a la vista, sin desborde 375–1440.
   Sacado el CSS/JS viejo (`.marquee-item`, `.marquee-dot`, clon por JS).
3. **Cancha dibujada:** más grande, detrás de toda la sección Deportes. Si
   pierde fluidez o se ensucia, queda sólo en el cierre.
4. **Alto natural:** sí, en Por qué elegirnos y Proceso.
5. **Nombre del deporte en compu:** más grande.

**Aplicado, puntos 1 y 4 (2026-12-11).** Comparativa V1 en `index.html` y
`styles.css` (bloque 22), sin JS; copy igual, sólo los rótulos Estructura,
Instalación, Iluminación y Postventa. Versus de compu desde 992 px (a 820 queda
apilada como en celu); 5 tokens de color nuevos (`color-gris`, `-gris-txt`,
`-gris-tit`, `color-campo`, `color-tiza`) en `tokens.json`; se fueron los
✕/✓, el vidrio y el canto de la columna vieja (hex 40 -> 37, radios 6 -> 5).
Contraste sobre el peor píxel: texto estándar 5,45 (celu 5,34), texto CESPAD
5,20 (5,50), rótulos 3,52 y 5,82 (24 px negrita, piden 3), bajada 5,76, link
5,72. Alto natural (bloque 23, desde 768 px): Por qué elegirnos 900 -> 649 px
a 1440 (720 -> 649 a 1280, 1181 -> 619 a 820) y Proceso 900 -> 794 (1181 -> 979
a 820; a 1280 ya medía 785); celu sin cambios. CLS 0, LCP 292 ms contra 368 en
main (1440), fps 60. Hoja: `docs/fase-4/aplicado-comparativa.webp`.

**Aplicado, punto 5 (2026-12-11).** `--display-deporte: clamp(4.5rem, 7.6vw, 7rem)`
(72 a 112 px, Sofia Sans Extra Condensed itálica, mayúscula) en `:root`, en
`tokens.json` y en la lista de prosa de `verificar.py`; sólo >= 992 px. La
palabra más ancha (HOCKEY) mide 246 px a 1280, 277 a 1440 y 283 a 1920 en la
columna de 296 px: ninguna se corta; a 1000 px, 192 de 220. Alto del módulo
igual (512 px), sin desborde. Celu y tablet: 0 píxeles de diferencia (375, 390,
820). CLS 0, LCP 268 / 320 ms (main 300 / 304), fps 60. `verificar.py
--estricto` OK; font_size crudo 12 -> 11 (base actualizada). Hoja:
`docs/fase-4/aplicado-deportes.webp`.
**Punto 3 (cancha dibujada): no aplicado en esta pasada**; Sebas lo redefine
(media cancha en los bordes, pintada de arriba hacia abajo) como tarea aparte.

### 2.21 Cambios de Sebas a §2.20 (2026-12-12, "Sí, aplicalos" + "Quise decir gsap")
- **Cinta:** C, línea de cal (marca y frases de la web), en lugar de la A.
  **Aplicado (cinta, 2026-12-12):** `.marquee-specs` es ahora la franja de cal
  (`--color-cal` #e6e6df, grano de textura al 8 %, texto verde noche): "Grupo
  CESPAD" en Anybody ancha (dos veces) y tres frases que ya están en la página
  (Del club profesional al patio de tu casa, El detalle es lo que dura, Tu cancha,
  lista para jugar), con los íconos de deporte del sprite. "Proyectos llave en
  mano" de la maqueta se descartó: no está textual en la web. La cinta entera va
  `aria-hidden` (repite texto de la página, WCAG 1.1.1/4.1.2: sin duplicar para
  lectores); el botón de pausa quedó afuera de la lista, accesible y con
  nombre ("Pausar/Reanudar cinta"), por 2.2.2. Botón: ícono verde noche sobre
  tiza con fundido; foco anillo verde noche de 3 px hacia adentro (14:1 sobre
  tiza). 42 px/s (57 s en compu, 44 s en celu), alto fijo 76/64 px (antes
  88/76), sólo `transform`. Con "reducir movimiento": frases en renglones
  centrados, sin íconos, sin botón. Tokens nuevos `color-cal`, `cinta-frase`,
  `cinta-marca`; `verificar.py --estricto` OK, nada crudo subió; borrado el CSS
  de la ficha. Jerarquía: la cinta arranca justo debajo de la primera pantalla
  (y = 900 en 1440x900, 844 en 390x844): el botón lima del hero sigue siendo
  lo único saturado, no hizo falta bajar el tono. Medido: CLS 0, LCP 300 ms
  (main 268) y 280 (main 248), fps 60,1 con CPU 4x y la cinta a la vista (390 y
  1440), sin desborde 375–1440, Tab llega al botón y Enter/Espacio pausan y
  reanudan. Hoja: `docs/fase-4/aplicado-cinta-c.webp`.
- **Comparativa:** se rediseña. Lado estándar con colores de rechazo (gris
  frío, óxido apagado, tachado de tiza, estilo planilla observada) y
  problemas reales del rubro contados en general, sin nombrar vendedores ni
  inventar citas; lado CESPAD como la solución (detalle, atención, valor
  agregado). Postventa en general: "ante un problema, te ofrecen un parche
  que se nota", sin presentarlo como caso argentino. "Mismo lote y sentido
  de fibra" y "relleno controlado" NO se publican hasta que Marcelo los
  confirme.
- **Cancha dibujada:** media cancha de cada deporte vista desde arriba, con
  la meta arriba, en blanco opaco, en los bordes de toda la sección Deportes,
  sea cual sea el color de césped. Al cambiar de deporte, las anteriores se
  desvanecen breve y suave y las nuevas se pintan de arriba hacia abajo.
  **No aplicado (cancha, 2026-12-12), por la condición de velocidad.** Se
  construyó y se midió (CPU 4x, 4 cambios de deporte, 3 a 5 tandas): en 390
  px 59,0 fps con y sin cancha, peor cuadro 17-33 ms, cero tareas largas; en
  1440 px **54,2 fps** con cancha (52-57) contra 59,0 sin, peor cuadro 50 ms
  (33 sin). Criterio: mediana >= 58. El costo es el desvanecido de la cancha
  anterior (cada cuadro mezcla una capa del tamaño de la sección: sin
  desvanecido 58,7); el pintado por `stroke-dashoffset` sólo suma ~0,4 fps.
  Probado sin éxito: un solo `<svg>` con grupos, un `<svg>` por deporte
  dentro de `<div>`, trazos finos en vez de un contorno único, `will-change`
  (permanente y durante el pintado), `contain`, `steps()` y 0,2-0,3 s en el
  desvanecido, sin `backdrop-filter`. Quedó afuera del sitio; el código está
  en `docs/fase-4/cancha-pintada/` (bloques de `main.js`, `index.html` y
  `styles.css`, más 2 líneas en `activate()`: `const cancha =
  initCancha(section)` y `cancha?.mostrar(sport)`). Hoja:
  `docs/fase-4/aplicado-cancha.webp`. Decide Sebas: aplicarla igual (cae a
  ~54 fps en 1440 con CPU 4x, sin tareas largas), o con cambio de deporte
  sin desvanecido (58,7 fps, la anterior desaparece al instante).
- **Alto natural:** sólo Por qué elegirnos y Proceso; hero y cierre a
  pantalla completa (ya estaba así).
- **Nombre del deporte en compu:** grande (ya aplicado).
- **Animaciones nuevas con GSAP** alojado en el sitio: título del hero letra
  por letra desde la izquierda con frenada suave, párrafo por palabras desde
  la derecha, el resto más sutil. Sin empeorar el LCP del hero, con "reducir
  movimiento" quieto y todo visible sin JavaScript.
  **Aplicado (animaciones, 2026-12-12):** GSAP 3.15.1 + SplitText alojados
  (`vendor/gsap`, `defer` antes de `main.js`, CSP intacta). Hero: marca letra por
  letra desde la izquierda (`x` -40, `expo.out`, 0,9 s, 0,03 s), kicker por letras
  y bajada por palabras desde la derecha, botón e íconos al final; texto visible
  en el HTML y partido/ocultado recién con `document.fonts.ready`, `autoSplit`,
  y se revierte a texto plano al terminar. Resto: títulos por renglón con máscara
  (0,6 s, `power3.out`), bloques y tarjetas 10 px + fundido o 14 px desde su lado
  (`data-reveal="izq|der"`), Comparativa y cinta con fundido, mismo
  IntersectionObserver, sin ScrollTrigger. Sin GSAP, sin JS o con reducir
  movimiento no se oculta nada (el CSS ya no oculta). Borrado el CSS/JS de
  `[data-reveal]`, `.tw` y `hb-ola`. Peso extra: 81,3 KB crudo, 32 KB gzip
  (gsap 73.357 + SplitText 7.955 B). LCP (elemento: imagen del hero, no el texto):
  antes 232 / 268 ms (390 / 1440), después 300 / 232 en la misma sesión, main
  308 / 304; con scripts bloqueados vs. cargados +~30 ms en 390 (dos pedidos
  más), dentro del ruido. CLS 0; fps 60 con CPU 4x; `pruebas.py` OK. Hoja:
  `docs/fase-4/aplicado-animaciones.webp`.

**Aplicado (Comparativa V2, 2026-12-12).** Misma estructura V1; lado estándar en gris frío
(`#191c1f`, texto `#bcc2c8`, rótulos `#9ba2aa`), aro de íconos en óxido apagado
(`--color-oxido #b4673f`, token nuevo) y cada problema tachado con trazo de tiza óxido
(`img/linea/linea-h-oxido.webp`, 1,2 KB, fondo por renglón sobre `.vs-tach`; sin animación nueva).
Lado CESPAD igual. 5 filas visibles, sin ✕ ni rojo. Copy (estándar -> CESPAD):
Uniones "Costuras mal cortadas: se ven o se levantan al poco tiempo." -> "Equipos técnicos capacitados y
control de calidad en cada etapa."; Base "Pisos desparejos: desniveles, zonas que se hunden o se arrugan." ->
"Piso nivelado y perímetro alineado, en cada obra."; Estructura y Iluminación, las de siempre;
Postventa "Ante un problema, te ofrecen un parche que se nota." -> "Postventa directa con nosotros y
seguimiento después de entregada la obra." "Tono y brillo" y "Desgaste" quedan con `hidden` y
`<!-- A CONFIRMAR con Marcelo antes de mostrar -->`. Título y bajada sin cambios. Contraste sobre el
peor píxel: texto estándar 5,11 (celu 5,19), texto CESPAD 4,56, rótulo estándar 3,56 (24 px negrita,
pide 3), rótulo CESPAD 5,03. Trazo óxido contra fondo 4,04; texto contra trazo 2,36 (cruza el
texto en 5 px; se lee por el contorno). Medido: CLS 0 (390 y 1440, mediana; una corrida suelta de
0,21 con LCP 152 ms, coincidió con ediciones paralelas de la cinta), LCP 272 / 236 ms (main 240 / 248),
fps 60, formulario/tabs/reducir movimiento OK, sin desborde 375-1440, títulos <= 2 renglones.
Hoja: `docs/fase-4/aplicado-comparativa-v2.webp`.

### 2.22 Ronda 5: pulido pedido por Sebas (2026-12-12, rama `pulido-ronda-5`)

Rama nueva desde `rediseno-visual` (d6d87b0). Nada se mergea sin el sí de Sebas.

- **Íconos del hero y flechas del carrusel:** vidrio flotante portado de Bagués
  (`vidrio.js`): resorte (rigidez 180, amortiguación 24) que sigue al puntero,
  sombra que se abre al despegar, brillo que sigue la luz; lente de vidrio
  líquido (mapa de desplazamiento + aberración cromática en 3 canales) sólo en
  Chromium de escritorio. Idea de Aceternity LiquidGlass, hecho en JS propio.
  El "vidrio al cargar" venía del CSS crítico viejo (4B.2): ahora el crítico
  espeja el estilo final. Tokens `vf-*`, `soltar`, `apretar`.
- **Íconos redibujados:** pádel, tenis (raqueta con encordado y pelota con
  costura), fútbol (pentágono lleno), rugby (pelota en diagonal con cordones),
  hockey (palo con gancho y pelota). Nuevo `i-cruz`.
- **Letras anchas pegadas:** `letter-spacing` 0,03 em en Anybody ancha y
  0,06 em en las etiquetas de Deportes.
- **Hover de Deportes:** una sola curva (`--ease-tab`, `--tab-dur`) para foto,
  ícono, etiqueta e indicador; movimientos de 2 a 4 px, nada se desparrama.
- **Comparativa V3 (filas):** referencias NN/g (tablas de comparación) y
  Smashing Magazine (feature comparison): filas alineadas con el rótulo
  compartido al medio, marcador por columna (✕ óxido, ✓ lima), sin tachado
  (no se leía) y sin la luz que seguía al mouse (el "cuadrado"). Celu: cada
  fila es una tarjeta con las dos respuestas una arriba de la otra. Las filas
  "Tono y brillo" y "Desgaste" siguen ocultas hasta que confirme Marcelo.
  Ronda 5b: la etiqueta del medio tapa la línea de cal (antes la línea la cortaba).
- **Formulario en 3 pasos** (Tus datos, Tu proyecto, Contanos más), dos
  columnas desde 600 px y 2:3 con el texto en compu: en 1440 x 900 entra en
  una pantalla. Mismos `id` y `name`: el envío a WhatsApp no cambia.
- **Cancha pintada de fondo en Deportes:** opción 1 (sin desvanecido, la que
  midió 58,7 fps), arranca debajo del título (`--cancha-top`).
- **Título del hero:** barrido de colores de la marca (lima, verde, azul pádel)
  que termina en tiza, técnica de DiaTextReveal (Magic UI) hecha en CSS; manda
  sobre la entrada letra por letra de GSAP. Con reducir movimiento no corre.
  Ronda 6 (rama `r6-titulo`): rehecho fiel a DiaTextReveal (texto que aparece
  de cero, banda con borde duro adelante, 1,5 s, easeInOutCubic) pero con la
  banda en 10% del ancho del texto (Dia usa 34%; antes era ~39% del bloque
  entero), una sola vez al cargar, sin loop ni hover. Capas que sólo mueven
  transform; oculta hasta que carga la fuente; texto plano al terminar.
- **Parquización sin tarjeta, con nubes:** shader propio WebGL1 (`nubes.js`,
  idea del CloudShader de Aceternity), media resolución, 30 fps, sólo en
  pantalla, se congela si baja de 24 fps, cuadro fijo con reducir movimiento o
  equipos chicos, sin descarga con ahorro de datos. Si WebGL pinta negro, el
  canvas se saca y quedan nubes quietas hechas con degradados del verde campo.

**Verificado en la vista previa de Vercel (navegador remoto, 1440 y 500 px):**
hero, Deportes con la cancha detrás sin cruzar el título, Comparativa en compu y
celu, Parquización sin tarjeta, formulario entero en 1440 x 900.
`verificar.py --estricto` OK. **No verificado:** fps, LCP y CLS (no hay
navegador local para `herramientas/medir`), el movimiento del vidrio con mouse
real, y las nubes animadas: en el navegador remoto WebGL pinta negro y se vio
el respaldo quieto. Capturas antes/después fuera del repo (carpeta del proyecto
`cespad-ronda5/`).

### 2.23 Ronda 6: la cancha de Deportes con textura de cal (2026-12-12, rama `r6-cancha`)

Pedido de Sebas: "el efecto de la cancha background pintada tiene que tener la
texturita que usaste en el 'tu cancha, lista para jugar'".

- **Igual que las tiras del cierre:** trazo de 6 px (las tiras webp miden 8 px
  con unos 6,2 px de pintura), color tiza `--color-text` (#ebebe5, el blanco de
  las tiras), borde corrido hasta 1,25 px y grano en la opacidad. Los puntos
  conservan su diámetro (1,75 veces el trazo, unos 10,5 px como antes).
- **Técnica elegida: máscara fija.** `main.js` (`tizaMascara`, dentro de
  `initCancha`) arma por deporte un SVG-imagen con la cancha entera pasada por
  ruido (feTurbulence + feDisplacementMap + grano por feColorMatrix) y lo pone
  de `mask-image` del `<svg>`; se rehace sólo cuando cambia el ancho. El trazo
  animado va 3 px más ancho debajo y sólo destapa la máscara: el dibujado de
  arriba hacia abajo y el cambio de tab quedan iguales.
- **Descartado: el filtro SVG en vivo sobre la capa.** Medido en el navegador
  remoto (raster por software, 1440 x 900, fútbol, 1,5 s después del clic):
  sin textura 54,7 fps; filtro en vivo 40,9; máscara fija 47,5 y 48,8 (sin
  textura en el mismo build: 54,7, 52,1 y 57,4). El filtro recalculaba el ruido
  en cada cuadro del dibujado. También descartada una máscara de grano en
  mosaico: no da borde irregular, sólo agujeros dentro de la línea.
- **No medido:** fps en una máquina con GPU ni con CPU 4x de DevTools (no hay
  navegador local); los números de arriba son del navegador remoto, sirven
  para comparar entre sí, no con los 58,7 de §2.21.

### 2.24 Ronda 6: Proyectos como Simple Marquee, todavía oculta (2026-12-12, rama `r6-proyectos`)

Pedido de Sebas: la sección oculta de Proyectos "tiene que ser idéntica" al
[Simple Marquee de Fancy Components](https://www.fancycomponents.dev/docs/components/blocks/simple-marquee),
adaptada a la web, "con la misma fluidez de animación y reactividad": al pasar
el mouse las fotos se hacen lentas con micro zoom, y con un clic la foto aparece
en alta definición por encima, sobre un velo borroso apenas opaco, con
ease-in-out al abrir y al cerrar.

- **Qué se copió del original.** Licencia MIT (Daniel Petho, 2024, verificada en
  el LICENSE del repo `danielpetho/fancy`); el crédito está en la cabecera de
  `proyectos.js`. Se portó el modelo, no el código de React/Motion: posición en %
  del ancho de un grupo con `wrap(0, -100)`, grupo repetido 4 veces, y por cuadro
  `mover = dirección * 8 * (delta / 1000) * hover`, después
  `mover += dirección * mover * factorScroll`. Los números son los del demo:
  `baseVelocity` 8, `slowDownFactor` 0,1 con resorte 300/60, velocidad de scroll
  suavizada con resorte 400/50 y llevada de [0, 1000] px/s a [0, 5] sin tope,
  dirección que sigue al scroll, tres tiras izquierda/derecha/izquierda, micro zoom
  `scale(1.05)` de 300 ms con el ease-in-out de Tailwind (`--foto-zoom`).
  Los resortes son reales (masa 1, sub pasos de 4 ms), no curvas fijas.
- **A propósito distinto del original.** (1) Los decaimientos por cuadro del
  arrastre (0,9 y 0,96) se corrigen por el tiempo del cuadro: a 120 Hz se siente
  igual que a 60. (2) El arrastre es sólo táctil (`touch-action: pan-y`, el scroll
  vertical sigue siendo de la página); con mouse queda el freno y el clic, como en
  el demo. (3) Botón "Pausar las fotos" y freno a 0 con foco de teclado: lo que se
  mueve solo más de 5 s se tiene que poder parar (WCAG 2.2.2). Con Tab, la foto
  enfocada se corre a la vista; las copias son `aria-hidden` y salen del Tab.
- **Visor.** Lo crea `proyectos.js` en `<body>` (dentro de la sección no puede:
  `content-visibility` la vuelve bloque contenedor de lo `fixed`). La foto crece
  desde su lugar en la tira hasta el centro con FLIP: `transform` + `clip-path`
  con el mismo recorte que hace `object-fit: cover` en la tira, así no se deforma
  aunque la foto sea vertical; al cerrar hace el camino inverso (también si se
  cierra a mitad de la apertura). 500 ms, easeInOutCubic (`--visor-dur`,
  `--visor-curva`). Velo `--visor-velo` (verde noche al 28 %) con `blur(10px)`.
  Cierra con clic en cualquier lado, con la foto, con el botón y con Esc; foco
  atrapado en el botón de cerrar y devuelto a la foto original; `role="dialog"`,
  `aria-modal`; scroll bloqueado con `scrollbar-gutter: stable` (sin salto de
  ancho); las tiras se detienen mientras está abierto. La versión de la tira
  hace de base y el original aparece encima cuando está decodificado; el original
  se precarga al pasar el mouse, al tocar o al enfocar.
- **Peso.** `proyectos.js` (unos 22 KB sin comprimir, la mitad comentarios) se descarga a 600 px de la
  sección, igual que `nubes.js`; las fotos llevan `loading="lazy"`, `srcset`
  con dos tamaños (`-s` cubre 320x214, `-m` 576x384, los arma
  `herramientas/fotos/recortes_proyectos.py`) y la sección es `cv-auto`. Con la
  sección oculta no se descarga nada. El bucle de `requestAnimationFrame` corre
  sólo con las tiras en pantalla.
- **Costo por cuadro (razonado, no medido con GPU).** Una lectura de `scrollY`,
  dos resortes por tira y un `transform: translate3d` por tira (3 escrituras, y
  sólo si cambió el valor redondeado a 0,001 %). Ninguna lectura de layout en el
  bucle: las medidas se toman al enfocar o al abrir el visor. `will-change:
  transform` sólo en las 3 pistas y sólo mientras corren. El fundido lateral es
  una `mask-image` sobre el contenedor quieto.
- **"Reducir movimiento":** sin bucle ni copias, cada tira es una fila que se
  desliza a mano, sin zoom; el visor aparece con un fundido de 180 ms.
- **Vista previa: `?ver=proyectos` y no una página aparte.** Es más fiel (mismo
  header, mismas fuentes, mismo CSS crítico, el scroll real de la página que
  alimenta la velocidad) y no duplica el HTML de la sección, que se desfasaría.
  `main.js` (12c) le saca el `hidden` a la sección y al link del menú sólo con ese
  parámetro; sin JS no se ve, y no hace falta script inline (CSP intacta). Que
  la dirección exista en producción no cambia el SEO: el canonical es la raíz y
  nada enlaza al parámetro.
- **Fotos de prueba.** Las 12 de `img/proyectos/` se ven como predios de terceros
  (algunas tienen carteles con marcas): Sebas tiene que confirmar cuáles son obras
  reales y sus alt. Los alt de ahora describen lo que se ve, sin nombres ni
  lugares. El título y la bajada son los que ya estaban.
- **No verificado:** fps reales con GPU, la sensación del arrastre con el dedo y
  la inercia del scroll en un celular de verdad (el navegador remoto no tiene
  táctil), Safari.

### 2.25 Ronda 6: título, íconos del hero y cielo de Parquización (2026-12-12, rama `ronda-6`)

Pedido de Sebas: título "más sutil, precisa y fina", que aparezca de cero letra por letra y sin romper la fuente; hover de los íconos del hero como antes del rediseño; cielo animado de verdad en Parquización (técnica de NEXUS `06-motion/fondos-shaders/nubes-suaves`), no humo verde. Se trabajó con un subagente por tema en ramas propias (`r6-titulo`, `r6-iconos`, `r6-cancha`, `r6-cielo`, `r6-proyectos`) y se juntaron en `ronda-6`.

- **Título:** réplica de DiaTextReveal (código real de magicui: 1,5 s, easeInOutCubic, banda con bordes duros) con banda de 10% del ancho del texto (Dia usa 34%). Cuatro capas con `clip-path` fijo y sólo `transform` animado; corre una vez al cargar, después de `document.fonts.load`; queda la letra original con su sombra. Lo que "rompía la fuente": un `.hero-title,` suelto en el crítico aplicaba el efecto al h1 entero, la banda se medía sobre el bloque y se perdía la sombra. Tokens `dia-banda`, `dia-margen`, `dia-espera`.
- **Íconos del hero:** vuelve el hover de `main` (lima macizo, ícono en tinta, `translateY(-4px) scale(1.05)`), con el lima en una capa con opacity, canto y sombras sincronizados en `--ease-tab`/`--tab-dur`. Había un error: `.sport-panel:hover .sport-panel-icon` le ganaba al hover del botón y dejaba lima sobre lima. `vidrio.js` queda sólo para las flechas del carrusel.
- **Parquización:** cielo de hora azul (`--cielo-arriba #0f2a52` a `--cielo-abajo #3b6fa6`, nubes `#e4eaf1`) con nubes agrupadas y volumen, fundido arriba y abajo al verde noche, velo radial detrás del texto. Contraste peor caso: cuerpo 4,6:1, título 3,4:1 (render offline del shader). Respaldo CSS en degradé de cielo. `highp` en el shader (con `mediump` se cuadriculaba en celus).

**No verificado:** fps, LCP y CLS con herramienta; el cielo en movimiento en un equipo con GPU (en el navegador remoto WebGL pinta negro, se vio el respaldo); táctil real; 390 px (el navegador remoto no baja de 500).

### 2.26 Ronda 7: esqueletos y llegada inmediata a cualquier sección (2026-12-12, rama `r7-esqueleto`)

Pedido de Sebas: "Evita que las secciones tengan un pantallazo inicial tosco, todo que mantenga un esqueleto previo en caso de que no cargue, con formas muy elegantes de la estructura, en cada sección, pero que cargue de manera inmediata sin importar donde me situe."

**Diagnóstico (medido, no supuesto).** Un registro temporal cuadro a cuadro (`diag.js`, sólo con `?diag`, ya borrado) en la vista previa de Vercel, cargando directo en anclas y saltando con el menú, a 1440 y 500 px:

1. **Cargar en un ancla deslizaba por toda la página.** `scroll-behavior: smooth` del `html` también se aplica al salto del navegador al ancla: en `#deportes` se veía el hero y la página bajaba 1872 px en 0,66 s; en `#contacto`, 7705 px en 1,25 s. Ése era el "pantallazo".
2. **`content-visibility` (`.cv-auto`, 800 px estimados) hacía errar el destino.** Las secciones medían otra cosa (en 500 px: Comparativa 2319, Proceso 1299, Por qué 1001). Al cargar en `#contacto` (1440) el formulario quedaba 172 px cortado arriba, con un salto hacia atrás en el medio; con el menú en 500 px el deslizamiento **frenaba 1468 px antes de Contacto**.
3. **Las apariciones escondían lo que ya estaba en pantalla.** `main.js` ponía `opacity: 0` a todo `[data-reveal]` y partía los títulos al arrancar; lo que quedaba en pantalla al llegar al ancla aparecía 0,7 s después (en `#contacto`, el formulario recién a los 1,8 s).
4. **Fotos y fondos.** Las fotos lazy del destino se pedían recién al llegar; el fondo de pasto antes de la textura era `#0d130c` y la textura promedia `#142111`. Los canvas (nubes y cancha viva) ya tenían respaldo CSS y fundido: no eran parte del problema. Fuentes: un corrimiento de 0,008 en la cinta al cargar en `#nosotros` (Anybody/Tourney llegan después); no se tocó.
5. Sin riesgo medido pero posible en redes lentas: `styles.css` es diferido y el crítico sólo cubre header y hero; cargar en un ancla antes de que llegue mostraría la sección sin estilos.

**Qué se hizo.**
- **Salto directo al cargar en un ancla:** `html:has(:target):not(.scroll-suave) { scroll-behavior: auto }` (crítico y `styles.css`); `main.js` pone `.scroll-suave` al terminar la carga, así los clics del menú siguen deslizando. Sin `:has` queda como antes.
- **`content-visibility` fuera** de Parquización, Por qué, Comparativa, Proceso y Proyectos (queda en Insumos y Testimonios, ocultas). Las secciones son livianas (unos 100 nodos cada una); el estimado erróneo costaba más que lo que ahorraba, y Safari no tiene scroll anchoring para compensar.
- **Apariciones sin esconder lo visible** (`main.js` 03): nada se esconde al arrancar. Se reparte recién con la página ubicada (al `load` si hay ancla, recarga o atrás/adelante): lo que está en pantalla o arriba queda visible; sólo lo de abajo se esconde. Al entrar: si se lo detecta ya dentro del 70 % de arriba de la pantalla (se llegó de golpe) aparece sin animación; si entra desde abajo al scrollear, se anima como siempre. Un salto de más de media pantalla (barra, Inicio/Fin) muestra lo que quedó en pantalla en el mismo cuadro, y un link interno (menú, botones, íconos del hero) deja listo todo hasta el destino y su vecina antes de que llegue el scroll.
- **Fotos del destino ya** (`main.js` 03b): al cargar con ancla y al tocar un link interno, las fotos lazy del destino y sus vecinas pasan a `eager` (las de tabs ocultos no). `nubes.js`, `cancha-viva.js` y `proyectos.js` se piden a pantalla y media (antes 600 px).
- **Esqueleto de foto** (Nosotros, foto de Deportes, carrusel de Parquización, marcados con `data-esq`): si la foto falta cuando corre `main.js`, va una placa `.esq` encima con el marco exacto de la foto (mismo lugar, radio y proporción: cero CLS), superficie `--color-surface-2`, filo de luz arriba (`--esq-luz`), borde `--hairline` y una banda de brillo (`--esq-brillo`) que cruza en 1,4 s cada 2,4 s y arranca recién a los 0,3 s (si la foto llega antes, no se ve). Con la foto decodificada la placa se funde en 0,35 s. Si la foto ya estaba, no hay placa; sin JS tampoco (queda la superficie de siempre); con reducir movimiento, sin brillo. El texto de la foto de Deportes y la tarjeta de Nosotros quedan por encima. El marco del carrusel tiene superficie propia para no mostrar cielo antes de la placa. No se aplicó a las tiras de Proyectos: `proyectos.js` clona las tiras y clonaría las placas.
- **Antes de `styles.css`:** el crítico deja lo que no es el hero en `visibility: var(--hoja-vis, hidden)` y `styles.css` define `--hoja-vis: visible`; si la hoja no llega, una animación en `html` la muestra a los `--hoja-espera` (3 s). Sin JS la hoja bloquea (noscript) y no cambia nada.
- **Fondo de pasto:** `#142111`, el promedio de `textura-pasto-tile.webp`: mientras carga, el tono ya es el mismo.
- Tokens nuevos en los dos `:root` y en `tokens.json`: `hoja-espera`, `esq-luz`, `esq-brillo`, `esq-ciclo`, `esq-demora`, `esq-fundido`; `hoja-vis` sólo en `styles.css` (excepción documentada). `verificar.py --estricto` OK.

**Verificado en la vista previa (navegador remoto, mismo registro):** cargar en `#contacto` (1440): un solo salto a los 307 ms con el formulario a 96 px del borde (el margen del header), cero bloques escondidos, primer pintado ya en Contacto. Menú a Contacto (1440): llega exacto (96 px), nada escondido en el camino. Salto de 7362 px en 500 px: en el primer cuadro después del salto, cero bloques y títulos escondidos. Cargar en `#deportes`: salto directo, foto pedida al instante. Placas forzadas (sólo en la vista previa) en Nosotros y Deportes, 1440 y 500: capturas en la carpeta del proyecto `cespad-ronda7/esqueleto-*.png`.

**No verificado:** LCP y CLS con herramienta (no hay navegador local); una red lenta real (el navegador remoto carga rápido: las placas se vieron forzadas, no esperando una foto de verdad); Safari; táctil; sin JS (el remoto no lo apaga: se razonó con el `noscript`).

### 2.27 Ronda 7: el formulario de a un paso en el celu (2026-12-12, rama `r7-form`)

Pedido de Sebas: "En mobile el formulario está lindo pero podría acomodarse a la pantalla de forma inteligente." En el celu el formulario medía más de dos pantallas.

- **Qué se eligió:** el patrón de los flujos de Apple y Stripe Checkout. Hasta 767 px y con JS, un paso por vez en una tarjeta del alto de la pantalla menos el header (`100svh`, con `100vh` de respaldo: con la barra del navegador a la vista entra entera y no cambia de alto al scrollear, cosa que `dvh` sí haría). Arriba, "‹ Atrás" (no aparece en el paso 1) y "Paso n de 3", con una barra de tres tramos lima que se llena con `transform`. Abajo, el botón principal a lo ancho ("Siguiente ›" en los pasos 1 y 2, "Enviar consulta por WhatsApp" en el 3), pegado al borde de la pantalla con `position: sticky` y un degradé que esfuma los campos que pasan por detrás. Atrás va arriba, como en iOS, para dejar el pulgar con una sola acción.
- **Validación:** "Siguiente" revisa sólo los obligatorios del paso, con los mismos mensajes; si falta algo, la tarjeta se alinea debajo del header (se ven campo y mensaje) y el foco va al primero vacío. El envío sigue validando todo igual que antes; si encuentra un vacío en otro paso, vuelve a ese paso. El paso 3 sigue opcional. Mismos `id`, `name`, mensajes y link de WhatsApp: comparado en jsdom contra la versión anterior, en compu da los mismos errores y la misma URL.
- **Teclado:** Enter en un campo de texto pasa al siguiente del paso y, en el último, avanza (en el comentario Enter sigue siendo renglón nuevo); `enterkeyhint="next"` sólo en modo pasos (fuera de él Enter envía). `autocapitalize="words"` en nombre y ciudad (ya tenían `autocomplete` name y address-level2). Si el teclado del celu tapa el campo activo, `visualViewport` corre la página lo justo para que se vea el grupo entero (rótulo, campo y error) por encima del teclado y del pie; no toca nada mientras corre el scroll suave de un cambio de paso. No se agregó `interactive-widget` al viewport: cambiaría el alto de todas las secciones de `100dvh` al abrir el teclado.
- **Cambio de paso:** el paso nuevo entra con fundido y 24 px de corrimiento (adelante desde la derecha, atrás desde la izquierda) en `--tab-dur` y `--ease-tab`, la curva de los tabs; con "reducir movimiento", sólo fundido. Foco al primer campo y "Paso n de 3" en `aria-live`; el nombre del paso lo lee el lector al entrar al `fieldset`. Los pasos que no se ven quedan con `hidden` (no se tabulan).
- **Sticky necesitó un ajuste compartido:** con `overflow-x: hidden` en `body` (además de en `html`), el body pasa a ser una caja con scroll propio que nunca scrollea y `sticky` no se pega a nada. Hasta 767 px, y sólo donde hay soporte, el body usa `overflow-x: clip` (recorta igual, sin esa caja). En compu no cambia, así que el `sticky` de Insumos sigue como estaba. En Safari < 16 queda `hidden` y el botón va al fondo de la tarjeta, que igual mide una pantalla.
- **Botón de WhatsApp flotante:** no tapa el pie: ya se esconde mientras Contacto ocupa el medio de la pantalla, y "Siguiente" es `.btn--primary`, que también lo esconde al pasar por la franja de abajo.
- **Tablet y compu:** sin cambios. En tablet (768 a 991 px) hay alto de sobra y el teclado tapa menos: los tres pasos juntos, como en compu. Sin JS, igual en todos los anchos.

**No verificado:** teclado virtual real en iOS y Android (el ajuste con `visualViewport` está razonado, no probado en un teléfono), lector de pantalla real, 375 a 390 px (el navegador remoto no baja de 500; a 375 x 667 el paso 2 mide más que `100svh` de Safari y la tarjeta crece, con el botón igual pegado abajo), y el movimiento del cambio de paso con "reducir movimiento" (no se puede emular en el navegador remoto).

### 2.28 Ronda 8: el título del hero, igual a la demo de DiaTextReveal (2026-12-12, rama `r8-titulo`)

Pedido de Sebas: que la aparición de "GRUPO CESPAD" se vea como el componente en magicui.design, no como su descripción; la de la ronda 6 "se ve medio largo el color [...] como si estuviera pintándose".

- **Qué hace al original (visto en la demo y en su código):** la banda es ancha, 34% del texto, y es un **degradé continuo** entre sus colores (no bloques ni capas que se funden por tramos), recortado a las letras con `background-clip: text`. Bordes duros sólo en los extremos: atrás el texto final, adelante nada. Sin desenfoque ni filtros: lo "fino y distorsionado" es el degradé pastel corriendo rápido en el medio de la curva (easeInOutCubic, 1,5 s). La demo de arriba de la página no usa la paleta por defecto sino `#A97CF8`, `#F38CB8`, `#FDCC92` (violeta, rosa, durazno pastel). Lo nuestro de la ronda 6 era una banda de 10% con verde macizo y lima y azul fundidos encima, con sombra: se leía como un pincel.
- **Qué se hizo:** dos capas. La marca real sigue entrando con su ventana por `transform` (letras quietas, avanza el borde) y termina idéntica, con su sombra; la copia de color (aria-hidden) tiene el texto transparente y el degradé de los tres colores en `background-clip: text`, de ancho `--dia-banda` y sin repetir, y se anima su `background-position-x` con la misma curva y los mismos extremos que el borde de la marca (pegados en cada cuadro; la marca se adelanta 2 px encima para que no haya costura). Esa capa se repinta durante 1,5 s, una vez, como la original (que arma el degradé en cada cuadro); no hay layout. Sin soporte de `background-clip: text` la copia no se muestra y queda la ventana sola. Todo es relativo al ancho del texto: 1440, 820 y 500 dan el mismo cuadro (capturas).
- **Colores:** los de la demo, tal cual. Se probó un pastel de marca (celeste, menta, lima pálido) en render: también es suave, pero el pedido fue "como el original" y el violeta/rosa/durazno es lo que da el brillo tipo Dia; dura 1,5 s y la marca termina en tiza. Si Sebas lo quiere en colores de marca es cambiar `--dia-1..3`.
- Tokens: `dia-1` `#a97cf8`, `dia-2` `#f38cb8`, `dia-3` `#fdcc92`, `dia-banda` `0.34` (número: se usa en `calc` para la ventana y el degradé). Comparación lado a lado: `cespad-ronda8/titulo-comparacion-original-vs-nuestro.png`.

**Verificado en la vista previa (Chrome remoto):** cuadros congelados (parámetro temporal, ya borrado) a 0,2, 0,35, 0,5 y 0,7 en 1440, 820 y 500; cuadro real cerca del final y estado final (texto plano con su sombra, sin restos). **No verificado:** Safari y Firefox reales, 390 px, fps con herramienta.

### 2.29 Ronda 8: íconos de una familia profesional, trazo fino (2026-12-12, rama `r8-iconos`)

Pedido de Sebas: que los íconos de deporte no los dibuje Claude a mano ("se nota... como si fuera Paint"); si hay que calcular algo, trazo muy fino y curvas naturales.

- **Familia:** Hugeicons Free, estilo stroke-rounded, grilla 24, licencia MIT (verificada en el paquete `@hugeicons/core-free-icons` 4.5.0). Se compararon Phosphor, Tabler, Lucide, Solar, Material Symbols e IconPark: Hugeicons es la única con hockey sobre césped (palo con gancho y bocha; Phosphor, Lucide y Material traen hockey sobre hielo) y con trazo que se afina por CSS.
- **Deportes:** tenis = TennisBall, fútbol = Football, rugby = AmericanFootball, hockey = Hockey, sin tocar. Pádel = TableTennisBat de la misma familia sin la línea de la goma y con siete agujeros en hexágono: la familia no trae pala de pádel. Descartadas: raqueta con cuerdas (a 28-40 px las cuerdas se empastan) y la TennisRacket de 4 agujeros (cabeza chica, se lee como cara).
- **Resto del sprite, a la misma familia y mismo significado:** flechas, check, cruz, escudo, llave, gota, presupuesto (ahora recibo detallado: la tarjeta de crédito decía "pago" al lado de "sin cargo"), teléfono, ubicación, chat, reloj, lamparita, Instagram y el chevron del select del formulario. Quedan propios arena, rollo, bulto y estructura (la familia no los trae) y el glifo oficial de WhatsApp.
- **Trazo:** base 1,5 (el de la familia). Hero 0,8 (1,3 px con el dibujo de 40 px; 0,95 en el celu), tabs 1, cinta 1,25, Por qué 1. Los agujeros de la pala van fijos a 1,7.

### 2.30 Ronda 8: Comparativa en celu, un bloque por cancha (2026-12-12, rama `r8-comparativa`)

Pedido de Sebas: en el celu las 5 tarjetas por tema "rompen" el esto contra esto; quiere de un lado completo lo negativo de la estándar y, abajo, lo de CESPAD.

- **Markup:** pasa de filas (tema + estándar + CESPAD) a dos lados completos (`.vs-lado--e`, `.vs-lado--c`), cada uno con su `h3` y la misma lista de temas en el mismo orden (`h4` por tema). Las filas "Tono y brillo" y "Desgaste" siguen con `hidden` en los dos lados, con su comentario. El lector de pantalla lee la estándar entera y después la CESPAD, igual que se ve.
- **Celu y tablet (hasta 991 px):** bloque gris (textura gastada de la mitad estándar) arriba y campo con franjas abajo, a todo el ancho; entre los dos, la línea de mitad de cancha con el círculo VS montado en la costura. Encabezado de cada bloque en display (clamp 44 a 80 px, "Cancha estándar" entra en un renglón desde 375 px). Cada tema: marcador en un surco a la izquierda (aro óxido con ✕, disco lima con ✓) a la altura del rótulo, rótulo en mayúscula a 18 px y el texto debajo, con filetes entre temas y medida máxima de 40 rem. El título grande de la sección queda sólo para lectores (lo dicen los dos encabezados y el VS); la bajada abre la sección con la primera frase a 24 px.
- **Entrada:** los dos bloques suben 32 px y se asientan como dos cartas, cada uno al asomar, y el VS golpea en la costura; atado al scroll (`animation-timeline: view()`), sólo `transform` y `opacity`, nada con "reducir movimiento".
- **Compu (992 px o más):** se ve igual que V3 (§2.22). Los dos lados se superponen en las tres columnas con `subgrid` y `gap: 0`, el rótulo de la estándar va al medio y los de CESPAD quedan sólo para lectores. Comparado por píxel contra la rama anterior en 1440 x 900 y 1024 x 900: 0 píxeles distintos en el bloque de filas.

**No verificado:** 375 a 390 px (el navegador remoto no baja de 500; el ancho del encabezado está calculado con las métricas de la fuente), la entrada animada en un teléfono real y un lector de pantalla real.

### 2.32 Ronda 8: Deportes, tabs debajo de la foto y foto que se desliza (2026-12-12, rama `r8-deportes`)

Pedido de Sebas: los botones de los deportes debajo de la foto, pasar de deporte deslizando con el dedo (sin flechas), y una UI sutil, sin rayas ni cortes, que se sienta una sola pieza. Reemplaza el armado de celu y tablet de §2.7 (tabs arriba); la pastilla de colores sobre la foto se queda.

- **Variantes comparadas** (500 px, capturas en `cespad-ronda8/deportes-variante-*.png` de la carpeta del proyecto): A · la caja de siempre con los tabs de foto abajo (el botón queda entre la foto y los tabs, y los tabs caen debajo del pliegue; dos tiras de foto seguidas se ven toscas); C · tarjeta a todo el ancho con tabs abajo (limpia, pero nada dice que se puede deslizar); **B · elegida:** tarjeta con asomo de la siguiente.
- **B en celu y tablet:** cada deporte es una tarjeta (radio `--radius-lg`, superficie, sombra `--shadow-md`); la foto se funde en la tarjeta con un degradé que termina en el mismo color (sin borde entre foto y botón). La siguiente asoma `clamp(2.25rem, 8vw, 4rem)` a la derecha y el espacio entre tarjetas es el margen del contenedor (el borde izquierdo queda limpio). Debajo, los tabs como control segmentado: ícono y nombre, sin la foto del tab (repetía la foto grande) ni separadores; el elegido es una pastilla (`--color-surface-2` con `--accent-06`) y el ícono en lima. La cancha pintada del fondo se disuelve en 32 px al llegar a la tarjeta y los tabs (no cruza el hueco entre los dos). Arriba 64 px y 40 px bajo el título: a 390 × 844 entran título, tarjeta y tabs.
- **Deslizar:** los cinco deportes van en una pista con scroll-snap nativo (`scroll-snap-stop: always`, `overscroll-behavior-x: contain`): el dedo y el trackpad los pasa el navegador con su inercia; el gesto vertical sigue siendo de la página (no se usa `touch-action: pan-y`, que bloquearía justamente el de costado). En compu además se arrastra la foto con el mouse (desde 6 px, con envión) y sirve Shift + rueda. Tocar la tarjeta que asoma lleva a ese deporte. El indicador sigue al dedo cuadro a cuadro (sólo `transform`); tabs, `aria-selected`, cancha pintada y color del campo cambian al pasar la mitad. Los paneles que no se ven quedan `inert` (no reciben foco ni los lee el lector, como el `hidden` de antes). Un tab lejano salta sin barrer las fotos del medio (fundido de 450 ms desde su lado). Flechas, Inicio y Fin en el tablist siguen andando. Con animation-timeline, el panel que sale se apaga (opacidad 0,4) y el que entra se enciende. En pantallas táctiles, la primera vez, las fotos se corren 28 px y vuelven (una sola vez). Con "reducir movimiento": saltos sin animación, sin pista de dedo ni apagado.
- **Compu:** la columna de tabs al costado se queda (ya está al lado de la foto, no arriba); la pista pasa el panel entero.
- **Sin JS:** queda pádel solo, como antes (los demás paneles siguen con `hidden` en el HTML).
- **Verificado** en la vista previa (navegador remoto): 1440, 820 y 500; arrastre con el mouse de pádel a tenis (tabs, indicador, cancha y foto sincronizados); clic en Hockey desde pádel; flecha arriba a Rugby; color Azul (foto y campo azul); rotar de 1440 a 820 conserva el deporte. `verificar.py --estricto` OK.
- **No verificado:** el deslizamiento con el dedo en un teléfono real (el navegador remoto no emula toque: es scroll-snap nativo), la pista de dedo, 375 a 390 px (calculado), fps y un lector de pantalla real.

### 2.33 Ronda 8: inmersión — secciones como cartas, viaje exacto a las anclas y microinteracciones (2026-12-12, rama `r8-inmersion`)

Pedido de Sebas: que al scrollear todo se sienta animado e inmersivo sin cargar la web; que nada (botones, hovers, selecciones, reacciones) cambie de golpe; que un clic lleve "de forma sutil" a la parte justa, sin quedar a medias ni buguearse; que la entrada al cargar sea igual en cualquier dispositivo; y que las secciones se revelen "como cartas que se van pasando una detrás de la otra", como una carta de presentación profesional.

**1. Cartas (styles.css bloque 23 + main.js 03d).**
- **Qué se ve:** cada sección sube por encima de la anterior con las esquinas de arriba redondeadas (`--carta-radio`, 16 px en celu y 24 px en compu) y una sombra hacia arriba que cae sobre la anterior. Se probó también un filo de luz de 1 px arriba y se sacó: las superficies se separan por tono, sin rebordes (§2.10); la sombra queda porque esta carta sí flota. La de abajo se hunde mientras la tapan: baja un 16 % de pantalla más lento (`--carta-hundir`), se achica al 94 % desde su borde de abajo (`--carta-escala`) y un velo verde noche la apaga al 55 % (`--carta-velo`). Por los costados de la carta que se hunde se ve el fondo de la página: eso es lo que hace leer "pila de cartas" y no "sección cortada".
- **Cómo:** sólo `transform` y `opacity`, con `animation-timeline: view()` y `animation-range: exit` de la propia sección (el tramo en que su borde de abajo va del de la pantalla al de arriba, que es exactamente cuando la siguiente la tapa). Corre en el hilo del compositor: no hay JS al scrollear. Las esquinas y la sombra son quietas (no cuestan nada por cuadro); `overflow: clip` recorta fondos y canvas a las esquinas sin crear una caja con scroll (el pie pegado del formulario sigue andando). Todas las cartas en `z-index: 0`: tapa la que viene después en el HTML. El velo es un `span.carta-velo` que agrega `main.js` (no hace falta tocar el HTML de cada sección).
- **Qué carta es cuál:** se hunden hero, Nosotros, Deportes, Parquización, Por qué, Comparativa, Proceso y cierre (y Proyectos/Insumos/Testimonios si se muestran). Suben con esquinas la cinta (es el borde de arriba de la carta de Nosotros, que va pegada), Deportes, Parquización, Por qué, Comparativa, Proceso, cierre y Contacto. Contacto no se hunde (abajo sólo viene el footer: se apagaría el formulario al llegar al final). La cinta perdió su `data-reveal`: sube tapando al hero y si se fundiera se vería el hero a través.
- **Por qué no se mueve la que entra:** se probó en el plan subir la carta nueva con escala 0,98 → 1; se descartó porque la sección destino de un clic quedaría corrida al calcular el viaje, y una carta más angosta encima de una más ancha se lee al revés (como si viniera de abajo). Lo que se mueve es la de abajo, que nunca es el destino: las secciones a las que llevan los links (Nosotros, Deportes, Parquización, Contacto) miden al menos una pantalla, así que al llegar su tramo "exit" no empezó. Por qué y Proceso miden su contenido en compu (§2.20 punto 4): cuando la siguiente las tapa se hunden con su borde de arriba a la vista; no hay hueco porque la anterior siempre está más hundida que ella.
- **Respaldo:** donde no hay `animation-timeline` (Firefox, Safari < 26), `main.js` hace lo mismo a mano: un cálculo por cuadro (rAF) con alturas medidas de antemano (ResizeObserver), que sólo escribe `transform` y `opacity`. Con "reducir movimiento": sin hundir ni velo; quedan esquinas y sombra, quietas.
- **Arreglo de base que hacía falta:** `body` tenía `overflow-x: hidden` en compu; con `html` también en hidden, el body pasa a ser una caja con scroll propio que nunca scrollea, y todo `view()` la tomaba como referencia y quedaba quieto. Medido en la vista previa: transform identidad y velo en 0 con la carta a mitad de recorrido. Ahora `overflow-x: clip` en todos los anchos donde hay soporte (crítico y styles.css). Efecto colateral buscado: en compu también empiezan a andar las franjas de Deportes y la entrada de la Comparativa, que estaban quietas por lo mismo, y el `sticky` de Insumos (oculta).

**2. Viaje a las anclas (main.js 03c).**
- Todo link interno (menú, botones, flecha del hero, links de texto, footer) y los íconos del hero bajan con un deslizamiento propio: ease-in-out cúbica (la misma forma que `--dia-curva`), de 0,45 s a 1,3 s según la distancia (450 + 260·√(distancia/pantalla) ms). El destino se vuelve a medir en cada cuadro con la posición de layout (`offsetTop`, que no ve los transform de las cartas que se hunden): si algo cambia de alto en el camino, el final se corrige solo. El smooth del navegador calculaba el final una vez al arrancar.
- La rueda, el dedo o una tecla cortan el viaje. Al llegar, el foco pasa a la sección (sin aro) salvo que ya esté adentro (los íconos del hero lo dejan en el tab). La dirección suma el `#` (pushState), como antes. Con "reducir movimiento" salta directo. Sin JS, el smooth de CSS de siempre. La llegada directa al cargar con `#` (§2.26) no se toca.
- `scroll-margin-top` pasa de header + 16 px a header: la carta llega pegada al borde del header, con sus esquinas a la vista y sin el renglón de la anterior asomando.
- Los íconos del hero usan el mismo viaje: un renglón en `initDeportes` (`section.scrollIntoView` → `irA(section)`).
- **Medido (vista previa, 1440 x 900, script temporal ya borrado):** desde arriba y desde abajo a Nosotros, Deportes, Parquización, Contacto e Inicio, el ícono de tenis, el botón del hero, el del cierre, el de Parquización, el link "Deportes" de la Comparativa y la flecha: llegada a 80,0 px (el alto del header) en todos, Contacto a 80,4 (medio píxel de redondeo de layout); 0,6 a 1,3 s; el foco quedó en el destino en todos. El tab de tenis quedó elegido.
- El menú marca con una raya lima (compu) o en lima (celu) la sección que ocupa el medio de la pantalla; si dos cartas cruzan el medio (una hundiéndose), manda la de después.

**3. Microinteracciones (styles.css bloque 23, parte 2).** Inventario de lo que se toca y qué le faltaba:
- Tenían y quedan: botones verdes (imán, subida, apretón, fibra), íconos del hero, tabs y colores de Deportes (no se tocaron: otra rama), flechas del carrusel, tarjetas con luz, swatches, formulario de a pasos.
- Se sumó: aro de foco que crece desde 0 (`--foco-dur`, 180 ms) en todo lo enfocable; selección de texto en lima con tinta; isotipo del header y del footer que se asoma 1 px y crece 6 % (`--soltar`) y se hunde al apretar; raya lima del menú de compu que entra desde la izquierda y se va por la derecha (`--tab-dur`, `--ease-tab`) y queda puesta en la sección visible; Contacto del menú con la misma subida y apretón de los botones; menú del celu que baja 8 px y se funde y sus links entran de a uno cada 40 ms (`--menu-dur`, `--menu-paso`, con `@starting-style`: donde no hay, abre como antes); flecha del hero y pausa de la cinta que crecen al pasar y se hunden al tocar (propiedad `scale`, aparte del latido); puntos del carrusel que se aclaran; links de texto cuyo subrayado se enciende y se separa (`--micro-dur`); rótulo del campo en lima mientras se escribe en él, raya del campo que se aclara al pasar el mouse (`--campo-hover`), error que entra deslizándose 4 px en vez de aparecer; Atrás del formulario, Instagram y WhatsApp que se hunden al tocarlos (`--apretar-dur`, 120 ms, y vuelven con `--soltar`).
- Con "reducir movimiento": lo nuevo queda sólo en color y fundidos.

**4. Entrada al cargar (main.js 11b/11c + crítico).** Antes la marca esperaba su fuente y el resto esperaba `document.fonts.ready` (todas las fuentes, también las de la cinta y los tabs): en un equipo lento el kicker entraba tarde y descolgado. Ahora todo arranca en el mismo cuadro que el barrido de la marca (evento `cespad:hero`), que espera las dos fuentes del hero. Partitura fija, en segundos desde ese cuadro: marca 0 a 1,5; kicker letra por letra desde la izquierda a los 0,35 (detrás del barrido); bajada palabra por palabra desde la derecha a los 0,70; botón a los 1,05; los cinco íconos a los 1,15 de a 60 ms; la flecha se funde a los 1,6. Todo termina a los 2,1 s. Mientras tanto el crítico los tiene ocultos con el mismo respaldo de la marca (aparecen solos a los 3 s si `main.js` no llega); así nunca se ven, desaparecen y vuelven. Si la marca no se anima (reducir movimiento, fuente lenta, página ya bajada) todo aparece quieto. Visto en la vista previa a 1440: con la "D" todavía en color, kicker, bajada y botón ya están y los íconos entran escalonados.

**5. Reducir movimiento.** Las apariciones con `data-reveal` pasan de "todo visible sin animar" a un fundido de 0,3 s sin desplazamiento (los títulos no se parten). Sin cartas, sin viaje (salto directo), sin entrada del hero.

**Tokens nuevos** (en los dos `:root` y en `tokens.json`): `carta-radio`, `carta-sombra`, `carta-hundir`, `carta-escala`, `carta-velo`, `micro-dur`, `foco-dur`, `menu-dur`, `menu-paso`, `campo-hover`, `apretar-dur`. `verificar.py --estricto` OK; los conteos crudos no suben.

**Cómo se garantiza la fluidez:** lo que corre mientras se scrollea es sólo `transform` y `opacity` atado a `view()`, que el navegador resuelve en el compositor (no espera al hilo principal: aunque GSAP, la cancha viva o una foto estén trabajando, las cartas no se traban). Nada de layout ni de repintado por cuadro: esquinas y sombra son quietas; el velo es un color plano. El viaje de las anclas escribe un `scrollTo` por cuadro y lee dos números (`offsetTop` acumulado y `scrollHeight`) sin forzar layout. La carga inicial no cambia: no hay archivos nuevos, el CSS crítico sólo suma tokens y una regla de ocultado, y el hero (LCP: las fotos de los paneles) no espera nada nuevo.

**No verificado:** fps con herramienta (no hay navegador local; en el navegador remoto los cuadros llegan cada 33 a 230 ms por su propio costo —WebGL por CPU y capturas—, igual que `main`); Safari y Firefox reales (el respaldo a mano no se pudo ver andar: Chrome tiene `animation-timeline`); 375 a 390 px (el remoto no baja de 500); "reducir movimiento" (el remoto no lo emula); teléfono real.

### 2.34 Ronda 8: la cancha cuelga del borde de arriba y se pinta con tiza al bajar (2026-12-15, rama `r8-cancha`)

Pedido de Sebas con boceto (2026-12-12): la cancha de fondo tiene que salir del borde de la sección, con aire, nunca pegada detrás de la tarjeta ni del título, en ningún dispositivo; pintarse con trazo de tiza al bajar, muy suave, con irregularidades naturales y fiel a las líneas de cada deporte. Tocar Pádel en el hero lleva a Deportes con pádel y su cancha.

Qué se hizo:
- La cancha vive sólo en el aire de arriba del título (`--cancha-zona`, 112 px en celu, unos 145 px en compu). El borde de arriba de la sección hace de línea de fondo: las laterales y las áreas bajan desde ahí, como en el boceto. Abajo se disuelve en el pasto.
- Medidas reglamentarias de siempre (`CANCHAS` en `main.js`). Rugby suma la línea de 5 m (cortada) y los postes. Ancho: llena la sección con aire a los costados mientras la profundidad entre; si no entra, se angosta centrada. Escorzo máximo por deporte (0,75 con círculos, hasta 0,45 con sólo rectas) para que los círculos sigan siendo círculos.
- Trazo atado al scroll y suavizado (12 % por cuadro): se pinta mientras se baja, primero lo que sale del borde. Al cambiar de deporte, la nueva se dibuja sola. Con "reducir movimiento" ya está pintada.
- Textura de cal: la misma máscara con ruido de §2.23, rasterizada una vez por tamaño.
- Sin JS no hay cancha (antes quedaba una de pádel con otra escala).

Costo: en celu, con la zona nueva, los tabs pueden quedar unos 40 px abajo del pliegue al llegar desde el menú en pantallas de 844 px. La tarjeta y la foto siguiente asomando se siguen viendo.

### 2.35 Ronda 8: Deportes en compu, la foto manda (2026-12-15, rama `r8-cancha`)

Pedido de Sebas: jerarquía real, la foto como protagonista, retícula, cómodo en celu, tablet y compu.

Antes (≥ 1200 px) la foto compartía el ancho con una columna de 18,5 rem donde el nombre del deporte en display (72 a 112 px) competía con la foto y dejaba un hueco grande entre la bajada y los colores. Ahora: la foto ocupa todo el ancho del detalle; nombre (48 px) y bajada van sobre la foto, abajo a la izquierda, con un degradé que termina en el color del panel; debajo, una fila con los colores a la izquierda y el botón a la derecha, con el mismo margen de 32 px que el texto. Es el mismo orden que en celu y tablet. El corte se escribe `not all and (max-width: 1199px)` para no sumar un corte nuevo al trinquete.

### 2.31 Ronda 8: cielo en video HD y césped real en Por qué elegirnos (2026-12-15, rama `r8-fondos`)

Pedido de Sebas: el cielo de Parquización se veía "como un 3D roto con píxeles"; quería un mini video en HD o la mejor técnica. El césped de Por qué elegirnos era la imagen vieja hecha con IA y no parecía pasto.

Cielo:
- El shader (`nubes.js`) dibujaba a media resolución para no bajar los fps: de ahí el cuadriculado. Se reemplaza por un video corto en loop sin costura (20 s, 24 cuadros, mudo), renderizado offline a resolución completa con los mismos colores de hora azul (`--cielo-*`), uno apaisado (1920 × 1080) y uno vertical para celu (1080 × 1920). Herramientas para regenerarlo en `herramientas/cielo/` (`codificar.sh` tiene los pasos).
- Formatos: AV1 10 bits en webm (sin bandas en el degradé) y H.264 en mp4 para Safari y equipos sin AV1. Poster = primer cuadro, así no hay salto cuando arranca.
- Se crea a pantalla y media de Parquización, corre sólo con la sección en pantalla y la pestaña visible. Con "reducir movimiento" o ahorro de datos queda la imagen fija sin bajar el video. Sin JS, el degradé de siempre.
- Por qué no un video filmado: no se pudo bajar material libre (Pexels, Pixabay, Coverr, Wikimedia) desde la sesión. Si Sebas consigue un timelapse de cielo filmado con licencia libre, se cambia el archivo y todo lo demás sigue igual.

Césped de Por qué elegirnos: campo verde con franjas de corte alineadas con las de la Comparativa y la foto real de césped sintético hecha mosaico sin costuras (`textura-cesped-tile.webp`) en soft-light, con velo de verde noche arriba para leer el título.

### 2.37 Ronda 9: vuelven los tabs de Deportes con la foto de cada deporte (2026-12-16, rama `ronda-9`)

Pedido de Sebas: le gustaba cómo se veían y reaccionaban los botones con la fotito de cada deporte; el resto del rediseño de §2.32 y §2.35 se queda. En celu y tablet se sacaron las reglas del control segmentado (pastilla, superficie lisa, sin foto) y quedan los tabs del Bloque 13: foto aérea de cada deporte apagada en reposo, a color en el elegido, raya de acento abajo que viaja con la pista. Compu no cambia.

### 2.38 Ronda 9: cambio de color de césped sin espera, con velo curvo (2026-12-16, rama `ronda-9`)

Antes se cambiaba el `src` y la foto tardaba lo que tardaba en bajar. Ahora las fotos de los colores se piden antes (al acercar el dedo o el mouse a los colores, al tomar foco y cuando la sección entra) y la nueva entra encima de la vieja con un velo curvo en diagonal: un círculo enorme con borde difuso que crece desde la esquina de abajo a la izquierda, 420 ms, sólo `mask-size` sobre una capa. Al terminar la foto de abajo pasa a ser la nueva y la capa se va: nada se reacomoda. Con "reducir movimiento", cambio directo.

### 2.39 Ronda 9: la cinta no se frena y no tiene botón de pausa (2026-12-16, rama `ronda-9`)

Pedido de Sebas. La animación arranca desde el CSS (ya no espera al JS: no cambia nada al cargar), no se frena con el mouse y no hay botón. Costo, dicho a Sebas: WCAG 2.2.2 pide poder pausar lo que se mueve más de 5 s; la cinta es decorativa (`aria-hidden`) y con "reducir movimiento" queda quieta, pero sin botón ese criterio queda sin cumplir.

Saltos de diseño medidos en la vista previa (navegador remoto, Linux): 500 × 900, CLS 0 al cargar y 0,003 bajando hasta el final; 1440 × 900, 0,0008 al cargar (logo y menú, por el cambio de fuente: en Linux no está Arial, que es la base del respaldo afinado) y 0 bajando. El umbral "bueno" de Google es 0,1.

### 2.40 Integración: comparativa en una sola tabla con franja (2026-12-16, rama `integracion-qa`)

Pedido de Sebas: en vez de las dos tablas apiladas, una sola con una franja que se arrastra, arrancando a 3/4. Hecho con el motor del comparador elástico de NEXUS (`06-motion/micro/comparador-elastico`, escrito desde cero; el Compare Slider de Aceternity es pago y no se copió). La estándar va abajo y se escribe en los 3/4 de la izquierda; la CESPAD encima, recortada por la franja, y arranca después de un margen seguro de 56 px (64 en compu) para que la franja nunca quede en el borde, donde viven los gestos de volver del celu. Soltada a menos de 18 % de ese margen, se engancha ahí y lo que queda de la estándar se pliega como tela. Círculo de 56 px con "vs", pegado (sticky) a la mitad de la pantalla mientras se recorre la tabla; `role="slider"` con flechas, Inicio y Fin. En el celu se arrastra con un gesto horizontal desde cualquier lado de la tabla y el vertical sigue bajando la página. Movimiento: resorte, línea que se curva con la velocidad, desenfoque con separación de color sólo en la capa CESPAD y chispas; con "reducir movimiento", nada de eso. Sin JS, las dos tablas una debajo de la otra.

Errores encontrados en la vista previa y corregidos: el filtro en la capa de abajo hacía que Chrome la pintara encima; dos cuadros con la misma marca de tiempo daban una curva NaN y la línea y el recorte dejaban de dibujarse (el mismo error está en el `demo.html` de NEXUS); la línea va ahora en el lienzo de las chispas.

### 2.41 Integración: menú del celu acoplado a la derecha, con barrido y brillo (2026-12-16)

El panel deja de ocupar todo el ancho: es una tarjeta debajo del botón, del ancho de sus botones (sin cortes de renglón), y deja ver el hero. Al abrir, cada botón aparece con el barrido del título del hero (DiaTextReveal) en 0,46 s, de a uno cada 55 ms, sólo con transform y un fondo animado chico. Al terminar Contacto, un brillo holográfico (violeta, rosa, durazno y celeste) cruza el botón en diagonal de abajo a la derecha hasta arriba a la izquierda, con rebote, una sola vez. El mismo brillo pasa una vez por cada botón de la página cuando aparece entero, y por Contacto del menú de compu al terminar el hero. Con "reducir movimiento", sin barrido ni brillo.

### 2.42 Integración: formulario con opciones a la vista (2026-12-16)

Los tres `<select>` pasan a botones de opción (radios nativos con forma de botón). El desplegable nativo lo dibuja el navegador y el sistema: en el celu abre la rueda o la lista del sistema, sin la pregunta, y ese estilo no se puede cambiar; `appearance: base-select` sí deja diseñarlo, pero Firefox todavía no lo soporta. Baymard: los desplegables son mala elección con pocas opciones (menos de 5); el 55 % de los usuarios abría los desplegables opcionales sólo para ver qué había. Con botones, todas las opciones y la pregunta están a la vista y se elige con un toque. Lo opcional (etapa y espacio) pasa al paso 3, así el paso 2 sólo pide lo obligatorio. El mensaje de WhatsApp sale igual. Pasos en el celu: se quedan; Baymard dice que lo que define el abandono es cuánto se pide en cada paso, no la cantidad de pasos.

### 2.43 Integración: pruebas con Chromium y errores corregidos (2026-12-16)

Corrida completa de `herramientas/medir/` con un Chromium en la nube (`CESPAD_CHROMIUM`, sí de Sebas). Resultado de la rama contra `main`: pruebas en verde en 390 y 1440 px; sin desborde de 375 a 1440 px; CLS 0 en celu y compu (main: 0,061 en compu); LCP mediano 396 ms celu y 304 ms compu; 60 fps al scrollear.

- **Tabs de Deportes con teclado en compu (venía de la ronda 9):** con flechas seguidas, el scroll suave anterior terminaba a mitad de camino y marcaba el deporte intermedio; el tab elegido volvía atrás. Ahora se espera a que llegue el scroll pedido (con un tope de 900 ms).
- **Opciones del formulario:** el texto del botón tapaba al radio para los clics directos; el radio va encima. Los campos con foco ya no quedan tapados por el header ni por el pie pegado del celu (WCAG 2.2, 2.4.11). En celus de hasta 420 px las opciones son un poco más compactas, siempre con 44 px de alto.
- **Prueba del formulario:** se actualizó a los pasos del celu y a las opciones a la vista; ahora también revisa que cada paso vacío marque sus obligatorios y que el mensaje lleve deporte y tipo de proyecto.
- **Sin cambio:** "Pedí tu presupuesto sin cargo" en 3 renglones en compu es igual que en la ronda 9. El 404 de `/_vercel/insights/script.js` sólo pasa en el servidor local.

### 2.44 Integración, ronda 2 de pulido (2026-12-16)

Pedido de Sebas después de ver la vista previa. Va sobre la ronda 9, sin rehacer lo aprobado.

- **Botones:** el lima usa la letra del CONTACTO del menú (display, itálica, mayúsculas, sin sombra de texto), más chico y con alto mínimo de 46 px. **Cambia una decisión anterior:** el radio de 4 px de los botones pasa a 12 px, y donde el navegador soporta `corner-shape: squircle` (Safari 27.3+, Chrome Android 159, Firefox 165; caniuse, 72,8 %) sube a 18 px con esquina continua tipo Apple. Sin soporte queda el radio común. La fibra del botón baja al 30 %.
- **Deportes en celu:** tabs a todo el ancho y centrados; la foto ocupa más (16 a 22 rem de alto), sólo el nombre va sobre la foto, la descripción y los colores debajo, y el botón abajo, centrado y en un renglón. Los colores bajan de renglón si no entran.
- **Parquización:** botón centrado y en un renglón en celu; la sombra del texto sobre el cielo, más liviana.
- **Sombras:** tokens en capas (`--sombra-1`, `--sombra-2`: contacto de 1 px, cercana y caída larga suave; técnica de Josh Comeau y Tobias Ahlin). La sombra de la carta que sube es más corta y fina, y la que se hunde se achica al 97,5 % (antes 94 %) con velo al 30 % (antes 55 %), así no asoma un borde oscuro a los costados.
- **Brillo holográfico:** banda más ancha y opaca con núcleo claro; en el menú dura más y deja un halo que se apaga.
- **Tarjeta del menú:** superficie verde noche de la marca al 94 %, filo lima arriba, esquinas continuas, sombra en capas y crece desde la hamburguesa.
- **Equipos modestos:** `html.liviano` (ahorro de datos, 2 núcleos o menos, 2 GB o menos, o 4 núcleos con 3 GB o menos) apaga el filtro y las chispas del comparador y los desenfoques de fondo, con los mismos fondos opacos que ya existían para navegadores sin `backdrop-filter`. Sin `clip-path: path()` el corte del comparador va recto con `inset()`.
- **Medido:** con el procesador 6 veces más lento, 60 fps (normal) y 58,9 fps (liviano) scrolleando toda la página a 375 px, sin errores. Pruebas, desborde y métricas igual que en §2.43 (CLS 0, LCP mediana 356 ms celu y 340 ms compu).

### 2.45 Integración, ronda 3: medidas, arranque del hero y cartas apiladas (2026-12-16)

- **Medido con guías** (izquierda y derecha de cada bloque, de 375 a 1440 px): todo centrado salvo la tarjeta de Deportes en celu, corrida 36 px por el asomo de la siguiente. En compu conviven tres anchos a propósito: 1104 px el contenido general, 1344 px Deportes (§ bloque 5, aprobado) y 1264 px la comparativa (tabla ancha). Se dejan.
- **Hero sin cambio de forma:** el CSS crítico ahora coincide con styles.css en el botón (sin borde, mismas esquinas y squircle) y en el espaciado de los rótulos de deportes. El brillo `.holo` ya no empuja el texto si styles.css llega tarde. La letra de respaldo de títulos deja de declararse itálica: el navegador la inclina y la forma no cambia al llegar Sofia Sans.
- **Arranque en celus lentos:** sin barrido (fuente lenta o main.js tarde), el hero entra en orden de arriba hacia abajo con fundido y 10 px de subida (`hero-sube`, `--hero-d`), en vez de todo junto. Cada franja del hero tiene de fondo el color medio de su foto, sin huecos negros mientras cargan.
- **Deportes en celu y tablet, cartas apiladas:** tarjeta a todo el ancho del contenido; la siguiente espera escondida detrás, más chica, y sale con desenfoque de 4 px, un filo rosa y celeste (aberración) y una torsión leve; la que se va se achica hacia la izquierda. Lo mueve el scroll nativo de la pista con `animation-timeline: view(x)`. El filo es un borde pintado una vez con opacidad animada: con `drop-shadow` en el filtro caía a 25 fps con el procesador 6 veces más lento; así da 40 fps (antes de esta ronda, 36). `html.liviano` usa la versión sin filtros. Sin soporte o con "reducir movimiento" pasan de costado.
- **Colores de césped:** rótulo siempre arriba y círculos debajo, igual en todas las tarjetas.

### 2.46 Detalles de la revisión de cliente incógnito (2026-12-16)

Sebas eligió seguir con el diseño; el contenido real queda para Marcelo.
- **Comparativa:** sigue arrancando a 3/4 (pedido de Sebas). Mientras sólo asoma la franja, el texto CESPAD queda oculto (`--cmp-pos` desde main.js) y se ve la marca de agua vertical arriba; el texto aparece al abrir. Antes se veían palabras cortadas en celu y un panel vacío en compu.
- **Pestañas de Deportes:** Tourney a 850 (antes 700) y las no elegidas en #dcdfd3; se leían como contorno.
- **Aire en celu:** Nosotros, Parquización, Por qué elegirnos, Proceso y Contacto pasan de 112 a 72 px arriba y abajo; Deportes, hero y cierre igual.
- **Cierre en celu:** el hueco de la cancha animada cubre todo el ancho del texto, que ya no queda sobre las rayas.

### 2.47 Revisión integral: formulario del celu sin hueco (2026-12-16)
Rama `revision-integral` desde `rediseno-visual` c2936b7. Pedido de Sebas: en el celu el formulario "se alarga mucho el final y se separa el botón".
- Causa: `.form--pasos` tenía `min-height` de una pantalla (100svh menos el header), así que en el paso 1 (dos campos) quedaban unos 380 px vacíos entre los campos y "Siguiente".
- Cambio: sin alto mínimo. El botón queda justo debajo de los campos; si el paso es más alto que la pantalla (paso 2 a 375 px), el pie sigue pegado abajo con `sticky`.
- Costo: el botón ya no está siempre a la misma altura entre pasos. Se acepta: lo que está cerca se lee como un mismo grupo, así que el botón pegado a los campos se entiende como "el siguiente paso de esto" (principio de proximidad, NN/g: https://www.nngroup.com/articles/gestalt-proximity/).
- Verificado: pruebas.py OK en 390 y 1440; capturas de los 3 pasos en 375 y 390.
- El resto de la revisión (comparativa, orden de las preguntas, secciones ocultas) está en el informe y espera la elección de Sebas.

### 2.48 Comparativa A y orden nuevo del formulario en el celu (2026-12-16)
Sebas eligió "Comparativa A y orden nuevo" del informe de revisión integral.
- **Comparativa:** arranca a la mitad como tabla de dos columnas (estándar a la izquierda, CESPAD a la derecha). Cada celda: cruz o tilde en un círculo lleno (óxido / lima), titular de 2 a 4 palabras y el detalle largo debajo, sólo desde 768 px (en el celu la columna mide ~150 px). Fuente: NN/g, tablas comparativas ("avoid full sentences", una columna por opción).
- **Rótulo de fila:** el ícono va centrado sobre la línea y queda partido (contorno gris / lleno lima); el nombre va a su izquierda en tiza en las dos capas, así la línea no lo pinta de dos colores.
- **Tirador:** 64 px, flechas opuestas en lima (Baymard: los tiradores sin señal de dirección se usan mal), sombra para despegarlo. Al entrar en pantalla la franja hace una pasada sola (0,66 → 0,34 → 0,5) y el círculo late dos veces; si la persona toca antes, se corta. Con reducir movimiento, nada de eso.
- **Sin palabras cortadas:** el texto que queda tapado se apaga antes de cortarse (`--cmp-pos`). El imán del telón ahora es igual de los dos lados. La marca de agua CESPAD aparece a la izquierda sólo con el telón lima corrido.
- **Encabezado de la tabla:** en compu queda sólo para lectores de pantalla (el título grande de arriba ya parte la pantalla en las dos canchas); en celu se ve.
- **Formulario en el celu:** paso 1 tipo de cancha y de proyecto (se tocan), paso 2 opcional, paso 3 nombre y ciudad con "Enviar consulta por WhatsApp". Se mueve el nodo (no CSS order) para que teclado y lector sigan el orden visible; en tablet y compu queda "Tus datos" primero. Enter en Ciudad envía (`enterkeyhint="send"`). Fuente: Venture Harbour (casos propios, sin estudio controlado).
- **pruebas.py:** reconoce los dos órdenes del formulario en el celu.
- Verificado: pruebas.py OK en 390 y 1440 (rama y main); layout sin desborde 375–1440; axe 0 en 390 y sólo el falso positivo de siempre en 1440 (§2.47).

### 2.49 Comparativa más pareja, Deportes de costado y pruebas para romper la web (2026-12-16)
Rama `ronda-comparativa-deportes` desde `rediseno-visual` cd75978. Pedido de Sebas: que la comparativa no se distorsione entera al agarrar el tirador, ítems más parejos con la letra de los botones, Deportes sin baraja y el bug de tocar varias pestañas.
- **Pruebas para romper:** ráfaga de 7 toques en pestañas cada 35 ms, flechas rápidas, cambio de ancho a mitad de camino (390 → 820 → 390), arrastre a medias del comparador. El solapado borroso salía de las cartas apiladas: la siguiente quedaba detrás al 55 % y con blur, y si el scroll no terminaba justo en la parada quedaba a medio camino; además cada salto lejano sumaba un fundido (WAAPI) sin cancelar el anterior.
- **Deportes:** deslice lateral con scroll nativo. La tarjeta que se va se achica a 0,9, baja a 0,55 de opacidad y redondea 8 px más; el filo de aberración aparece al empezar a irse (pico al 30 % de la salida) y se apaga. La que entra llega limpia. Sin `filter: blur` en ningún momento. Los fundidos de salto lejano se cancelan antes de empezar otro.
- **Comparativa:** el desenfoque ya no va sobre toda la capa CESPAD: una banda de 72 px que sigue a la línea (`.cmp-velo`, `backdrop-filter`, bordes esfumados) se enciende con la velocidad, y el lienzo dibuja dos filos de color junto a la línea. Se sacó el filtro SVG de la capa. Titulares con la letra de los botones (Sofia Sans Extra Condensed itálica 800, mayúsculas) y dos renglones reservados en el celu para que todas las celdas midan igual.
- **Medido:** pruebas.py OK; sin desborde 375–1440; CLS 0; LCP 356/380 ms; 60 fps al bajar la página. Deslice de Deportes con CPU ×6: 26 fps, igual que las cartas apiladas con el mismo método; sacar el redondeo animado sólo sube a 28, así que queda (lo pidió Sebas).
- **Pendiente de decisión:** qué hace el deslizador en compu, donde ya se ven las dos columnas.
### 2.50 Control general y cierre de la rama (2026-12-17)
Pedido de Sebas: control general con métricas de cada capa, dejar `rediseno-visual` al 100 % y dar pie al panel.
- **Medido antes:** Lighthouse celu 63 con el servidor local sin comprimir; 87 con un servidor que imita a Vercel (brotli y las cabeceras de `vercel.json`). Compu 100.
- **Rendimiento:** en el celu parado cada franja del hero mide unos 82 px de ancho y bajaba la foto entera de 500 px. Ahora baja un recorte central de 300 px con la misma altura (`<picture>` con `media="(max-width: 767px) and (orientation: portrait)"`; se ve igual porque la foto se ajusta por alto). Las cinco pasan de 163 a 83 KB, y las pestañas de Deportes usan las mismas en el celu para no bajar dos veces. Se precarga la de rugby (la más liviana de las que cuentan como LCP: la de hockey es más baja y Chrome la cuenta más chica) y baja la prioridad del resto. Medido tres veces contra el commit anterior en el mismo equipo: rendimiento celu 93–95 contra 85–89, LCP 2,1–2,4 s contra 2,6–3,0 s. Compu 100 en las cuatro. Lighthouse varía entre corridas en este equipo: se reportan rangos, no una sola corrida.
- **Botón "Pedí tu presupuesto" en una columna (menos de 992 px):** caía en el título y la lista de contacto empujaba el formulario una pantalla más abajo. La lista va después del formulario (se mueve el nodo, como el paso de datos) y el formulario sube; ahora la primera pregunta queda a la vista al llegar.
- **Bloqueo al cargar:** los títulos de sección se partían todos al cargar (y otra vez al llegar las fuentes). Ahora cada uno se parte cuando le falta una pantalla para entrar; si se llega de un salto aparece quieto. Tres corridas contra el commit anterior: bloqueo 160–380 ms (mediana 210) contra 230–270 (mediana 270); rendimiento celu mediana 97 contra 93. Lo que queda es la entrada del hero (kicker letra por letra con GSAP, §2.33): unos 150 ms en un celu 4 veces más lento. Si se pasa el kicker a palabra por palabra baja; es decisión de diseño, no se tocó. Respuesta a toques medida: 136 ms (bueno es hasta 200).
- **Antes y después en compu (Sebas eligió la primera opción):** desde 992 px cada fila es rótulo + un solo texto; la franja arranca casi cerrada y al soltarla siempre va a un extremo, así nunca se ven los dos textos mezclados. En el celu y la tablet queda la tabla de dos columnas. Reversible: se borra el bloque §2.50 de `styles.css` y las dos líneas de `reposo()` en `main.js`.
- **Formulario:** tocar de nuevo una opción ya marcada la destilda (con el dedo o el mouse; con teclado, las flechas cambian y Espacio no destilda, como un radio común). Debajo del botón, "Se abre WhatsApp con tus datos listos para enviar. Sin compromiso." (Baymard y NN/g: decir qué pasa al enviar baja el abandono).
- **Título de Contacto:** 3 renglones en compu; con 3rem queda en 2 de 992 a 1920 px.
- **Comparativa en el celu:** el tirador fijo a media pantalla tapaba el final del texto de la izquierda. Cada columna deja libre medio tirador contra la línea; de 320 a 374 px tirador de 52 px y titular más chico.
- **Verificado:** axe 0 en 14 tamaños (320×568 a 1920×1080, incluidos tres horizontales), ningún toque menor a 24 px, sin desborde, consola limpia salvo Clarity (bloqueado por la red de la prueba). html-validate sólo marca `role="list"` (a propósito, por VoiceOver) y los colores con `role=radio`. pruebas.py OK en 390 y 1440. Respuesta a toques (INP aproximado): 136 ms celu con CPU ×4, 168 ms compu.
- **Panel:** lo que la web captura hoy y lo que falta, en `docs/PANEL-DATOS.md`.
### 2.51 Recomendaciones del control general, chocadas contra lo decidido (2026-12-17)
Rama `mejoras-control-general` desde `rediseno-visual` 9e5e4b8. Pedido de Sebas: que ninguna recomendación pise o contradiga lo ya decidido ni los estándares de diseño y arquitectura de la información; comparar cada una con el porqué de la rama; aplicar sólo lo que quede en pie, en una rama aparte para mergear o descartar. Las páginas por proyecto quedan para cuando haya proyectos reales.

| # | Recomendación del informe | Lo decidido y por qué | Conclusión |
|---|---|---|---|
| 1 | Aviso de privacidad | Nada lo contradice. Clarity graba sesiones; Ley 25.326 | **Aplicada:** `privacidad.html` y un enlace dentro de la nota del formulario y en el pie (sin elemento nuevo junto al botón) |
| 2 | Botón de presupuesto al cierre de la comparativa | La línea "Cada dato específico… Deportes" no tiene decisión escrita; mandaba para atrás en el punto de más intención | **Aplicada como enlace de texto**, no como botón: la vista no suma una segunda acción con el color reservado (checklist de NEXUS §2) |
| 3 | "Te respondemos en menos de 24 h" bajo el botón del hero | §2.9 bajó el hero de 4 a 3 bloques de texto a propósito; §2.33 tiene la partitura de entrada; Contacto ya lo dice | **Descartada** |
| 4 | Agrandar "Del club profesional al patio de tu casa" | §2.9: marca, qué y dónde, una frase. Agrandarla compite con el qué y dónde (máximo 3 tamaños por vista). Ya está en la cinta | **Descartada** |
| 5 | Tabs de Deportes arriba o asomo de la siguiente | §2.32: los tabs abajo los pidió Sebas para que se vea la foto; §2.45: el asomo corría la tarjeta 36 px a la izquierda; §2.37: Sebas pidió volver a los tabs con foto | **Descartada** |
| 6 | Nosotros alineado a la izquierda en el celu | §2.18: medida de 36 rem centrada, igual que Contacto. Son párrafos cortos tipo manifiesto | **Descartada** (impacto bajo, rompería la coherencia con Contacto) |
| 7 | Proceso más compacto en el celu | Fase 4: "pasos que crecen" y alto natural; el aire ya se bajó de 112 a 72 px | **Descartada** |
| 8 | Fundir Por qué elegirnos con la comparativa | §2.15: se queda como "la insignia de calidad"; ya se descartó fundirla (maquetas O2/O3) | **Descartada** |
| 9 | Pruebas automáticas en cada cambio | Nada lo contradice; el repo es público (Actions sin costo) | **Aplicada:** `.github/workflows/calidad.yml` (html-validate y sintaxis de JS, menos de un minuto, acciones fijadas por commit) |
| 10 | Prueba con VoiceOver y TalkBack | Necesita una persona con el teléfono | Queda para Sebas |

**Rendimiento sin sacar efectos** (pedido de Sebas: subir lo que quedaba debajo de 100):
- **Entrada del hero en CSS:** el kicker letra por letra y la bajada palabra por palabra pasaban por SplitText y un tween de GSAP por pieza (unas 50): dos tareas largas de unos 290 ms al cargar en un celu 4 veces más lento. Ahora se parten a mano (crear spans) y cada pieza anima con `@keyframes` de transform y opacity, que corre en el compositor. Misma partitura (desplazamiento, demora, escalonado, 0,8 s y la curva de expo.out, `cubic-bezier(0.16, 1, 0.3, 1)`); el texto para lectores va entero aparte y al terminar vuelve a texto plano. Botón, íconos y flecha siguen con GSAP (son 7 elementos).
- **Fotos angostas de 180 px:** en el celu parado la foto se ajusta por alto y sólo se ve el centro (unos 96 px de la foto original), así que el recorte bajó de 300 a 180 px: las cinco pasan de 83 a 51 KB. La de tenis, que es la que Chrome toma como LCP, se precarga.
- **Medido** (servidor local tipo Vercel, Lighthouse 12, tres corridas): rendimiento celu 96 a 99, mediana 97 (rediseno-visual: 93 a 96); bloqueo al cargar 90 a 200 ms (antes 190 a 270); LCP 2,0 a 2,1 s; CLS 0. Compu 100 en las cuatro. `privacidad.html` 100 en las cuatro en celu y compu. axe 0 y toques ≥24 px en 14 tamaños en las dos páginas; pruebas.py OK.
- **Por qué no llega a 100 en el celu:** el LCP simulado (2,0 s) es la foto de una franja del hero, y para 100 tendría que bajar a cerca de 1,2 s. Eso sólo sale sacando o demorando las fotos del hero, que son el diseño. El resto de la diferencia es ruido de este equipo: la misma página varía 3 puntos entre corridas.
### 2.52 Segunda vuelta: alternativas para las 6 descartadas (2026-12-17)
Pedido de Sebas: no alcanza con filtrar; para cada recomendación descartada, buscar qué problema real quería resolver y una alternativa que lo resuelva sin romper lo decidido.

| Descartada | Problema real | Alternativa | Estado |
|---|---|---|---|
| 24 h bajo el botón del hero | La duda de "¿me contestan?" antes de pedir | Decirlo donde la duda pesa, al enviar: la nota del formulario pasa a "Se abre WhatsApp con tus datos listos. Te respondemos en menos de 24 h, sin compromiso." (la promesa ya estaba en Contacto) | **Aplicada** |
| Agrandar la frase del hero | Sobre las fotos se leía apagada | Mismo tamaño y peso (sigue un escalón abajo del kicker), color un paso más claro | **Aplicada** |
| Tabs arriba o asomo de la siguiente | No se nota que hay cinco deportes ni que se desliza | La bajada dice cómo: "Deslizá la foto o elegí tu deporte para ver cada cancha." Cero cambio de armado | **Aplicada** |
| Nosotros a la izquierda | Párrafos centrados largos | Ya tiene `text-wrap: pretty`, frases clave en negrita y medida de 36 rem; son dos párrafos cortos | Sin alternativa mejor |
| Proceso compacto | Casi dos pantallas en el celu | El aire ya bajó de 112 a 72 px (§2.45) y los pasos que crecen necesitan recorrido. Apretar más le quita el efecto | Sin alternativa mejor |
| Fundir Por qué elegirnos | Tres frases que podría decir cualquiera | Pasarlas a cifras reales; no se puede sin los datos de Marcelo (años, obras, garantía) | Espera a Marcelo |

Verificado: pruebas.py OK, layout sin desborde de 375 a 1440, axe 0 en 14 tamaños.
- **Plazo de 24 h confirmado por Sebas (17/12/2026).** Figura en la nota del formulario y en la lista de Contacto; si cambia, se cambia en los dos.
### 2.53 Deportes en celu vuelve al armado de la ronda 9 y menú un poco más lento (2026-12-17)
Rama `deportes-como-antes` desde `rediseno-visual` 2927568. Pedido de Sebas (celu): las tarjetas de Deportes quedaron mal; la descripción debajo de la foto empuja los botones fuera de la pantalla (regla de 100dvh, §1), el paso entre tarjetas no tiene fluidez, y le gustaba el tamaño y la disposición de antes. Además, el barrido del menú hamburguesa unos milisegundos más largo.
- **De dónde venía:** el pulido del 16/12 (§2.44) bajó la descripción y los colores debajo de la foto (la tarjeta pasó de unos 375 a 570 px de alto); §2.45 cambió el asomo por cartas apiladas y §2.49 por el deslice lateral con achique. Ninguna de esas tres entraba en una pantalla con título y tabs.
- **Vuelve el armado de §2.32/§2.37:** nombre, bajada y pastilla de colores sobre la foto; tarjeta de 345 a 362 px; la siguiente asoma a la derecha; paso con el scroll nativo de la pista y la que no está elegida apagada al 0,4. Se sacaron los tres bloques de CSS (§2.44 celu, §2.45 y §2.49). Del pulido se quedan el botón centrado en un renglón, los tabs centrados, las sombras y el arreglo de toques rápidos en JS.
- **100dvh:** en celu la sección se centra en la pantalla con 48 px de aire (antes 112); hasta 760 px de alto, 24 px, y hasta 700 px, 16 px. Medido (título a tabs): 360×740, 375×667, 390×844, 414×896 y 430×932 entran. 320×568 no entra (faltan unos 100 px); no se achicó la tarjeta para no volver a tapar la bajada.
- **Colores en celus angostos:** debajo de 390 px la pastilla (rótulo y 4 círculos de 44 px) era más ancha que la tarjeta y se salía por la izquierda. El rótulo queda sólo para lectores de pantalla; los círculos siguen de 44 px.
- **Fluidez:** deslice con CPU 6 veces más lenta, tres corridas: 37,6 a 40,9 cuadros por segundo contra 33,8 a 38 del deslice lateral.
- **Menú hamburguesa:** el barrido de cada botón pasa de 0,46 a 0,56 s y el escalonado de 55 a 65 ms.
- **Verificado:** pruebas.py OK, axe 0 y toques ≥24 px en 14 tamaños, ráfaga de toques sin tarjetas solapadas ni borrosas.
### 2.54 Deportes: barrido al deslizar, propio (2026-12-17)
Rama `deportes-como-antes`. Pedido de Sebas: sobre el armado de §2.53, la distorsión de un carrusel tipo "smear" (el de 21st.dev es pago: no se copió ni se miró su código; esto está hecho desde cero con la misma idea general) y que siga igual de fluido.
- **Qué hace:** mientras la pista se mueve, cada tarjeta visible se inclina con la cola atrás (hasta 4°) y se estira desde el borde que va adelante (hasta 4,5 %); la foto se estira más adentro de su marco (hasta 16 %) y aparece un filo rosa y celeste en los bordes. Todo sale de la velocidad del scroll de la pista (un deslice rápido del dedo, 1,6 px/ms, es el máximo); sube rápido y baja con un resorte corto al frenar. El dedo y el snap siguen siendo los nativos.
- **Rendimiento:** la primera versión escribía variables CSS en la pista y cada cuadro recalculaba el estilo de todo lo que tiene adentro (30 cuadros por segundo con CPU ×6). Ahora escribe `transform` y `opacity` en línea sólo en las tarjetas que se ven: 45 a 54 cuadros por segundo, igual que sin barrido (46 a 55) y por encima del deslice lateral (46 a 49).
- **Límites:** sólo hasta 991 px; con "reducir movimiento" no corre; en equipos modestos (`html.liviano`) queda sólo la inclinación, sin estirar la foto ni el filo.
- **Verificado:** pruebas.py OK, axe 0 y toques ≥24 px en 14 tamaños, Deportes entra en 100dvh igual que en §2.53, ráfaga de toques sin tarjetas solapadas.
### 2.55 Lo que se rompió con §2.53 y §2.54, corregido (2026-12-17)
Rama `deportes-como-antes`. Sebas probó la vista previa en su celu Android y marcó seis cosas. Qué era cada una y qué se hizo:
- **Panel translúcido debajo de la foto de Parquización:** la sombra `--sombra-2` (ronda 2, 0c0e973) estaba puesta en la caja entera del carrusel, no sólo en la foto, y dibujaba un rectángulo detrás de los puntos. Ahora va sólo en `.parq-viewport`. No venía de §2.54, pero se veía mal.
- **La cancha pintada de fondo había desaparecido:** §2.53 centró el contenido con 48 px de aire arriba; `initCancha` dibuja en el aire de arriba del título y ese aire quedaba en 48 a 97 px, casi todo debajo del menú fijo. Ahora el contenido va abajo y todo el aire que sobra queda arriba (en 390 × 844, unos 110 px visibles debajo del menú). Abajo se reserva el alto del menú para que, al llegar desde el menú o un ícono del hero, los tabs no queden cortados. Medido llegando desde el menú: entra entero con el título debajo del menú en 360 × 740, 360 × 800, 390 × 844, 393 × 873, 412 × 915, 414 × 896 y 430 × 932. En 375 × 667 y 320 × 568 no entra (tampoco entraba antes). Con menos de 40 px de aire no hay cancha, y eso destapó un error de consola (`pintar` con la cancha sin armar) que ya está resuelto.
- **La tarjeta no quedaba centrada:** la pista tenía el relleno sólo a la izquierda y el asomo entero a la derecha. Ahora el asomo se reparte en los dos costados: misma tarjeta, centrada, con un filo de la anterior y de la siguiente. Las paradas del scroll son las mismas, así que tabs, indicador y barrido no cambian.
- **Lag al deslizar:** el barrido dejaba 15 capas fijas en el compositor (tarjeta, foto y filo de las cinco tarjetas) con fotos de 1200 px, que en un Android ocupan memoria de GPU todo el rato. Ahora sólo se mueve la tarjeta (no su foto por separado), `will-change` lo pone main.js únicamente mientras dura el gesto y sólo en la tarjeta actual y sus vecinas, y la tarjeta se estira desde el centro (antes, desde un borde, y se corría de lugar). Con CPU ×6, mediana de 6 corridas: 39,7 cuadros por segundo, contra 38,3 sin barrido y 35,5 con el barrido de §2.54. Es una medición de CPU: la GPU del celu no se puede medir desde acá.
- **La foto de fútbol tardaba mucho:** con `loading="lazy"` dentro de la pista horizontal, el navegador recién la pedía cuando la tarjeta ya estaba en pantalla. Ahora, a pantalla y media de la sección, las cinco pasan a `eager` y se decodifican antes de entrar.
- **El hero no se animó en la primera carga de la vista previa:** reproducido con 4G lento y CPU ×4 en frío: main.js llegaba a los 3,0 s y el hero se rendía a los 2,6 s (`--dia-espera` de 3 s menos 0,4) y aparecía quieto. El margen pasa a 5 s: con esa misma red se anima en las tres corridas (arranca a los 3,2 a 3,3 s). En 4G rápido sigue arrancando a los 1,0 a 1,4 s. El costo: si main.js no llega nunca, la marca aparece quieta a los 5 s en vez de a los 3.
- **Verificado:** pruebas.py OK, axe 0, toques ≥24 px y sin desborde en 14 tamaños, consola sin errores, ráfaga de toques, teclado y cambio de tamaño sin tarjetas solapadas; tablet centrada y compu sin cambios.
### 2.56 Revisión de todas las etapas antes de publicar (2026-12-17)
Pedido de Sebas: controlar la "ensalada" de cambios como QA y analista, correr cada etapa aparte, ver si algo bueno quedó pisado y si hay contradicciones de diseño, composición, copy, fuentes o colocación.
- **Cómo:** se levantaron 10 etapas (producción 83b9791, 94268bd, 0c0e973, 549bb3c, c2936b7, cd75978, c7b3773, 9e5e4b8, 2927568 y 0dbccef) y se capturó cada sección en 390 y 1440 px, con su texto y sus fuentes. Se compararon por píxel etapa contra etapa, y el texto y las fuentes de cada una contra la anterior. Además se revisaron las líneas que borró cada commit.
- **Pisado, y vuelto:** §2.53 sacó por error el bloque de la comparativa de §2.49 (estaba en el mismo tramo del archivo que el deslice lateral de Deportes). Se habían perdido dos pedidos de Sebas: los titulares con la letra de los botones y el desenfoque sólo junto a la franja (`.cmp-velo` quedaba sin estilo). Vuelve en el mismo lugar de la cascada, antes de §2.50. Comparado contra 2927568: en 1440 px la sección queda idéntica píxel por píxel; en el celu, igual salvo el menú fijo y el tirador, que en la captura caen en otro lugar.
- **Contradicción de composición (compu, §2.50):** con la franja enganchada a la izquierda la línea cortaba por la mitad los íconos de los rótulos y el tirador tapaba "Estructura"; a 992 px el texto de la estándar llegaba a la línea. Las filas dejan la línea, medio tirador y aire de los dos lados.
- **Alineación (celu, §2.55):** con la tarjeta de Deportes centrada, los tabs quedaban más anchos que ella (regla de la ronda 2 para la tarjeta corrida). Ahora miden lo mismo y los bordes coinciden, como pedía §2.32.
- **Copy:** "Te asesoramos sin costo" en Proceso pasa a "sin cargo", como en el resto de la página. El plazo de 24 h y "todo el país / toda Argentina" coinciden en todos lados.
- **Revisado y sin cambios:** fuentes de botones, títulos, tabs y comparativa iguales en todas las secciones desde §2.44; el botón de Parquización nunca estuvo centrado (el texto de la sección va a la izquierda y el botón lo sigue). Las ramas `deportes-como-antes`, `mejoras-control-general` y `revision-integral` ya están enteras dentro de `rediseno-visual`.
- **Para publicar:** `rediseno-visual` suma `.vercelignore`, así que al pasar a `main` dejan de publicarse las notas internas (`*.md`, `docs/`, `herramientas/`). El PR #1 (`vercelignore-notas`, abierto desde el 1/11) queda cubierto por eso.

### 2.57 Pruebas en WebKit (Safari) y Firefox (2026-12-17)
Pedido de Sebas: correr las pruebas también en Safari y Firefox. La sesión en la nube no puede bajar navegadores (la descarga de Playwright está cerrada ahí), así que corren en GitHub: la acción **Navegadores** prueba Chromium, WebKit y Firefox con `pruebas.py` y un script nuevo, `motores.py` (errores, desborde, toques, axe, hero, Deportes en el celu, comparativa y cartas, incluido el respaldo en JS donde no hay `animation-timeline`). `comun.py` elige el motor con `CESPAD_MOTOR`; Firefox no emula "celu", así que ahí cuenta el ancho y el toque. Resultados en el pedido de cambio de la rama `pruebas-navegadores`.

Resultado: Firefox 162 y Chromium pasan todo (Firefox ya soporta `animation-timeline`). WebKit pasa todo menos "reducir movimiento": Parquización, Por qué elegirnos y varios títulos quedaban transparentes, porque con esa preferencia WebKit no avisaba al bajar y nunca se mostraban. Arreglo en `main.js` (initScrollEffects): con "reducir movimiento" no se esconde nada, todo se muestra desde el principio y los números aparecen ya completos. Se pierde el fundido de 0,3 s de §2.33, que igual era lo mínimo; es lo más seguro para quien pide menos movimiento. Segundo hallazgo de WebKit: en celu chico (375 px y la comparativa a 390) Safari marcaba como error "ResizeObserver loop…", porque varias piezas (Deportes, cancha pintada, comparativa, cartas y la cancha viva) cambiaban tamaños dentro del mismo aviso del ResizeObserver. No rompía nada a la vista, pero ensucia la consola y es justo lo que Safari reporta. Arreglo: esas mediciones corren en el cuadro siguiente (`alCuadro` en `main.js`, lo mismo a mano en `cancha-viva.js`), que no se nota y junta varios avisos seguidos en uno. Límite honesto: WebKit en Linux no es el Safari de un iPhone (fuentes, GPU, scroll), y no hay prueba en teléfonos reales.

### 2.58 Menos carga al bajar por Parquización en el celu (2026-12-18)
Sebas notó lag al bajar por las secciones en su Android. Medición sección por sección, quieto y bajando, con el procesador frenado 4 veces: el JavaScript está liviano (ninguna tarea larga, el hilo principal quieto en reposo salvo la cancha viva del cierre). Lo que más carga es el dibujado de Parquización, por el video del cielo: sacarlo bajaba el trabajo de composición a la mitad en Parquización y un tercio en Deportes.
- **Máscara del video:** el fundido arriba y abajo era un `mask-image` sobre el video, que se recalcula en cada cuadro del video. Ahora es una capa encima (`.cielo-fundido`) del mismo color del fondo de la sección y en los mismos tramos (16 % y 84 %). Captura contra la versión anterior: sin diferencia visible (3 píxeles con diferencia mayor a 12 de 1,3 millones). Composición medida: Parquización −30 %, Deportes −15 %, Por qué −17 %.
- **Formato del video:** el AV1 de 10 bits va primero sólo si `MediaCapabilities` dice que el equipo lo decodifica por hardware (`powerEfficient`). En la mayoría de los Android lo decodifica por software, a 1080 x 1920, y ocupa el procesador mientras se baja; ahí va primero el H.264, que todo celu decodifica por hardware. Se mantiene la razón de §2.31 (sin bandas en el degradé) donde hay AV1 por hardware; con H.264 la captura no mostró bandas.
- Límite honesto: acá la placa de video es simulada, así que la mejora en un Android real hay que verla en un Android real. No se tocaron efectos ni diseño.

### 2.59 Cortes en el celu: color de Deportes, comparativa y fotos (2026-12-18)
Sebas mandó un video de su Android (vista previa de `celu-fluido`). Mirado cuadro por cuadro: en cada toque de color de Deportes la pantalla se congelaba entre 250 y 430 ms, y al entrar a la comparativa había cortes de 150 a 290 ms. Pidió fondo y foto juntos al instante, que las fotos no aparezcan de golpe y que no haya cortes al bajar. Medido con el procesador frenado 4 veces:
- **Color de Deportes:** antes el fondo cambiaba el `background-color` de toda la sección con `:has()` (repintaba la sección en cada cuadro de la transición) y la foto entraba con una máscara curva que crecía (§2.38), que también se repintaba en cada cuadro. Ahora hay una capa fija por color (`.deportes-campo`, con su textura en soft-light, mismos colores y opacidad) y se funde sólo con opacidad, igual que la foto nueva: 260 ms, misma curva, y los dos arrancan en el mismo cuadro, cuando la foto ya está decodificada. Trabajo del hilo principal en un toque: de 420–620 ms a 200–290 ms; pintado de 30–66 ms a 7–10 ms; sin tareas largas después del primer toque. Capturas con el color puesto: iguales a las de antes. Se pierde la forma de telón curvo de la foto (§2.38): ahora es un fundido, porque la curva era justamente lo que trababa.
- **Comparativa:** `--cmp-pos` se escribía en la raíz de la tabla en cada cuadro y obligaba a recalcular el estilo de toda la comparativa; ahora va sólo en los títulos y el velo que lo leen, y sólo cuando cambia. La pasada de presentación arranca cuando la persona deja de bajar (200 ms quieta con la tabla a la vista), para no competir con el scroll.
- **Fotos:** con la página cargada y el navegador libre se piden las fotos que esperaban (Nosotros y Parquización), cada una se decodifica una pantalla y media antes de entrar, y si con red lenta todavía no llegó, entra entera con un fundido corto en vez de dibujarse a medias.
- **Pantalla de carga:** no se agrega. Haría esperar en cada visita aunque todo esté listo y retrasa lo que Google mide como primera pintura; con las fotos pedidas antes, lo que se veía feo (fotos apareciendo) ya no pasa. Si con la prueba en el celu sigue molestando, se vuelve a ver.
- Pruebas, axe y Lighthouse celu (98, LCP 2,1 s, CLS 0) en verde. Límite: la placa de video del celu no se puede medir acá; hay que confirmarlo en un Android.

### 2.60 Ronda 13: Deportes sin lag, scroll estable, cierre, formulario y toques (2026-12-18)
Sebas probó `celu-fluido` en un iPhone 16 Pro Max y pidió ocho cosas. Regla nueva suya: todo contenido deslizable que termina tiene resistencia al llegar al tope, tipo rebote.
- **Deportes:** sin la demostración de las fotos al entrar. La tarjeta ya no se inclina ni se estira al correr (§2.54): queda centrada y sólo aparece un borde de vidrio (filo claro translúcido y una línea rosa y una celeste apenas corridas, la aberración de color), según la velocidad, y existe sólo mientras la pista se mueve. Resistencia en la primera y la última foto con la curva de goma de iOS (1 − 1/(x·0,55/ancho + 1)) y rebote corto si llega de un envión; `overscroll-behavior-x: none` para que no se sume el rebote propio de cada navegador. Mientras el dedo desliza sólo se mueven el indicador y el tab encendido; paneles inert, cancha pintada y color del campo esperan a que la pista frene (antes pasaba a mitad del deslice). Al tocar un tab arranca el movimiento en el mismo cuadro y el resto va en el siguiente. Botones con `translate()` 2D en vez de `translate3d` en reposo: la página pasó de 81 a 62 capas de la placa de video. Toques medidos: tabs 63×98 px, colores 44×44, botón 274×46 (todos sobre 44 px, la medida de Apple).
- **Scroll que "se acomoda":** las secciones del celu usaban `min-height: 100dvh`, que cambia cuando la barra del navegador se esconde o aparece al bajar: las siete crecían o se achicaban juntas y la página se corría. Ahora `100svh` (el alto con la barra visible, que no cambia). Además frena el rearmado de la cancha pintada y de la cancha viva que disparaba ese cambio de tamaño.
- **Cierre (cancha viva):** el clavado al empezar era compilar los dos programas de WebGL de golpe en el hilo de la página. Ahora compila aparte donde el navegador lo permite (`KHR_parallel_shader_compile`), sin pedir el estado en el momento, dibuja un cuadro invisible de calentamiento antes de verse y se prepara a tres pantallas (antes a una y media). El corte a la mitad coincidía con el cambio de tamaño de la sección por la barra del navegador (resuelto con svh).
- **Comparativa:** el mismo tope blando al arrastrar la franja más allá de los extremos (hasta 6 % del ancho) y vuelve al soltar. El carrusel de Parquización ya tenía resistencia lineal; ahora usa la misma curva de goma.
- **Formulario:** "¿Qué canchas te interesan?" admite varias (un club o predio suele armar más de una: fútbol 5 y pádel), con tilde en la elegida y "Podés marcar más de una". Tipo de proyecto y etapa siguen de una sola opción (un cliente es un solo tipo y está en una sola etapa). Se mantienen los chips y no una lista desplegable: con siete opciones o menos, verlas todas sin abrir nada es más rápido y comete menos errores (Baymard; NN/g), y un desplegable de varias opciones en el celu es lo peor de los dos mundos. El mensaje de WhatsApp lista las canchas separadas por coma y el ruteo toma la primera con número asignado.
- **Toques:** sin el destello del navegador al tocar (`-webkit-tap-highlight-color: transparent` en toda la web). Tabs, colores y menú se hunden al apretar y vuelven con rebote (sólo `scale`); los demás ya tenían su `:active`. Botones que llevan a WhatsApp y el envío: un líquido claro crece desde el punto del dedo mientras está apretado; al enviar, el botón dice "Abriendo WhatsApp…" hasta que la persona vuelve. No se demora la apertura: los navegadores bloquean una ventana que se abre tarde. El aro de foco de teclado (`:focus-visible`) queda: lo exige WCAG 2.4.7 y no aparece al tocar ni con clic.
- **Barra de scroll:** no se arma una propia. iOS y Android ya muestran su indicador al bajar, y una barra fija arrastrable competiría con los gestos de los bordes; en compu la del sistema funciona con rueda, teclado, lectores y la preferencia de cada persona. Sólo se le da el lima, fina, con mouse.
- **Medición:** cuadros perdidos por sección con el método de Chrome (PipelineReporter en la traza), procesador frenado 4 veces; tareas largas por toque y por deslice; Lighthouse celu 96–97 (antes 96–98, ruido). PageSpeed Insights no puede medir esta rama porque la vista previa de Vercel pide inicio de sesión. Límite: el emulador no reproduce el GPU ni el WebKit de un iPhone; hay que confirmarlo en el teléfono.

### 2.61 · La cancha pintada de Deportes vuelve en celus grandes (18 dic)

Sebas, en su iPhone 16 Pro Max, después de pasar celu-fluido: "el dibujado de fondo de las canchas desapareció de nuevo". No fue una mezcla de commits: la versión anterior y la nueva miden igual en Chromium (430 x 800: sin cancha en las dos; 430 x 880: 109 px en las dos).

**Causa.** La cancha vive en el aire que queda arriba del título (§2.55) y aparece si ese aire mide 40 px o más. La tarjeta y los tabs miden lo mismo en cualquier alto, así que el aire es lo que sobra de la pantalla. Antes de §2.60 Deportes medía 100dvh: cuando Safari escondía su barra al bajar, la sección crecía unos 80 a 90 px y ese aire alcanzaba para la cancha. §2.60 pasó a 100svh (el alto con la barra a la vista) para que la página no se acomodara al bajar, y en ese alto el aire queda en 0 a 40 px: sin cancha.

**Arreglo.** Deportes en celu mide 100lvh, el alto con la barra escondida. Como svh, lvh no cambia nunca, así que la página no vuelve a acomodarse; y es el alto que se ve mientras se baja, con la barra escondida. El aire extra queda arriba del título: la cancha vuelve con el mismo tamaño que tenía cuando le gustó. 100vh queda de respaldo (en iOS ya es el alto sin barras).

**Lo que cuesta y cómo se cubre.** Con la barra a la vista Deportes es unos 80 px más alto que la pantalla. Bajando a mano no se nota (al bajar la barra se esconde). Al llegar desde el menú o un ícono del hero, irA ahora baja lo justo para que los tabs queden a la vista sin esconder el título debajo del menú fijo. Simulando la barra (+90 px) en 430 x 746, 800 y 835: título a la vista (72 a 140 px) y tabs adentro (735 a 819 px de pantalla), cancha de 89 a 154 px. Sin barra simulada, en 746 y 800 los tabs ahora también quedan a la vista al llegar desde el menú (antes quedaban cortados unos píxeles).

**No se tocó:** la transición de color de la foto (a Sebas le gustó: queda igual), la comparativa (la refina él hoy) ni el tamaño de la tarjeta.

### 2.62 Comparativa rehecha: franja sólo en el celu, enfrentadas en tablet y compu (2026-12-23)

Marcelo la probó en compu y sintió lag; Sebas además vio que a lo ancho el telón de lado a lado no se justificaba. Pidió: que en el celu la franja se entienda y responda sin pensarlo, íconos profesionales, jerarquía clara, un rojo menos pálido, movimiento más chico y que la sección se sienta parte de la web.

- **Causa del lag:** apenas se dejaba de bajar, el telón cruzaba solo toda la tabla y repintaba el recorte, un lienzo del tamaño de la tabla y un desenfoque en cada cuadro.
- **Tablet y compu (desde 768 px):** las dos canchas enfrentadas y quietas, el rubro en el eje bajo el "vs". Entran las dos, así que tapar una no suma. En tablet la marca va arriba del texto; en compu, al costado, y el titular CESPAD un cuerpo más grande. Reemplaza §2.50.
- **Celu:** la franja se toca o se arrastra desde cualquier altura, en 136 px de ancho (llega al borde de la pantalla con el lado abierto). El círculo va solo a la altura del dedo, con un estirón leve según la velocidad (hasta 16 %). Un toque la manda al otro lado. Al soltar va al descanso más cercano. Fuera de la franja no se mueve. El lado abierto usa todo el ancho y muestra el detalle, que en el celu antes no se veía.
- **Presentación:** vaivén de 6 % del ancho (antes cruzaba 32 %).
- **La línea quedó libre:** los íconos estaban centrados sobre ella y el círculo los tapaba al bajar. El botón de WhatsApp también se corre mientras la tabla pasa por abajo (celu y tablet).
- **Íconos:** Tabler Icons (MIT), una sola familia: aguja con hilo, capas, grúa, lámpara, auriculares y flecha doble.
- **Color:** `--color-oxido` pasa de #b4673f a #d6382b. Filo rojo y ficha rojiza en la estándar, espejo del lima en la CESPAD.
- **Forma:** en celu es una carta con el radio y la esquina suave de las demás (`--radio-tarjeta`). Negritas con el criterio de Por qué elegirnos; el copy no cambió, salvo la línea nueva "Tocá o deslizá la franja".
- **Motor:** sin lienzo, sin chispas, sin desenfoque y sin recorte: sólo `transform`. Los estilos de seis rondas quedaron en un bloque.
- **Medido** (procesador frenado 4 veces, placa simulada): arrastrando la franja en 384 x 832, de 11–15 a 36–38 fps y la mitad de trabajo del hilo principal; bajando por la comparativa en compu, de 23–25 a 41–46 fps. En el resto de la página se probó apagar de a uno desenfoques, cartas, mezclas y video: ninguno cambió más que el ruido, así que no se tocaron. Límite: hay que confirmarlo en un teléfono real (A34 de Sebas).
- **Fuentes:** NN/g, tablas comparativas; WCAG 2.2, criterio 2.5.7 (lo que se arrastra también se hace con un toque).

### 2.63 Lo que parece tocable responde (2026-12-23)

Sebas miró a su papá usar la web: iba a tocar cosas y no pasaba nada. Recorrido de todo lo que tiene forma de botón, foto o ficha en 384 y 1440 px, tocando de verdad.
- **Hero:** la foto de cada deporte ocupa casi toda la pantalla y sólo respondía el ícono. Ahora lleva toda la foto.
- **Por qué elegirnos:** la tarjeta "Presupuesto sin cargo" llevó al formulario por un rato; Sebas la sintió como un error y volvió a ser sólo contenido (§2.64).
- **Links sueltos** (presupuesto de la comparativa, cómo usamos tus datos, privacidad): medían 17 a 19 px de alto; ahora 44 px táctiles sin cambiar cómo se ven.
- **Sin cambios:** fotos de Nosotros y números de Proceso (se leen como contenido).

### 2.64 Comparativa en celu: título a primera vista, una pantalla de alto y efectos de vuelta, más chicos (2026-12-23)

Sebas probó §2.62 en el celu: larga, con mucho texto, la barrera cruzaba de punta a punta con un toque, el botón lima no le gustó y extrañó los efectos y el nombre grande del lado cerrado. Pidió mirar las mejores comparativas y revisar el copy.

- **Título:** en el celu también se ve "Cancha estándar vs cancha CESPAD", partido en dos mitades sobre las columnas que nombra. Reemplaza los encabezados de la tabla. La bajada queda en una oración: "El precio inicial no siempre refleja el costo real."
- **Alto en 384 px:** la sección pasa de 1405 a 988 px y la tabla de 985 a 659: entra en una pantalla.
- **Lado cerrado:** una tira de 84 px con el nombre grande, vertical y centrado ("CESPAD" o "ESTÁNDAR"); el círculo nunca lo pisa.
- **Toque:** avanza un descanso. Con un lado abierto vuelve al medio; desde el medio abre el lado tocado. Zona de 80 px (era 136: agarraba toques que no eran para la franja).
- **Botón:** blanco tiza con la flecha doble. Sin línea de ayuda: el nombre en la tira y el botón alcanzan.
- **Efectos, reducidos:** rebote del 3 % (el original pasaba el 20 %), la línea se comba hasta 11 px (antes hasta 9 % del ancho) y suelta hasta 16 puntos de tiza (en equipos modestos, ninguno). El texto que sale se apaga antes de que entre el otro.
- **Copy de los detalles:** 10 frases de 35 a 46 letras, mismo hecho, una idea cada una. Los titulares no cambiaron. Reglas: las de `CONTEXTO_CLAUDE.md` punto 7 y las de la investigación de copy de Manfarita (dato antes que adjetivo, oración corta, sin relleno).
- **Referencias:** Beamy (Awwwards), guías de comparadores antes/después (arrancar al medio, los dos nombres siempre a la vista, zona de toque ancha con botón chico), anuncios "nosotros vs. ellos" (3 a 5 diferencias, mismas filas de los dos lados) y NN/g.
- **Medido** (celu con procesador frenado 4 veces, placa simulada): 23 a 31 fps arrastrando sin parar; el original, 11 a 15.

## 3. Lecciones de proceso

- **Cambios visibles, no sutiles.** El Bloque 12 se rechazó por "no veo que
  hayas cambiado nada". Mostrar antes/después con capturas.
- **Comparar con imágenes, Sebas elige.** Tipografía y lima salieron así y
  funcionó. Para cambios de copy o de identidad, comparar antes de aplicar.
- **Videos sólo si los pide.** Capturas fijas alcanzan.
- **Una variable por vez** (ya estaba en el punto 11 del contexto: el
  rediseño 4C se rechazó por cambiar todo junto).
- **Medir contra `main` cada bloque:** CLS, LCP, fps, formulario hasta
  WhatsApp, tabs con teclado, "reducir movimiento", desborde en 375–1440.
- **Al sacar un bloque de CSS, mirar qué secciones toca, no sólo su
  título.** §2.53 borró la comparativa junto con Deportes. Antes de cerrar
  una etapa: comparar texto, fuentes y capturas de cada sección contra la
  etapa anterior (§2.56).

---

## 4. Lo que sigue (fases del plan)

| Fase | Qué | Estado |
|---|---|---|
| 1 | Tipografía | Hecha (Bloque 15) |
| 2 | Sacar marcas de IA: cejas, numeración, vidrio, sombras, rebordes de 1 px | **Hecha** (17, 18 y 18b). Los 2 FAIL que quedan están explicados en §2.11 |
| 3 | Color y profundidad | **Hecha**: roles de color (16), campos de color (§2.13), línea de cancha sólo en el cierre (§2.14) |
| 4 | Secciones que cambian de forma (Por qué elegirnos sin tarjetas, Proceso con pasos que crecen) | Pendiente |
| 5 | Fotos reales (brief en `PLAN-IDENTIDAD.md` §3.6) | Depende de Marcelo |

> ⚠️ Pendiente: confirmar los colores de campo contra las muestras reales del
> césped que vende CESPAD.
