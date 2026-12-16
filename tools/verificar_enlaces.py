#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Comprobación estática de la maqueta Elegance Auto (v3).

- Revisa que todas las páginas y recursos enlazados con href/src existan.
- Revisa que los fragmentos (#ancla) apunten a un id existente en la página destino.
- Revisa que cada página incluya el aviso de maqueta y los scripts base.
- Revisa que las fotos referenciadas desde datos.js existan en assets/img/coches/.
- Revisa que CSS no tenga url() rotas y que las llaves estén equilibradas.
- Comprueba imágenes con alt, labels asociados, controles con name, lang y un solo h1.

Uso: python3 tools/verificar_enlaces.py
Devuelve código 1 si encuentra algún problema.
"""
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
            if partes.scheme in ("http", "https", "mailto", "tel", "data", "javascript"):
                if partes.scheme in ("http", "https"):
                    problemas.append(f"{pag}: enlace externo {valor} (la maqueta debe ser autocontenida)")
                continue
            if partes.scheme:
                continue
            total_enlaces += 1
            destino = unquote(partes.path)
            if destino == "":
                destino_ruta = os.path.join(RAIZ, pag)
                destino_rel = pag
            else:
                if destino.startswith("/"):
                    problemas.append(f"{pag}: ruta absoluta {valor} (rompería al servir desde subcarpeta)")
                    continue
                destino_ruta = os.path.normpath(os.path.join(base, destino))
                destino_rel = os.path.relpath(destino_ruta, RAIZ)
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
        if "Maqueta de demostración" not in contenido:
            problemas.append(f"{pag}: falta el aviso 'Maqueta de demostración'")
        if 'class="pie__aviso"' not in contenido:
            problemas.append(f"{pag}: falta el aviso de maqueta en el pie")
        for script in ("assets/js/datos.js", "assets/js/logica.js", "assets/js/app.js"):
            if script not in contenido:
                problemas.append(f"{pag}: no carga {script}")
        if not re.search(r'<html lang="es">', contenido):
            problemas.append(f"{pag}: falta lang='es'")
        if contenido.count("<h1") != 1:
            avisos.append(f"{pag}: contiene {contenido.count('<h1')} etiquetas <h1>")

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

    # Fotos reales referenciadas desde datos.js
    ruta_datos = os.path.join(RAIZ, "assets", "js", "datos.js")
    with open(ruta_datos, encoding="utf-8") as fh:
        datos_txt = fh.read()
    ids = re.findall(r"id:\s*'(mv-\d{3})'", datos_txt)
    total_imgs = 0
    for vid in ids:
        for sufijo in ("", "-d1", "-d2"):
            total_imgs += 1
            img = os.path.join(RAIZ, "assets", "img", "coches", f"{vid}{sufijo}.jpg")
            if not os.path.isfile(img):
                problemas.append(f"datos.js: falta foto {vid}{sufijo}.jpg")
    for extra in ("hero.jpg",):
        if not os.path.isfile(os.path.join(RAIZ, "assets", "img", "coches", extra)):
            problemas.append(f"falta assets/img/coches/{extra}")
    for marca in ("logo-emblema.png", "logo-lockup.png", "favicon.png", "mapa.svg"):
        if not os.path.isfile(os.path.join(RAIZ, "assets", "img", marca)):
            problemas.append(f"falta assets/img/{marca}")

    # Rastro de la marca anterior o de secciones eliminadas
    for pag, (an, contenido) in analisis.items():
        if re.search(r"motorvega", contenido, re.I):
            problemas.append(f"{pag}: queda rastro de MotorVega")
        if re.search(r"financiacion\.html|contacto\.html|sobre-nosotros\.html", contenido):
            problemas.append(f"{pag}: enlace a página eliminada")

    print(f"Páginas analizadas: {len(analisis)}")
    print(f"Enlaces y recursos relativos comprobados: {total_enlaces}")
    print(f"Vehículos en datos.js: {len(ids)} · fotos esperadas: {total_imgs} + hero")
    print(f"Avisos: {len(avisos)}")
    for a in avisos:
        print("  -", a)
    print(f"Problemas: {len(problemas)}")
    for p in problemas:
        print("  ✗", p)
    if not problemas:
        print("OK: todos los enlaces, anclas, imágenes y avisos están correctos.")
    return 1 if problemas else 0


if __name__ == "__main__":
    sys.exit(main())
