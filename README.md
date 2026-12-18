# Grupo CESPAD — landing

Landing de una empresa de canchas de césped sintético y parquización que opera
desde Córdoba a todo el país. La hice yo, de cero, sin framework y sin build
step: se sirve tal cual está en el repo.

La conversión del sitio es una sola: que el visitante abra WhatsApp. No hay
checkout ni reserva online, así que todo está ordenado para acortar ese camino.

**[Ver en vivo](https://www.grupocespad.com/)**

| Desktop | Mobile |
|---|---|
| ![Desktop](preview-desktop.webp) | ![Mobile](preview-mobile.webp) |

## Por qué sin framework

El sitio es una landing de una sola página con cinco módulos de interacción.
Meter React acá significaba sumar un build step, un bundle y un paso de deploy
para resolver problemas que no tengo. HTML + CSS + JS vanilla me dejó el control
fino sobre el orden de carga, que es donde se juega el PageSpeed, y el proyecto
lo va a mantener alguien que no necesariamente sabe npm.

## Stack

HTML5 semántico, CSS3 con custom properties, JS vanilla en IIFEs. Deploy en
Vercel, una preview por rama, con dominio propio y DNS en Cloudflare. Fuentes alojadas en el sitio: Sofia Sans Extra Condensed (títulos), Sofia Sans (texto), Tourney (botones de deportes) y Anybody (números), todas con licencia OFL.
Métricas con Vercel Analytics y mapas de calor con Microsoft Clarity.

Cada módulo de `main.js` hace early-return si su markup no existe, así que se
puede borrar una sección entera del HTML sin romper el resto. El número de
WhatsApp vive en un solo objeto `CONFIG` y de ahí sale el FAB, el teléfono
visible, los botones de cada deporte y el mensaje que arma el formulario.

## Performance

De 12.6 MB de payload inicial a ~3 MB. **92 en mobile, 90 en desktop.**

Lo que más movió la aguja, en orden:

- Recompresión de todas las imágenes a WebP con presets distintos por uso
  (texturas a 200px q78, fotos de cancha a 1200px q80, aéreas a 900px q75).
  Los originales quedan versionados aparte para poder rehacerlo.
- CSS crítico del above-the-fold inline en el `<head>` y `styles.css` diferido.
- Preload del LCP y de las dos woff2 que se ven arriba de todo.
- `content-visibility` en las secciones de abajo.
- `width` y `height` reales en cada `<img>` para no pagar CLS.

Las fuentes van alojadas en el sitio y cada una tiene una fuente de respaldo
con las medidas ajustadas (`size-adjust`, `ascent-override`) sacadas de los
archivos con fontTools. Mientras carga la real, el respaldo ocupa exactamente
lo mismo, así que el cambio no mueve nada: el CLS pasó de 0.19 a 0.

## Lo que me parece más interesante del código

**Hero de cinco paneles.** Cinco fotos aéreas, una por deporte. Cada una es un
`<img>` real y no un `background-image`, justamente para que el preload scanner
las agarre antes de leer el CSS. Tocar un ícono activa el tab del deporte
correspondiente y baja a la sección: dos clics hasta WhatsApp.

**Tabs de Deportes.** Patrón ARIA completo con roving tabindex, navegación por
flechas y prefetch de la foto al pasar el mouse. Tres listeners delegados en
lugar de diecisiete individuales: agregar un deporte es markup, no JS.

**Swatches de color de césped.** Un configurador de producto en miniatura:
cambiás el color y cambia la foto de la cancha. Los colores disponibles varían
por deporte y también salen del markup.

**Sistema de superficies.** Seis tokens en `:root` componen todas las piezas
translúcidas: ruido de superficie, reflejo especular, canto, filtro y dos
relieves opuestos. El sistema distingue superficie elevada (lo que flota:
tarjetas, tabs, botones sobre foto) de superficie hundida (lo que recibe algo:
inputs y el panel de swatches), y esa distinción es lo único que separa a una
de otra. El canto es un `::before` con `mask-composite`, porque un degradé no
entra en `border`. Con fallback para navegadores sin `mask-composite` y sin
`backdrop-filter`.

**Escala tipográfica.** Diez escalones en tokens, de 12px a 48px. Los títulos
de sección van aparte, en dos pesos fluidos: el grande para las secciones donde
el visitante decide algo y el chico para las que argumentan a favor de esa
decisión. Antes de tokenizar había 29 tamaños sueltos, y once de ellos caían
entre 11 y 15px, o sea diferencias que nadie distingue.

**Fondo de césped en WebGL.** La franja de cierre tiene un fondo de fibras de
césped dibujado con WebGL, sin librerías. Va en dos pasadas: primero calculo el
viento una vez por fibra en una textura chica y después dibujo las fibras
leyéndola; calcularlo por píxel costaba cien veces más (19 fps contra 60 en un
celular simulado). Se descarga sólo cuando la sección se acerca, se mueve unos
segundos y deja de dibujar, y tiene un guardián que baja la resolución o lo
apaga si el equipo no llega.

**Carrusel de parquización.** Flechas en desktop, swipe en mobile con
resistencia en las puntas. Los dots los arma el JS según cuántas slides haya,
así que sumar una foto es un `<li>` más.

**Sección de insumos.** El sitio vende obra llave en mano, pero también
material suelto, que es otro comprador. Esa sección es una lista de consulta:
marcás los materiales y el botón arma el mensaje de WhatsApp con lo elegido.
Sin JavaScript sigue funcionando, porque el enlace ya viene armado y el script
sólo lo reescribe. Y si no hay ningún material cargado, la sección se oculta
sola con `:has()`, así que se puede publicar vacía.

## Seguridad

CSP con `script-src 'self'`, sin `unsafe-inline`. Para llegar ahí saqué el
único script inline que quedaba y lo mudé a `main.js`. El `onload` que carga
el CSS diferido no se puede mover sin perder el truco de performance, así que
va por hash con `unsafe-hashes`. Desde que las fuentes son propias, `font-src`
es sólo `'self'`. `style-src` sí necesita
`unsafe-inline`, porque los swatches de color pasan su textura por atributo
`style` y los hashes no aplican a eso.

Lo probé inyectando la política como `<meta>` antes de deployarla: el primer
intento bloqueaba los `onload` y dejaba la mitad de abajo de la página sin
estilos. Un CSP se rompe en silencio, así que conviene verlo fallar en local.
Me volvió a pasar con Clarity: pegué el snippet oficial, que es inline, y el
CSP lo bloqueó sin avisar. Lo cargo desde `main.js` y sus dominios están
habilitados uno por uno.

Además: XFO, COOP, CORP, nosniff, Referrer-Policy, Permissions-Policy y HSTS.

## SEO

La URL canónica, el Open Graph y el JSON-LD de organización apuntan al dominio
propio (`www.grupocespad.com`); el apex redirige ahí con un 308. `robots.txt` y
`sitemap.xml` están en la raíz y la propiedad está verificada en Search Console.
La `og:image` es `.jpg` y no `.webp` a propósito: WhatsApp y Facebook no leen
webp de forma confiable en la vista previa.

## Accesibilidad

Skip link, `:focus-visible` con outline de 3px en todo el sitio, targets de
44px, ARIA completo en los tabs, navegación por teclado, `prefers-reduced-motion`
respetado y contraste AA verificado sobre las superficies reales (medí el pixel
detrás del texto, no el valor del token).

## Estructura

```
index.html       markup + sprite SVG + CSS crítico inline
styles.css       hoja principal, índice numerado arriba del archivo
main.js          módulos IIFE independientes
cancha-viva.js   fondo de césped en WebGL, carga diferida
fonts/           las cuatro fuentes, con sus licencias OFL
docs/            plan de identidad, decisiones y mediciones
vercel.json      headers de seguridad
.vercelignore    lo que no se publica: notas, docs y originales
robots.txt       apunta al sitemap
sitemap.xml      una sola URL: es una landing de una página
.gitattributes   fija LF: sin esto los hashes del CSP se rompen en Windows
design-system/   tokens, reglas y guías de componentes, con un verificador
                 que los compara contra styles.css
img/             webp servidos
img/_originales/ fuentes de recompresión, no se sirven
```

Ojo con una cosa: el CSS crítico inline duplica a propósito reglas del header y
del hero que también están en `styles.css`. Si tocás una, tocá la otra.

## Estado

En desarrollo. Hay secciones que existen en el HTML pero están con `[hidden]`
esperando contenido real: proyectos, testimonios y las métricas de la empresa.
Preferí dejarlas escritas y apagadas antes que publicar números inventados.

## Derechos

© 2026 Juan Sebastián Fernandez. Todos los derechos reservados.

El código está publicado para que se pueda ver como parte de mi portfolio, no
para reutilizarlo. La marca, el logo, las fotos y los textos son de Grupo CESPAD.
