# Informe QA final · Elegance Auto v3 · iteración «catálogo real»

## Resumen

Iteración aplicada sobre `/opt/data/workspace/compraventa-web-v3`. La web sigue siendo estática,
sin dependencias externas en ejecución, con las 5 secciones, la misma paleta, logo y estructura.
Se cumplen los tres puntos del propietario: **hero restaurado** al archivo anterior, apartado
renombrado a **«Catálogo»** en toda la web y en la documentación, y **catálogo con los 21 coches
vendidos reales** del perfil, con datos y fotos reales de cada anuncio.

## Cambios

- **Hero restaurado.** `assets/img/coches/hero.jpg` es el archivo del respaldo
  `elegance-auto-v3.tar.gz` (foto Pexels del Audi RS negro en movimiento, autor Deane Bayas),
  copiado sin recodificar: 1600 × 900, **128.788 bytes**, md5
  `00da89c7db70c1e8c3c689389b0ec897`, sha256
  `19c735a532b860e82308360448ee45a72b46f278f0e9d80d779b7d49241ea3d8`. Sustituye al hero del
  Citroën C3 de la iteración anterior. Alt actualizado; overlay, titular y buscador intactos.
  `LICENCIAS-FOTOS.md` vuelve a acreditar el hero como Pexels (Deane Bayas).
- **«Vendidos» → «Catálogo».** Navegación y pie de las 7 páginas, breadcrumbs, `<title>`, metas,
  H1 de `catalogo.html` («Catálogo de vehículos de ocasión»), bloque de Inicio («Catálogo» con
  subtítulo «Una selección de nuestros últimos vehículos, con fotos y ficha técnica de cada anuncio»), estado vacío, ficha
  («Otros vehículos del catálogo»), textos y docs. El distintivo **«Vendido»** se conserva en
  las 21 tarjetas, en las 6 tarjetas de Inicio y en los 3 puntos de la ficha.
- **Catálogo de 21 coches reales.** `assets/js/datos.js` reescrito: `mv-001` (SEAT Ibiza, se
  mantiene con sus 8 fotos) + `mv-002`…`mv-021` desde los 20 anuncios de coche de la pestaña de
  valoraciones del perfil (`es.wallapop.com/user/miguela-146101076/reviews`). Datos extraídos del
  `ld+json` y de la descripción pública de cada anuncio (título/versión, año, km, precio,
  combustible, cambio, potencia, plazas, puertas, etiqueta, ITV, descripción, mantenimiento y
  equipamiento). Sin inventar campos: se eliminaron `color`, `colorHex` y `procedencia`; `mv-005`
  (Clio) va sin ITV porque su anuncio no la indica; `mv-006` (Golf 25 Aniversario) va con
  `etiqueta: 'Sin etiqueta'`.
- **Fotos.** 80 fotos nuevas (4 por coche: principal + 3 de galería) descargadas de
  `cdn.wallapop.com` en W800, redimensionadas a 800 px y guardadas en JPG progresivo sin EXIF
  (portada ≤ 150 KB, galería ≤ 120 KB). Total en `assets/img/coches/`: **88 fotos reales +
  hero** (7,6 MB). 0 fotos de stock, 0 huérfanas. Mapeo origen → destino en `LICENCIAS-FOTOS.md`.
- **UI tolerante a datos reales** (`app.js`): etiqueta ambiental opcional («Sin etiqueta» no
  duplica la palabra «Etiqueta»), ficha técnica y lista lateral solo con los campos presentes,
  alt de tarjetas sin color, `loading="lazy"` + `decoding="async"` en tarjetas y miniaturas,
  contador «21 vehículos encontrados · Mostrando los 21 vehículos del catálogo», selección de
  Inicio desde `MV_DATOS.destacados` (6 coches).
- **Filtros y presets.** Presets de precio máximo ajustados al rango real (1.000–8.990 €):
  2.000 / 3.500 / 5.000 / 7.000 / 9.000 €, en catálogo y en el buscador de Inicio. Filtros de
  marca, tipo, combustible, cambio, precio, texto, orden (relevancia, precio, año, km), contador,
  estado vacío y URL sincronizada verificados con los 21 coches.
- **Copy y CTA.** Se mantiene lo pactado: «Compraventa desde 2018» / «desde 2018», «Gestión
  documental y cambio de titular: 250 €» sin «coste aparte», 0 cifras de ventas/valoraciones/5/5,
  0 «2 llaves», 0 «trato directo», 0 «negocio pequeño», 0 «particular/anunciante», 0 «ELEGANCE
  AUTO V.» / «Wallapop» en copy visible, sin garantías, financiación, equipo, reseñas ni claims
  inventados. Descripciones: resúmenes fieles de cada anuncio, sin «2 llaves» ni garantías,
  conservando «Gestión documental y cambio de titular: 250 €» solo en los 10 anuncios que la
  indican (mv-003, 004, 005, 006, 007, 008, 009, 010, 011, 012).
