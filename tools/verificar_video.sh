#!/usr/bin/env bash
# Verifica el vídeo demo de MotorVega: ffprobe, fotogramas de muestra y tamaño.
# Uso: bash tools/verificar_video.sh
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
MP4="$RAIZ/MotorVega-demo.mp4"
PORTADA="$RAIZ/MotorVega-demo-portada.png"
MUESTRAS="$RAIZ/muestras-video"
FFMPEG="${FFMPEG:-/usr/local/bin/ffmpeg}"
FFPROBE="${FFPROBE:-/usr/local/bin/ffprobe}"

[ -f "$MP4" ] || { echo "No existe $MP4"; exit 1; }

echo "=== 1. ffprobe del MP4 ==="
"$FFPROBE" -v error -select_streams v:0 \
  -show_entries stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,avg_frame_rate,nb_frames \
  -show_entries format=format_name,duration,size,bit_rate \
  -of default=nw=1 "$MP4"

echo
echo "=== 2. Pistas del contenedor (debe haber solo vídeo, sin audio) ==="
"$FFPROBE" -v error -show_entries stream=index,codec_type,codec_name -of csv=p=0 "$MP4"

echo
echo "=== 3. Fotogramas decodificados y duración exacta ==="
"$FFPROBE" -v error -count_frames -select_streams v:0 \
  -show_entries stream=nb_read_frames -show_entries format=duration \
  -of default=nw=1 "$MP4"

echo
echo "=== 4. Extracción de fotogramas de muestra (uno por bloque) ==="
mkdir -p "$MUESTRAS"
rm -f "$MUESTRAS"/*.png
tiempos=(
  "2.5:01-portada"
  "7.0:02-inicio"
  "25.0:03-catalogo-filtrado"
  "30.5:04-ficha-vehiculo"
  "44.0:05-financiacion"
  "53.0:06-vender"
  "60.5:07-sobre-nosotros"
  "68.5:08-contacto"
  "74.0:09-diseno-adaptable"
  "80.0:10-cierre"
)
for item in "${tiempos[@]}"; do
  t="${item%%:*}"
  nombre="${item##*:}"
  destino="$MUESTRAS/$nombre.png"
  "$FFMPEG" -y -loglevel error -ss "$t" -i "$MP4" -frames:v 1 -q:v 1 "$destino"
  yavg=$("$FFPROBE" -v error -f lavfi -i "movie=$destino,signalstats" -show_entries frame_tags=lavfi.signalstats.YAVG -of default=nw=1:nk=1 | head -1)
  printf "  %-24s t=%-5ss  YAVG=%s\n" "$nombre" "$t" "$yavg"
done

echo
echo "=== 5. Detección de tramos negros (solo fundidos de transición) ==="
"$FFMPEG" -hide_banner -i "$MP4" -vf "blackdetect=d=0.2:pix_th=0.06" -an -f null - 2>&1 | grep -E "blackdetect" || echo "  sin tramos negros detectados"

echo
echo "=== 6. Tamaño y archivos finales ==="
ls -la "$MP4" "$PORTADA"
echo
echo "=== 7. Comprobación de umbrales (45-120 s, < 40 MB) ==="
duracion=$("$FFPROBE" -v error -show_entries format=duration -of default=nw=1:nk=1 "$MP4")
tam_bytes=$(stat -c %s "$MP4")
awk -v d="$duracion" -v b="$tam_bytes" 'BEGIN{
  printf "  duración = %.2f s  -> %s\n", d, (d>=45 && d<=120) ? "OK" : "FUERA DE RANGO";
  printf "  tamaño   = %.2f MB -> %s\n", b/1048576, (b < 40*1048576) ? "OK" : "DEMASIADO GRANDE";
}'
