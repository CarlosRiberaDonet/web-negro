#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pruebas de navegador real (Chromium headless + CDP por WebSocket) de la maqueta.

Requiere:
  - servidor local en http://127.0.0.1:8765 (python3 -m http.server 8765)
  - Chromium con --remote-debugging-port=9222
  - paquete `websockets` (disponible en el entorno de Hermes)

Uso: /opt/hermes/.venv/bin/python3 tools/probar_navegador.py
"""
import json
import sys
import time
import urllib.request

from websockets.sync.client import connect

BASE = "http://127.0.0.1:8765/"
DEPURACION = "http://127.0.0.1:9222"

resultados = []


def comprobar(nombre, condicion, detalle=""):
    resultados.append((nombre, bool(condicion), detalle))
    marca = "OK  " if condicion else "FALLO"
    print(f"  [{marca}] {nombre}" + (f" → {detalle}" if (detalle and not condicion) else ""))


class Navegador:
    def __init__(self):
        objetivo = None
        for _ in range(40):
            try:
                with urllib.request.urlopen(DEPURACION + "/json/list", timeout=2) as r:
                    for t in json.load(r):
                        if t.get("type") == "page" and "webSocketDebuggerUrl" in t:
                            objetivo = t
                            break
            except Exception:
                pass
            if objetivo:
                break
            time.sleep(0.25)
        if not objetivo:
            raise RuntimeError("No se encontró una pestaña de Chromium en el puerto 9222")
        self.ws = connect(objetivo["webSocketDebuggerUrl"], max_size=None, open_timeout=15)
        self.id = 0
        self.eventos = []
        for metodo in ("Page.enable", "Runtime.enable", "Log.enable", "Network.enable"):
            self.enviar(metodo)
        self.enviar("Network.setCacheDisabled", {"cacheDisabled": True})

    def enviar(self, metodo, params=None):
        self.id += 1
        identificador = self.id
        self.ws.send(json.dumps({"id": identificador, "method": metodo, "params": params or {}}))
        limite = time.time() + 25
        while time.time() < limite:
            try:
                mensaje = json.loads(self.ws.recv(timeout=10))
            except TimeoutError:
                continue
            if mensaje.get("id") == identificador:
                if "error" in mensaje:
                    raise RuntimeError(f"{metodo}: {mensaje['error']}")
                return mensaje.get("result", {})
            self.eventos.append(mensaje)
        raise TimeoutError(f"Sin respuesta de CDP para {metodo}")

    def js(self, expresion):
        r = self.enviar("Runtime.evaluate", {
            "expression": expresion,
            "returnByValue": True,
            "awaitPromise": True,
        })
        if "exceptionDetails" in r:
            raise RuntimeError("Error JS: " + json.dumps(r["exceptionDetails"], ensure_ascii=False)[:500])
        return r.get("result", {}).get("value")

    def espiar(self, ancho=None, alto=None):
        params = {"width": ancho, "height": alto, "deviceScaleFactor": 1, "mobile": False}
        self.enviar("Emulation.setDeviceMetricsOverride", params)

    def navegar(self, ruta, espera=0.45):
        url = ruta if ruta.startswith("http") else BASE + ruta
        self.enviar("Page.navigate", {"url": url})
        limite = time.time() + 20
        while time.time() < limite:
            time.sleep(0.12)
            try:
                estado = self.js("document.readyState")
                href = self.js("location.href")
            except Exception:
                continue
            if estado == "complete" and href.split("#")[0].split("?")[0] == url.split("#")[0].split("?")[0]:
                break
        time.sleep(espera)

    def poner(self, selector, valor):
        return self.js(
            "(function(){var e=document.querySelector(%s); if(!e){return 'NO-ENCONTRADO';} "
            "e.value=%s; e.dispatchEvent(new Event('input',{bubbles:true})); "
            "e.dispatchEvent(new Event('change',{bubbles:true})); return e.value;})()"
            % (json.dumps(selector), json.dumps(str(valor)))
        )

    def marcar(self, selector, valor=True):
        return self.js(
            "(function(){var e=document.querySelector(%s); e.checked=%s; "
            "e.dispatchEvent(new Event('change',{bubbles:true})); return e.checked;})()"
            % (json.dumps(selector), "true" if valor else "false")
        )

    def enviar_formulario(self, selector):
        return self.js(f"(function(){{document.querySelector({json.dumps(selector)}).requestSubmit(); return true;}})()")

    def errores_consola(self):
        errores = []
        for ev in self.eventos:
            metodo = ev.get("method")
            p = ev.get("params", {})
            if metodo == "Runtime.exceptionThrown":
                errores.append("excepción: " + str(p.get("exceptionDetails", {}).get("text", ""))[:200])
            elif metodo == "Runtime.consoleAPICalled" and p.get("type") in ("error", "assert"):
                errores.append("console.error: " + " ".join(str(a.get("value", "")) for a in p.get("args", []))[:200])
            elif metodo == "Log.entryAdded" and p.get("entry", {}).get("level") == "error":
                errores.append("log: " + str(p["entry"].get("text", ""))[:200] + " " + str(p["entry"].get("url", "")))
        return errores


def main():
    n = Navegador()
    n.espiar(1440, 900)

    # ---------------- Inicio ----------------
    print("\nInicio")
    n.navegar("index.html")
    comprobar("Se renderizan 6 vehículos destacados", n.js("document.querySelectorAll('#destacados .ficha').length") == 6)
    comprobar("Primera tarjeta con imagen cargada", n.js("(function(){var i=document.querySelector('#destacados img'); return !!i && i.complete && i.naturalWidth>0;})()"))
    comprobar("Aviso de maqueta visible en el pie", n.js("(function(){var e=document.querySelector('.pie__aviso'); return !!e && e.textContent.indexOf('Maqueta de demostración')>=0 && e.getBoundingClientRect().width>0;})()"))
    comprobar("Sin desbordamiento horizontal a 1440", n.js("document.documentElement.scrollWidth <= window.innerWidth + 1"), str(n.js("[document.documentElement.scrollWidth, window.innerWidth]")))
    comprobar("Menú de escritorio visible", n.js("getComputedStyle(document.querySelector('#menu-principal')).display !== 'none'"))

    # Buscador rápido → catálogo
    n.poner("#b-marca", "SEAT")
    n.poner("#b-q", "león")
    n.enviar_formulario("#buscador-rapido")
    for _ in range(40):
        time.sleep(0.15)
        if n.js("location.pathname.indexOf('catalogo.html') >= 0 && document.readyState === 'complete'"):
            break
    time.sleep(0.45)
    url = n.js("location.href")
    comprobar("Buscador rápido navega al catálogo con consulta", "catalogo.html" in url and "marca=SEAT" in url and "q=le" in url, url)

    # ---------------- Catálogo ----------------
    print("\nCatálogo")
    comprobar("Filtro por URL (marca SEAT + texto león) deja 1 resultado", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 1)
    comprobar("Contador en singular", "1 vehículo encontrado" in n.js("document.querySelector('#contador-resultados').textContent"))
    n.js("document.querySelector('[data-accion=\"limpiar\"]').click()")
    time.sleep(0.2)
    comprobar("Limpiar filtros devuelve 18 resultados", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 18)
    comprobar("La URL queda limpia tras limpiar", "?" not in n.js("location.href"), n.js("location.href"))
    n.poner("#f-tipo", "SUV")
    time.sleep(0.15)
    comprobar("Filtro tipo SUV → 6 resultados", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 6)
    n.poner("#f-combustible", "Híbrido")
    time.sleep(0.15)
    comprobar("SUV + Híbrido → 1 resultado (RAV4)", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 1 and "RAV4" in n.js("document.querySelector('#lista-catalogo .ficha__titulo').textContent"))
    n.js("document.querySelector('[data-accion=\"limpiar\"]').click()")
    n.poner("#f-tipo", "SUV")
    n.poner("#f-orden", "precio-asc")
    time.sleep(0.15)
    comprobar("Ordenación precio ascendente en SUV (Duster primero)", "Duster" in n.js("document.querySelector('#lista-catalogo .ficha__titulo').textContent"))
    n.poner("#f-q", "inexistente")
    time.sleep(0.2)
    comprobar("Búsqueda sin resultados → 0 fichas", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 0)
    comprobar("Estado vacío visible y lista oculta", n.js("(function(){var v=document.querySelector('#estado-vacio'), l=document.querySelector('#lista-catalogo'); return !v.hidden && l.hidden && getComputedStyle(v).display !== 'none';})()"))
    comprobar("Contador en cero", "0 vehículos encontrados" in n.js("document.querySelector('#contador-resultados').textContent"))
    n.js("document.querySelector('#estado-vacio [data-accion=\"limpiar\"]').click()")
    time.sleep(0.2)
    comprobar("Botón del estado vacío restablece el catálogo", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 18)
    n.espiar(390, 844)
    time.sleep(0.25)
    comprobar("Filtros plegados en móvil (display none)", n.js("getComputedStyle(document.querySelector('#panel-filtros')).display") == "none")
    n.js("document.querySelector('#btn-filtros').click()")
    time.sleep(0.15)
    comprobar("Botón Filtros despliega el panel en móvil", n.js("getComputedStyle(document.querySelector('#panel-filtros')).display") != "none" and n.js("document.querySelector('#btn-filtros').getAttribute('aria-expanded')") == "true")
    comprobar("Catálogo sin desbordamiento horizontal a 390", n.js("document.documentElement.scrollWidth <= window.innerWidth + 1"), str(n.js("[document.documentElement.scrollWidth, window.innerWidth]")))
    n.espiar(1440, 900)

    # ---------------- Ficha de vehículo ----------------
    print("\nFicha de vehículo")
    n.navegar("coche.html?id=mv-013")
    comprobar("Título y versión del vehículo", "Tesla Model 3" in n.js("document.querySelector('#coche-titulo').textContent") and "RWD 283 CV" in n.js("document.querySelector('#coche-titulo').textContent"))
    comprobar("Precio formateado en euros", n.js("document.querySelector('#compra-precio').textContent") == "28.900 €", n.js("document.querySelector('#compra-precio').textContent"))
    comprobar("Galería con 4 miniaturas", n.js("document.querySelectorAll('.galeria__miniatura').length") == 4)
    n.js("document.querySelectorAll('.galeria__miniatura')[2].click()")
    time.sleep(0.15)
    comprobar("Miniatura cambia la imagen principal", "-llanta.svg" in n.js("document.querySelector('#galeria-principal').getAttribute('src')") and "llanta" in n.js("document.querySelector('#galeria-pie').textContent").lower())
    comprobar("Miniatura activa marcada con aria-pressed", n.js("document.querySelectorAll('.galeria__miniatura')[2].getAttribute('aria-pressed')") == "true")
    comprobar("8 datos clave y equipamiento completo", n.js("document.querySelectorAll('#datos-clave .dato').length") == 8 and n.js("document.querySelectorAll('#equipamiento li').length") >= 8)
    comprobar("Bloque de garantía y devolución legible", n.js("document.querySelectorAll('.garantia-col li').length") == 10 and "21 días" in n.js("document.querySelector('.garantia-bloque').textContent") and "ITV" in n.js("document.querySelector('.garantia-bloque').textContent"))
    comprobar("3 vehículos similares", n.js("document.querySelectorAll('#lista-relacionados .ficha').length") == 3)
    comprobar("Sin desbordamiento horizontal a 1440", n.js("document.documentElement.scrollWidth <= window.innerWidth + 1"))
    n.enviar_formulario("#form-reserva")
    time.sleep(0.2)
    comprobar("Reserva vacía: 4 campos con error", n.js("document.querySelectorAll('#form-reserva .campo--error').length") == 4)
    comprobar("Foco en el primer campo inválido", n.js("document.activeElement.id") == "r-nombre", str(n.js("document.activeElement.id")))
    comprobar("Resumen de errores visible", n.js("(function(){var e=document.querySelector('#form-reserva .resumen-errores'); return getComputedStyle(e).display !== 'none' && e.textContent.length > 10;})()"))
    n.poner("#r-nombre", "Marta Ruiz")
    n.poner("#r-telefono", "611 222 333")
    n.poner("#r-email", "marta@ejemplo.com")
    n.marcar("#r-privacidad")
    n.enviar_formulario("#form-reserva")
    time.sleep(0.25)
    comprobar("Reserva válida muestra confirmación", n.js("(function(){var f=document.querySelector('#form-reserva'), e=document.querySelector('#exito-reserva'); return f.hidden && !e.hidden;})()"))
    resumen = n.js("document.querySelector('#exito-reserva-resumen').textContent")
    comprobar("Confirmación con referencia y vehículo", "RS-" in resumen and "Tesla Model 3" in resumen and "Marta Ruiz" in resumen, resumen)
    n.js("document.querySelector('#btn-otra-reserva').click()")
    time.sleep(0.15)
    comprobar("Botón 'Hacer otra consulta' restaura el formulario", n.js("(function(){var f=document.querySelector('#form-reserva'), e=document.querySelector('#exito-reserva'); return !f.hidden && e.hidden;})()"))

    n.navegar("coche.html?id=zzz")
    comprobar("Id inexistente muestra estado 'no disponible'", n.js("(function(){var f=document.querySelector('#coche-no-encontrado'), c=document.querySelector('#coche-contenido'); return !f.hidden && c.hidden;})()"))
    n.navegar("coche.html")
    comprobar("Sin id también muestra estado 'no disponible'", n.js("(function(){var f=document.querySelector('#coche-no-encontrado'), c=document.querySelector('#coche-contenido'); return !f.hidden && c.hidden;})()"))

    # ---------------- Financiación ----------------
    print("\nSimulador de financiación")
    n.navegar("financiacion.html?precio=21900")
    comprobar("Precio y entrada precargados desde la URL", n.js("document.querySelector('#calc-precio').value") == "21900" and n.js("document.querySelector('#calc-entrada').value") == "4380")
    comprobar("Cuota inicial 60 meses coincide (354,82)", n.js("document.querySelector('#res-cuota').textContent") == "354,82", n.js("document.querySelector('#res-cuota').textContent"))
    n.poner("#calc-vehiculo", "mv-001")
    time.sleep(0.2)
    comprobar("Elegir coche del catálogo carga su precio y cuota", n.js("document.querySelector('#calc-precio').value") == "16900" and n.js("document.querySelector('#res-cuota').textContent") == "273,81", n.js("document.querySelector('#res-cuota').textContent"))
    n.js("document.querySelector('.atajo[data-porcentaje=\"10\"]').click()")
    time.sleep(0.15)
    esperado = n.js("MVLogica.formatearNumero(MVLogica.calcularCuota({precio:16900, entrada:Number(document.querySelector('#calc-entrada').value), plazoMeses:60, tinAnual:7.95}).cuotaMensual, 2)")
    comprobar("Atajo de entrada del 10 % recalcula la cuota", n.js("document.querySelector('#calc-entrada').value") == "1690" and n.js("document.querySelector('#res-cuota').textContent") == esperado, n.js("document.querySelector('#res-cuota').textContent") + " vs " + str(esperado))
    n.js("document.querySelector('input[name=\"plazo\"][value=\"48\"]').click()")
    time.sleep(0.15)
    esperado = n.js("MVLogica.formatearNumero(MVLogica.calcularCuota({precio:16900, entrada:1690, plazoMeses:48, tinAnual:7.95}).cuotaMensual, 2)")
    comprobar("Cambio de plazo a 48 meses recalcula", n.js("document.querySelector('#res-plazo').textContent") == "48 meses" and n.js("document.querySelector('#res-cuota').textContent") == esperado, n.js("document.querySelector('#res-cuota').textContent") + " vs " + str(esperado))
    n.poner("#calc-entrada", "16900")
    time.sleep(0.2)
    comprobar("Entrada igual al precio muestra error y guion", n.js("(function(){var r=document.querySelector('#calc-resultado'); return r.classList.contains('calc-resultado--error') && document.querySelector('#res-cuota').textContent === '—' && document.querySelector('#res-error').textContent.length > 10;})()"))
    n.poner("#calc-precio", "12000")
    n.poner("#calc-entrada", "0")
    n.poner("#calc-tin", "0")
    n.js("document.querySelector('input[name=\"plazo\"][value=\"12\"]').click()")
    time.sleep(0.2)
    comprobar("TIN 0 % y 12 meses: cuota exacta 1.000,00 €", n.js("document.querySelector('#res-cuota').textContent") == "1.000,00" and not n.js("document.querySelector('#calc-resultado').classList.contains('calc-resultado--error')"), n.js("document.querySelector('#res-cuota').textContent"))
    comprobar("TAE con TIN 0 % es 0,00 %", n.js("document.querySelector('#res-tae').textContent") == "0,00 %", n.js("document.querySelector('#res-tae').textContent"))
    comprobar("7 opciones de plazo renderizadas", n.js("document.querySelectorAll('#calc-plazos input[name=\"plazo\"]').length") == 7)

    # ---------------- Vender ----------------
    print("\nVende tu coche")
    n.navegar("vender.html")
    n.enviar_formulario("#form-tasacion")
    time.sleep(0.2)
    comprobar("Tasación vacía: 10 campos con error", n.js("document.querySelectorAll('#form-tasacion .campo--error').length") == 10, str(n.js("document.querySelectorAll('#form-tasacion .campo--error').length")))
    comprobar("Foco en el primer campo inválido (marca)", n.js("document.activeElement.id") == "t-marca", str(n.js("document.activeElement.id")))
    n.poner("#t-marca", "SEAT")
    n.poner("#t-modelo", "León")
    n.poner("#t-anio", "2021")
    n.poner("#t-km", "60000")
    n.poner("#t-combustible", "Gasolina")
    n.poner("#t-cambio", "Manual")
    n.poner("#t-nombre", "Ana Pérez")
    n.poner("#t-telefono", "600123456")
    n.poner("#t-email", "ana@ejemplo.com")
    n.marcar("#t-privacidad")
    n.enviar_formulario("#form-tasacion")
    time.sleep(0.25)
    comprobar("Tasación válida muestra confirmación", n.js("(function(){var f=document.querySelector('#form-tasacion'), e=document.querySelector('#exito-tasacion'); return f.hidden && !e.hidden;})()"))
    resumen = n.js("document.querySelector('#exito-tasacion-resumen').textContent")
    comprobar("Resumen de tasación con referencia y coche", "TZ-" in resumen and "SEAT León" in resumen and "60.000 km" in resumen, resumen)
    n.js("document.querySelector('#btn-otra-tasacion').click()")
    time.sleep(0.15)
    comprobar("Formulario de tasación se restaura", n.js("(function(){var f=document.querySelector('#form-tasacion'), e=document.querySelector('#exito-tasacion'); return !f.hidden && e.hidden && f.querySelector('#t-marca').value === '';})()"))

    # ---------------- Contacto ----------------
    print("\nContacto")
    n.navegar("contacto.html")
    n.enviar_formulario("#form-contacto")
    time.sleep(0.2)
    comprobar("Contacto vacío: 5 campos con error", n.js("document.querySelectorAll('#form-contacto .campo--error').length") == 5, str(n.js("document.querySelectorAll('#form-contacto .campo--error').length")))
    comprobar("Mapa estático presente con texto alternativo", n.js("(function(){var i=document.querySelector('#mapa img'); return !!i && i.alt.length > 20 && i.getAttribute('src').indexOf('mapa.svg') >= 0;})()"))
    n.poner("#c-nombre", "Luis Gómez")
    n.poner("#c-email", "luis@ejemplo.com")
    n.poner("#c-telefono", "")
    n.poner("#c-motivo", "Comprar un vehículo")
    n.poner("#c-mensaje", "Quiero información sobre el SEAT León que aparece en el catálogo.")
    n.marcar("#c-privacidad")
    n.enviar_formulario("#form-contacto")
    time.sleep(0.25)
    comprobar("Contacto válido muestra confirmación", n.js("(function(){var f=document.querySelector('#form-contacto'), e=document.querySelector('#exito-contacto'); return f.hidden && !e.hidden;})()"))
    resumen = n.js("document.querySelector('#exito-contacto-resumen').textContent")
    comprobar("Resumen de contacto con referencia y motivo", "CT-" in resumen and "Luis Gómez" in resumen and "Comprar un vehículo" in resumen, resumen)

    # ---------------- Navegación móvil ----------------
    print("\nNavegación móvil")
    n.espiar(390, 844)
    n.navegar("index.html")
    comprobar("Menú móvil oculto al cargar", n.js("getComputedStyle(document.querySelector('#menu-principal')).display") == "none")
    n.js("document.querySelector('.cabecera__menu').click()")
    time.sleep(0.2)
    comprobar("Botón de menú abre la navegación y actualiza aria-expanded", n.js("getComputedStyle(document.querySelector('#menu-principal')).display") != "none" and n.js("document.querySelector('.cabecera__menu').getAttribute('aria-expanded')") == "true")
    n.js("document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}))")
    time.sleep(0.15)
    comprobar("Escape cierra el menú", n.js("getComputedStyle(document.querySelector('#menu-principal')).display") == "none" and n.js("document.querySelector('.cabecera__menu').getAttribute('aria-expanded')") == "false")
    alturas = n.js("(function(){return Array.prototype.slice.call(document.querySelectorAll('a.btn, button.btn, .cabecera__menu')).filter(function(e){var r=e.getBoundingClientRect(); return r.width>0 && r.height>0;}).map(function(e){return Math.round(e.getBoundingClientRect().height);});})()")
    comprobar("Botones visibles a 390 con alto mínimo de 44 px", isinstance(alturas, list) and len(alturas) > 0 and min(alturas) >= 44, str(alturas))

    # ---------------- Responsive: desbordamiento horizontal ----------------
    print("\nResponsive (sin desbordamiento horizontal)")
    rutas = ["index.html", "catalogo.html", "coche.html?id=mv-001", "vender.html", "financiacion.html",
             "sobre-nosotros.html", "contacto.html", "legal/aviso-legal.html", "legal/privacidad.html", "legal/cookies.html"]
    for ancho, alto in ((320, 720), (360, 800), (390, 844), (768, 1024), (1024, 900), (1440, 900)):
        n.espiar(ancho, alto)
        problemas = []
        for ruta in rutas:
            n.navegar(ruta)
            desborde = n.js("document.documentElement.scrollWidth - window.innerWidth")
            if desborde is None or desborde > 1:
                problemas.append(f"{ruta} (+{desborde}px)")
        comprobar(f"Sin scroll horizontal a {ancho}px en las 10 páginas", not problemas, "; ".join(problemas))

    # ---------------- Correcciones QA (M-01 a M-07) ----------------
    print("\nCorrecciones QA (M-01 a M-07)")

    def medir_ancla(ruta, ancla, ancho, alto):
        n.espiar(ancho, alto)
        n.navegar(ruta)
        n.js("window.scrollTo(0, 0)")
        time.sleep(0.1)
        n.js("location.hash = " + json.dumps(ancla))
        time.sleep(1.6)
        return n.js(
            "(function(){var h=document.querySelector('.cabecera').getBoundingClientRect();"
            "var t=document.querySelector(" + json.dumps(ancla) + ").getBoundingClientRect();"
            "return {cabecera: Math.round(h.bottom), destino: Math.round(t.top)};})()"
        )

    for ancho, alto in ((390, 844), (1440, 900)):
        # M-01: anclas que despejan la cabecera fija
        for ruta, ancla in (("coche.html?id=mv-004", "#reservar"), ("contacto.html", "#mapa"), ("index.html", "#garantias")):
            m = medir_ancla(ruta, ancla, ancho, alto)
            comprobar(
                f"M-01 {ancla} despeja la cabecera a {ancho}px ({ruta})",
                isinstance(m, dict) and m.get("destino", 0) >= m.get("cabecera", 0) + 6,
                str(m),
            )

        # M-02: objetivos táctiles >= 44 px
        n.espiar(ancho, alto)
        n.navegar("index.html")
        alturas_pie = n.js(
            "(function(){return Array.prototype.slice.call(document.querySelectorAll('.pie a'))"
            ".filter(function(e){var r=e.getBoundingClientRect(); return r.width>0 && r.height>0;})"
            ".map(function(e){return Math.round(e.getBoundingClientRect().height);});})()"
        )
        comprobar(
            f"M-02 enlaces del pie con alto ≥44 px a {ancho}px",
            isinstance(alturas_pie, list) and len(alturas_pie) > 0 and min(alturas_pie) >= 44,
            str(alturas_pie),
        )
        altura_hero = n.js("Math.round(document.querySelector('.hero__pieza-precio a').getBoundingClientRect().height)")
        comprobar(
            f"M-02 enlace 'Ver ficha' del hero ≥44 px a {ancho}px",
            isinstance(altura_hero, (int, float)) and altura_hero >= 44,
            str(altura_hero),
        )
        n.navegar("contacto.html")
        alturas_datos = n.js(
            "(function(){return Array.prototype.slice.call(document.querySelectorAll('.datos-lista a'))"
            ".map(function(e){return Math.round(e.getBoundingClientRect().height);});})()"
        )
        comprobar(
            f"M-02 enlaces tel:/mailto: de contacto ≥44 px a {ancho}px",
            isinstance(alturas_datos, list) and len(alturas_datos) >= 2 and min(alturas_datos) >= 44,
            str(alturas_datos),
        )
        n.navegar("financiacion.html")
        alturas_rango = n.js(
            "(function(){return Array.prototype.slice.call(document.querySelectorAll('input[type=range]'))"
            ".map(function(e){return Math.round(e.getBoundingClientRect().height);});})()"
        )
        comprobar(
            f"M-02 deslizadores con alto ≥44 px a {ancho}px",
            isinstance(alturas_rango, list) and len(alturas_rango) == 3 and min(alturas_rango) >= 44,
            str(alturas_rango),
        )

        # M-03: TIN vacío no se interpreta como 0 %
        n.poner("#calc-precio", "16900")
        n.poner("#calc-entrada", "3380")
        n.poner("#calc-tin", "")
        time.sleep(0.2)
        estado = n.js(
            "(function(){return {err: document.querySelector('#res-error').textContent,"
            "cuota: document.querySelector('#res-cuota').textContent,"
            "tae: document.querySelector('#res-tae').textContent,"
            "tin: document.querySelector('#res-tin').textContent,"
            "error: document.querySelector('#calc-resultado').classList.contains('calc-resultado--error')};})()"
        )
        comprobar(
            f"M-03 TIN vacío muestra error y no calcula a {ancho}px",
            isinstance(estado, dict) and "TIN" in estado["err"] and estado["cuota"] == "—"
            and estado["tae"] == "—" and estado["tin"] == "—" and estado["error"],
            str(estado),
        )
        n.poner("#calc-tin", "0")
        time.sleep(0.15)
        ok_cero = n.js(
            "document.querySelector('#res-error').textContent === '' &&"
            "document.querySelector('#res-cuota').textContent !== '—' &&"
            "document.querySelector('#res-tin').textContent === '0,00 %'"
        )
        comprobar(f"M-03 TIN 0 escrito explícitamente sí calcula a {ancho}px", ok_cero)

        # M-04: precio vacío con mensaje único
        n.poner("#calc-tin", "7.95")
        n.poner("#calc-precio", "16900")
        n.poner("#calc-entrada", "3380")
        n.poner("#calc-precio", "")
        time.sleep(0.2)
        estado = n.js(
            "(function(){return {err: document.querySelector('#res-error').textContent,"
            "cuota: document.querySelector('#res-cuota').textContent,"
            "error: document.querySelector('#calc-resultado').classList.contains('calc-resultado--error')};})()"
        )
        comprobar(
            f"M-04 precio vacío: error único y coherente a {ancho}px",
            isinstance(estado, dict) and estado["err"] == "El precio debe ser mayor que 0 €."
            and estado["cuota"] == "—" and estado["error"],
            str(estado),
        )

        # M-05: máximo alineado en 60.000 €
        n.navegar("financiacion.html")
        maximos = n.js(
            "[document.querySelector('#calc-precio').getAttribute('max'),"
            " document.querySelector('#calc-precio-rango').getAttribute('max')]"
        )
        comprobar(f"M-05 max del campo y del deslizador alineados a {ancho}px", maximos == ["60000", "60000"], str(maximos))
        n.navegar("financiacion.html?precio=70000")
        estado = n.js(
            "({precio: document.querySelector('#calc-precio').value, rango: document.querySelector('#calc-precio-rango').value,"
            " cuota: document.querySelector('#res-cuota').textContent})"
        )
        comprobar(
            f"M-05 ?precio=70000 fuera de rango usa el valor por defecto a {ancho}px",
            isinstance(estado, dict) and estado["precio"] == "16900" and estado["rango"] == "16900",
            str(estado),
        )
        n.navegar("financiacion.html?precio=39500")
        estado = n.js(
            "({precio: document.querySelector('#calc-precio').value, rango: document.querySelector('#calc-precio-rango').value})"
        )
        comprobar(
            f"M-05 ?precio=39500 (máx. catálogo) se acepta a {ancho}px",
            isinstance(estado, dict) and estado["precio"] == "39500" and estado["rango"] == "39500",
            str(estado),
        )
        n.navegar("financiacion.html")
        n.poner("#calc-precio", "80000")
        time.sleep(0.2)
        estado = n.js(
            "({err: document.querySelector('#res-error').textContent,"
            " cuota: document.querySelector('#res-cuota').textContent,"
            " rango: document.querySelector('#calc-precio-rango').value})"
        )
        comprobar(
            f"M-05 precio tecleado >60.000 se rechaza con mensaje único a {ancho}px",
            isinstance(estado, dict) and "60.000" in estado["err"] and estado["cuota"] == "—" and estado["rango"] == "60000",
            str(estado),
        )

        # M-06: año y km enteros en la tasación
        n.navegar("vender.html")
        n.poner("#t-marca", "SEAT")
        n.poner("#t-modelo", "León")
        n.poner("#t-anio", "2020.5")
        n.poner("#t-km", "85000.5")
        n.poner("#t-combustible", "Gasolina")
        n.poner("#t-cambio", "Manual")
        n.poner("#t-nombre", "Ana Pérez")
        n.poner("#t-telefono", "600123456")
        n.poner("#t-email", "ana@ejemplo.com")
        n.marcar("#t-privacidad")
        n.enviar_formulario("#form-tasacion")
        time.sleep(0.2)
        estado = n.js(
            "(function(){var f=document.querySelector('#form-tasacion'), e=document.querySelector('#exito-tasacion');"
            "return {anio: document.querySelector('#err-anio').textContent, km: document.querySelector('#err-km').textContent,"
            " formOculto: f.hidden, exitoOculto: e.hidden, campos: document.querySelectorAll('#form-tasacion .campo--error').length};})()"
        )
        comprobar(
            f"M-06 año y km decimales se rechazan con mensaje de entero a {ancho}px",
            isinstance(estado, dict) and "entero" in estado["anio"] and "enteros" in estado["km"]
            and not estado["formOculto"] and estado["exitoOculto"] and estado["campos"] == 2,
            str(estado),
        )

        # M-07: marco de la tabla de cookies enfocable
        n.navegar("legal/cookies.html")
        estado = n.js(
            "(function(){var m=document.querySelector('.tabla-legal__marco'); m.focus();"
            "return {tab: m.getAttribute('tabindex'), role: m.getAttribute('role'),"
            " label: m.getAttribute('aria-label') || '', enfocado: document.activeElement === m};})()"
        )
        comprobar(
            f"M-07 marco de tabla con tabindex/role/aria-label y foco a {ancho}px",
            isinstance(estado, dict) and estado["tab"] == "0" and estado["role"] == "region"
            and len(estado["label"]) > 10 and estado["enfocado"],
            str(estado),
        )

    # ---------------- Responsive prioritario (rediseño v2) ----------------
    print("\nResponsive prioritario (320 → 1440)")
    for ancho, alto in ((320, 720), (360, 800), (390, 844), (768, 1024), (1024, 900), (1440, 900)):
        n.espiar(ancho, alto)
        n.navegar("index.html")
        cuerpo = n.js("parseFloat(getComputedStyle(document.body).fontSize)")
        comprobar(f"Cuerpo ≥16 px a {ancho}px", isinstance(cuerpo, (int, float)) and cuerpo >= 16, str(cuerpo))
        if ancho <= 620:
            cols_fichas = n.js("getComputedStyle(document.querySelector('#destacados')).gridTemplateColumns.split(' ').length")
            comprobar(f"Destacados en 1 columna a {ancho}px", cols_fichas == 1, str(cols_fichas))
            cols_buscador = n.js("getComputedStyle(document.querySelector('#buscador-rapido')).gridTemplateColumns.split(' ').length")
            comprobar(f"Buscador apilado en 1 columna a {ancho}px", cols_buscador == 1, str(cols_buscador))
            cols_hero = n.js("getComputedStyle(document.querySelector('.hero__rejilla')).gridTemplateColumns.split(' ').length")
            comprobar(f"Hero en 1 columna a {ancho}px", cols_hero == 1, str(cols_hero))
            n.navegar("financiacion.html")
            cols_calc = n.js("getComputedStyle(document.querySelector('.calculadora')).gridTemplateColumns.split(' ').length")
            comprobar(f"Simulador apilado en 1 columna a {ancho}px", cols_calc == 1, str(cols_calc))
            n.navegar("catalogo.html")
            cols_cat = n.js("getComputedStyle(document.querySelector('.catalogo__rejilla')).gridTemplateColumns.split(' ').length")
            comprobar(f"Catálogo en 1 columna a {ancho}px", cols_cat == 1, str(cols_cat))
            n.js("document.querySelector('#btn-filtros').click()")
            time.sleep(0.15)
            alto_campos = n.js(
                "(function(){return Array.prototype.slice.call(document.querySelectorAll('#form-filtros .input'))"
                ".map(function(e){return Math.round(e.getBoundingClientRect().height);});})()"
            )
            comprobar(
                f"Filtros cómodos en móvil a {ancho}px (panel abierto, campos ≥44 px)",
                isinstance(alto_campos, list) and len(alto_campos) == 6 and min(alto_campos) >= 44,
                str(alto_campos),
            )

    # Menú móvil: área táctil, cierre con Escape y al navegar
    n.espiar(390, 844)
    n.navegar("index.html")
    area_menu = n.js("(function(){var r=document.querySelector('.cabecera__menu').getBoundingClientRect(); return {w:Math.round(r.width), h:Math.round(r.height)};})()")
    comprobar("Botón de menú móvil ≥44×44 px", isinstance(area_menu, dict) and area_menu["w"] >= 44 and area_menu["h"] >= 44, str(area_menu))
    n.js("document.querySelector('.cabecera__menu').click()")
    time.sleep(0.15)
    alto_enlaces = n.js(
        "(function(){return Array.prototype.slice.call(document.querySelectorAll('#menu-principal a'))"
        ".map(function(e){return Math.round(e.getBoundingClientRect().height);});})()"
    )
    comprobar("Enlaces del menú móvil ≥44 px de alto", isinstance(alto_enlaces, list) and len(alto_enlaces) == 6 and min(alto_enlaces) >= 44, str(alto_enlaces))
    cerrado_al_navegar = n.js(
        "(function(){var a=document.querySelector('#menu-principal a'); a.addEventListener('click', function(e){e.preventDefault();}); a.click();"
        "return document.querySelector('.cabecera').classList.contains('nav-abierta');})()"
    )
    comprobar("El menú móvil se cierra al pulsar un enlace", cerrado_al_navegar is False, str(cerrado_al_navegar))
    n.js("document.querySelector('.cabecera__menu').click()")
    time.sleep(0.15)
    n.js("document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}))")
    time.sleep(0.15)
    comprobar(
        "Escape cierra el menú y devuelve el foco al botón",
        n.js("(function(){var c=document.querySelector('.cabecera'); return !c.classList.contains('nav-abierta') && document.activeElement === document.querySelector('.cabecera__menu');})()"),
    )

    # Formularios cómodos en móvil (sin hover)
    n.navegar("vender.html")
    altos_vender = n.js(
        "(function(){return Array.prototype.slice.call(document.querySelectorAll('#form-tasacion .input'))"
        ".map(function(e){return Math.round(e.getBoundingClientRect().height);});})()"
    )
    comprobar("Campos del formulario de tasación ≥44 px a 390px", isinstance(altos_vender, list) and len(altos_vender) >= 10 and min(altos_vender) >= 44, str(altos_vender))
    n.navegar("contacto.html")
    altos_contacto = n.js(
        "(function(){return Array.prototype.slice.call(document.querySelectorAll('#form-contacto .input'))"
        ".map(function(e){return Math.round(e.getBoundingClientRect().height);});})()"
    )
    comprobar("Campos del formulario de contacto ≥44 px a 390px", isinstance(altos_contacto, list) and len(altos_contacto) >= 5 and min(altos_contacto) >= 44, str(altos_contacto))

    # ---------------- Consola ----------------
    print("\nErrores de consola")
    errores = n.errores_consola()
    comprobar("Sin errores de JavaScript ni recursos fallidos en consola", not errores, " | ".join(errores[:5]))

    total = len(resultados)
    fallidas = [r for r in resultados if not r[1]]
    print("\n----------------------------------------")
    print(f"Comprobaciones de navegador: {total} · Superadas: {total - len(fallidas)} · Fallidas: {len(fallidas)}")
    for nombre, _, detalle in fallidas:
        print("  ✗", nombre, "→", detalle)
    return 1 if fallidas else 0


if __name__ == "__main__":
    sys.exit(main())
