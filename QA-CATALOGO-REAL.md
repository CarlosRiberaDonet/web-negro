# QA rápido · iteración «catálogo real» (t_01c8fd1a)

**Fecha:** 2026-12-17 · **Alcance:** /opt/data/workspace/compraventa-web-v3 · **Timebox:** 12 min
**Veredicto:** **APTO** · 0 bloqueantes · 0 mayores · 0 defectos funcionales · 5 notas menores

## 1. Banner (hero)
- `assets/img/coches/hero.jpg`: **128.788 bytes**, md5 `00da89c7db70c1e8c3c689389b0ec897`,
  sha256 `19c735a532b860e82308360448ee45a72b46f278f0e9d80d779b7d49241ea3d8`, 1600×900.
- Extraído `./assets/img/coches/hero.jpg` de `elegance-auto-v3.tar.gz` y comparado con `cmp`:
  **idéntico byte a byte** al respaldo (md5 del tar `00da89c7…897`).
- Único en `assets/img/coches/`: 89 JPG = 1 hero + 88 fotos; **0 md5 duplicados** (hero distinto de todos los coches).
- `LICENCIAS-FOTOS.md` lo acredita como Pexels · Audi RS negro en movimiento · Deane Bayas.

## 2. Nomenclatura
- Nav de las 7 páginas, H1, `<title>`, metas y breadcrumbs: **«Catálogo»** (H1 catálogo:
  «Catálogo de vehículos de ocasión»; nav Inicio · Catálogo · Vender mi coche · Sobre nosotros · Contacto).
- **0** apariciones de «Vendidos»/«Ventas» como nombre de sección; solo «vendidos» descriptivo
  (meta y comentarios) y el distintivo «Vendido».
- Badge «Vendido»: **21/21** tarjetas del catálogo, **6/6** tarjetas del bloque «Catálogo» de Inicio
  y visible en ficha (`mv-001` y `mv-021`).

## 3. Catálogo real
- **21 vehículos** `mv-001`…`mv-021`, ids consecutivos, **todos `estado:'vendido'`** (21/21); 0 stock.
- **88 fotos** en datos: `mv-001` 8, `mv-002`…`mv-021` 4 cada uno; **0 huérfanas, 0 inexistentes**.
- Muestra de **7 anuncios** abiertos en Wallapop y cotejados con la ficha (título, año, km, precio,
  combustible, cambio):
  | Id | Anuncio verificado | Ficha | Resultado |
  |---|---|---|---|
  | mv-002 | Hyundai Getz 1.5 CRDi 82 CV 5p, 2004, 173.000 km, 1.000 €, Diésel, ITV nov-2027 | 2004 · 173.000 · 1.000 € · Diésel · Manual | ✔ |
  | mv-004 | BMW Serie 3 E92 320d Coupé 177 CV, 2009, 289.000 km, 5.650 €, Diésel | 2009 · 289.000 · 5.650 € · Diésel | ✔ |
  | mv-005 | Renault Clio 1.5 dCi 90 CV Limited Energy, 2017, 309.000 km, 4.000 €, Diésel | 2017 · 309.000 · 4.000 € · Diésel · sin ITV (no consta) | ✔ |
  | mv-011 | Jeep Compass 2.2 CRD 136 CV Limited, 2011, 151.000 km, 6.000 €, Diésel 6v, ITV ene-2027 | 2011 · 151.000 · 6.000 € · Diésel · Manual | ✔ (el slug de la URL dice 2012, el anuncio dice 2011) |
  | mv-015 | Citroën C5 Aircross 1.2 PureTech 130 CV Feel, 2018, 114.000 km, 8.990 €, Gasolina | 2018 · 114.000 · 8.990 € · Gasolina · Manual | ✔ |
  | mv-019 | Audi A3 1.6 TDI 105 CV Ambition 3p, 2010, 305.000 km, 3.900 €, Diésel, etiqueta B | 2010 · 305.000 · 3.900 € · Diésel · B | ✔ |
  | mv-021 | Audi A3 Sportback 1.6 TDI 105 CV Ambition, 2012, 168.000 km, 7.590 €, Diésel, Manual | 2012 · 168.000 · 7.590 € · Diésel · Manual | ✔ |
- Filtros (navegador real): marca Volkswagen → **5**; tipo SUV/4X4 → **2**; combustible Gasolina → **6**;
  cambio Automático → **1**; precio ≤2.000 € → **3**; texto «audi» → **2**; SEAT + SUV/4X4 → **0** con
  `#estado-vacio` visible; orden precio-asc → 1.000 € primero y 8.990 € último; contador y URL
  (`?marca=Volkswagen`…) correctos; botón limpiar restaura 21.
- Fichas: `?id=mv-001` → 8 miniaturas (9 img de galería) y 3 similares; `?id=mv-021` → 4 miniaturas
  (5 img); `?id=mv-999` → H1 «Vehículo no disponible».

