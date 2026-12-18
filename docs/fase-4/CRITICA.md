---
creado: 2026-12-10
estado: crítica independiente del PLAN.md v1 (no aplicada)
tags: [fase-4, critica, plan, grupo-cespad]
---

# Crítica del plan de la fase 4

Leí `BRIEF.md`, `PLAN.md`, las cuatro auditorías, `orden-y-comparativa.md`, `DECISIONES.md` y capturas de la rama a 390 y 1440 (escala 1). [C] = criterio mío; [V] = verificado en el repo o en capturas; [NV] = no verificado.

## 1. Visión: ¿le gana a la competencia o sólo corrige?
Bien: el criterio de éxito (§0) nombra tres rasgos propios y defendibles (color como decisión, cancha dibujada a escala, del club a la casa).
1. **Ningún paso entrega el criterio de éxito.** De los ~30 ítems, 27 son corrección (verdad, aria, píxel, tokens). La cancha dibujada sigue sólo en el cierre y el color como decisión sigue sólo en Deportes. El plan promete "reconocerse en tres segundos" y no tiene un bloque que lo construya. [V en el PLAN]
   → Sumar un **Bloque F0 "firma"** con dos piezas, mostradas a Sebas con capturas: (a) en cada deporte, el dibujo reglamentario de su cancha con medidas y fuente de la federación (pádel 20 × 10 m, etc.; sólo medidas verificadas con link), con la misma pintura lisa de `img/linea/`; (b) el nombre del deporte como momento display (hoy 40–64 px) con el campo de color detrás. Son las dos cosas que Atlantis no tiene y que no necesitan fotos.
2. **La meseta también viene de la densidad.** A 1440, Por qué ocupa ~320 px de contenido en una pantalla de 900; Proceso, ~330. Cuatro secciones a `100vh` con poco adentro se leen como "vacío oscuro" aunque cambies la forma de una. [V capturas 07 y 09] La regla viene de §2.2 (pedido de Sebas). → No reabrirla de prepo: mostrar a Sebas una captura de Por qué/Proceso con alto `auto` y 112 px de aire, al lado de la de hoy, y que elija.
3. **El plan no tiene ni un referente visual nuevo.** A1 dejó pendiente "2 casos de galería" y el plan no lo retoma. → Antes del Bloque D, una pasada corta de referentes de superficies deportivas y estudios de obra (candidatos [NV]: fieldturf.com, mondoworldwide.com, Vitsœ ya leído) para tomar patrones de *ficha técnica dibujada*.

## 2. Anti-slop
Bien: sacar el marquee, sacar los ✕ rojos, las frases de agencia y los placeholders ocultos.
1. **D2 + D3 es el versus de SaaS con otra ropa.** Dos columnas, ícono en círculo al medio, tilde del lado bueno, guion "—" donde no hay dato (maqueta O2) [V]. Pasar el lado izquierdo a preguntas no cambia la forma: sigue siendo "ellos mal / nosotros bien". → Un solo bloque con la forma de **planilla de obra**: "Antes de firmar, preguntá esto" — 4 filas numeradas, cada una con la pregunta grande y la respuesta de CESPAD debajo, sin ✕ ni ✓, con raya de tiza entre filas y el campo verde a sangre en la sección. Es propio del rubro (una planilla de inspección), contesta el precio y no acusa a nadie.
2. **D5 "pasos que crecen" con eje a la izquierda** es la línea de tiempo por defecto de cualquier generador (escalera o timeline vertical). Proceso hoy es lo más limpio de esa franja [V captura 09]. → Sacar D5 de Proceso; en Proceso sólo B4 (2×2 en 820) y el copy de D4. Gastar el cambio de forma en la Comparativa y en Parquización.
3. **B7 aplana el carácter.** La tabla de A2 mete el nombre del deporte (40–64 px) y el título de la Comparativa (35) en "título de pieza 24–28". El nombre del deporte en grande es de lo poco con personalidad en el medio de la página. → La meta deja de ser "5 tamaños" y pasa a ser "ningún tamaño fuera de un token": 4 fijos + 3 fluidos con nombre, y un `--display-deporte` explícito. Medir "valores sueltos", no "cantidad".
4. Por qué elegirnos sigue siendo el patrón de 3 tarjetas (A1 §5 lo dice). Se respeta, pero → que la promesa de A1 ("un dato concreto por tarjeta cuando Marcelo lo dé") quede como tarea en el Bloque E; sin eso la insignia sigue genérica.

