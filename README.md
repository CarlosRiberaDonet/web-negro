# Elegance Auto · web v3 · catálogo de 21 vehículos vendidos reales

Web estática (HTML + CSS + JavaScript vanilla, sin build, sin frameworks, sin CDN ni peticiones de
red en ejecución) para **Elegance Auto · Compra • Venta**, compraventa de coches de ocasión en
**Valencia (46009)**. Tema oscuro carbón/plata con oro champán como acento, logotipo real del
cliente y fotos locales de sus coches.

> **Nota de esta iteración (catálogo real, disponible y opiniones).** Tres cambios pedidos por el propietario:
> 1) se **restaura el hero anterior** (fotografía Pexels del Audi RS negro en movimiento, autor
> Deane Bayas, `assets/img/coches/hero.jpg`, 128.788 bytes, md5 `00da89c7db70c1e8c3c689389b0ec897`,
> archivo idéntico al del respaldo `elegance-auto-v3.tar.gz`); 2) el apartado que se llamaba
> «Vendidos» pasa a llamarse **«Catálogo»** en navegación, títulos, H1, breadcrumbs, metas y docs; 3) el catálogo muestra **21 coches reales**
> (los 20 anuncios de coche de la pestaña de valoraciones del perfil más el SEAT Ibiza), cada uno con **datos reales** (año, km, precio, combustible, cambio, potencia,
> plazas, puertas, etiqueta, ITV, descripción, mantenimiento y equipamiento) y **4 fotos reales**
> de su anuncio (8 en el Ibiza): 88 fotos en total, 0 de stock. El SEAT Ibiza está **disponible** (distintivo verde «Disponible») y los otros 20 **vendidos** (distintivo rojo «Vendido»).
> 4) Inicio añade la sección **«Lo que dicen nuestros clientes»**: slider con las **28 reseñas de ventas** del perfil (máximo 4 tarjetas visibles y flechas anterior/siguiente) con puntuación 5/5, comentario y nombre del cliente tal como aparece en su perfil, sin mención a plataformas. Los filtros eliminaron su botón de plegado y están siempre visibles.

## Cómo abrirla

```bash
cd /opt/data/workspace/compraventa-web-v3
python3 -m http.server 8791
# http://127.0.0.1:8791/index.html
```

Debe servirse por HTTP (no hace falta build). No carga fuentes, scripts, imágenes ni mapas de
terceros: funciona sin conexión externa.

## Estructura (6 secciones)

| Página | Contenido |
|---|---|
| `index.html` | **Inicio.** Cabecera sticky con emblema + wordmark, menú (Inicio · **Catálogo** · Vender mi coche · Sobre nosotros · Contacto) y CTA «Vender mi coche». Hero con la imagen de cabecera restaurada y overlay legible, antetítulo «Compraventa de coches de ocasión · Valencia · Desde 2018», titular «Coches de ocasión revisados, compraventa profesional», entrada con trayectoria, revisión, gestión documental (250 €) y respuesta en menos de 1 hora, y buscador rápido («Busca en el catálogo»: marca/tipo/precio) que envía a `catalogo.html`. Bloque **«Catálogo»** con subtítulo «Una selección de nuestros últimos vehículos, con fotos y ficha técnica de cada anuncio», 6 tarjetas de coches vendidos reales con distintivo «Vendido» y CTA «Ver catálogo completo (21)». «Por qué elegirnos» con 4 hechos reales: compraventa desde 2018 · respuesta en menos de 1 hora · vehículos revisados · gestión documental y cambio de titular 250 €. `#sobre-nosotros` con trayectoria desde 2018 y panel de datos (2018 · < 1 h · 250 € · 46009). `#contacto` con formulario validado en cliente, teléfono, WhatsApp, Valencia 46009, visitas concertadas y panel «Atención y servicio». |
| `catalogo.html` | **Catálogo** (H1 «Catálogo de vehículos de ocasión»). Los 21 vehículos reales (`mv-001` … `mv-021`), 20 con `estado: 'vendido'` y distintivo rojo «Vendido», y `mv-001` (SEAT Ibiza) con `estado: 'disponible'` y distintivo verde «Disponible», foto real e info del anuncio. Filtros funcionales (marca, tipo, combustible, cambio, precio máximo con presets 2.000 / 3.500 / 5.000 / 7.000 / 9.000 € y texto) y orden (relevancia, precio, año, km). Contador, estado vacío con CTA y filtros guardados en la URL (`?marca=Volkswagen&orden=precio-asc`). Cada tarjeta enlaza a `coche.html?id=mv-XXX`. |
| `coche.html` | **Ficha (`?id=`).** Distintivo «Vendido» en cabecera, galería y panel de precio; galería con las 4 fotos reales del anuncio (8 en `mv-001`); descripción, ficha técnica (año, km, combustible, cambio, potencia, etiqueta, ITV, plazas, puertas, versión — solo los campos que constan en el anuncio), estado y mantenimiento, equipamiento; precio de venta; CTA «¿Buscas un coche así? Consúltanos» (WhatsApp con texto prerrellenado), «Llamar 610 20 51 57», «Vender mi coche» y enlace al formulario; lista con ITV, etiqueta, gestión documental 250 € y visitas concertadas; «Otros vehículos del catálogo». Si el `id` no existe muestra «Vehículo no disponible». |
| `vender.html` | **Vender mi coche.** Titular «Vende tu coche con valoración profesional»: valoración sin compromiso, compra directa y gestión documental y cambio de titular (250 €); formulario validado en cliente (10 campos obligatorios), estado de éxito, proceso en tres pasos y contacto por teléfono/WhatsApp. |
| `legal/aviso-legal.html`, `legal/privacidad.html`, `legal/cookies.html` | **Legales.** Textos sobrios de una compraventa de vehículos de ocasión en Valencia desde 2018 (sin financiación, garantías, concesionario ni equipo); contacto por teléfono o formulario, sin correo inventado. La política de cookies explica que no se instala ninguna cookie. |