## 4. Fotos
- `LICENCIAS-FOTOS.md`: **88 filas de mapeo** = 88 archivos en disco; **0** filas sin archivo y **0**
  archivos sin fila; 0 incoherencias entre `c10420p<id>` de la URL CDN y el id del anuncio.
- 80 fotos nuevas de `cdn.wallapop.com` (W800) + 8 del SEAT Ibiza de la iteración anterior; **0 Pexels/stock**
  en coches (`hero.jpg` es el único Pexels, fuera de las fichas).
- Muestra de píxeles contra original CDN (descargado en vivo, HTTP 200; PIL, RMS 0–255):
  `mv-002.jpg` 1,33 · `mv-011-2.jpg` 1,79 · `mv-015.jpg` 1,61 · `mv-019-3.jpg` 1,03 ·
  `mv-021-4.jpg` 6,60 → misma imagen reoptimizada (tamaños 800×450/600/1067, 1024 px en el Ibiza).
- Pesos: total `assets/img/coches` **7,6 MB**; máximo por foto **140 KB** (mv-005.jpg), mínimo 44 KB;
  hero 126 KB aparte.
- 0 fotos rotas en navegador (9 páginas, scroll completo).

## 5. Términos prohibidos (7 HTML + 3 JS, insensible a mayúsculas/acentos)
- **0** coincidencias de: 37 ventas, 100 valoraciones, 5/5, 537, 89 ventas, 2 llaves, dos llaves,
  coste aparte, no incluido, trato directo, negocio peque, particular, anunciante, ELEGANCE AUTO V.,
  Wallapop, garant*, 12 meses, devoluci*, financiaci*, cuota, concesionario, exposici*, equipo,
  IVA incluido, precio cerrado, 24 h, reseñas, valoraciones.
  («valoraci» solo aparece como «Valoración» de tasación, uso permitido.)
- **Presentes:** «desde 2018» (index, catálogo, ficha, vender, legales) y «Gestión documental y cambio
  de titular: 250 €» (index, catálogo, ficha, vender, legales y datos.js).

## 6. Funcionalidad / rendimiento
- Navegador real (Chromium, 390×844 y 1440×900) sobre index, catálogo, mv-001, mv-021, mv-999, vender
  y 3 legales: **0 errores y 0 avisos de consola**, **0 peticiones externas**, **0 imágenes rotas**,
  **0 desbordes horizontales** (scrollWidth − innerWidth = 0 a 390 px).
- **1 H1** por página (7/7) · **5 secciones** en index (hero, catálogo, ventajas, sobre-nosotros, contacto).
- Catálogo: 21/21 imágenes con `loading="lazy"` y alt; carga diferida efectiva; peso transferido medido
  **≈2.038 KB en 23 recursos de imagen** (21 fotos + logos) + HTML/JS/CSS ≈ 140 KB → ≈**2,18 MB**.
  Index ≈1,0 MB; ficha ≈0,9 MB.
- `node tools/probar_logica.js` → **175 superadas · 0 fallidas**.
- `python3 tools/verificar_enlaces.py` → **7 páginas · 188 enlaces · 21 vehículos · 88 fotos + hero ·
  0 avisos · 0 problemas**.
- `tel:` verificados por hash: 9 enlaces con `+346…` completo (16 chars, sin asteriscos; los `****` que
  muestra la consola son enmascarado de salida, no del archivo). WhatsApp `wa.me/34610205157` correcto.

## 7. Documentación
README, DESIGN, VERIFICACION, INFORME-QA-FINAL y LICENCIAS-FOTOS actualizados: «Catálogo», hero
restaurado (md5/bytes), 21 vehículos, 88 fotos, 175/0 y 188/0. URLs de los 20 anuncios: 20 en
`INFORME-QA-FINAL.md` y 20 en `LICENCIAS-FOTOS.md`; mapeo foto↔anuncio↔URL CDN completo (88 filas).

## Notas menores (no bloquean)
1. `mv-005` (Clio): el anuncio no indica ITV; la ficha deja ITV vacío (correcto no inventar). El texto del anuncio dice 307.000 km y la ficha estructurada 309.000 km (se usa el campo Km del anuncio).
2. `mv-006`: la ficha muestra etiqueta «Sin etiqueta» (el anuncio no se abrió en esta muestra; no se pudo confirmar si el anuncio la menciona).
3. `mv-011`: el slug de la URL dice «2012» pero el anuncio y la ficha dicen 2011 (fiel al dato del anuncio).
4. Foto `mv-021-4.jpg`: RMS 6,6 (recompresión algo mayor); sin artefactos aparentes, dentro de tolerancia.
5. El SEAT Ibiza (`mv-001`) no tiene URL de anuncio (no estaba en las 20 del perfil); documentado y con 8 fotos reales propias.

## Capturas (2, máximo permitido)
- `capturas-qa/qa-catalogo-real/catalogo-1440.png` (catálogo, 1440 px, página completa)
- `capturas-qa/qa-catalogo-real/index-390.png` (inicio, 390 px, página completa)
