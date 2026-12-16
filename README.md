# Elegance Auto · Maqueta web v3

> **Maqueta de demostración.** Elegance Auto no es una empresa real: los vehículos, precios,
> reseñas, cifras, teléfonos, direcciones y textos legales son inventados para enseñar una
> propuesta de imagen digital. No publicar tal cual.

Web estática (HTML + CSS + JavaScript vanilla, sin build, sin frameworks, sin CDN ni peticiones de
red en ejecución) para una compraventa de vehículos de ocasión. Identidad tomada del logotipo real
del cliente: **ELEGANCE AUTO · Compra • Venta**, tema oscuro carbón/plata con oro champán como
acento. Todas las fotos de coches son fotografías reales descargadas de Pexels y guardadas en
local (ver `LICENCIAS-FOTOS.md`).

## Cómo abrirla

```bash
cd /opt/data/workspace/compraventa-web-v3
python3 -m http.server 8791
# http://127.0.0.1:8791/index.html
```

Debe servirse por HTTP (no hace falta build). No carga fuentes, scripts, imágenes ni mapas de
terceros: funciona sin conexión externa.

## Estructura (5 secciones)

| Página | Contenido |
|---|---|
| `index.html` | **Inicio.** Cabecera sticky con emblema + wordmark, menú (Inicio · Catálogo · Vende tu coche · Sobre nosotros · Contacto) y CTA «Vende tu coche». Hero con foto real, titular y buscador rápido (marca/tipo/precio) que envía a `catalogo.html`. Destacados (6 tarjetas). «Por qué elegirnos» (4 compromisos). Sección `#sobre-nosotros` (historia + cifras). Sección `#contacto` (formulario validado en cliente, datos, horario y mapa SVG estático). |
| `catalogo.html` | **Catálogo.** 12 vehículos con foto principal. Filtros funcionales (marca, tipo, combustible, cambio, precio máximo, texto) y orden (relevancia, precio, año, km). Contador, estado vacío y estado guardado en la URL (`?marca=BMW&tipo=SUV&...`). Cada tarjeta enlaza a `coche.html?id=mv-XXX`. |
| `coche.html` | **Ficha (`?id=`).** Galería con foto principal y dos recortes de detalle (`-d1`, `-d2`), precio, datos clave, equipamiento, garantía, CTA de contacto (va a `index.html?vehiculo=ID#contacto` con el mensaje prerrellenado) y vehículos similares. Si el `id` no existe muestra estado «Vehículo no disponible». |
| `vender.html` | **Vende tu coche.** Formulario de tasación validado en cliente (10 campos obligatorios), estado de éxito con referencia, proceso en tres pasos y datos de contacto. |
| `legal/aviso-legal.html`, `legal/privacidad.html`, `legal/cookies.html` | **Legales.** Contenido placeholder reestilizado al tema oscuro; enlazados desde el pie. La tabla de cookies es desplazable en móvil. |

Pie común con logo lockup, secciones, enlaces legales y aviso de maqueta.

## Identidad

- **Marca:** Elegance Auto · Compra • Venta (sustituye por completo a la maqueta anterior).
- **Paleta:** negro carbón `#0D0E10` / `#14161A`, superficies `#181B20` / `#1F2329`, plata
  `#E8EAEC` / `#B4B8BC` / `#8E949A`, oro champán `#C4A87B` / `#A88A5C` / `#DCC49C` como acento y
  rojo carmesí `#D6242B` solo en detalles puntuales (borde de error, detalle del emblema).
- **Tipografía:** Instrument Sans autoalojada en `assets/fuentes/` (OFL), con stack de sistema de
  respaldo. Titulares en mayúsculas con tracking amplio; sin serif.
- **Logo:** `assets/img/logo-emblema.png` (emblema del coche recortado con transparencia, 560×107)
  para cabecera y `favicon.png`; `assets/img/logo-lockup.png` (emblema + wordmark + Compra • Venta,
  760×330) para el pie. Generados con PIL desde `logos/logo-b.jpeg`; `logos/logo-a.jpeg` no se usa.
- **Fotos:** 1 hero + 12 fotos de vehículos + 24 recortes de detalle en `assets/img/coches/`
  (JPG progresivo, hero ≤ 300 KB, tarjetas ≤ 150 KB, detalles ≤ 120 KB). Ver `LICENCIAS-FOTOS.md`.

## Datos y lógica

- `assets/js/datos.js` (`window.MV_DATOS`): sede, 12 vehículos (`mv-001`…`mv-012`) y 3 reseñas de
  ejemplo. Modelos y colores se ajustaron a las fotos reales; precios, años, km y textos son ficticios.
- `assets/js/logica.js` (`window.MVLogica`): formato español, filtros, ordenación, similares,
  consulta/lectura de filtros en URL, validación de tasación y contacto, y cálculo de cuota
  (lógica heredada de la v2 que se conserva y se prueba aunque ya no haya página de financiación).
- `assets/js/app.js`: render de destacados y catálogo, ficha y galería, sincronización de filtros
  con la URL (`history.replaceState`), menú móvil accesible, año del pie, validación y estados de
  éxito de los formularios (solo cliente, sin envío).

## Herramientas de verificación

```bash
node tools/probar_logica.js        # 109/109 pruebas de lógica, datos y fotos
python3 tools/verificar_enlaces.py # enlaces, anclas, imágenes, huérfanos y rastros de la v2
```

`tools/probar_logica.js` incluye ahora comprobaciones de que existen las 36 fotos de vehículos, el
hero y los recursos base, y expectativas actualizadas a 12 vehículos (4 SUV, 8 marcas).
`tools/verificar_enlaces.py` comprueba las 7 páginas, anclas del index, ausencia de
`financiacion.html`, `contacto.html` y `sobre-nosotros.html`, de enlaces externos y de restos de
la marca anterior.

## Accesibilidad y rendimiento

- HTML semántico, un solo `<h1>` por página, skip link, `aria-current`, `aria-expanded` en el menú
  móvil, `aria-live` en contadores y errores, foco visible, cierre del menú con Escape, `prefers-reduced-motion`.
- Contraste AA en los pares principales (texto claro sobre fondos oscuros y texto oscuro sobre oro).
- Imágenes con `width`/`height` o `aspect-ratio` para evitar saltos de maquetación; `loading="lazy"`
  en lo que está bajo el pliegue.
- Mobile-first real: sin desbordamiento horizontal entre 320 y 1440 px.

## Qué NO incluye

- No hay backend: los formularios validan y muestran confirmación en el navegador, sin enviar datos.
- No hay pasarela de pago, financiación, blog ni área privada. `financiacion.html` y su rastro se
  eliminaron en la v3; la sección de financiación ya no existe en la web.
- Las fotos son de Pexels (licencia Pexels); el logotipo es el facilitado por el cliente. Las
  marcas y modelos de coche se citan como referencia descriptiva.

## Archivos principales

```
index.html · catalogo.html · coche.html · vender.html
legal/aviso-legal.html · legal/privacidad.html · legal/cookies.html
assets/css/estilos.css
assets/js/datos.js · logica.js · app.js
assets/fuentes/ (Instrument Sans + OFL.txt)
assets/img/ (logo-emblema.png, logo-lockup.png, favicon.png, mapa.svg)
assets/img/coches/ (hero.jpg, mv-001…mv-012 + -d1/-d2)
logos/ (logo-b.jpeg original del cliente; logo-a.jpeg no se usa)
tools/probar_logica.js · tools/verificar_enlaces.py
README.md · DESIGN.md · LICENCIAS-FOTOS.md · VERIFICACION.md
```
