# Reel "Recambio de césped"

24 s, 1080 x 1920, 24 cuadros por segundo. Rehace el reel viejo de recambio: mismo guion de base, con voz de Franco.

**Voz:** Tus jugadores ya se dieron cuenta. La pelota pica distinto. Se sueltan las fibras. La arena se va a los costados. Y reservan enfrente. La cancha ya la tenés. Cambiale el césped. Nivelación milimétrica, uniones termoselladas y control en cada etapa. Grupo CESPAD. Escribinos: el presupuesto es sin cargo y te contestamos en menos de 24 horas.

- La cancha gastada (`cuadros/vieja.jpg`) comparte cámara con la nueva: el césped nuevo se desenrolla encima.
- El pique muerto está animado con la pelota real recortada, sin IA.
- Sin caras: pelota, césped, piernas y siluetas lejanas.
- Sonidos grabados o generados como grabación; sin ruido blanco.
- `cuadros/` son imágenes hechas con IA: no se presentan como un "antes y después" real.

Orden: `python componer.py <toma> todo`, `python mezclar.py`, `./exportar.sh salida.mp4` (con `REEL_DIR`). Usa `../reel-falta-la-cancha/componer.py`. El MP4 queda fuera del repo por peso.
