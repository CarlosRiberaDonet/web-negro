#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Comprobación estática de la web de Elegance Auto (catálogo de 21 vehículos vendidos reales).

- Revisa que todas las páginas y recursos enlazados con href/src existan.
- Revisa que los fragmentos (#ancla) apunten a un id existente en la página destino.
- Revisa que cada página cargue los scripts base y tenga lang="es".
- Revisa que las 88 fotos referenciadas desde datos.js existan en assets/img/coches/ y que
  no queden fotos de stock sobrantes; y que el hero sea el archivo original (md5).
- Revisa que CSS no tenga url() rotas y que las llaves estén equilibradas.
- Comprueba imágenes con alt, labels asociados, controles con name y un solo h1.
- Comprueba que el apartado se llame «Catálogo» y que no queden términos retirados.

Uso: python3 tools/verificar_enlaces.py
Devuelve código 1 si encuentra algún problema.
"""
import hashlib
import os
import re
import sys
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGINAS = [
    "index.html", "catalogo.html", "coche.html", "vender.html",
    "legal/aviso-legal.html", "legal/privacidad.html", "legal/cookies.html",
]

FIRMA_PIE = "Elegance Auto · Compra • Venta · Valencia · 610 20 51 57"
WA_PERMITIDO = "https://wa.me/34610205157"
HERO_MD5 = "00da89c7db70c1e8c3c689389b0ec897"
HERO_BYTES = 128788
VEHICULOS_ESPERADOS = 21
FOTOS_ESPERADAS = 88

# Palabras y promesas que NO deben aparecer (textos inventados de versiones anteriores,
# restos de la maqueta o datos de otra ubicación).
PROHIBIDOS = [
    (r"garant[ií]", "garantía"),
    (r"21\s*d[ií]as", "21 días de prueba"),
    (r"financiaci[oó]n|financiar|cuota", "financiación/cuota"),
    (r"\bIVA\b", "IVA"),
    (r"\bDGT\b", "DGT"),
    (r"precio\s+cerrado", "precio cerrado"),
    (r"nuestro\s+equipo|equipo\s+de\s+empresa|profesionales", "equipo de empresa"),
    (r"taller\s+propio|nuestro\s+taller|taller\s+de\s+la\s+red", "taller propio"),
    (r"concesionario|exposici[oó]n", "concesionario/exposición"),
    (r"maqueta", "maqueta"),
    (r"fictici", "ficticio"),
    (r"Madrid|28021|910\s*000\s*000|hola@eleganceauto", "datos de Madrid"),
    (r"24\s*horas", "promesa de 24 horas"),
    (r"150\s*puntos", "revisión de 150 puntos"),
    (r"12\s*meses", "12 meses"),
    (r"devoluci[oó]n", "devolución"),
    (r"comisiones", "comisiones"),
    (r"noindex", "meta robots noindex"),
    (r"aviso-maqueta|pie__aviso", "aviso de maqueta"),
    (r"89\s*ventas|1\.?200|doce\s*a[ñn]os|nueve\s*personas|4,8/5", "cifras inventadas"),
    (r"\b89\b", "cifra 89"),
    # Señales débiles y términos retirados en esta iteración
    (r"negocio\s+peque", "señal débil (autodescripción)"),
    (r"pequeñ[o]?\b", "señal débil (tamaño)"),
    (r"trato\s+directo", "señal débil (venta informal)"),
    (r"hablas\s+directamente", "señal débil (vendedor en primera persona)"),
    (r"sin\s+intermediarios", "señal débil (intermediación)"),
    (r"aut[oó]nomo", "señal débil (condición del vendedor)"),
    (r"cita\s+previa", "señal débil (cita rígida)"),
    (r"lo\s+antes\s+posible", "señal débil (disponibilidad)"),
    (r"si\s+te\s+encaja", "señal débil (cierre informal)"),
]

# Términos retirados en esta iteración (se construyen por partes para que el propio
# verificador no los contenga como texto literal).
RETIRADOS = [
    ("37" + r"\s+ventas", "cifra de ventas retirada"),
    ("100" + r"\s+valoraciones", "cifra de valoraciones retirada"),
    ("53" + "7", "cifra de tres dígitos retirada"),
    ("2" + r"\s+llaves", "término de equipamiento retirado"),
    ("dos" + r"\s+llaves", "término de equipamiento retirado"),
    ("cost" + "e" + r"\s+" + "apart" + "e", "fórmula de precio retirada"),
    ("apart" + "e", "palabra retirada"),
    ("no" + r"\s+incluid", "fórmula retirada"),
    ("part" + "icular", "condición de vendedor retirada"),
    ("anón" + "imo|anunci" + "ante", "identidad retirada"),
    ("anunci" + "ante", "identidad retirada"),
    ("anón" + "imo", "identidad retirada"),
    ("ELEGANCE" + r"\s+AUTO\s+V", "identidad de perfil retirada"),
    ("Walla" + "pop", "nombre de plataforma retirado"),
]


class Analizador(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.enlaces = []  # (etiqueta, atributo, valor)
        self.imgs_sin_alt = []
        self.imgs_sin_dim = []
        self.labels_con_for = []
        self.ids_controles = set()
        self.inputs_sin_nombre = []
        self.en_formulario = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "form":
            self.en_formulario += 1
        if "id" in a and a["id"].strip():
            self.ids.add(a["id"].strip())
        for attr in ("href", "src"):
            if attr in a and a[attr] is not None:
                self.enlaces.append((tag, attr, a[attr]))
        if tag == "img":
            if "alt" not in a:
                self.imgs_sin_alt.append(a.get("src", "?"))
            if not ("width" in a and "height" in a):
                self.imgs_sin_dim.append(a.get("src", "?"))
        if tag == "label" and "for" in a:
            self.labels_con_for.append(a["for"])
        if tag in ("input", "select", "textarea") and "id" in a:
            self.ids_controles.add(a["id"])
            if self.en_formulario > 0 and "name" not in a and a.get("type") != "submit":
                self.inputs_sin_nombre.append(a.get("id", "?"))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if tag == "form" and self.en_formulario > 0:
            self.en_formulario -= 1


def analizar(ruta):
    with open(ruta, encoding="utf-8") as fh:
        contenido = fh.read()
    an = Analizador()
    an.feed(contenido)
    return an, contenido


def main():
    problemas = []
    avisos = []
    analisis = {}
    for pag in PAGINAS:
        ruta = os.path.join(RAIZ, pag)
        if not os.path.isfile(ruta):
            problemas.append(f"Falta la página {pag}")
            continue
        analisis[pag] = analizar(ruta)

    # Páginas eliminadas en la v3: no deben existir ni ser enlazadas
    for eliminada in ("financiacion.html", "contacto.html", "sobre-nosotros.html"):
        if os.path.exists(os.path.join(RAIZ, eliminada)):
            problemas.append(f"La página {eliminada} debía eliminarse en la v3")

    total_enlaces = 0
    for pag, (an, contenido) in analisis.items():
        base = os.path.dirname(os.path.join(RAIZ, pag))
        for tag, attr, valor in an.enlaces:
            valor = valor.strip()
            if not valor:
                problemas.append(f"{pag}: {tag}[{attr}] vacío")
                continue
            partes = urlsplit(valor)
            if partes.scheme in ("tel", "mailto"):
                continue
            if partes.scheme in ("http", "https"):
                if valor.startswith(WA_PERMITIDO):
                    continue
                problemas.append(f"{pag}: enlace externo no permitido {valor}")
                continue
            if partes.scheme in ("data", "javascript"):
                continue
            if partes.scheme:
                problemas.append(f"{pag}: esquema no esperado en {valor}")
                continue
            total_enlaces += 1
            destino = unquote(partes.path)
            if destino == "":
                destino_ruta = os.path.join(RAIZ, pag)
            else:
                if destino.startswith("/"):
                    problemas.append(f"{pag}: ruta absoluta {valor} (rompería al servir desde subcarpeta)")
                    continue
                destino_ruta = os.path.normpath(os.path.join(base, destino))
            if not os.path.isfile(destino_ruta):
                problemas.append(f"{pag}: {tag}[{attr}] roto → {valor}")
                continue
            if partes.fragment:
                if destino_ruta.endswith(".html"):
                    destino_pag = os.path.relpath(destino_ruta, RAIZ).replace(os.sep, "/")
                    if destino_pag in analisis:
                        ids_destino = analisis[destino_pag][0].ids
                    else:
                        ids_destino = analizar(destino_ruta)[0].ids
                    if partes.fragment not in ids_destino:
                        problemas.append(f"{pag}: ancla inexistente {valor} (no hay id='{partes.fragment}' en {destino_pag})")
        for src in an.imgs_sin_alt:
            problemas.append(f"{pag}: imagen sin alt → {src}")
        for src in an.imgs_sin_dim:
            avisos.append(f"{pag}: imagen sin width/height → {src}")
        for lab in an.labels_con_for:
            if lab not in an.ids_controles and lab not in an.ids:
                problemas.append(f"{pag}: label for='{lab}' sin control asociado")
        for cid in an.inputs_sin_nombre:
            problemas.append(f"{pag}: control sin atributo name → {cid}")
        for script in ("assets/js/datos.js", "assets/js/logica.js", "assets/js/app.js"):
            if script not in contenido:
                problemas.append(f"{pag}: no carga {script}")
        if not re.search(r'<html lang="es">', contenido):
            problemas.append(f"{pag}: falta lang='es'")
        if contenido.count("<h1") != 1:
            avisos.append(f"{pag}: contiene {contenido.count('<h1')} etiquetas <h1>")
        if FIRMA_PIE not in contenido:
            problemas.append(f"{pag}: falta la firma del pie «{FIRMA_PIE}»")
        if contenido.count("data-cta-whatsapp") and WA_PERMITIDO not in contenido and "wa.me/34610205157" not in contenido:
            problemas.append(f"{pag}: no enlaza a WhatsApp")

    # Recursos referenciados desde CSS (url(...) que no sean data:)
    ruta_css = os.path.join(RAIZ, "assets", "css", "estilos.css")
    if os.path.isfile(ruta_css):
        with open(ruta_css, encoding="utf-8") as fh:
            css = fh.read()
        for m in re.finditer(r"url\((['\"]?)(.*?)\1\)", css):
            url = m.group(2).strip()
            if url.startswith("data:"):
                continue
            destino = os.path.normpath(os.path.join(os.path.dirname(ruta_css), urlsplit(url).path))
            if not os.path.isfile(destino):
                problemas.append(f"estilos.css: url() rota → {url}")
        if css.count("{") != css.count("}"):
            problemas.append(f"estilos.css: llaves desequilibradas ({css.count('{')} vs {css.count('}')})")
    else:
        problemas.append("Falta assets/css/estilos.css")

    # Datos y fotos reales referenciadas desde datos.js
    ruta_datos = os.path.join(RAIZ, "assets", "js", "datos.js")
    with open(ruta_datos, encoding="utf-8") as fh:
        datos_txt = fh.read()
    ids = re.findall(r"id:\s*'(mv-\d{3})'", datos_txt)
    fotos = re.findall(r"archivo:\s*'([^']+\.jpg)'", datos_txt)
    estados_vendidos = len(re.findall(r"estado:\s*'vendido'", datos_txt))
    estados_disponibles = len(re.findall(r"estado:\s*'disponible'", datos_txt))
    for foto in fotos:
        img = os.path.join(RAIZ, "assets", "img", "coches", foto)
        if not os.path.isfile(img):
            problemas.append(f"datos.js: falta foto {foto}")
    esperados_ids = ["mv-%03d" % n for n in range(1, VEHICULOS_ESPERADOS + 1)]
    if len(ids) != VEHICULOS_ESPERADOS:
        problemas.append(f"datos.js: se esperaban {VEHICULOS_ESPERADOS} vehículos reales y hay {len(ids)}")
    if ids != esperados_ids:
        problemas.append(f"datos.js: los ids no son consecutivos mv-001…mv-{VEHICULOS_ESPERADOS:03d}")
    if len(fotos) != FOTOS_ESPERADAS:
        problemas.append(f"datos.js: se esperaban {FOTOS_ESPERADAS} fotos reales y hay {len(fotos)}")
    if estados_vendidos != VEHICULOS_ESPERADOS - 1 or estados_disponibles != 1:
        problemas.append(
            f"datos.js: se esperaban {VEHICULOS_ESPERADOS - 1} vehículos vendidos y 1 disponible "
            f"(hay {estados_vendidos} vendidos y {estados_disponibles} disponibles)"
        )
    if len(set(fotos)) != len(fotos):
        problemas.append("datos.js: hay fotos repetidas entre vehículos")
    if re.search(r"\bllaves\s*:", datos_txt):
        problemas.append("datos.js: queda un campo llaves")
    if re.search(r"mv-02[2-9]|mv-03\d", datos_txt):
        problemas.append("datos.js: quedan vehículos de relleno mv-022 o superiores")
    # Coherencia del hero restaurado (archivo original del respaldo, sin recompresión)
    ruta_hero = os.path.join(RAIZ, "assets", "img", "coches", "hero.jpg")
    if os.path.isfile(ruta_hero):
        with open(ruta_hero, "rb") as fh:
            hero_bytes = fh.read()
        if hashlib.md5(hero_bytes).hexdigest() != HERO_MD5:
            problemas.append("hero.jpg: el md5 no coincide con el archivo original restaurado")
        if len(hero_bytes) != HERO_BYTES:
            problemas.append(f"hero.jpg: tamaño {len(hero_bytes)} distinto del original ({HERO_BYTES})")
    else:
        problemas.append("falta assets/img/coches/hero.jpg")

    carpeta_coches = os.path.join(RAIZ, "assets", "img", "coches")
    en_disco = sorted(f for f in os.listdir(carpeta_coches) if f.lower().endswith(".jpg")) if os.path.isdir(carpeta_coches) else []
    permitidas = sorted(set(fotos) | {"hero.jpg"})
    sobrantes = sorted(set(en_disco) - set(permitidas))
    if sobrantes:
        problemas.append("assets/img/coches: fotos sobrantes de stock → " + ", ".join(sobrantes))
    faltan = sorted(set(permitidas) - set(en_disco))
    if faltan:
        problemas.append("assets/img/coches: faltan fotos → " + ", ".join(faltan))
    if not os.path.isfile(os.path.join(carpeta_coches, "hero.jpg")):
        problemas.append("falta assets/img/coches/hero.jpg")
    for marca in ("logo-emblema.png", "logo-lockup.png", "favicon.png"):
        if not os.path.isfile(os.path.join(RAIZ, "assets", "img", marca)):
            problemas.append(f"falta assets/img/{marca}")
    if os.path.isfile(os.path.join(RAIZ, "assets", "img", "mapa.svg")):
        problemas.append("assets/img/mapa.svg sigue existiendo (mapa con pin eliminado)")

    # Rastro de la marca anterior, de secciones eliminadas o de promesas que no existen
    ficheros_texto = []
    for pag in analisis:
        ficheros_texto.append((pag, analisis[pag][1]))
    for rel in ("assets/js/datos.js", "assets/js/logica.js", "assets/js/app.js"):
        with open(os.path.join(RAIZ, rel), encoding="utf-8") as fh:
            ficheros_texto.append((rel, fh.read()))
    for pag, contenido in ficheros_texto:
        if re.search(r"motorvega", contenido, re.I):
            problemas.append(f"{pag}: queda rastro de MotorVega")
        if re.search(r"financiacion\.html|contacto\.html|sobre-nosotros\.html", contenido):
            problemas.append(f"{pag}: enlace a página eliminada")
        for patron, etiqueta in PROHIBIDOS:
            m = re.search(patron, contenido, re.I)
            if m:
                linea = contenido[: m.start()].count("\n") + 1
                problemas.append(f"{pag}:{linea}: aparece «{m.group(0)}» ({etiqueta})")
        for patron, etiqueta in RETIRADOS:
            m = re.search(patron, contenido, re.I)
            if m:
                linea = contenido[: m.start()].count("\n") + 1
                problemas.append(f"{pag}:{linea}: aparece «{m.group(0)}» ({etiqueta})")
        # Todo teléfono enlazado debe ser el del cliente
        for tel in re.findall(r'href="tel:([^"]+)"', contenido):
            if tel.replace(" ", "") not in ("+34610205157", "610205157"):
                problemas.append(f"{pag}: teléfono enlazado inesperado {tel}")

    # Comprobaciones de contenido del catálogo de vendidos
    app_txt = ""
    ruta_app = os.path.join(RAIZ, "assets", "js", "app.js")
    if os.path.isfile(ruta_app):
        with open(ruta_app, encoding="utf-8") as fh:
            app_txt = fh.read()
    if "ficha__estado" not in app_txt or "Vendido" not in app_txt:
        problemas.append("app.js: las tarjetas no generan el distintivo Vendido")
    if "Gestión documental y cambio de titular" not in app_txt:
        problemas.append("app.js: falta la gestión documental de 250 € en la ficha")
    if "Vehículo no disponible" not in app_txt:
        problemas.append("app.js: falta el estado «Vehículo no disponible» para ?id inexistente")
    for pag in ("index.html", "catalogo.html", "coche.html", "vender.html"):
        if pag in analisis:
            texto_pag = analisis[pag][1]
            if re.search(r">\s*Vendidos\s*<", texto_pag):
                problemas.append(f"{pag}: el enlace de navegación aún dice «Vendidos» en vez de «Catálogo»")
            if ">Catálogo</a>" not in texto_pag:
                problemas.append(f"{pag}: falta el enlace «Catálogo» en la navegación")
    index_txt = analisis.get("index.html", (None, ""))[1]
    if index_txt:
        if not re.search(r'<h2 id="titulo-destacados">Catálogo</h2>', index_txt):
            problemas.append("index.html: el bloque de coches de Inicio debe titularse «Catálogo»")
        if "Ver catálogo completo" not in index_txt:
            problemas.append("index.html: falta el CTA «Ver catálogo completo»")
    catalogo_txt = analisis.get("catalogo.html", (None, ""))[1]
    if catalogo_txt:
        if "<h1 id=\"titulo-catalogo\">Catálogo de vehículos de ocasión</h1>" not in catalogo_txt:
            problemas.append("catalogo.html: el H1 debe ser «Catálogo de vehículos de ocasión»")
        if "Gestión documental y cambio de titular: 250 €" not in (catalogo_txt + index_txt):
            problemas.append("falta la mención a «Gestión documental y cambio de titular: 250 €»")
    coche_txt = analisis.get("coche.html", (None, ""))[1]
    if "badge-vendido" not in coche_txt:
        problemas.append("coche.html: falta el distintivo Vendido en la ficha")

    print(f"Páginas analizadas: {len(analisis)}")
    print(f"Enlaces y recursos relativos comprobados: {total_enlaces}")
    print(f"Vehículos en datos.js: {len(ids)} · fotos reales: {len(fotos)} + hero")
    print(f"Avisos: {len(avisos)}")
    for a in avisos:
        print("  -", a)
    print(f"Problemas: {len(problemas)}")
    for p in problemas:
        print("  ✗", p)
    if not problemas:
        print("OK: enlaces, anclas, imágenes, firma del pie y textos revisados sin problemas.")
    return 1 if problemas else 0


if __name__ == "__main__":
    sys.exit(main())
