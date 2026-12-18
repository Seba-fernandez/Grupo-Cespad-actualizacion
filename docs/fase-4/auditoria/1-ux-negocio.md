---
creado: 2026-12-10
estado: auditoría 1 de la fase 4
tags: [fase-4, auditoria, ux, negocio, competencia, grupo-cespad]
---

# Auditoría 1 · Experiencia, negocio y competencia

Convención: **[F]** es dato con fuente (número al final). **[C]** es criterio propio. Capturas leídas: `rama` a 390 y 1440 px.
Lo que se ve en el sitio hoy sale de `index.html` de la rama; lo que está oculto (`hidden`) se marca como oculto.

## 1. Recorrido de cada perfil

**A · Dueño de complejo** (ticket más alto). Busca plazos, obra grande terminada, quién responde si falla, y el costo real.
- Lo encuentra: Deportes (pádel, fútbol), Comparativa (postventa, iluminación), formulario con "Club / complejo deportivo" y "Comparando presupuestos".
- Se traba: no hay una sola obra con nombre y ciudad (Proyectos y estadísticas ocultos). No hay plazo de obra ni rango de precio. Las fichas técnicas de Deportes están ocultas (`[Ej: …]`). La Comparativa, su objeción central, queda a cuatro secciones del botón.
- [F] Atlantis publica 13 obras con cliente y ciudad (`CONTEXTO_CLAUDE.md` §12). Es la prueba que este perfil busca primero.

**B · Familia con jardín.** Busca "cómo queda en una casa como la mía", si es apto para chicos y mascotas, y cuánto cuesta de orden.
- Lo encuentra: Parquización ("Verde todo el año, sin riego ni cortes", "Apto para chicos y mascotas") y el botón "Quiero mi presupuesto de parquización".
- Se traba: ninguna foto de jardín terminado en el recorrido principal; sin precio ni rango; el formulario tiene 4 campos obligatorios antes de hablar con una persona.
- [F] NN/g: "ofrecé rangos de precio rápidos en lugar de formularios largos" y mostrá el servicio completo, también para clientes chicos (fuente 4).

**C · Arquitecta/paisajista.** Busca ficha técnica, fotos de obra y cómo especificar.
- Lo encuentra: nada propio. No hay ficha, ni descarga, ni entrada para profesionales.
- Se traba: es el perfil peor atendido hoy. [F] Dinesen y Framery tienen un camino aparte para especificadores (fuentes 8 y 7).

**Los tres comparten:** una sola conversión (WhatsApp), bien resuelta (formulario arma el mensaje, botón flotante). Esa parte está a la par de Atlantis y mejor que Constructora Córdoba (sólo "Pedir presupuesto").

## 2. Orden recomendado

Hero, marquee, Nosotros, Deportes, Parquización, **Por qué elegirnos**, Proceso, **Comparativa (forma versus)**, Cierre azul, Contacto, footer. Es la opción O1 de `orden-y-comparativa.md` con la forma de versus de O3, y sin fusionar nada.

| Lugar | Razón |
|---|---|
| Hero | [F] el título, la bajada y el botón tienen que verse sin scrollear; ~57 % del tiempo de lectura es sobre el pliegue y 74 % en las dos primeras pantallas (fuente 2). |
| Marquee | Hoy repite los rubros del hero. Sacarlo o reemplazarlo (ver §5). |
| Nosotros | Define qué hacen. Ya promete "el estándar no se negocia"; las secciones siguientes lo demuestran. |
| Deportes, Parquización | El producto. Deportes primero porque es el ticket alto y el perfil A. |
| **Por qué elegirnos** | Se queda. Va justo después del producto: resume la insignia de calidad cuando el visitante ya vio qué se vende. [C] |
| Proceso | Baja la ansiedad de una compra grande: qué pasa después del clic. |
| **Comparativa** | Va última antes del cierre: contesta "el precio inicial no refleja el costo real" cuando el visitante está por decidir, a un scroll del botón. [C] Además [F] NN/g: lo más importante arriba y lo segundo cerca del final; el medio es lo que menos se recuerda (fuentes 2 y 3). El efecto de posición serial (primero y último se recuerdan más) es criterio general de NN/g que no pude verificar. |
| Cierre azul, Contacto | Sin cambios. |

