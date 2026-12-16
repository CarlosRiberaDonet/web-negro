#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generador de ilustraciones SVG propias de la maqueta MotorVega.
Uso (solo para autoría; el sitio es estático y no necesita ejecutarlo):
    python3 tools/generar_imagenes.py
Genera:
    assets/img/coches/<id>-lateral.svg   (imagen principal)
    assets/img/coches/<id>-trasera.svg   (recorte trasero)
    assets/img/coches/<id>-llanta.svg    (detalle de llanta)
    assets/img/coches/<id>-interior.svg  (salpicadero)
    assets/img/favicon.svg
    assets/img/logo-motorvega.svg
    assets/img/mapa.svg
"""
import os
import random
from xml.sax.saxutils import escape

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(RAIZ, "assets", "img")
COCHES = os.path.join(IMG, "coches")

# ---------------------------------------------------------------------------
# Paleta de la maqueta
# ---------------------------------------------------------------------------
TINTA = "#14201D"
VERDE = "#0F3D33"
VERDE_OSC = "#0A2C25"
CREMA = "#F7F4EE"
AMBAR = "#E0A13C"
FONDO_PLACA = "#EFE9DD"
DISCO = "#E5DECE"
CRISTAL = "#2C3A3F"

FUENTE_SERIF = "Georgia, 'Times New Roman', serif"
FUENTE_SANS = "'Helvetica Neue', Arial, sans-serif"

# ---------------------------------------------------------------------------
# Vehículos (los mismos datos que js/datos.js; aquí solo lo necesario para
# dibujar). Cada entrada: id, marca, modelo, version, tipo, colorHex, color,
# combustible, anio, cambio.
# ---------------------------------------------------------------------------
VEHICULOS = [
    # id, marca, modelo, version, tipo, hex, combustible, anio, cambio
    ("mv-001", "SEAT", "León", "1.5 TSI 130 CV FR", "Compacto", "#9E2B25", "Gasolina", 2021, "Manual"),
    ("mv-002", "Volkswagen", "Tiguan", "2.0 TDI 150 CV Life", "SUV", "#5D6367", "Diésel", 2020, "Automático"),
    ("mv-003", "Renault", "Clio", "1.0 TCe 90 CV Intens", "Utilitario", "#B9562A", "Gasolina", 2022, "Manual"),
    ("mv-004", "Toyota", "Corolla", "2.0 Hybrid 196 CV GR Sport", "Compacto", "#E3E0D9", "Híbrido", 2022, "Automático"),
    ("mv-005", "Hyundai", "Tucson", "1.6 TGDi 150 CV Style", "SUV", "#24476B", "Gasolina", 2021, "Automático"),
    ("mv-006", "Peugeot", "308", "1.2 PureTech 110 CV Allure", "Compacto", "#1F3A5F", "Gasolina", 2019, "Manual"),
    ("mv-007", "BMW", "Serie 3", "320d 190 CV Advantage", "Berlina", "#1B1F23", "Diésel", 2019, "Automático"),
    ("mv-008", "Kia", "Sportage", "1.6 CRDi 136 CV Drive", "SUV", "#B3B7B9", "Diésel", 2020, "Manual"),
    ("mv-009", "Opel", "Corsa", "1.2 100 CV Elegance", "Utilitario", "#3C6B5F", "Gasolina", 2021, "Manual"),
    ("mv-010", "Ford", "Focus", "1.5 EcoBlue 120 CV ST-Line", "Compacto", "#4B5156", "Diésel", 2020, "Manual"),
    ("mv-011", "Audi", "A4 Avant", "2.0 TDI 150 CV S line", "Familiar", "#E7E5DF", "Diésel", 2019, "Automático"),
    ("mv-012", "Dacia", "Duster", "1.0 TCe 100 CV Essential", "SUV", "#AE9674", "Gasolina", 2021, "Manual"),
    ("mv-013", "Tesla", "Model 3", "RWD 283 CV", "Berlina", "#E6E4DE", "Eléctrico", 2021, "Automático"),
    ("mv-014", "Citroën", "C4", "1.2 PureTech 130 CV Shine", "Compacto", "#33506E", "Gasolina", 2021, "Automático"),
    ("mv-015", "Mazda", "CX-5", "2.2 Skyactiv-D 150 CV Evolution", "SUV", "#8C1F2A", "Diésel", 2018, "Manual"),
    ("mv-016", "Toyota", "RAV4", "2.5 Hybrid 218 CV Advance", "SUV", "#545A5E", "Híbrido", 2020, "Automático"),
    ("mv-017", "Ford", "Mustang", "5.0 V8 GT 450 CV", "Deportivo", "#9C1C1C", "Gasolina", 2018, "Manual"),
    ("mv-018", "Mercedes-Benz", "Clase A", "200 d 150 CV Style", "Compacto", "#686D71", "Diésel", 2019, "Automático"),
]

# ---------------------------------------------------------------------------
# Geometría de las siluetas laterales (viewBox 800 x 500, suelo y = 396)
# ---------------------------------------------------------------------------
# perfil: puntos (x, y) desde la parte delantera inferior, pasando por el
# techo, hasta la parte trasera inferior. Se cierran con una línea recta.
# cristal: polígono de la superficie acristalada.
# pilares: líneas verticales (x_arriba, y_arriba, x_abajo, y_abajo).
TIPOS = {
    "Compacto": {
        "perfil": [(706, 360), (714, 326), (700, 286), (598, 272), (548, 270), (466, 220),
                   (360, 212), (288, 220), (212, 270), (172, 278), (160, 306), (166, 340), (176, 360)],
        "cristal": [(544, 267), (474, 229), (300, 230), (232, 266)],
        "pilares": [(440, 228, 434, 267), (338, 230, 334, 267)],
        "rueda_tras": 238, "rueda_del": 590, "radio": 45,
        "capo": 276, "maletero": 274, "frente": 706, "trasera": 162,
        "techo": 212, "techo_ini": 470, "techo_fin": 290, "barras": False,
    },
    "Utilitario": {
        "perfil": [(700, 360), (708, 326), (692, 284), (600, 274), (548, 270), (474, 222),
                   (366, 212), (282, 220), (214, 264), (176, 272), (162, 298), (164, 334), (174, 360)],
        "cristal": [(543, 266), (477, 230), (371, 222), (295, 230), (228, 262)],
        "pilares": [(438, 228, 432, 264), (334, 222, 330, 264)],
        "rueda_tras": 240, "rueda_del": 588, "radio": 42,
        "capo": 276, "maletero": 268, "frente": 700, "trasera": 164,
        "techo": 212, "techo_ini": 476, "techo_fin": 288, "barras": False,
    },
    "Berlina": {
        "perfil": [(708, 360), (715, 326), (700, 284), (600, 276), (546, 272), (462, 218),
                   (358, 210), (292, 218), (244, 268), (196, 274), (166, 284), (156, 316),
                   (162, 344), (172, 360)],
        "cristal": [(542, 268), (466, 226), (300, 226), (252, 264)],
        "pilares": [(436, 226, 430, 266), (336, 226, 332, 266)],
        "rueda_tras": 232, "rueda_del": 594, "radio": 46,
        "capo": 278, "maletero": 272, "frente": 706, "trasera": 158,
        "techo": 210, "techo_ini": 464, "techo_fin": 292, "barras": False,
    },
    "SUV": {
        "perfil": [(706, 356), (716, 322), (704, 278), (668, 262), (600, 256), (556, 252),
                   (474, 198), (360, 190), (262, 198), (206, 246), (172, 256), (156, 282),
                   (152, 322), (160, 348), (170, 356)],
        "cristal": [(548, 249), (478, 207), (270, 207), (218, 242)],
        "pilares": [(440, 206, 434, 248), (336, 206, 332, 246)],
        "rueda_tras": 238, "rueda_del": 592, "radio": 50,
        "capo": 258, "maletero": 254, "frente": 706, "trasera": 154,
        "techo": 190, "techo_ini": 478, "techo_fin": 264, "barras": True,
    },
    "Familiar": {
        "perfil": [(706, 360), (714, 326), (700, 284), (600, 274), (550, 270), (470, 214),
                   (360, 206), (232, 210), (186, 226), (166, 268), (154, 310), (158, 342), (170, 360)],
        "cristal": [(544, 266), (472, 222), (242, 220), (188, 250), (182, 263)],
        "pilares": [(438, 220, 432, 265), (334, 220, 330, 265), (240, 220, 238, 248)],
        "rueda_tras": 228, "rueda_del": 594, "radio": 46,
        "capo": 276, "maletero": 270, "frente": 706, "trasera": 156,
        "techo": 206, "techo_ini": 474, "techo_fin": 236, "barras": True,
    },
    "Deportivo": {
        "perfil": [(710, 358), (717, 328), (702, 290), (610, 280), (544, 276), (472, 236),
                   (368, 228), (292, 238), (210, 282), (174, 292), (158, 318), (160, 342), (172, 358)],
        "cristal": [(538, 272), (476, 246), (380, 238), (300, 246), (234, 276)],
        "pilares": [(438, 237, 432, 272), (338, 237, 334, 272)],
        "rueda_tras": 226, "rueda_del": 596, "radio": 48,
        "capo": 284, "maletero": 288, "frente": 708, "trasera": 160,
        "techo": 228, "techo_ini": 476, "techo_fin": 296, "barras": False,
    },
}


def curva_catmull(puntos):
    """Curva abierta de Catmull-Rom convertida a béziers cúbicos."""
    d = "M %.1f %.1f" % puntos[0]
    n = len(puntos)
    for i in range(n - 1):
        p0 = puntos[i - 1] if i > 0 else puntos[i]
        p1 = puntos[i]
        p2 = puntos[i + 1]
        p3 = puntos[i + 2] if i + 2 < n else puntos[i + 1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6.0, p1[1] + (p2[1] - p0[1]) / 6.0)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6.0, p2[1] - (p3[1] - p1[1]) / 6.0)
        d += " C %.1f %.1f %.1f %.1f %.1f %.1f" % (c1[0], c1[1], c2[0], c2[1], p2[0], p2[1])
    return d + " Z"


def rueda(cx, cy, r):
    """Llanta sobria: neumático oscuro, llanta clara, cinco radios."""
    partes = []
    partes.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#1B211F"/>' % (cx, cy, r))
    partes.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#C9CDCA"/>' % (cx, cy, r * 0.64))
    partes.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="#8B918E" stroke-width="1.5"/>' % (cx, cy, r * 0.64))
    partes.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#DDE0DD"/>' % (cx, cy, r * 0.47))
    for k in range(5):
        import math
        a = -math.pi / 2 + k * 2 * math.pi / 5
        px = cx + math.cos(a) * r * 0.34
        py = cy + math.sin(a) * r * 0.34
        partes.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#767C79"/>' % (px, py, r * 0.085))
    partes.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#767C79"/>' % (cx, cy, r * 0.14))
    return "".join(partes)


def coche_lateral(t, color, uid):
    """Devuelve el grupo SVG del vehículo (sin texto), en coordenadas 800x500."""
    r = t["radio"]
    cy = 396 - r
    g = []
    # sombra bajo el coche
    g.append('<ellipse cx="440" cy="393" rx="292" ry="9" fill="%s" opacity="0.10"/>' % TINTA)
    # linea de suelo
    g.append('<line x1="108" y1="396" x2="692" y2="396" stroke="%s" stroke-opacity="0.18" stroke-width="1.5"/>' % TINTA)
    # carrocería
    g.append('<path d="%s" fill="%s" stroke="%s" stroke-opacity="0.38" stroke-width="1.5" stroke-linejoin="round"/>'
             % (curva_catmull(t["perfil"]), color, TINTA))
    # pasos de rueda (recorte del color del disco de fondo)
    for cx in (t["rueda_tras"], t["rueda_del"]):
        g.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (cx, cy, r + 13, DISCO))
    # cristales
    pts = " ".join("%.1f,%.1f" % p for p in t["cristal"])
    g.append('<polygon points="%s" fill="%s"/>' % (pts, CRISTAL))
    # brillo tenue en el cristal
    c0 = t["cristal"][1]
    c1 = t["cristal"][2]
    g.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="3" stroke-linecap="round"/>'
             % (c0[0] + 14, c0[1] + 7, c1[0] - 16, c1[1] + 4))
    # pilares
    for (x1, y1, x2, y2) in t["pilares"]:
        g.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="9" stroke-linecap="round"/>'
                 % (x1, y1, x2, y2, color))
    # barras de techo
    if t["barras"]:
        y = t["techo"] - 10
        g.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#262C2A" stroke-width="4.5" stroke-linecap="round"/>'
                 % (t["techo_ini"] + 18, y, t["techo_fin"] - 16, y))
        for x in (t["techo_ini"] + 40, t["techo_fin"] - 38):
            g.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#262C2A" stroke-width="4"/>'
                     % (x, y, x, t["techo"] + 2))
    # retrovisor
    mx = 548 if t["techo"] > 220 else 552
    my = t["capo"] - 16
    g.append('<rect x="%.1f" y="%.1f" width="24" height="12" rx="5" fill="%s" stroke="%s" stroke-opacity="0.45" stroke-width="1.2"/>'
             % (mx, my, color, TINTA))
    # manillas de puerta
    hy = 318 if t["techo"] > 215 else 304
    for hx in (472, 366):
        g.append('<rect x="%.1f" y="%.1f" width="22" height="5" rx="2.5" fill="%s" fill-opacity="0.40"/>' % (hx, hy, TINTA))
    # faro delantero y piloto trasero
    g.append('<rect x="%.1f" y="%.1f" width="46" height="13" rx="6" fill="#F1E4BC" stroke="%s" stroke-opacity="0.40" stroke-width="1.2"/>'
             % (t["frente"] - 62, t["capo"] + 7, TINTA))
    g.append('<rect x="%.1f" y="%.1f" width="34" height="13" rx="4" fill="#A8261E" stroke="%s" stroke-opacity="0.35" stroke-width="1.2"/>'
             % (t["trasera"] + 6, t["maletero"] + 8, TINTA))
    # ruedas
    g.append(rueda(t["rueda_tras"], cy, r))
    g.append(rueda(t["rueda_del"], cy, r))
    return "".join(g)


def placa_texto(v):
    """Textos editoriales de la placa (esquinas)."""
    _id, marca, modelo, version, _tipo, _hex, combustible, anio, cambio = v
    nombre = "%s %s" % (marca, modelo)
    t = []
    t.append('<text x="40" y="48" font-family="%s" font-size="11" font-weight="700" letter-spacing="2.4" fill="%s">MOTORVEGA · OCASIÓN CERTIFICADA</text>'
             % (FUENTE_SANS, VERDE))
    t.append('<text x="40" y="92" font-family="%s" font-size="37" font-weight="700" fill="%s">%s</text>'
             % (FUENTE_SERIF, TINTA, escape(nombre)))
    t.append('<text x="40" y="117" font-family="%s" font-size="15" fill="#4F5751">%s</text>'
             % (FUENTE_SANS, escape(version)))
    t.append('<text x="760" y="48" text-anchor="end" font-family="%s" font-size="11" letter-spacing="1.4" fill="#4F5751">REF. %s</text>'
             % (FUENTE_SANS, _id.upper()))
    t.append('<text x="40" y="466" font-family="%s" font-size="13" font-weight="700" letter-spacing="0.4" fill="#39423E">%s · %s · %s</text>'
             % (FUENTE_SANS, escape(combustible), escape(cambio), anio))
    t.append('<text x="760" y="466" text-anchor="end" font-family="%s" font-size="10.5" letter-spacing="0.6" fill="#4F5751">Ilustración de maqueta</text>'
             % (FUENTE_SANS))
    return "".join(t)


def svg_placa(contenido, viewbox="0 0 800 500", etiqueta=""):
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s" width="800" height="500" role="img" aria-label="%s">'
        '%s</svg>' % (viewbox, escape(etiqueta), contenido)
    )


def imagen_lateral(v):
    _id, marca, modelo, version, tipo, color, _cb, _anio, _cambio = v
    t = TIPOS[tipo]
    fondo = ('<rect width="800" height="500" fill="%s"/>'
             '<circle cx="440" cy="310" r="300" fill="%s"/>' % (FONDO_PLACA, DISCO))
    cuerpo = coche_lateral(t, color, _id)
    etiqueta = "Ilustración de maqueta del %s %s %s" % (marca, modelo, version)
    return svg_placa(fondo + cuerpo + placa_texto(v), "0 0 800 500", etiqueta)


def imagen_trasera(v):
    _id, marca, modelo, version, tipo, color, _cb, _anio, _cambio = v
    t = TIPOS[tipo]
    fondo = ('<rect width="800" height="500" fill="%s"/>'
             '<circle cx="440" cy="310" r="300" fill="%s"/>' % (FONDO_PLACA, DISCO))
    cuerpo = coche_lateral(t, color, _id)
    tag = ('<text x="352" y="424" font-family="%s" font-size="10.5" font-weight="700" letter-spacing="1.8" fill="#39423E">ZONA TRASERA</text>'
           % FUENTE_SANS)
    etiqueta = "Ilustración de la zona trasera del %s %s" % (marca, modelo)
    return svg_placa(fondo + cuerpo + tag, "330 140 480 300", etiqueta)


def imagen_llanta(v):
    _id, marca, modelo, version, tipo, color, _cb, _anio, _cambio = v
    t = TIPOS[tipo]
    fondo = ('<rect width="800" height="500" fill="%s"/>'
             '<circle cx="440" cy="310" r="300" fill="%s"/>' % (FONDO_PLACA, DISCO))
    cuerpo = coche_lateral(t, color, _id)
    x0 = t["rueda_del"] - 160
    tag = ('<text x="%.1f" y="434" font-family="%s" font-size="10.5" font-weight="700" letter-spacing="1.8" fill="#39423E">DETALLE DE LLANTA</text>'
           % (x0 + 18, FUENTE_SANS))
    etiqueta = "Ilustración del detalle de llanta del %s %s" % (marca, modelo)
    return svg_placa(fondo + cuerpo + tag, "%.0f 246 320 200" % x0, etiqueta)


def imagen_interior(v):
    _id, marca, modelo, version, _tipo, _hex, _cb, _anio, _cambio = v
    nombre = "%s %s" % (marca, modelo)
    g = []
    g.append('<rect width="800" height="500" fill="#EAE4D8"/>')
    # parabrisas / fondo superior
    g.append('<rect x="0" y="0" width="800" height="212" fill="#DBD4C4"/>')
    g.append('<rect x="0" y="212" width="800" height="290" fill="#202826"/>')
    # salpicadero (curva superior)
    g.append('<path d="M 0 262 C 170 214 470 198 800 228 L 800 500 L 0 500 Z" fill="#242D2A"/>')
    g.append('<path d="M 0 300 C 220 268 520 262 800 280" fill="none" stroke="#36413D" stroke-width="2"/>')
    # pantalla central flotante
    g.append('<rect x="372" y="146" width="290" height="178" rx="12" fill="#0B1310" stroke="#3A4540" stroke-width="5"/>')
    g.append('<text x="398" y="186" font-family="%s" font-size="10.5" font-weight="700" letter-spacing="2.2" fill="%s">MOTORVEGA</text>' % (FUENTE_SANS, AMBAR))
    g.append('<text x="398" y="230" font-family="%s" font-size="27" font-weight="700" fill="%s">%s</text>' % (FUENTE_SERIF, CREMA, escape(nombre)))
    g.append('<text x="398" y="256" font-family="%s" font-size="13" fill="#B7C2BC">%s</text>' % (FUENTE_SANS, escape(version)))
    g.append('<line x1="398" y1="278" x2="592" y2="278" stroke="#2B3632" stroke-width="2"/>')
    g.append('<rect x="398" y="290" width="78" height="5" rx="2.5" fill="%s"/>' % AMBAR)
    g.append('<rect x="484" y="290" width="42" height="5" rx="2.5" fill="#3B4742"/>')
    # volante (conducción a la izquierda)
    g.append('<circle cx="196" cy="352" r="108" fill="none" stroke="#111815" stroke-width="26"/>')
    g.append('<circle cx="196" cy="352" r="102" fill="none" stroke="#3A4540" stroke-width="2"/>')
    g.append('<circle cx="196" cy="352" r="30" fill="#2B3532"/>')
    g.append('<circle cx="196" cy="352" r="8" fill="%s"/>' % AMBAR)
    g.append('<line x1="196" y1="382" x2="196" y2="450" stroke="#202826" stroke-width="20"/>')
    g.append('<line x1="120" y1="330" x2="96" y2="352" stroke="#202826" stroke-width="16"/>')
    g.append('<line x1="272" y1="330" x2="296" y2="352" stroke="#202826" stroke-width="16"/>')
    # salidas de aire y remate del copiloto
    g.append('<rect x="700" y="226" width="58" height="14" rx="7" fill="#0F1512"/>')
    g.append('<rect x="700" y="250" width="58" height="5" rx="2.5" fill="#39443F"/>')
    g.append('<path d="M 620 356 C 680 346 740 346 800 352" fill="none" stroke="#3A4540" stroke-width="2"/>')
    # textos inferiores
    g.append('<text x="40" y="470" font-family="%s" font-size="10.5" font-weight="700" letter-spacing="2" fill="#9DAAA3">SALPICADERO · ILUSTRACIÓN DE MAQUETA</text>' % FUENTE_SANS)
    etiqueta = "Ilustración del salpicadero del %s %s" % (marca, modelo)
    return svg_placa("".join(g), "0 0 800 500", etiqueta)


# ---------------------------------------------------------------------------
# Otros recursos: favicon, logotipo, mapa
# ---------------------------------------------------------------------------
def svg_favicon():
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">'
        '<rect width="64" height="64" rx="12" fill="%s"/>'
        '<path d="M32 8 L38 26 L56 32 L38 38 L32 56 L26 38 L8 32 L26 26 Z" fill="%s"/>'
        '<circle cx="32" cy="32" r="4.5" fill="%s"/>'
        '</svg>' % (VERDE, CREMA, AMBAR)
    )


def svg_logo():
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 96" width="360" height="96" role="img" aria-label="MotorVega">'
        '<rect x="4" y="16" width="64" height="64" rx="8" fill="%s"/>'
        '<path d="M36 24 L42 44 L62 48 L42 52 L36 72 L30 52 L10 48 L30 44 Z" fill="%s"/>'
        '<circle cx="36" cy="48" r="4.5" fill="%s"/>'
        '<text x="84" y="58" font-family="%s" font-size="38" font-weight="700" fill="%s">MotorVega</text>'
        '<text x="86" y="78" font-family="%s" font-size="9.5" font-weight="700" letter-spacing="3" fill="#4F5751">OCASIÓN CERTIFICADA</text>'
        '</svg>' % (VERDE, CREMA, AMBAR, FUENTE_SERIF, TINTA, FUENTE_SANS)
    )


def svg_mapa():
    """Mapa de referencia estilizado (sin datos reales de proveedor)."""
    p = []
    p.append('<rect width="800" height="520" fill="#E8E2D5"/>')
    # bloques de manzana
    rnd = random.Random(7)
    bloques = [
        (40, 40, 150, 96), (214, 30, 120, 88), (364, 44, 150, 80), (548, 34, 96, 86), (668, 50, 100, 70),
        (60, 180, 120, 86), (206, 170, 138, 98), (378, 166, 110, 106), (528, 176, 90, 92), (650, 170, 118, 104),
        (52, 312, 138, 92), (222, 322, 110, 86), (372, 318, 132, 92), (538, 326, 104, 84), (678, 322, 90, 96),
        (58, 444, 120, 52), (216, 448, 140, 48), (392, 442, 110, 54), (540, 446, 96, 50), (674, 446, 92, 50),
    ]
    for (x, y, w, h) in bloques:
        p.append('<rect x="%d" y="%d" width="%d" height="%d" rx="6" fill="#DCD5C4"/>' % (x, y, w, h))
    # Jardín del Turia (banda verde curvada)
    p.append('<path d="M -10 142 C 150 118 300 152 440 128 C 580 104 700 118 810 96 L 810 140 C 700 160 590 150 470 168 C 320 190 160 166 -10 190 Z" fill="#C7D2BE"/>')
    # río/cauce línea
    p.append('<path d="M -10 166 C 150 142 300 172 440 150 C 580 128 700 140 810 120" fill="none" stroke="#B4C4AC" stroke-width="3"/>')
    # calles principales
    p.append('<g stroke="#F7F4EC" stroke-linecap="round" fill="none">'
             '<path d="M 0 164 L 800 152" stroke-width="16"/>'
             '<path d="M 0 292 L 800 282" stroke-width="24"/>'
             '<path d="M 0 422 L 800 418" stroke-width="16"/>'
             '<path d="M 190 0 L 182 520" stroke-width="18"/>'
             '<path d="M 352 0 L 344 520" stroke-width="16"/>'
             '<path d="M 520 0 L 512 520" stroke-width="18"/>'
             '<path d="M 650 0 L 644 520" stroke-width="14"/>'
             '</g>')
    p.append('<g stroke="#DAD3C2" stroke-width="2" fill="none">'
             '<path d="M 0 176 L 800 164"/><path d="M 0 304 L 800 294"/><path d="M 0 410 L 800 406"/>'
             '<path d="M 202 0 L 194 520"/><path d="M 340 0 L 332 520"/><path d="M 532 0 L 524 520"/><path d="M 636 0 L 630 520"/>'
             '</g>')
    # rotonda
    p.append('<circle cx="344" cy="292" r="26" fill="#F7F4EC" stroke="#DAD3C2" stroke-width="2"/>')
    p.append('<circle cx="344" cy="292" r="10" fill="#C7D2BE"/>')
    # etiquetas de vía
    def etiqueta(x, y, texto, rot=0, anchor="start"):
        return ('<text x="%d" y="%d" font-family="%s" font-size="11" font-weight="700" letter-spacing="1.4" fill="#7B7C70" text-anchor="%s" transform="rotate(%d %d %d)">%s</text>'
                % (x, y, FUENTE_SANS, anchor, rot, x, y, texto))
    p.append(etiqueta(24, 158, "PARQUE LINEAL LOS OLIVOS"))
    p.append(etiqueta(24, 286, "AVENIDA DE LA INDUSTRIA"))
    p.append(etiqueta(24, 416, "CALLE DEL TALLER"))
    p.append(etiqueta(188, 506, "C/ DE LA MAQUETA", 0))
    p.append(etiqueta(360, 30, "CALLE DE LOS OLIVOS", 0))
    # marcador
    px, py = 436, 300
    p.append('<circle cx="%d" cy="%d" r="46" fill="%s" fill-opacity="0.14"/>' % (px, py, VERDE))
    p.append('<circle cx="%d" cy="%d" r="26" fill="%s" fill-opacity="0.20"/>' % (px, py, VERDE))
    p.append('<path d="M %d %d C %d %d %d %d %d %d C %d %d %d %d %d %d L %d %d Z" fill="%s" stroke="%s" stroke-width="3"/>'
             % (px, py, px - 20, py - 38, px - 20, py - 62, px, py - 62,
                px + 20, py - 62, px + 20, py - 38, px, py, px, py, VERDE, CREMA))
    p.append('<circle cx="%d" cy="%d" r="9" fill="%s"/>' % (px, py - 42, CREMA))
    # etiqueta del concesionario
    p.append('<g><rect x="%d" y="%d" width="256" height="58" rx="6" fill="%s"/>'
             '<text x="%d" y="%d" font-family="%s" font-size="15" font-weight="700" fill="%s">MotorVega · Polígono Los Olivos</text>'
             '<text x="%d" y="%d" font-family="%s" font-size="10.5" fill="#AAB8B2">Av. de la Industria, 48 · 28021 Madrid</text></g>'
             % (px + 34, py - 76, VERDE, px + 46, py - 52, FUENTE_SERIF, CREMA, px + 46, py - 36, FUENTE_SANS))
    # rosa de los vientos y escala
    p.append('<g transform="translate(742,58)"><circle r="24" fill="#F7F4EC" stroke="#CFC8B8"/>'
             '<path d="M0 -17 L6 0 L0 17 L-6 0 Z" fill="%s"/><path d="M-17 0 L0 -6 L17 0 L0 6 Z" fill="#CFC8B8" fill-opacity="0.9"/>'
             '<text y="-28" text-anchor="middle" font-family="%s" font-size="11" font-weight="700" fill="#4F5751">N</text></g>'
             % (VERDE, FUENTE_SANS))
    p.append('<g><line x1="40" y1="500" x2="150" y2="500" stroke="#4F5751" stroke-width="2"/>'
             '<line x1="40" y1="494" x2="40" y2="506" stroke="#4F5751" stroke-width="2"/>'
             '<line x1="150" y1="494" x2="150" y2="506" stroke="#4F5751" stroke-width="2"/>'
             '<text x="95" y="490" text-anchor="middle" font-family="%s" font-size="10" fill="#4F5751">200 m (aprox.)</text></g>' % FUENTE_SANS)
    # cinta de aviso
    p.append('<rect x="0" y="0" width="800" height="26" fill="%s" fill-opacity="0.92"/>' % VERDE_OSC)
    p.append('<text x="16" y="17" font-family="%s" font-size="10.5" font-weight="700" letter-spacing="1.8" fill="%s">MAPA DE REFERENCIA · ILUSTRACIÓN DE MAQUETA (NO ES UN MAPA REAL)</text>' % (FUENTE_SANS, CREMA))
    etiqueta = "Ilustración de mapa de referencia con la ubicación ficticia de MotorVega"
    return svg_placa("".join(p), "0 0 800 520", etiqueta).replace('width="800" height="500"', 'width="800" height="520"')


def escribir(ruta, contenido):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    with open(ruta, "w", encoding="utf-8") as f:
        f.write(contenido)


def main():
    os.makedirs(COCHES, exist_ok=True)
    total = 0
    for v in VEHICULOS:
        vid = v[0]
        escribir(os.path.join(COCHES, vid + "-lateral.svg"), imagen_lateral(v))
        escribir(os.path.join(COCHES, vid + "-trasera.svg"), imagen_trasera(v))
        escribir(os.path.join(COCHES, vid + "-llanta.svg"), imagen_llanta(v))
        escribir(os.path.join(COCHES, vid + "-interior.svg"), imagen_interior(v))
        total += 4
    escribir(os.path.join(IMG, "favicon.svg"), svg_favicon())
    escribir(os.path.join(IMG, "logo-motorvega.svg"), svg_logo())
    escribir(os.path.join(IMG, "mapa.svg"), svg_mapa())
    print("Generadas %d ilustraciones de vehículos + favicon, logotipo y mapa." % total)


if __name__ == "__main__":
    main()
