# Verificación · Elegance Auto v3

Entorno: Linux, Node (`node --version`), Python 3.14.9, servidor local
`python3 -m http.server 8791` en `/opt/data/workspace/compraventa-web-v3`, Chromium headless vía
CDP (herramienta de navegador). Fecha: **16 de diciembre de 2026**.

## 1. Pruebas de lógica y datos

```bash
cd /opt/data/workspace/compraventa-web-v3
node tools/probar_logica.js
```

Salida (resumen):

```
Pruebas superadas: 109 · Fallidas: 0
```

Incluye: formato español; integridad de datos y de las 36 fotos de vehículos + hero; filtros
(4 SUV, 6 gasolina, 1 eléctrico, 2 manuales, BMW+Diésel, precio máximo, texto, estado vacío);
ordenación; similares; URL; cálculo de cuota heredado; validaciones de tasación (10 errores con
formulario vacío) y contacto.

## 2. Enlaces, anclas e imágenes

```bash
python3 tools/verificar_enlaces.py
```

Salida:

```
Páginas analizadas: 7
Enlaces y recursos relativos comprobados: 187
Vehículos en datos.js: 12 · fotos esperadas: 36 + hero
Avisos: 0
Problemas: 0
OK: todos los enlaces, anclas, imágenes y avisos están correctos.
```

El verificador comprueba además que no existan `financiacion.html`, `contacto.html` ni
`sobre-nosotros.html`, que no queden enlaces a ellas, ni enlaces externos, ni rastros de la marca
anterior, y que las anclas `#sobre-nosotros` y `#contacto` existan en el índice.

## 3. Navegador (Chromium headless vía CDP)

Servidor: `python3 -m http.server 8791 --bind 127.0.0.1` (caché desactivada para la prueba).

### 3.1 Red, consola e imágenes

- **0 errores de consola** (incluidos `error` y `unhandledrejection`) en las 7 páginas.
- **0 respuestas 404 / distintas de 200** en recursos locales; **0 peticiones externas**
  (`performance.getEntriesByType('resource')` solo devuelve URLs `http://127.0.0.1:8791`).
- Todas las imágenes locales cargan (`naturalWidth > 0`), incluidas las `loading="lazy"` tras
  hacer scroll; las tarjetas del catálogo y la galería de la ficha muestran las fotos JPG reales.

### 3.2 Funcionalidad

- **Catálogo:** 12 tarjetas con enlace `coche.html?id=mv-XXX`. Filtro marca=BMW → 4 resultados y
  URL `?marca=BMW`; + combustible=Diésel → 1 resultado (`mv-002`) y URL
  `?marca=BMW&combustible=Di%C3%A9sel`; orden precio-asc se añade a la URL; `?q=inexistente` → 0
  resultados y estado vacío visible; `?tipo=SUV&precioMax=45000` → 2 resultados (`mv-008`,
  `mv-002`) con los selectores sincronizados.
- **Ficha:** `coche.html?id=mv-004` muestra «Volkswagen Golf R 2.0 TSI 300 CV 4Motion DSG»,
  18.900 €, 8 datos clave, 12 puntos de equipamiento, galería de 3 vistas (al pulsar la miniatura
  2 cambia a `mv-004-d1.jpg` y pie «Detalle frontal»), CTA
  `index.html?vehiculo=mv-004#contacto`, 3 similares; `coche.html?id=no-existe` → estado «Vehículo
  no disponible». Probado también `mv-011` (Ford Mustang) y `mv-012` (BMW X5).
- **Formulario de contacto (index):** envío vacío → 3 errores (nombre, email, privacidad),
  `aria-invalid` en 3 campos, resumen `role="alert"`, éxito oculto. Envío válido → panel de éxito
  visible, formulario oculto, foco en `#exito-contacto`, resumen con referencia `CT-…`. Con
  `index.html?vehiculo=mv-004#contacto` el motivo y el mensaje llegan prerrellenados.
