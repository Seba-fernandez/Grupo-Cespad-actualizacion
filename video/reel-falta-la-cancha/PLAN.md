# Reel 2: "Pelota tenés. Te falta la cancha."

Estado: terminado el 2026-12-23. El MP4 (47 MB) y los clips quedan fuera del repo por peso; `cuadros/` tiene las fotos de partida, hechas con IA.

**Idea:** una pelota gira en el aire porque abajo no hay cancha. Llega el césped, pica y empieza el juego.
**Objetivo:** que el interesado escriba. Queda claro qué se vende antes del segundo 5.
**Voz:** Franco (`jbWMqMKDKL7X0v1DXTHH`), enérgico y con potencia. A la voz se le escribe "Grupo Séspad".

| Tiempo | Imagen | Voz | En pantalla |
|---|---|---|---|
| 0 a 3 s | Las cinco pelotas girando en el aire, barrido con blur entre una y otra | Pelota tenés. | PELOTA TENÉS |
| 3 a 5,5 s | Se corta la música. El césped se desenrolla abajo de la pelota, cae y pica | Te falta la cancha. | TE FALTA LA CANCHA |
| 5,5 a 14 s | Un pique y un jugador por deporte, cada uno en su sintético | De pádel. De tenis. De fútbol. De rugby. De hockey. | Nombre del deporte |
| 14 a 22 s | Logo y botón | Grupo CESPAD. Instalamos canchas de césped sintético en toda la Argentina. Escribinos: el presupuesto es sin cargo y te contestamos en menos de 24 horas. | GRUPO CESPAD / PRESUPUESTO SIN CARGO / grupocespad.com |

## Cómo se ve cada césped

Referencia de textura: fotos macro reales en `img/_originales/` (azul, verde, terracota, negro).

| Deporte | Fibra | Aspecto | Evitar |
|---|---|---|---|
| Pádel | 10 a 15 mm | Azul, mate, arena fina entre fibras, línea blanca integrada | Fibras gruesas, piedritas |
| Tenis | Corta, con arena | Terracota parejo, fibra visible de cerca | Polvo, tierra suelta, huellas |
| Fútbol | 50 a 60 mm | Dos tonos de verde, hoja fina, caucho negro abajo | Pasto natural, barro |
| Rugby | Desde 50 mm, 60 recomendado | Más alto y tupido, caucho que salta al caer | Barro en brazos y pelota |
| Hockey de agua | 10 a 18 mm, sin relleno | Alfombra densa y rizada, película de agua | Burbujas, arena, fibras largas |

Fuentes: FIH (Hockey Turf and Field Standards), World Rugby (Regulation 22), Realturf y Polytan (fútbol), tiendapadelpoint.com (pádel).
Las medidas son del rubro, para guiar la imagen. No se publican como ficha de CESPAD sin confirmación de Marcelo.

## Cómo se arma

1. Clips de Kling 3 Pro (5 s cada uno) a partir de `cuadros/`, y voz de Franco (toma 3).
2. `recortes/`: pelotas sueltas para la apertura y jugadores para que el nombre del deporte pase por detrás.
3. `python componer.py <toma> todo`: pelotas, falta, padel, tenis, futbol, rugby, hockey, marca, producto, cierre. Usa las herramientas de `../reel-antes-de-todo/componer.py`.
4. `python mezclar.py` y `./exportar.sh salida.mp4`.

El montaje borra logos ajenos que la IA dibujó en la ropa, la segunda pelota que apareció en pádel y repara la línea en rugby.
Las tomas deportivas son hechas con IA: no se presentan como obras de CESPAD.
