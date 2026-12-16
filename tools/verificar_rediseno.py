#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Verificación funcional del rediseño v2 en Chromium real (CDP, sin Playwright).

Cubre los flujos pedidos por el Maestro:
  1. Filtros del catálogo + estado en URL (ida y vuelta, orden, limpiar).
  2. Ficha coche.html?id=mv-001 (datos, galería, similares) y estado no disponible.
  3. Simulador de cuota (precio por URL, vehículo del catálogo, atajos, plazo).
  4. Formulario de contacto: errores de validación y envío válido (sin red).
  5. Comprobación de red: todas las peticiones son al propio servidor local.

Requiere el servidor en http://127.0.0.1:8765 y Chromium en --remote-debugging-port=9222.
Uso: /opt/hermes/.venv/bin/python3 tools/verificar_rediseno.py
"""
import os
import sys
import time
import urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from probar_navegador import Navegador  # noqa: E402

resultados = []


def comprobar(nombre, condicion, detalle=""):
    resultados.append((nombre, bool(condicion), detalle))
    marca = "OK  " if condicion else "FALLO"
    print(f"  [{marca}] {nombre}" + (f" → {detalle}" if detalle else ""))


def esperar_js(n, expresion, intentos=40):
    for _ in range(intentos):
        time.sleep(0.15)
        if n.js(expresion):
            return True
    return False


def main():
    n = Navegador()

    # ---------- 5 (antes de navegar) Red: solo mismo origen ----------
    print("\nRed y carga inicial")
    n.espiar(1440, 900)
    inicio = len(n.eventos)
    n.navegar("index.html", 0.7)
    peticiones = []
    for ev in n.eventos[inicio:]:
        if ev.get("method") == "Network.requestWillBeSent":
            peticiones.append(ev["params"]["request"]["url"])
    externas = [u for u in peticiones if not u.startswith("http://127.0.0.1:8765/") and not u.startswith("data:")]
    comprobar("Todas las peticiones son al servidor local (sin CDN ni fuentes remotas)", not externas, "; ".join(externas[:3]))
    comprobar("Se sirven CSS, JS y fuentes locales", any(u.endswith("estilos.css") for u in peticiones) and any(u.endswith(".woff2") for u in peticiones))
    time.sleep(0.5)
    comprobar("Tipografía Instrument Sans cargada y aplicada", n.js("Array.from(document.fonts).some(function(f){return f.family.indexOf('Instrument Sans')>=0 && f.status==='loaded';}) && getComputedStyle(document.body).fontFamily.indexOf('Instrument Sans') >= 0"))
    comprobar("Portada: 6 destacados y buscador listo", n.js("document.querySelectorAll('#destacados .ficha').length") == 6 and n.js("document.querySelector('#b-marca').options.length") > 2)

    # ---------- 1. Filtros + URL ----------
    print("\n1) Catálogo: filtros y estado en URL")
    n.navegar("catalogo.html")
    comprobar("Catálogo completo: 18 vehículos", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 18)
    n.poner("#f-tipo", "SUV")
    n.poner("#f-combustible", "Híbrido")
    time.sleep(0.3)
    url = n.js("location.href")
    comprobar("Filtros aplicados (SUV + Híbrido) → 1 resultado (RAV4)", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 1 and "RAV4" in n.js("document.querySelector('#lista-catalogo .ficha__titulo').textContent"))
    comprobar("El estado queda en la URL", "tipo=SUV" in url and ("combustible=H" in url), url)
    comprobar("Contador en singular", "1 vehículo encontrado" in n.js("document.querySelector('#contador-resultados').textContent"))

    # Recargar la URL compartida en limpio
    n.navegar(url.replace("http://127.0.0.1:8765/", ""))
    time.sleep(0.3)
    comprobar("La URL compartida reproduce el filtro al recargar", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 1 and n.js("document.querySelector('#f-tipo').value") == "SUV")
    n.js("document.querySelector('[data-accion=\"limpiar\"]').click()")
    time.sleep(0.2)
    comprobar("Limpiar filtros devuelve 18 y deja la URL sin consulta", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 18 and "?" not in n.js("location.href"))
    n.poner("#f-tipo", "SUV")
    n.poner("#f-orden", "precio-asc")
    time.sleep(0.2)
    comprobar("Orden por precio ascendente en SUV (Duster primero)", "Duster" in n.js("document.querySelector('#lista-catalogo .ficha__titulo').textContent"))
    comprobar("La ordenación también queda en la URL", "orden=precio-asc" in n.js("location.href"), n.js("location.href"))
    n.poner("#f-q", "inexistente")
    time.sleep(0.25)
    comprobar("Sin resultados: estado vacío visible y lista oculta", n.js("(function(){var v=document.querySelector('#estado-vacio'), l=document.querySelector('#lista-catalogo'); return !v.hidden && l.hidden && getComputedStyle(v).display !== 'none';})()"))
    n.js("document.querySelector('#estado-vacio [data-accion=\"limpiar\"]').click()")
    time.sleep(0.2)
    comprobar("El botón del estado vacío restablece el catálogo", n.js("document.querySelectorAll('#lista-catalogo .ficha').length") == 18)

    # ---------- 2. Ficha de vehículo ----------
    print("\n2) Ficha coche.html?id=mv-001")
    n.navegar("coche.html?id=mv-001")
    comprobar("Título y versión", "SEAT León" in n.js("document.querySelector('#coche-titulo').textContent") and "1.5 TSI 130 CV FR" in n.js("document.querySelector('#coche-titulo').textContent"))
    comprobar("Precio 16.900 €", n.js("document.querySelector('#compra-precio').textContent") == "16.900 €")
    comprobar("Cuota orientativa calculada (273,81 €/mes)", "273,81" in n.js("document.querySelector('#compra-cuota').textContent"))
    comprobar("Galería con 4 vistas y 8 datos clave", n.js("document.querySelectorAll('.galeria__miniatura').length") == 4 and n.js("document.querySelectorAll('#datos-clave .dato').length") == 8)
    n.js("document.querySelectorAll('.galeria__miniatura')[2].click()")
    time.sleep(0.2)
    comprobar("La miniatura cambia la imagen principal", "-llanta.svg" in n.js("document.querySelector('#galeria-principal').getAttribute('src')") and n.js("document.querySelectorAll('.galeria__miniatura')[2].getAttribute('aria-pressed')") == "true")
    comprobar("Enlace al simulador con el precio del coche", "financiacion.html?precio=16900" in n.js("document.querySelector('#enlace-financiacion').href"), n.js("document.querySelector('#enlace-financiacion').href"))
    comprobar("3 vehículos similares", n.js("document.querySelectorAll('#lista-relacionados .ficha').length") == 3)
    comprobar("Imágenes de la ficha cargadas", n.js("(function(){var i=document.querySelector('#galeria-principal'); return i.complete && i.naturalWidth>0;})()"))
    n.navegar("coche.html?id=no-existe")
    comprobar("Id inexistente → estado 'no disponible' con h1", n.js("(function(){var f=document.querySelector('#coche-no-encontrado'), c=document.querySelector('#coche-contenido'); return !f.hidden && c.hidden && !!document.querySelector('h1#titulo-no-encontrado');})()"))

    # ---------- 3. Simulador ----------
    print("\n3) Simulador de cuota")
    n.navegar("financiacion.html?precio=21900")
    comprobar("?precio=21900 precarga precio y entrada", n.js("document.querySelector('#calc-precio').value") == "21900" and n.js("document.querySelector('#calc-entrada').value") == "4380")
    comprobar("Cuota a 60 meses (354,82 €)", n.js("document.querySelector('#res-cuota').textContent") == "354,82", n.js("document.querySelector('#res-cuota').textContent"))
    n.navegar("financiacion.html?id=mv-001")
    time.sleep(0.3)
    comprobar("?id=mv-001 carga el SEAT León y su cuota (273,81)", n.js("document.querySelector('#calc-precio').value") == "16900" and n.js("document.querySelector('#res-cuota').textContent") == "273,81")
    n.js("document.querySelector('.atajo[data-porcentaje=\"10\"]').click()")
    time.sleep(0.2)
    esperado = n.js("MVLogica.formatearNumero(MVLogica.calcularCuota({precio:16900, entrada:1690, plazoMeses:60, tinAnual:7.95}).cuotaMensual, 2)")
    comprobar("Atajo de entrada 10 % recalcula la cuota", n.js("document.querySelector('#calc-entrada').value") == "1690" and n.js("document.querySelector('#res-cuota').textContent") == esperado, n.js("document.querySelector('#res-cuota').textContent"))
    n.js("document.querySelector('input[name=\"plazo\"][value=\"48\"]').click()")
    time.sleep(0.2)
    comprobar("Plazo 48 meses actualiza resultado", n.js("document.querySelector('#res-plazo').textContent") == "48 meses" and n.js("document.querySelector('#res-cuota').textContent") != esperado)
    comprobar("TAE, intereses y total informados", all(n.js(f"document.querySelector('#{i}').textContent") not in ("", "—") for i in ("res-tae", "res-intereses", "res-total")))
    n.poner("#calc-entrada", "16900")
    time.sleep(0.2)
    comprobar("Entrada igual al precio: error visible y guion", n.js("document.querySelector('#calc-resultado').classList.contains('calc-resultado--error') && document.querySelector('#res-error').textContent.length > 10 && document.querySelector('#res-cuota').textContent === '—'"))

    # ---------- 4. Formulario: errores y envío válido ----------
    print("\n4) Formulario de contacto: errores y envío válido")
    n.navegar("contacto.html")
    n.enviar_formulario("#form-contacto")
    time.sleep(0.25)
    comprobar("Envío vacío: 5 errores marcados y foco en el primero", n.js("document.querySelectorAll('#form-contacto .campo--error').length") == 5 and n.js("document.activeElement.id") == "c-nombre")
    comprobar("Resumen de errores visible y mensaje de error en el campo", n.js("(function(){var r=document.querySelector('#form-contacto .resumen-errores'); return getComputedStyle(r).display !== 'none' && r.textContent.length > 10 && document.querySelector('#err-nombre').textContent.length > 5;})()"))
    n.poner("#c-nombre", "Luis Gómez")
    n.poner("#c-email", "luis@ejemplo.com")
    n.poner("#c-telefono", "")
    n.poner("#c-motivo", "Comprar un vehículo")
    n.poner("#c-mensaje", "Quiero información sobre el SEAT León del catálogo.")
    n.marcar("#c-privacidad")
    peticiones_antes = len([e for e in n.eventos if e.get("method") == "Network.requestWillBeSent"])
    n.enviar_formulario("#form-contacto")
    time.sleep(0.3)
    comprobar("Envío válido: confirmación visible y formulario oculto", n.js("(function(){var f=document.querySelector('#form-contacto'), e=document.querySelector('#exito-contacto'); return f.hidden && !e.hidden;})()"))
    resumen = n.js("document.querySelector('#exito-contacto-resumen').textContent")
    comprobar("Confirmación con referencia CT- y motivo", "CT-" in resumen and "Luis Gómez" in resumen and "Comprar un vehículo" in resumen, resumen[:120])
    peticiones_despues = len([e for e in n.eventos if e.get("method") == "Network.requestWillBeSent"])
    comprobar("El envío no genera ninguna petición de red", peticiones_antes == peticiones_despues, f"{peticiones_antes} → {peticiones_despues}")

    # ---------- Consola ----------
    print("\nConsola")
    errores = n.errores_consola()
    comprobar("Sin errores de JavaScript ni recursos fallidos", not errores, " | ".join(errores[:3]))

    total = len(resultados)
    fallidas = [r for r in resultados if not r[1]]
    print("\n----------------------------------------")
    print(f"Comprobaciones funcionales: {total} · Superadas: {total - len(fallidas)} · Fallidas: {len(fallidas)}")
    for nombre, _, detalle in fallidas:
        print("  ✗", nombre, "→", detalle)
    return 1 if fallidas else 0


if __name__ == "__main__":
    sys.exit(main())
