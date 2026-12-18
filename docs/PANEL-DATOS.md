# Lo que el panel (próxima rama) necesita de la web

Resumen para arrancar la rama del panel / funnel. Describe lo que la web de
`rediseno-visual` ya captura hoy y lo que falta para que un lead llegue al
panel con su origen. No define el panel: eso lo decide la investigación de
funnel y competencia, que va por otro lado.

## 1. Hoy el lead no se guarda en ningún lado

El formulario no tiene backend. Al enviar arma un mensaje y abre WhatsApp
(`api.whatsapp.com`, número de `CONFIG.whatsapp` o el de `CONFIG.ruteo` según
el deporte). Lo único que queda registrado es un evento de medición:

- Vercel Web Analytics: `va('event', { name: 'whatsapp', data: { origen } })`
- Microsoft Clarity: `clarity('event', 'whatsapp_' + origen)`

Si la persona abre WhatsApp y no manda el mensaje, el lead se pierde y nadie
se entera. Ése es el primer hueco que el panel tiene que tapar.

## 2. Campos del formulario

| name | Obligatorio | Tipo | Valores |
|---|---|---|---|
| `nombre` | sí | texto | libre |
| `ciudad` | sí | texto | libre |
| `deporte` | sí (al menos una) | casillas (varias, §2.60): llegan separadas por coma | Fútbol, Pádel, Tenis, Rugby, Hockey, Parquización / Espacios verdes, Otro |
| `proyecto` | sí | radio | Club / complejo deportivo, Casa particular, Jardín / bar / espacio urbano, Municipio / institución, Otro |
| `etapa` | no | radio | Recién explorando ideas, Comparando presupuestos, Listo para avanzar |
| `espacio` | no | texto | medidas aproximadas |
| `mensaje` | no | texto largo | libre |

Falta un dato de contacto propio: hoy el teléfono sale de WhatsApp, así que
si el mensaje no se manda no hay cómo volver a contactar. Para el panel
conviene pedir teléfono (con el código de área ya armado) en el paso de
"Tus datos", y guardar el lead **antes** de abrir WhatsApp.

`etapa` es la mejor señal de calificación que hay: "Listo para avanzar"
debería entrar al panel como prioridad.

## 3. Eventos que ya existen

| Evento | Dónde | `origen` |
|---|---|---|
| `whatsapp` | cualquier enlace a WhatsApp y el envío del formulario | `formulario`, `flotante`, `deporte-<padel/tenis/...>`, el `data-origen` del enlace o el `id` de la sección |
| `ir_a_formulario` | botones que llevan a `#contacto` | `id` de la sección o `menu` |

## 4. Eventos que faltan (para medir el embudo)

1. `form_inicio`: primer campo tocado.
2. `form_paso` con `{ paso: 1|2|3 }`: en el celu, cada "Siguiente".
3. `form_error` con `{ campo }`: validación que frena el envío.
4. `form_envio`: igual que `whatsapp/formulario`, pero con el lead ya guardado.
5. `deporte_tab` con `{ deporte }` y `deporte_color` con `{ color }`: qué miran.
6. `comparativa_uso`: la persona movió el tirador al menos una vez.

Con eso se arma el embudo: visita → ir_a_formulario → form_inicio → paso 2
→ paso 3 → envío, partido por origen y por dispositivo.

## 5. Origen del lead

Al guardar el lead conviene adjuntar:

- `utm_source`, `utm_medium`, `utm_campaign` de la URL de entrada (guardados
  en `sessionStorage` en la primera carga, porque la persona puede navegar
  antes de enviar).
- `document.referrer` de la primera carga.
- Dispositivo: celu / tablet / compu (por ancho) y si es táctil.
- La sección desde la que llegó al formulario (el `origen` de
  `ir_a_formulario`).
- El deporte de la pestaña que tenía abierta en Deportes, si no coincide con
  el que eligió.

## 6. Límites que hay que respetar

- CSP de `vercel.json`: `connect-src` hoy sólo permite Vercel, Clarity y Bing. Un
  endpoint propio (Supabase u otro) tiene que sumarse ahí.
- Datos personales: nombre, ciudad y teléfono. Hace falta un aviso de
  privacidad antes de guardarlos (y ya hace falta por Clarity, que graba
  sesiones). Ley 25.326 de Argentina.
- Sin backend propio no hay que poner claves en el front: el guardado tiene
  que ir por una función del servidor o por una política de inserción
  limitada.