## 3. Respeto por lo que eligió Sebas
Bien: Por qué intacta, tipografía B, lima, Deportes por color y cierre azul fuera de discusión.
1. **D4 toca Por qué sin decirlo.** "Equipos técnicos capacitados sólo en la Comparativa" obliga a sacarlo de la tarjeta Instalación de Por qué (está en negrita) [V captura 07]. → Decirlo en §5 como decisión explícita, o dejar la frase en Por qué y sacarla de la Comparativa y de Proceso 3.
2. **C6 "Por qué idéntica" está bien**, pero hay que capturar también el estado hover y clic (`capturas.py --estado`) además de reposo, en 390 y 1440.
3. El sistema puede evolucionar: el plan no propone ningún token nuevo de *identidad* (la línea de cancha como componente, el campo como superficie con nombre). → C4 y C8 tienen que documentar "Ilustración: línea de cancha" y "Superficie: campo" como piezas del sistema, para que la firma crezca sin volver a inventarla.

## 4. Escalabilidad real
Bien: trinquete (C2) y verificador que lee todo (C1): eso sí frena la deuda.
1. **El Bloque C es limpieza; no deja una receta de sección.** Lo que causó la meseta (todas las secciones con la misma forma) puede volver mañana. → Agregar a `componentes.md` 4 **formas de sección** con nombre (centrada, eje a un lado, a sangre con foto, campo de color) y la regla "dos secciones seguidas no repiten forma"; si es barato, que `verificar.py` la chequee leyendo un `data-forma` en cada `<section>`.
2. **"Sumar un deporte" toca 6 lugares** y C8 no lo dice: tab, panel, swatches, campo CSS (C4), JSON-LD `hasOfferCatalog` (A6), meta y Perfil de Empresa. → C8 con la lista completa en orden, y A6 escrito para que el catálogo salga de la misma lista que los tabs (aunque sea a mano, con comentario de "sincronizar con").
3. **Falta la plantilla de obra.** A3 guarda los restos en `docs/plantillas/`, pero no define la obra. → Una ficha con campos obligatorios (cliente con permiso, ciudad, deporte, fecha, foto propia, alt) y el componente `.card` de obra listo, oculto. Es lo que Atlantis tiene y lo primero que pide el dueño de complejo [A1 §1].

## 5. Orden y riesgo
Bien: A y C1–C2 primero, invisibles.
1. **"B, C3–C8 y D en paralelo" hace trabajo doble.** C5 (vidrio) y C6 (`.card`) sobre Comparativa y Proceso se tiran si D2 las rehace. B7 cambia alturas y cortes: si D se maqueta con el cuerpo a 16, se rehace. → Orden: A → C1–C4 → **decisión de B7** → D (con la Comparativa nueva nacida ya en tokens y en `.fila`/`.card`) → C5–C6 sólo en lo que sobrevive → B restantes.
2. **C7 (cortes a 600/992/1380) no puede dar "capturas idénticas"**: unificar 760 o 768 cambia el layout entre esos anchos por definición. → Sacarlo del bloque invisible; hacerlo sólo cuando un corte moleste, como cambio visible.
3. **B7 es el cambio de mayor riesgo de CLS y desborde** (50 elementos de 16 a 17, interlineados nuevos): reflujo en 375 y alturas del hero. → Un commit propio, con `todo.py` completo a 375 y el h1 del hero en 3 renglones verificado.
4. **Implementadores con modelo liviano en el Bloque D** es mala idea: es el bloque de juicio visual. → Liviano en A y C; D lo maqueta el orquestador o un agente fuerte con taste-skill.
5. A1 (número en el HTML) y B6 (FAB) tocan `main.js`: correr la prueba del formulario hasta `api.whatsapp.com` en cada uno; no tocar el `onload` ni la CSP (ningún ítem agrega script inline; mantenerlo así).