- **Incidencia corregida de paso.** Los `href="tel:…"` y `D.sede.telefonoEnlace` estaban
  guardados con el número enmascarado (`+346****5157`) de una iteración anterior: ahora todos
  apuntan a `tel:+34610205157`. Actualizado el test y el verificador.
- **Tests y docs.** `tools/probar_logica.js` reescrito (**175 pruebas**), `tools/verificar_enlaces.py`
  actualizado (21 vehículos, ids consecutivos, 88 fotos, md5/tamaño del hero, teléfono real,
  nombres «Catálogo»), README, DESIGN, VERIFICACION, LICENCIAS-FOTOS e INFORME. Capturas antiguas
  de iteraciones previas eliminadas; queda solo `capturas-qa/iteracion-catalogo-real/`.

## Los 21 coches del catálogo

| Id | Vehículo | Año | Km | Precio | Comb. / Cambio | Fotos | Anuncio |
|---|---|---|---|---|---|---|---|
| `mv-001` | SEAT Ibiza 1.9 TDI 100 CV Stylance | 2007 | 159.000 | 4.590 € | Diésel / Manual | 8 | anuncio del perfil (fotos de la iteración anterior) |
| `mv-002` | Hyundai Getz 1.5 CRDi 82 CV 5p | 2004 | 173.000 | 1.000 € | Diésel / Manual | 4 | https://www.wallapop.com/item/hyundai-getz-1-5-crdi-82-cv-2004-5p-1323888247 |
| `mv-003` | Citroën C3 1.4 75 CV Furió | 2007 | 101.500 | 3.600 € | Gasolina / Manual | 4 | https://www.wallapop.com/item/citroen-c3-2007-1-4-75-cv-solo-100-000-kms-1310754740 |
| `mv-004` | BMW Serie 3 E92 Coupé 320d 177 CV | 2009 | 289.000 | 5.650 € | Diésel / Manual | 4 | https://www.wallapop.com/item/bmw-serie-3-e92-coupe-177-cv-1323116142 |
| `mv-005` | Renault Clio 1.5 dCi 90 CV Limited Energy | 2017 | 309.000 | 4.000 € | Diésel / Manual | 4 | https://www.wallapop.com/item/renault-clio-2017-1315905021 |
| `mv-006` | Volkswagen Golf 1.9 TDI 110 CV 25 Aniversario | 2002 | 265.000 | 2.890 € | Diésel / Manual | 4 | https://www.wallapop.com/item/volkswagen-golf-1-9-tdi-25-aniversario-110-cv-1315394442 |
| `mv-007` | Citroën C3 1.4 75 CV Furió | 2008 | 122.000 | 3.350 € | Gasolina / Manual | 4 | https://www.wallapop.com/item/citroen-c3-1-4-75-cv-furio-2008-muy-cuidado-1299859258 |
| `mv-008` | Volkswagen Golf 1.9 TDI 105 CV Highline Bluemotion | 2008 | 267.000 | 3.800 € | Diésel / Manual | 4 | https://www.wallapop.com/item/volkswagen-golf-1-9-tdi-105-cv-bluemotion-2008-1295824188 |
| `mv-009` | Volkswagen Golf 2.0 TDI 140 CV Highline DSG | 2006 | 300.000 | 3.490 € | Diésel / Automático | 4 | https://www.wallapop.com/item/volkswagen-golf-2-0-tdi-140-cv-highline-6v-dsg-1303933585 |
| `mv-010` | Ford Focus 1.8 TDCi 115 CV Trend 3p | 2007 | 249.000 | 2.150 € | Diésel / Manual | 4 | https://www.wallapop.com/item/ford-focus-1-8-tdci-115-cv-3p-1290840291 |
| `mv-011` | Jeep Compass 2.2 CRD 136 CV Limited | 2011 | 151.000 | 6.000 € | Diésel / Manual | 4 | https://www.wallapop.com/item/jeep-compass-2012-1289177134 |
| `mv-012` | Volkswagen Golf 1.6 102 CV Highline | 2005 | 161.000 | 4.350 € | Gasolina / Manual | 4 | https://www.wallapop.com/item/volkswagen-golf-1-6-102-cv-highline-muy-cuidado-1286258471 |
| `mv-013` | Ford Focus 1.8 TDCi 115 CV Ghia 5p | 2007 | 210.000 | 2.990 € | Diésel / Manual | 4 | https://www.wallapop.com/item/ford-focus-1-8-tdci-2007-buen-estado-1285916408 |
| `mv-014` | Volkswagen Golf 1.6 105 CV Highline | 2002 | 330.000 | 1.290 € | Gasolina / Manual | 4 | https://www.wallapop.com/item/volkswagen-golf-2002-1262749612 |
| `mv-015` | Citroën C5 Aircross 1.2 PureTech 130 CV Feel | 2018 | 114.000 | 8.990 € | Gasolina / Manual | 4 | https://www.wallapop.com/item/citroen-c5-aircross-2018-1262196328 |
| `mv-016` | Citroën C4 1.6 110 CV Collection | 2006 | 102.000 | 2.700 € | Gasolina / Manual | 4 | https://www.wallapop.com/item/citroen-c4-1-6-110-collection-solo-102-000-kms-1249934976 |
| `mv-017` | Ford Focus 1.8 TDCi 115 CV Ghia | 2005 | 142.000 | 2.000 € | Diésel / Manual | 4 | https://www.wallapop.com/item/ford-focus-1-8-tdci-115-cv-ghia-142-000-kms-1250848745 |
| `mv-018` | Mercedes-Benz Clase C 220 CDI 170 CV Avantgarde | 2008 | 198.000 | 7.000 € | Diésel / Manual | 4 | https://www.wallapop.com/item/mercedes-benz-clase-c-220-cdi-avantgarde-1240222162 |
| `mv-019` | Audi A3 1.6 TDI 105 CV Ambition 3p | 2010 | 305.000 | 3.900 € | Diésel / Manual | 4 | https://www.wallapop.com/item/audi-a3-1-6-tdi-105-cv-ambition-optimo-estado-1240219580 |
| `mv-020` | BMW Serie 1 118d 143 CV | 2007 | 267.000 | 3.400 € | Diésel / Manual | 4 | https://www.wallapop.com/item/bmw-serie-1-e87-118d-143-cv-1237072197 |
| `mv-021` | Audi A3 Sportback 1.6 TDI 105 CV Ambition | 2012 | 168.000 | 7.590 € | Diésel / Manual | 4 | https://www.wallapop.com/item/audi-a3-1-6-tdi-sportback-excelente-estado-1236795841 |

