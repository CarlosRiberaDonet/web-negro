#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Capturas de la maqueta con Chromium headless + CDP.

Requiere:
  - servidor local en http://127.0.0.1:8765 (python3 -m http.server 8765)
  - Chromium con --remote-debugging-port=9222
  - paquete `websockets` (disponible en el entorno de Hermes)

Uso: /opt/hermes/.venv/bin/python3 tools/capturar_paginas.py
Genera las capturas en capturas/ (página completa y primer pliegue).
"""
import base64
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from probar_navegador import Navegador  # noqa: E402

DESTINO = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "capturas")

PAGINAS = [
    ("index.html", "inicio"),
    ("catalogo.html", "catalogo"),
    ("coche.html?id=mv-001", "coche"),
    ("financiacion.html", "financiacion"),
    ("vender.html", "vender"),
    ("sobre-nosotros.html", "sobre-nosotros"),
    ("contacto.html", "contacto"),
]

VIEWPORTS = (
    (1440, 1000, "1440"),
    (768, 1024, "768"),
    (390, 844, "390"),
)


def guardar(n, nombre, completa, ancho, alto):
    n.espiar(ancho, alto)
    datos = {"format": "png", "captureBeyondViewport": False}
    if completa:
        metricas = n.enviar("Page.getLayoutMetrics")
        tam = metricas.get("cssContentSize") or metricas["contentSize"]
        datos = {
            "format": "png",
            "captureBeyondViewport": True,
            "clip": {"x": 0, "y": 0, "width": ancho, "height": minimo(tam["height"], 20000), "scale": 1},
        }
    r = n.enviar("Page.captureScreenshot", datos)
    ruta = os.path.join(DESTINO, nombre)
    with open(ruta, "wb") as f:
        f.write(base64.b64decode(r["data"]))
    print("  captura:", nombre)


def minimo(a, b):
    return a if a < b else b


def cargar_todas_las_imagenes(n):
    """Fuerza la carga de imágenes lazy antes de la captura a página completa."""
    n.js(
        "(function(){document.querySelectorAll('img[loading=\\\"lazy\\\"]').forEach(function(i){i.loading='eager';});"
        "window.scrollTo(0, document.body.scrollHeight); window.scrollTo(0, 0); return true;})()"
    )
    time.sleep(0.6)


def main():
    os.makedirs(DESTINO, exist_ok=True)
    n = Navegador()

    for ancho, alto, sufijo in VIEWPORTS:
        print(f"\nViewport {ancho}x{alto}")
        for ruta, nombre in PAGINAS:
            n.navegar(ruta, 0.5)
            cargar_todas_las_imagenes(n)
            guardar(n, f"{nombre}-{sufijo}.png", True, ancho, alto)
            if sufijo == "1440":
                guardar(n, f"{nombre}-{sufijo}-pliegue.png", False, ancho, alto)

    print("\nViewport 320x720 (portada y catálogo)")
    n.espiar(320, 720)
    for ruta, nombre in PAGINAS[:2]:
        n.navegar(ruta, 0.5)
        cargar_todas_las_imagenes(n)
        guardar(n, f"{nombre}-320.png", True, 320, 720)

    print("\nErrores de consola:", n.errores_consola() or "ninguno")
    return 0


if __name__ == "__main__":
    sys.exit(main())