## 6. Verdad y SEO
Bien: sacar lo oculto, alt real, número en HTML, no hacer `llms.txt` ni `FAQPage`.
1. **El lado CESPAD tampoco está respaldado.** "Estructuras dimensionadas por ingeniería", "acero del calibre que corresponde", "Iluminación LED profesional, calculada", "control de calidad en cada etapa" [V maqueta]. El plan sólo cuestiona el lado ajeno. → Cada afirmación de la Comparativa pasa por Marcelo antes de D2; lo que no confirme, se va.
2. **A6 publica `hasOfferCatalog` con 5 deportes antes de la pregunta 8** ("qué deportes instalan hoy de verdad"). → A6 espera esa respuesta o sale sólo con lo confirmado.
3. **Fotos de procedencia dudosa** (logo WPT en `padel-verde.webp`, patio de `parquizacion-2.webp`, A2 #2) no están en el plan, y D5 propone justo "Parquización con foto a sangre". → Preguntar procedencia antes; una foto de banco a sangre es exactamente "obra que no es nuestra".
4. **Quedaron afuera:** "menos de 24hs" (A2 #15, plazo sin respaldo), la línea visible "desde Córdoba y Buenos Aires" (A3 §2, no necesita esperar más que la pregunta 2) y **bajar el formulario a 2 campos obligatorios** (A1 §1 y §4): es la mejora de conversión más directa y no está en ningún bloque. → Sumarlos a A.
5. **Medir clics a WhatsApp está en "fuera del código" y es código.** Sin eso no hay forma de saber si la fase 4 gana. → Pasarlo a A (evento propio en Vercel Analytics o equivalente; [NV] si el plan actual de Vercel incluye eventos personalizados; respetar la CSP).

## 7. Costo
Bien: no meter build, Stylelint ni `@layer`.
1. C7 no paga (ver 5.2). D5 en Proceso no paga (ver 2.2). D7 "pie de la Comparativa como link" desaparece si la Comparativa se rehace: fusionarlo en D2.
2. C3 completo (todos los `rgba`) no paga ahora: con el trinquete alcanza; migrar sólo lo que se toca en D.
3. Paga y es barato: A1, A2, A3, A5, A7, B1, B5, D6 (sacar marquee). Hacerlos primero y juntos donde sean del mismo archivo.

## Cambios que haría al plan
1. Sumar el Bloque F0 "firma" (cancha dibujada por deporte con medidas verificadas, nombre del deporte en display) y mostrarlo a Sebas antes que el resto de D.
2. Reemplazar D2+D3 por la "planilla de obra" sin ✕/✓; validar cada respuesta de CESPAD con Marcelo.
3. Reordenar: A → C1–C4 → B7 → D sobre el sistema → C5–C6 en lo que quede. Sacar C7 y D5-Proceso.
4. B7: meta "cero tamaños sueltos" con display del deporte protegido, no "5 tamaños".
5. Pasar a A: formulario con 2 obligatorios, medir clics a WhatsApp, "24hs" fuera, línea de base visible.
6. C8 con formas de sección con nombre, la lista de 6 lugares por deporte y la ficha de obra.

## Lo que le preguntaría a Sebas
1. ¿Querés que el medio de la página tenga momentos de dibujo de cancha (uno por deporte), o la cancha sólo en el cierre?
2. ¿Te muestro Por qué y Proceso con alto natural en vez de pantalla completa, al lado de hoy?
3. ¿Planilla "Antes de firmar, preguntá esto" o versus de dos columnas? (con capturas de las dos).
4. "Equipos técnicos capacitados": ¿se queda en Por qué (tu insignia) o en la Comparativa?
5. ¿Qué fotos son propias? (pádel con WPT, patio de parquización, Nosotros).
6. ¿El nombre del deporte en grande es parte de lo que te gusta de Deportes? (define si B7 lo toca).