## Evidencia

- `node tools/probar_logica.js` → **175 superadas · 0 fallidas**.
- `python3 tools/verificar_enlaces.py` → **7 páginas · 188 enlaces/recursos · 21 vehículos ·
  88 fotos + hero · 0 avisos · 0 problemas**.
- `grep` de términos prohibidos/retirados sobre las 7 páginas y los 3 JS → **0 coincidencias**.
- Hero: `md5sum` = `00da89c7db70c1e8c3c689389b0ec897`, `sha256sum` =
  `19c735a532b860e82308360448ee45a72b46f278f0e9d80d779b7d49241ea3d8`, **128.788 bytes**.
- Navegador real (Chromium, 1440×900 y 390×844): **0 errores y 0 avisos de consola**, **0 recursos
  externos**, **0 imágenes rotas**, **0 desbordes horizontales**; 21 tarjetas con 21 badges
  «Vendido»; filtros (VW → 5, +Diésel → 3, +Automático → 1, SUV/4X4 → 2, ≤2.000 € → 3, `tdi` → 6,
  `zzzz` → 0 con estado vacío), orden, buscador, galería (clic en miniatura), ficha inexistente
  («Vehículo no disponible») y los dos formularios (Contacto: 5 errores → éxito; Vender: 10
  errores → éxito) verificados.
- Peso transferido medido: Inicio 1.026 KB, Catálogo 2.177 KB (21 fichas con foto), Ficha 906 KB.
- Capturas: `capturas-qa/iteracion-catalogo-real/` (`index-1440`, `index-390`, `catalogo-1440`,
  `catalogo-390`, `ficha-mv-019-1440`, `ficha-mv-019-390`).

## Recuento final

| Concepto | Resultado |
|---|---|
| Vehículos en catálogo | 21 reales (`mv-001` … `mv-021`) |
| Estado | 20 vendidos con badge rojo «Vendido» y `mv-001` (SEAT Ibiza) disponible con badge verde «Disponible» |
| Opiniones en Inicio | Sección «Lo que dicen nuestros clientes» (slider de 4 máximo) con las 28 reseñas de ventas del perfil (5/5, nombre de cliente y comentario; sin nombrar plataformas; cuentas eliminadas como «Cliente») |
| Filtros del catálogo | Siempre visibles en escritorio y móvil; sin botón `filtros__boton` |
| Fotos de vehículos | 88 reales (8 del Ibiza + 20 × 4) + 1 hero (Pexels, restaurado) |
| Fotos de stock en catálogo | 0 |
| Términos prohibidos en HTML/JS | 0 |
| «Gestión documental y cambio de titular: 250 €» | Presente en Inicio, Catálogo, Ficha y app.js |
| Apartado | «Catálogo» en navegación, H1, breadcrumbs, metas y docs |

## Limitaciones conocidas

- Los formularios no envían datos (web estática); el propio formulario remite a teléfono/WhatsApp.
  Queda pendiente conectar un servicio de envío antes de publicar si el cliente quiere recibir
  consultas por correo.
- El catálogo muestra solo los 21 anuncios reales verificados; no se inventan más ventas. El
  anuncio del SEAT Ibiza se conserva de la iteración anterior (no estaba en la lista de 20 URLs).
- Algunos anuncios daban datos discrepantes entre título y descripción (p. ej. km o CV): se toma
  el dato estructurado del anuncio (`ld+json`), que es el que muestra su ficha.
- Las fotos de los anuncios incluyen las matrículas visibles en origen; si el cliente lo prefiere,
  pueden difuminarse antes de publicar.