**Comparativa, forma y orden.** Las dos cosas. Orden: al final, como arriba. Forma: filas a todo el ancho con un campo de color propio (versus de O3), porque hoy comparte la misma tarjeta oscura centrada que las otras cuatro secciones y por eso no se nota. En celu, cada fila apilada con rótulos visibles "Cancha estándar" y "Cancha CESPAD".
- Riesgo [C]: dos campos de color pleno pegados (verde y azul). Si Sebas lo ve pesado, dejar el campo verde sólo en el lado CESPAD, no en la sección entera.
- Riesgo de contenido [C]: el lado "estándar" afirma cosas de la competencia sin fuente ("estructuras que se deforman", "no cumple los lux mínimos"). Una comparación así necesita que cada fila se pueda defender con una norma o una medida de CESPAD. Mientras no haya dato, redactar el lado estándar como "lo que conviene preguntar" ("¿Cuántos lux entrega la iluminación?") en lugar de afirmar un defecto.

**Frases repetidas** (marcar [COPY], decide Sebas):
- "Equipos técnicos capacitados": dejarla sólo en la Comparativa. En Por qué > Instalación y Proceso 3 decir otra cosa real ("Piso nivelado y perímetro alineado, en cada obra" ya existe).
- "Sin cargo": queda en Por qué (tarjeta 3) y en el cierre. Proceso 1 pasa a "Nos contás qué necesitás."
- "Postventa": queda en la Comparativa. Proceso 4 pasa a "Entrega de la cancha lista para jugar."
- Por qué > Durabilidad y Comparativa dicen lo mismo de otra forma: dejar a Por qué como promesa corta y a la Comparativa como contraste. No sumar nada nuevo.

## 3. Personalidad diferencial frente a la competencia

Lo que se vio de ellos: Atlantis habla de **fábrica** ("hecho por la fábrica que lo instala", 30 años, 80 años de textil, CCGrass) y lleva al contacto con un calificador de 4 preguntas. El Espartano (alfombras y césped deportivo, fuente 6) se vende por diseño y colaboraciones con artistas. Constructora Córdoba vende **estructura y techos** para pádel, con promo en cuotas. En lo que leí, ninguno habla del **color de la cancha** ni de la **cancha como lugar**.

1. **El color como decisión.** Deportes cambia el fondo al elegir césped; el hero muestra cinco canchas de color real. En lo que leí de los tres, ninguno deja elegir color a la vista [C: revisé home y bundle, no todo el sitio]. Hacerlo el eje: el primer pantallazo ya vende "elegí cómo se ve tu cancha". Se ve: paneles de color, selector. Se lee: verbos de elegir, no adjetivos de calidad.
2. **Una cancha por deporte, con su dibujo reglamentario.** El cierre ya dibuja el área de fútbol con medidas reales. Repetir ese recurso en cada deporte (línea de cancha como dato, no como adorno). Atlantis publica las medidas en texto; CESPAD puede mostrarlas dibujadas. Se ve: trazo de cancha a escala. Se lee: medidas oficiales con la fuente de la federación (sólo si se verifican).
3. **Del club a la casa, la misma exigencia.** "Del club profesional al patio de tu casa" es el único eje que une a los perfiles A y B; la competencia sectoriza. Mostrar una obra grande y una chica con el mismo nivel de detalle de terminación.
4. **Tono directo, de obra, sin adjetivos de marketing.** Atlantis usa "el mejor precio y el mejor tiempo de entrega del mercado" (superlativo sin prueba). CESPAD puede decir lo que hace y lo que no: [F] Atlantis dice "por el momento no hacemos movimiento de suelo" y eso suma confianza (fuente 1); admitir límites es un rasgo que se copia en el criterio, no en la letra.
5. **Presencia humana de Marcelo y el equipo.** [F] Vitsœ (equipo de planificación con nombre) y NN/g coinciden: mostrar las personas que hacen el trabajo sube la confianza (fuentes 5 y 9). En lo que leí, ninguno de los tres lo muestra en su home. Requiere material real (§6).