- **Tasación (vender):** envío vacío → 10 errores y resumen; envío válido → éxito con nombre y
  resumen (`TZ-…`), formulario oculto.
- **Menú móvil:** a 390 px el botón tiene `aria-expanded=false`; al pulsar pasa a `true`, el panel
  ocupa 0–390 px sin desbordar; al pulsar «Contacto» se cierra (`aria-expanded=false`), cambia el
  hash a `#contacto` y la sección queda alineada arriba. Ancla `index.html#contacto` a 1440 px:
  `#contacto` top = 0.
- **Anclas y enlaces del pie:** Inicio · Catálogo · Vende tu coche · Sobre nosotros · Contacto y
  legales resuelven; no hay enlaces a financiación.

### 3.3 Anchos y desbordamiento horizontal

`document.documentElement.scrollWidth - clientWidth` en las 7 páginas:

| Página | 320 | 360 | 390 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|---|
| index.html | 0 | 0 | 0 | 0 | 0 | 0 |
| catalogo.html | 0 | 0 | 0 | 0 | 0 | 0 |
| coche.html?id=mv-004 | 0 | 0 | 0 | 0 | 0 | 0 |
| vender.html | 0 | 0 | 0 | 0 | 0 | 0 |
| legal/aviso-legal.html | 0 | 0 | 0 | 0 | 0 | 0 |
| legal/privacidad.html | 0 | 0 | 0 | 0 | 0 | 0 |
| legal/cookies.html | 0 | 0 | 0 | 0 | 0 | 0 |

Menú móvil abierto a 390 px: 0 px de desborde. La tabla de cookies queda dentro de
`.tabla-legal__marco` con scroll horizontal propio.

Correcciones aplicadas durante la verificación: CTA de cabecera oculto de verdad bajo 560 px
(conflicto de cascada con `.btn`), `min-width: 0` en paneles de contacto/vender, `overflow-wrap`
en el email de contacto, `clamp` mínimo del h1 y corte de palabras en titulares, panel del menú
móvil a ancho completo (`left/right: 0`) y tabla legal con marco desplazable.

### 3.4 Capturas (6)

Guardadas en `/opt/data/profiles/web/cache/scratch/capturas-v3/` (evidencia de trabajo, no forman
parte del sitio):

- `index-1440.jpg` (portada escritorio)
- `index-390.jpg` (portada móvil)
- `catalogo-1440.jpg`
- `coche-1440.jpg`
- `vender-390.jpg`
- `contacto-1440.jpg` (index#contacto)

Revisión visual rápida de `index-1440.jpg` e `index-390.jpg`: sin solapamientos, cortes ni
desbordes; logo nítido en cabecera, hero legible con el degradado, CTA visibles y menú móvil
correcto. No se hicieron revisiones exhaustivas (orden de velocidad del propietario).

## 4. Contraste (pares principales, calculado)

Fórmula WCAG 2.x sobre los tokens de `assets/css/estilos.css`:

- `#E8EAEC` sobre `#0D0E10` ≈ 15,6:1 (AAA).
- `#B4B8BC` sobre `#0D0E10` ≈ 9,7:1 (AAA).
- `#8E949A` sobre `#0D0E10` ≈ 6,4:1 (AA).
- `#C4A87B` sobre `#0D0E10` ≈ 8,2:1 (AAA).
- `#0D0E10` sobre `#C4A87B` (botón oro) ≈ 8,2:1 (AAA).
- `#FFB3B3` sobre `#241315` (error) ≈ 9,4:1 (AAA).

## 5. Limitaciones de esta verificación

- No se ha probado con lector de pantalla real ni auditoría axe completa.
- Solo Chromium headless; no Safari/Firefox/Edge.
- Los formularios son de cliente (sin backend), por diseño.
- Las capturas son de trabajo (no se versionan en la carpeta del proyecto).
