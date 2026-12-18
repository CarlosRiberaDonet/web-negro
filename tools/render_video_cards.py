#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Renderiza con Chromium las piezas gráficas del vídeo MotorVega:
portada, cierre, escena responsive y rótulos transparentes por escena.

Requiere Chromium en --remote-debugging-port=9222 y el paquete `websockets`.
Uso: /opt/hermes/.venv/bin/python3 tools/render_video_cards.py
Salida: tarjetas-video/*.png
"""
import base64
import json
import os
import sys
import time
import urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from probar_navegador import Navegador  # noqa: E402

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLANTILLA = os.path.join(RAIZ, "tools", "video_plantilla.html")
CONFIG = os.path.join(RAIZ, "tools", "video_escenas.json")
DESTINO = os.path.join(RAIZ, "tarjetas-video")
os.makedirs(DESTINO, exist_ok=True)


def cargar(n, modo, **params):
    q = {"modo": modo}
    q.update(params)
    url = "file://" + PLANTILLA + "?" + urllib.parse.urlencode(q)
    n.enviar("Page.navigate", {"url": url})
    limite = time.time() + 20
    while time.time() < limite:
        time.sleep(0.15)
        try:
            if n.js("document.readyState") == "complete" and n.js("location.href").startswith("file://"):
                break
        except Exception:
            continue
    # esperar a que todas las imágenes estén cargadas
    for _ in range(60):
        try:
            pendientes = n.js(
                "Array.prototype.filter.call(document.images, function(i){return !i.complete || !i.naturalWidth;}).length"
            )
            if not pendientes:
                break
        except Exception:
            pass
        time.sleep(0.15)
    time.sleep(0.35)


def capturar(n, nombre, transparente=False):
    if transparente:
        n.enviar("Emulation.setDefaultBackgroundColorOverride", {"color": {"r": 0, "g": 0, "b": 0, "a": 0}})
    else:
        n.enviar("Emulation.setDefaultBackgroundColorOverride", {"color": {"r": 255, "g": 255, "b": 255, "a": 1}})
    r = n.enviar("Page.captureScreenshot", {
        "format": "png", "fromSurface": True, "captureBeyondViewport": False,
        "omitBackground": transparente,
    })
    ruta = os.path.join(DESTINO, nombre + ".png")
    with open(ruta, "wb") as f:
        f.write(base64.b64decode(r["data"]))
    print(f"  {nombre}.png ({os.path.getsize(ruta) // 1024} KB)")
    return ruta


def main():
    with open(CONFIG, encoding="utf-8") as f:
        cfg = json.load(f)
    n = Navegador()
    n.enviar("Emulation.setDeviceMetricsOverride", {"width": 1920, "height": 1080, "deviceScaleFactor": 1, "mobile": False})

    print("Piezas opacas")
    for modo, nombre in (("portada", "portada"), ("responsable", "responsable"), ("cierre", "cierre")):
        cargar(n, modo)
        capturar(n, nombre, transparente=False)

    print("Rótulos (fondo transparente)")
    for esc in cfg["escenas"]:
        cargar(n, "rotulo", num=esc["num"], titulo=esc["titulo"], sub=esc["sub"])
        capturar(n, "rotulo_" + esc["num"], transparente=True)

    n.enviar("Emulation.setDefaultBackgroundColorOverride", {"color": {"r": 255, "g": 255, "b": 255, "a": 1}})
    print("Errores de consola:", n.errores_consola() or "ninguno")
    return 0


if __name__ == "__main__":
    sys.exit(main())