## 4. Referentes (patrón concreto para CESPAD)

Todos leídos el 2026-12-10; descripción de su home, no copia.
1. **Vitsœ** (vitsoe.com, mobiliario de por vida). Home en bloques cortos: 3 tarjetas de producto, 4 pilares con una frase cada uno ("Por qué Vitsœ"), un módulo de servicio con CTA humano ("Conocé al equipo"), una sola cita de cliente, footer agrupado por público. Sin botón dominante. Patrón: **pilares de una frase** para Por qué elegirnos, y un CTA humano en el cierre.
2. **Dinesen** (dinesen.com, pisos de madera, ticket alto). Casos con lugar y arquitecto nombrados, una entrada aparte "Profesionales" con descargas, y un formulario que pregunta "Arquitecto / Diseñador / Particular". Patrón: **entrada para arquitectas** con ficha descargable, y **filtrar el contacto por perfil** (el formulario de CESPAD ya lo hace con "Tipo de proyecto").
3. **Framery** (framery.com, cabinas de oficina B2B). Hero con tres salidas: "Pedir cotización" (principal), "Para arquitectos" (por perfil) y video. Un bloque final con tres caminos según el grado de decisión. Patrón: **CTA secundaria por perfil** y **cierre con caminos por etapa** (el formulario tiene "¿En qué etapa estás?").
4. **Atlantis Sport** como referente de proceso, no de forma: calificador de cuatro preguntas que termina en WhatsApp con el mensaje armado. CESPAD ya tiene el formulario; falta bajarlo a 2 campos obligatorios y ofrecer el resto "opcional".
5. **El Espartano** (elespartano.com.ar): obras con nombre de cliente, colaboraciones con artistas, premios con fecha. Patrón: **autoría visible** (quién diseñó, quién construyó) como tono de estudio, aplicable cuando haya obras.
No pude verificar galerías Awwwards/Godly/Land-book en esta pasada; los cinco son sitios reales de marcas, no de galería. Pendiente: buscar 2 casos documentados en una galería.

## 5. Lista anti-slop (hoy y en las maquetas)

| Recurso | Por qué huele a plantilla | Corrección |
|---|---|---|
| Tres tarjetas oscuras con ícono, título y 2 líneas (Por qué elegirnos) | Es el patrón por defecto de "features" de cualquier generador | Sebas la quiere: mantener la insignia, pero sumarle un dato concreto de cada tarjeta (medida, material, plazo real) en lugar de adjetivos. Sin datos, mostrarla sólo con el ícono y la frase. |
| Ícono de escudo con tilde para "Alta durabilidad", tarjeta de crédito para "Presupuesto" | Metáfora genérica | Dejar los íconos que Sebas ya aprobó; evaluar uno propio por rubro sólo si hay obra detrás. |
| Marquee con los mismos rubros que el hero | Relleno de movimiento; repite | Sacar, o reemplazar por lugares reales de obra cuando existan. |
| "Estadísticas" +15 canchas, +5 años (oculto) | Números de plantilla, sin fuente | Mantener oculto hasta que Marcelo los confirme. |
| Comparativa con ✕ rojas y tildes | Tabla de versus de SaaS | Pasar a filas con campo (O3). Redactar el lado estándar como preguntas a hacer. |
| "Equipos técnicos capacitados", "máximo detalle y cuidado", "estándar no se negocia" | Frases de agencia, intercambiables | Reemplazar por una acción concreta de obra cuando haya dato. |
| Centrado total en cinco secciones seguidas | Ritmo plano | Alternar eje (izquierda/derecha) y fondo (campo verde, campo azul), como ya hace el cierre. |
| Subtítulo del hero en dos líneas ("en toda Argentina" + "Del club al patio") | Dos bajadas compiten | Una sola línea; la segunda va al hero como detalle. |
| `[Ej: Acero 3mm]` en fichas de Deportes | Placeholders (ocultos, bien) | No publicar hasta tener el dato real. Además esas fichas contienen "Drenaje" y "Homologación", palabras prohibidas. |

