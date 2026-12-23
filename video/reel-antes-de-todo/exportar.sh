#!/bin/sh
# Une cuadros y mezcla. REEL_DIR=... ./exportar.sh salida.mp4
ffmpeg -v error -y -framerate 24 -i "$REEL_DIR/out/%04d.png" -i "$REEL_DIR/mix.wav" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
 -c:v libx264 -preset slow -crf 17 -maxrate 18M -bufsize 30M -profile:v high -g 48 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
 -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$1"
