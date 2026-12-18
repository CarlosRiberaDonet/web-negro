#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Reestiliza las ilustraciones SVG para el rediseño v2 (idempotente).

- Coches: elimina los rótulos tipográficos incrustados (ruido y texto duplicado
  con las tarjetas) y pasa el fondo y el círculo al neutro cálido de la v2.
- Mapa: recolorea a la paleta v2 (neutro + acento verde + tinta) y unifica la
  tipografía a sans.

Se ejecuta una sola vez sobre los SVG de `assets/img/`; el resultado ya está
versionado en el proyecto. Uso: python3 tools/reestilizar_ilustraciones.py
"""
import os
import re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COCHES = os.path.join(RAIZ, "assets", "img", "coches")
MAPA = os.path.join(RAIZ, "assets", "img", "mapa.svg")

# Fondo y círculo de las ilustraciones de coche → neutros v2
COLORES_COCHE = {
    "#EFE9DD": "#F0EEE9",
    "#E5DECE": "#E8E5DE",
    "#E8E2D5": "#F0EEE9",
}

# Mapa → paleta v2
COLORES_MAPA = {
    "#E8E2D5": "#F0EEE9",
    "#DCD5C4": "#E4E1D9",
    "#C7D2BE": "#D6E2D6",
    "#B4C4AC": "#BFD0BE",
    "#F7F4EC": "#FBFAF8",
    "#F7F4EE": "#F5F3EE",
    "#DAD3C2": "#DAD6CC",
    "#CFC8B8": "#C9C5BC",
    "#AAB8B2": "#C6CCD1",
    "#0A2C25": "#14181C",
    "#0F3D33": "#0F5B45",
    "#7B7C70": "#5E656C",
    "#4F5751": "#5E656C",
}


def recolorear(texto, mapa):
    for viejo, nuevo in mapa.items():
        texto = texto.replace(viejo, nuevo)
    return texto


def procesar_coches():
    cambiados = 0
    for nombre in sorted(os.listdir(COCHES)):
        if not nombre.endswith(".svg"):
            continue
        ruta = os.path.join(COCHES, nombre)
        with open(ruta, encoding="utf-8") as fh:
            original = fh.read()
        nuevo = re.sub(r"<text\b[^>]*>.*?</text>", "", original, flags=re.S)
        nuevo = recolorear(nuevo, COLORES_COCHE)
        # Vistas laterales: encuadre más cerrado (16:10) para que el coche llene la tarjeta
        if nombre.endswith("-lateral.svg") and 'viewBox="0 0 800 500"' in nuevo:
            nuevo = nuevo.replace('viewBox="0 0 800 500"', 'viewBox="90 75 680 425"', 1)
        if nuevo != original:
            with open(ruta, "w", encoding="utf-8") as fh:
                fh.write(nuevo)
            cambiados += 1
    return cambiados


def procesar_mapa():
    with open(MAPA, encoding="utf-8") as fh:
        original = fh.read()
    nuevo = recolorear(original, COLORES_MAPA)
    # La etiqueta de la sede pasa a tinta; el resto de usos de #0F5B45 (pin, brújula) se mantienen
    nuevo = nuevo.replace('<rect x="470" y="224" width="256" height="58" rx="6" fill="#0F5B45"/>',
                          '<rect x="470" y="224" width="256" height="58" rx="6" fill="#14181C"/>')
    nuevo = nuevo.replace('<rect x="470" y="224" width="256" height="58" rx="6" fill="#14181C"/>',
                          '<rect x="456" y="220" width="318" height="62" rx="6" fill="#14181C"/>')
    nuevo = nuevo.replace('<text x="482" y="248"', '<text x="470" y="246"')
    nuevo = nuevo.replace('font-size="15" font-weight="700" fill="#F5F3EE">MotorVega', 'font-size="14" font-weight="700" fill="#F5F3EE">MotorVega')
    nuevo = nuevo.replace('<text x="482" y="264"', '<text x="470" y="264"')
    nuevo = nuevo.replace("font-family=\"Georgia, 'Times New Roman', serif\"", "font-family=\"'Helvetica Neue', Arial, sans-serif\"")
    # Rótulo superior que queda bajo la franja de aviso y brújula demasiado alta: se limpian
    nuevo = re.sub(r'<text x="360" y="30"[^>]*>CALLE DE LOS OLIVOS</text>', "", nuevo)
    nuevo = nuevo.replace('<g transform="translate(742,58)">', '<g transform="translate(742,74)">')
    if nuevo != original:
        with open(MAPA, "w", encoding="utf-8") as fh:
            fh.write(nuevo)
        return True
    return False


def main():
    coches = procesar_coches()
    mapa = procesar_mapa()
    print(f"Ilustraciones de coche actualizadas: {coches}/72")
    print("Mapa actualizado:", "sí" if mapa else "sin cambios")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
