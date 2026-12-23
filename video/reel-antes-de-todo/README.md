# Reel "Antes de todo está la cancha"

18,5 s, 1080 x 1920, 24 cuadros por segundo, 120 pulsos por minuto (un pulso cada 12 cuadros).

**Guion (voz):** Antes del punto. Antes del ace. Antes del gol. Antes del try. Antes del corto. Está la cancha. Grupo CESPAD. Canchas de césped sintético para cada deporte. Pedí tu presupuesto sin cargo.

**Cómo se arma** (`REEL_DIR` = carpeta de trabajo, fuera del repo):

1. Clips en `gen/` (generados con ElevenLabs, Kling 3 Pro) y sus cuadros en `fr/<clip>/`.
2. `recortes/`: máscaras de tenis y hockey (`matte.py`), rugby (`isn.py`) y seguimiento del pasto en fútbol (`track.py`), para que las palabras queden metidas en la escena.
3. `python componer.py <toma> todo` por cada toma: padel, tenis, futbol, rugby, hockey, vacia, marca, colores, cierre.
4. `python mezclar.py`: voz, música y golpes a −14 LUFS.
5. `./exportar.sh salida.mp4`.

Las tomas deportivas son generadas con IA: no se presentan como obras de CESPAD.
El MP4 (43 MB), los clips y las máscaras quedan fuera del repo por peso.
