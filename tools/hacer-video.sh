#!/usr/bin/env bash
# Genera el vídeo demo de MotorVega de principio a fin.
#
#   bash tools/hacer-video.sh
#
# Pasos:
#   1. Sirve la maqueta en localhost (python3 -m http.server, puerto 8767).
#   2. Captura las páginas a 1920x1080 y los móviles a 390x844 @2x con Chromium headless.
#   3. Renderiza portada, cierre, escena responsive y rótulos transparentes.
#   4. Monta el MP4 con ffmpeg (H.264, yuv420p, 1920x1080, 30 fps, sin audio).
#   5. Verifica el resultado con ffprobe y extrae fotogramas de muestra.
#
# Requisitos: ffmpeg/ffprobe, python3, Chromium (CDP en el puerto 9222 o se arranca solo)
# y el paquete `websockets` en el Python indicado por $PY.
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
PY="${PY:-/opt/hermes/.venv/bin/python3}"
PUERTO="${MV_PUERTO:-8767}"
cd "$RAIZ"

# --- Servidor estático temporal ---
python3 -m http.server "$PUERTO" --bind 127.0.0.1 --directory "$RAIZ" >/dev/null 2>&1 &
SRV_PID=$!
CHROME_PID=""
limpiar() {
  [ -n "$CHROME_PID" ] && kill "$CHROME_PID" 2>/dev/null || true
  kill "$SRV_PID" 2>/dev/null || true
}
trap limpiar EXIT

for _ in $(seq 1 40); do
  if curl -fs -o /dev/null "http://127.0.0.1:$PUERTO/index.html" 2>/dev/null; then break; fi
  sleep 0.25
done
curl -fs -o /dev/null "http://127.0.0.1:$PUERTO/index.html" || { echo "No arrancó el servidor local"; exit 1; }

# --- Chromium con CDP (solo si no hay uno escuchando en 9222) ---
if ! curl -fsS -o /dev/null "http://127.0.0.1:9222/json/version"; then
  CHROME_BIN="${CHROME_BIN:-$(ls -d /opt/hermes/tools/chromium-*/chrome-linux64/chrome 2>/dev/null | head -1 || true)}"
  [ -n "$CHROME_BIN" ] || { echo "No se encontró Chromium; define CHROME_BIN"; exit 1; }
  "$CHROME_BIN" --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --hide-scrollbars \
    --remote-debugging-port=9222 --user-data-dir=/tmp/motorvega-video-cdp about:blank >/dev/null 2>&1 &
  CHROME_PID=$!
  for _ in $(seq 1 60); do
    if curl -fsS -o /dev/null "http://127.0.0.1:9222/json/version"; then break; fi
    sleep 0.25
  done
fi

echo "== 1/4 Capturas de la maqueta =="
MV_BASE="http://127.0.0.1:$PUERTO/" "$PY" tools/capturas_video.py

echo "== 2/4 Tarjetas y rótulos =="
"$PY" tools/render_video_cards.py

echo "== 3/4 Montaje del vídeo =="
"$PY" tools/montar_video.py

echo "== 4/4 Verificación =="
bash tools/verificar_video.sh