Pie común con logo lockup, secciones, enlaces legales y firma
«Elegance Auto · Compra • Venta · Valencia · 610 20 51 57».

## Identidad

- **Marca:** Elegance Auto · Compra • Venta.
- **Paleta:** negro carbón `#0D0E10` / `#14161A`, superficies `#181B20` / `#1F2329`, plata
  `#E8EAEC` / `#B4B8BC` / `#8E949A`, oro champán `#C4A87B` / `#A88A5C` / `#DCC49C` como acento y
  rojo carmesí `#D6242B` solo en detalles puntuales (distintivo «Vendido», borde de error y
  detalle del emblema). Sin cambios en esta iteración.
- **Tipografía:** Instrument Sans autoalojada en `assets/fuentes/` (OFL), con stack de sistema de
  respaldo. Titulares en mayúsculas con tracking amplio; sin serif.
- **Logo:** `assets/img/logo-emblema.png` (emblema recortado con transparencia, 560×107) para
  cabecera y `favicon.png`; `assets/img/logo-lockup.png` (760×330) para el pie. Generados con PIL
  desde `logos/logo-b.jpeg`; `logos/logo-a.jpeg` no se usa.
- **Fotos:** 1 hero (Pexels · Deane Bayas, 1600×900, 128 KB) + **88 fotos reales** de los 21
  coches en `assets/img/coches/` (JPG progresivo sin EXIF; portada ≤ 150 KB, galería ≤ 120 KB).
  Todas proceden de los anuncios públicos del cliente; ver `LICENCIAS-FOTOS.md`.

## Datos y lógica

- `assets/js/datos.js` (`window.MV_DATOS`): `sede` (teléfono, WhatsApp, Valencia 46009, desde
  2018, respuesta habitual en menos de 1 hora, visitas concertadas, gestión documental 250 €),
  `vehiculos` (**21**) y `destacados` (los 6 marcados `destacado` que se muestran en Inicio).
  - `estado: 'vendido'` en 20 vehículos y `estado: 'disponible'` en `mv-001` (SEAT Ibiza); ids consecutivos `mv-001` … `mv-021`.
  - Campos por vehículo: `id, marca, modelo, version, tipo, anio, km, precio, combustible, cambio,
    potencia, plazas, puertas, etiqueta, itv, estado, destacado, fotos[], descripcion,
    revision[], equipamiento[]`. **No existe `llaves`, `color`, `procedencia` ni
    `garantiaMeses`** ni reseñas en los datos: las opiniones son texto estático en Inicio. Solo se incluye lo que consta en cada anuncio (el Renault Clio `mv-005` no
    indica ITV y su campo `itv` va vacío; el Golf 25 Aniversario `mv-006` va con
    `etiqueta: 'Sin etiqueta'`).
  - Reparto por marca: Audi 2 · BMW 2 · Citroën 4 · Ford 3 · Hyundai 1 · Jeep 1 · Mercedes-Benz 1
    · Renault 1 · SEAT 1 · Volkswagen 5. Tipos: Compacto 14 · Utilitario 3 · SUV/4X4 2 · Coupé 1 ·
    Berlina 1. Cambio: Manual 20 · Automático 1 (Golf 2.0 TDI DSG). Precios: 1.000 € – 8.990 €.
  - Tabla completa vehículo → anuncio → fotos en `LICENCIAS-FOTOS.md`.
- `assets/js/logica.js` (`window.MVLogica`): formato español, filtros, ordenación, similares,
  consulta/lectura de filtros en URL y validación de los formularios de tasación y contacto.