## 6. Qué bloquea la falta de material y qué hacer mientras tanto

Falta: fotos de obras propias, nombres de clientes con permiso, plazos, medidas y materiales reales, reseñas.
Es lo que más pesa: [F] NN/g, todos los participantes dijeron que leerían reseñas antes de contratar y desconfían de los testimonios del propio sitio (fuente 9). Sin esto el sitio compite con Atlantis sin su argumento de obras con nombre.

Mientras tanto, sin inventar:
- **Perfil de Empresa de Google** con reseñas reales: es el único lugar donde la prueba externa se construye sin material nuevo. Pedir a 5 clientes reales que dejen reseña. [F] NN/g: conectar con la web exterior suma credibilidad (fuente 9).
- **Una obra con permiso por mes**, con nombre y ciudad, aunque sea una sola. Atlantis demuestra que la procedencia pesa más que la calidad de la foto (`CONTEXTO_CLAUDE.md` §12).
- **Fotos del proceso** (base, armado, marcado): [F] NN/g pide mostrar el proceso y las personas, no sólo el resultado (fuente 9). Se pueden sacar en la próxima obra.
- **Un dato verificable por deporte** (medida reglamentaria de la federación, con link), que no requiere obra.
- **Pedir a Marcelo** los 3 datos ya listados en `CONTEXTO_CLAUDE.md` §10 y publicar sólo los confirmados.
- Mientras no haya Proyectos, **no dejar ningún link ni título que prometa obras** (hoy bien: la sección y el link están ocultos).

## Fuentes
1. Atlantis Sport, home, bundle y páginas de deporte: https://atlantissport.com.ar (leído 2026-12-10). Citas: "Fabricamos e instalamos…", "no hacemos movimiento de suelo", cuatro preguntas hasta WhatsApp.
2. NN/g, "Scrolling and Attention": https://www.nngroup.com/articles/scrolling-and-attention/ (57 % sobre el pliegue, 74 % en las dos primeras pantallas, estudio 2018).
3. NN/g, "Homepage design principles": https://www.nngroup.com/articles/homepage-design-principles/ (título y valor arriba, minimizar movimiento, jerarquía de tareas).
4. NN/g, "Trustworthy design": https://www.nngroup.com/articles/trustworthy-design/ (contacto visible, costos por adelantado, rangos de precio, mostrar el proceso y todos los segmentos, reseñas externas).
5. Vitsœ: https://www.vitsoe.com
6. El Espartano: https://www.elespartano.com.ar y Constructora Córdoba: https://www.constructoracordoba.com.ar
7. Framery: https://framery.com
8. Dinesen: https://dinesen.com
9. NN/g, ver 4 (mismo artículo para las reglas de confianza).
Prensa de precios y mercado (para criterio, sin cifras en el sitio): Perfil https://www.perfil.com/noticias/cordoba/el-nuevo-negocio-de-moda-en-cordoba-cuanto-cuesta-abrir-una-cancha-de-padel-y-cual-es-el-retorno.phtml ; Infonegocios https://infonegocios.info/nota-principal/el-boom-del-cesped-sintetico-no-se-detiene-ya-hay-200-canchas-llega-la-saturacion
No consultados (no los abrí): Krug, "Don't Make Me Think" (capítulos de "omitir palabras innecesarias" y de jerarquía visual); Refactoring UI; Baymard (su página de etiquetas no devolvió contenido). No se les atribuye ninguna regla.
