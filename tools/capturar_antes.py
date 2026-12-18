#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Capturas de la v1 (referencia) para comparar con el rediseño.

Sirve la copia v1 en http://127.0.0.1:8766 (python3 -m http.server 8766 --directory .../compraventa-web)
y Chromium con --remote-debugging-port=9222.

Uso: /opt/hermes/.venv/bin/python3 tools/capturar_antes.py
Genera 3 capturas en capturas-antes/.
"""
import base64
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from probar_navegador import Navegador  # noqa: E402

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DESTINO = os.path.join(RAIZ, "capturas-antes")
BASE_V1 = "http://127.0.0.1:8766/"

CAPTURAS = [
    ("index.html", "inicio-antes-1440.png", 1440, 1000),
    ("catalogo.html", "catalogo-antes-1440.png", 1440, 1000),
    ("coche.html?id=mv-001", "coche-antes-1440.png", 1440, 1000),
]


def main():
    os.makedirs(DESTINO, exist_ok=True)
    n = Navegador()
    for ruta, nombre, ancho, alto in CAPTURAS:
        n.espiar(ancho, alto)
        n.navegar(BASE_V1 + ruta, 0.6)
        metricas = n.enviar("Page.getLayoutMetrics")
        tam = metricas.get("cssContentSize") or metricas["contentSize"]
        datos = {
            "format": "png",
            "captureBeyondViewport": True,
            "clip": {"x": 0, "y": 0, "width": ancho, "height": min(tam["height"], 20000), "scale": 1},
        }
        r = n.enviar("Page.captureScreenshot", datos)
        ruta_salida = os.path.join(DESTINO, nombre)
        with open(ruta_salida, "wb") as f:
            f.write(base64.b64decode(r["data"]))
        print("  captura v1:", nombre, f"({ancho}x{round(min(tam['height'], 20000))})")
    print("Errores de consola:", n.errores_consola() or "ninguno")
    return 0


if __name__ == "__main__":
    sys.exit(main())
