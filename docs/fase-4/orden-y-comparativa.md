# Fase 4 · Orden de las secciones y Comparativa (maquetas para elegir)

Tres opciones, sin tocar `index.html`, `styles.css` ni `main.js`. Se inyectan sobre la página con
`herramientas/medir/capturas.py --js ... --css ...` (la maqueta reordena y rearma el DOM; el CSS le da forma).

Capturas: `img/recorrido.webp` (página entera, Hoy · O1 · O2 · O3, a 1440 y a 390; barra lima = Comparativa,
barra blanca = Por qué elegirnos), `img/comparativa-1440.webp` y `img/comparativa-390.webp` (Por qué y
Comparativa de hoy contra el versus de O2).

## Diagnóstico
1. De Parquización a Proceso hay cuatro secciones con la misma forma (tarjeta oscura centrada sobre fondo oscuro): el tramo del medio se aplana y la Comparativa pasa desapercibida.
2. "Equipos técnicos capacitados" está en Por qué, Comparativa y Proceso; "sin cargo" en Por qué y Proceso 1; "postventa" en Comparativa y Proceso 4.
3. Por qué elegirnos y la Comparativa dicen lo mismo dos veces (durabilidad, instalación).
4. La objeción "el precio no es el costo real" se contesta lejos del botón.

## Qué hace cada opción
- **O1 · Sólo reordenar** (`opciones/o1.js`). Por qué elegirnos queda como está; la Comparativa va después de Proceso, justo antes del cierre azul. Nada más cambia. Orden: ... Parquización, Por qué, Proceso, Comparativa, Cierre.
- **O2 · Versus en el lugar de Por qué** (`versus.js` + `o2.js` + `versus.css`). Por qué elegirnos desaparece; la Comparativa ocupa su lugar con forma propia: filas a todo el ancho separadas por línea de tiza, estándar a la izquierda (apagada, texto suave y ✕), CESPAD a la derecha sobre el campo verde (césped de la web con velo verde, raya lima arriba), línea de mitad de cancha en el centro con el ícono SVG de cada rubro dentro de un círculo de tiza. Título grande "Cancha estándar vs cancha CESPAD". Orden: ... Parquización, Versus, Proceso, Cierre.
- **O3 · Versus + reordenar** (`versus.js` + `o3.js` + `versus.css`). Lo mismo que O2, ubicado después de Proceso. Orden: ... Parquización, Proceso, Versus, Cierre.

En celu (< 760 px) cada fila se apila: ícono y rótulo, el lado estándar sobre superficie, el lado CESPAD sobre el campo verde, con rótulos "Cancha estándar" / "Cancha CESPAD" visibles (en compu los lee el lector de pantalla y los títulos de columna los muestran).

## Qué textos se mueven o se van (O2 y O3)
- Por qué > **Alta durabilidad**: su texto pasa a la fila Durabilidad (lado CESPAD). Se va el título "Alta durabilidad" (la fila se llama Durabilidad).
- Por qué > **Instalación**: "Equipos técnicos capacitados" ya estaba en la fila Instalación de la Comparativa; se le suma la frase "Piso nivelado y perímetro alineado, en cada obra."
- Por qué > **Presupuesto sin cargo**: se va. Lo cubren Proceso 1 ("Te asesoramos sin costo"), el cierre ("presupuesto sin cargo") y el contacto.
- Se conservan los íconos escudo y herramienta de Por qué; se suman dos íconos SVG nuevos (estructura e iluminación) y se reusa el de chat para Postventa.
- La luz que sigue al cursor sigue: cada fila lleva la clase `comparativa-col` y la escucha el mismo oyente de `main.js` (verificado: setea `--mx` y `--my`).
- Siguen repetidas "equipos técnicos capacitados" (Versus y Proceso 3) y "postventa" (Versus y Proceso 4): se resuelve en el copy de Proceso, y eso lo decide Sebas.

## Marcado [COPY] (para que Sebas apruebe)
- [COPY] Rótulos de fila: **Estructura**, **Iluminación**, **Postventa** (nuevos). **Durabilidad** e **Instalación** salen de los títulos de Por qué.
- [COPY] Durabilidad no tiene contraparte estándar en el copy actual: el lado izquierdo lleva un guion "—" (lectura de pantalla: "Sin dato"). Alternativa sin inventar nada: sacar la fila Durabilidad y dejar sólo las cuatro que ya comparan.
- [COPY] "Piso nivelado y perímetro alineado, en cada obra." pegado a la fila Instalación (texto existente, sólo cambia de lugar).

## Verificación (las tres opciones inyectadas, servidor local)
- `scrollWidth === clientWidth` en 375, 390, 820, 1280 y 1440: OK las tres.
- Tabs de Deportes con teclado (390 y 1440): OK. Formulario hasta `api.whatsapp.com` con el número `5491131496374` y los datos: OK.
- "Reducir movimiento": 0 animaciones corriendo y 0 reveals sin mostrar: OK. El link "Deportes" de la Comparativa se activa con Enter.
- Contraste: texto suave `#b9bcae` sobre `#141b16` y tiza `#ebebe5` sobre el campo verde (alrededor de `#1c4727`) superan 4,5:1 con holgura.
- Límites de la maqueta: las filas no llevan `data-reveal` (el observador ya corrió); en el HTML real sí. No se midieron CLS, LCP ni fps: son maqueta inyectada, se miden al aplicar la elegida.

## Juicio
- **O1** arregla el orden de la objeción y cuesta casi nada, pero deja la meseta (cuatro tarjetas oscuras seguidas, sólo en otro orden) y las repeticiones. Es la salida si Sebas no quiere perder ninguna tarjeta de Por qué.
- **O2** ataca la meseta y las repeticiones: una sección menos, y la Comparativa es la única con campo verde y filas a todo el ancho. Pierde la objeción cerca del botón: queda dos secciones antes del cierre.
- **O3** suma las dos cosas: del cierre azul para atrás el recorrido queda Proceso, campo verde, campo azul. Es la que mejor ritmo da y la que contesta el precio justo antes del botón. Riesgo: dos campos de color pleno pegados (verde y azul); se ve en `recorrido.webp` y a mí me parece que funcionan como "cancha verde, cancha azul", pero lo decide el ojo de Sebas. Mi voto: O3. Costo para Sebas: Por qué elegirnos deja de existir como sección (sus tarjetas, con efecto incluido, pasan a filas).