- `assets/js/app.js`: render del bloque «Catálogo» de Inicio (`D.destacados`) y del catálogo con
  distintivo «Vendido», `loading="lazy"` + `decoding="async"` en tarjetas y miniaturas, ficha con
  galería de fotos reales, ficha técnica tolerante a campos ausentes, lista con ITV/etiqueta/
  gestión, enlaces de WhatsApp con texto prerrellenado orientado a captación, sincronización de
  filtros con la URL (`history.replaceState`), menú móvil accesible, año del pie y validación/
  estados de éxito de los formularios (solo cliente, sin envío).

## Herramientas de verificación

```bash
node tools/probar_logica.js        # 175 pruebas: lógica, datos, fotos y textos
python3 tools/verificar_enlaces.py # enlaces, anclas, imágenes, hero (md5), textos prohibidos
```

`tools/probar_logica.js` comprueba los datos reales del negocio, que hay 21 vehículos con ids
consecutivos, 20 vendidos y 1 disponible, que las 88 fotos existen y solo están las esperadas + hero, los
pesos máximos, la coherencia de cada ficha (descripción, mantenimiento, equipamiento), las
muescas concretas de varios anuncios (Getz 1.000 €, C3 3.600 €, Golf DSG automático, C5 Aircross
8.990 €, Golf 25 Aniversario sin etiqueta…), filtros y orden con los 21, similares, URL,
validaciones de formularios, 0 términos retirados y que el apartado se llama «Catálogo»
(H1, bloque de Inicio y CTA).

`tools/verificar_enlaces.py` comprueba las 7 páginas, anclas, ausencia de páginas eliminadas,
ausencia de enlaces externos (solo permite `https://wa.me/34610205157`), firma del pie, `lang="es"`,
scripts base, imágenes con `alt` y dimensiones, `label for` y controles con `name`, CSS sin
`url()` rotas ni llaves desequilibradas, que las 88 fotos referenciadas existen y no sobran fotos,
que el hero es el archivo original (md5 y tamaño), que no quedan términos prohibidos (garantía,
financiación, IVA, DGT, equipo, concesionario, maqueta, ficticio, Madrid, 24 horas…) ni retirados
(cifras de ventas y valoraciones, «2 llaves», fórmulas de precio añadidas, identidad de plataforma,
señales débiles), y que el apartado se llama «Catálogo» sin `>Vendidos<` en la navegación.

## Accesibilidad y rendimiento

- HTML semántico, un solo `<h1>` por página, skip link, `aria-current`, `aria-expanded` en el menú
  móvil, `aria-live` en contadores y errores, foco visible, cierre del menú con Escape,
  `prefers-reduced-motion`.
- Contraste AA en los pares principales (texto claro sobre fondos oscuros y texto oscuro sobre oro).
- Imágenes con `width`/`height` y `loading="lazy"` + `decoding="async"` en las 21 tarjetas del
  catálogo y en las miniaturas de la galería (la imagen principal de la ficha carga de inmediato).
- Peso medido en Chromium: Inicio ≈ 1,0 MB (hero incluido), Catálogo ≈ 2,2 MB con las 21 fotos
  cargadas (21 tarjetas × ~100 KB), Ficha ≈ 0,9 MB. Las 88 fotos suman 7,7 MB en disco.
- Mobile-first real: sin desbordamiento horizontal comprobado a 390 y 1440 px.

## Qué NO incluye

- No hay backend: los formularios validan y muestran confirmación en el navegador, sin enviar datos.
  El propio formulario lo dice y remite al teléfono/WhatsApp. **Pendiente antes de publicar si se
  quiere recibir consultas por la web:** conectar los formularios a un servicio de envío/correo.
- No hay pasarela de pago, financiación, reservas, blog ni área privada. No se ofrece garantía ni
  periodo de prueba ni financiación; la web no los menciona.
- El catálogo no simula stock disponible: los 21 coches están vendidos y se muestran como
  referencia real de las ventas realizadas de la compraventa. Si el cliente aporta más anuncios,
  se añaden a `datos.js` y a `assets/img/coches/`.

## Archivos principales

```
index.html · catalogo.html · coche.html · vender.html
legal/aviso-legal.html · legal/privacidad.html · legal/cookies.html
assets/css/estilos.css
assets/js/datos.js · logica.js · app.js
assets/fuentes/ (Instrument Sans + OFL.txt)
assets/img/ (logo-emblema.png, logo-lockup.png, favicon.png)
assets/img/coches/ (hero.jpg + mv-001 … mv-021; 88 fotos: mv-001 con 8, mv-002…mv-021 con 4)
logos/ (logo-b.jpeg original del cliente; logo-a.jpeg no se usa)
tools/probar_logica.js · tools/verificar_enlaces.py
capturas-qa/iteracion-catalogo-real/ (index, catálogo y ficha a 1440 y 390)
README.md · DESIGN.md · LICENCIAS-FOTOS.md · VERIFICACION.md · INFORME-QA-FINAL.md
```
