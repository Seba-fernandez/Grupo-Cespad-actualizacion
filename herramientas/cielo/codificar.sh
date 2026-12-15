#!/bin/sh
# Cielo de Parquización (DECISIONES §2.31). Pasos para regenerarlo:
#   python3 plano_par.py                 # campo de nubes en el plano (≈5 min, 4 núcleos)
#   python3 video.py 1920 1080 20 24 prm_h.json master_h.mkv   # compu (≈20 min)
#   python3 video.py 1080 1920 20 24 prm_v.json master_v.mkv   # celu
#   sh codificar.sh master_h.mkv ../../img/cielo/cielo-h
#   sh codificar.sh master_v.mkv ../../img/cielo/cielo-v
# Los colores salen de --cielo-* (render.py); prm_*.json: cobertura (c0, c1),
# luz, claro detrás del texto, velocidad. El loop es sin costura: el cuadro
# que seguiría al último es el primero.
set -e
IN="$1"; OUT="$2"
CRF_AV1="${CRF_AV1:-34}"; CRF_264="${CRF_264:-25}"
ffmpeg -y -loglevel error -i "$IN" -an \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p10le" \
  -c:v libsvtav1 -preset 4 -crf "$CRF_AV1" -g 240 -svtav1-params tune=0 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  "$OUT-av1.webm"
ffmpeg -y -loglevel error -i "$IN" -an \
  -vf "scale=out_color_matrix=bt709:out_range=tv:sws_dither=ed,format=yuv420p" \
  -c:v libx264 -preset veryslow -crf "$CRF_264" -x264-params aq-mode=3:aq-strength=1.2:deblock=-1,-1 -profile:v high -level 4.0 -g 240 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart "$OUT-h264.mp4"
# poster: el primer cuadro
ffmpeg -y -loglevel error -i "$IN" -frames:v 1 -vf "format=rgb24" /tmp/poster.png
python3 -c "from PIL import Image; Image.open('/tmp/poster.png').save('$OUT.webp', quality=82, method=6)"
ls -la "$OUT"*
