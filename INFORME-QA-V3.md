# Informe QA rápido — Elegance Auto v3

**Fecha:** 2026-12-16 · **Revisor:** QA (perfil `qa`, independiente del implementador) · **Tarjeta:** `t_106ea279`
**Objeto:** `/opt/data/workspace/compraventa-web-v3` (7 páginas HTML, 37 JPG, CSS/JS)
**Método:** revisión de código + DOM medido en Chromium headless (servidor local `127.0.0.1:8811`), 7 capturas, 1 análisis visual (2 llamadas de visión agotadas por timeout del proveedor). Sin análisis exhaustivo, según el límite de tiempo pedido.

## Veredicto

# APROBADO CON DEFECTOS MENORES

**0 bloqueantes · 0 mayores · 5 menores.** La v3 cumple los seis puntos del encargo: identidad nueva coherente, fotos reales locales con licencia documentada, estructura de 5 secciones sin enlaces muertos, 0 errores de consola, 0 peticiones externas, 0 desbordes a 390/1440 y los dos verificadores en verde (187 enlaces / 0 problemas; 109 pruebas / 0 fallidas). Los defectos son detalles de pulido, ninguno impide entregar.

---

## 1. Estructura y funcionalidad

| Comprobación | Resultado | Evidencia |
|---|---|---|
| `python3 tools/verificar_enlaces.py` | **OK** — 7 páginas, 187 enlaces/recursos, 12 vehículos, 36 fotos + hero, **0 avisos, 0 problemas** | salida literal del comando |
| `node tools/probar_logica.js` | **OK** — **109 superadas · 0 fallidas** | salida literal |
| index: inicio + destacados + sobre nosotros + contacto | **OK** — ids `hero`, `destacados`, `sobre-nosotros`, `contacto`; `h1` único; 6 tarjetas de destacados con foto | DOM: `#destacados` 6 tarjetas, todas `naturalWidth>0` |
| Anclas `#sobre-nosotros` / `#contacto` | **OK y no las tapa la cabecera fija** — al cargar `index.html#contacto`: `scrollY=3608`, cabecera `bottom=69`, título `top=152`; `#sobre-nosotros`: `scrollY=2842`, título `top=151` | medición `getBoundingClientRect` con cabecera `position: sticky` |
| Catálogo: 12 vehículos + filtros con URL | **OK** — 12 `<li>` con enlace `coche.html?id=mv-xxx` único (12/12), contador “12 vehículos encontrados”. Filtro por UI → URL `?marca=BMW`, 4 resultados. Carga con `?marca=BMW&tipo=SUV&orden=precio-asc` → 2 resultados y controles repoblados. `?q=zzzznoexiste` → `#estado-vacio` visible | DOM + barra de direcciones |
| Ficha `coche.html?id=` | **OK** — `mv-004` → “Volkswagen Golf R…”, precio, 3 fotos de galería + 3 miniaturas (`aria-pressed`), 3 similares. `id=mv-999` y sin `id` → “Vehículo no disponible” | DOM |
| Vender: formulario validado | **OK** — vacío: resumen “Hay 10 campos por revisar”, 10 `aria-invalid`, foco a `t-marca`; válido: éxito con `TZ-N3SNX`, foco al bloque de éxito y formulario oculto | DOM, `capturas-qa/vender-390-error.png`, `vender-390.png` |
| Contacto (`index#contacto`) | **OK** — vacío: 5 errores (nombre, email, motivo, mensaje, privacidad), foco a `c-nombre`; válido: “Gracias, Luis Prueba… referencia CT-58LXN”; botón “Enviar otra consulta” repone el formulario y devuelve el foco | DOM |
| Legales en el pie | **OK** — aviso legal, privacidad y cookies existen y están enlazadas en el pie (más enlace en el texto de privacidad de los formularios) | `footer a` |
| Páginas eliminadas | **OK** — 0 referencias a `financiacion`, `contacto.html` o `sobre-nosotros.html` en HTML/JS/CSS | `grep -rn` |
| Restos de MotorVega | **OK** — 0 apariciones de “MotorVega” en HTML/JS/CSS (solo `DESIGN.md` la nombra como antecedente) | `grep -rni motorvega` |

## 2. Fotos reales

- **37 JPG locales** en `assets/img/coches/` (`hero.jpg` 1600×900 + 12×`mv-XXX.jpg` 1120×700 + 24×`mv-XXX-d1/d2.jpg` 900×750), 3,7 MB en total. Comprobado que los 37 existen y abren con PIL.
- **0 404 y 0 peticiones externas**: `performance.getEntriesByType('resource')` filtrado por origen distinto → **0** en index, catálogo, ficha, vender y contacto. Todas las imágenes cargan (`naturalWidth>0`); en catálogo **14/14** (logo + 12 coches + lockup) tras hacer scroll; en ficha **9/9**.
- **Tarjetas y galería con foto real, no SVG ni huecos**: `index.html` usa `hero.jpg`, `mv-001/012/008/006/003/004.jpg`; ficha: principal + 3 miniaturas; las tarjetas muestran proporción 1,60 idéntica a la natural (sin deformación). El único SVG es `mapa.svg` (mapa esquemático, con `alt` descriptivo), no una foto de coche.
- **`LICENCIAS-FOTOS.md`**: tabla de 13 filas (hero + 12 vehículos) que cubre **37/37** ficheros (verificado por script: 0 ficheros `.jpg` sin citar), cada fila con URL de Pexels del original, autor, “Pexels License” y fecha de descarga; nota de derivados `-d1/-d2`, de pesos máximos y de la discrepancia de slug de `mv-004`.
- **Revisión visual (1 llamada)**: `mv-001.jpg` (Mercedes-AMG GT azul) y `mv-006.jpg` (BMW azul oscuro) son **fotografías reales, nítidas, sin marcas de agua ni texto superpuesto**. Matiz de coherencia: en `mv-001` la matrícula está tapada con un rectángulo blanco liso (edición del fotógrafo) y en `mv-006` se ve una matrícula de **Nueva York** y un rótulo de concesionario al fondo → ver D-03.

## 3. Identidad

- **Paleta** (tokens CSS): `--bg #0D0E10`, `--bg-2 #14161A`, `--surface #181B20`, `--surface-2 #1F2329`, `--text #E8EAEC`, `--text-2 #B4B8BC`, `--muted #8E949A`, `--gold #C4A87B`, `--gold-strong #A88A5C`, `--gold-bright #DCC49C`. Fondo computado del `body` en navegador: `rgb(13, 14, 16)` ✔. Coincide con el oro/plata del logo.
- **Logo real**: cabecera con `logo-emblema.png` **PNG RGBA con transparencia** (alpha 0–255, 560×107, contenido en un único bloque 551×98 px: silueta de coche plateada) + nombre “Elegance Auto / Compra • Venta” en texto; **sin** el JPEG con bordes (`logos/logo-b.jpeg` no se sirve). `logo-lockup.png` (760×330, RGBA) solo en el pie (208×90). `favicon.png` 96×96 en `<link rel="icon">`. `alt=""` + `aria-label="Elegance Auto · Inicio"` en el enlace (decorativo, correcto).
- **Marca en títulos**: las 7 páginas llevan “Elegance Auto” en `<title>`; h1 de ficha “Volkswagen Golf R…”, “Vende tu coche sin complicaciones”, “Catálogo…”, y el texto de `#sobre-nosotros` es íntegramente de Elegance Auto.
- **Contraste AA (ratios calculados, WCAG 2.1)**:

| Par | Ratio | AA texto normal (4,5) |
|---|---|---|
| `#E8EAEC` sobre `#0D0E10` | **16,01** | ✔ |
| `#E8EAEC` sobre `#181B20` | **14,31** | ✔ |
| `#B4B8BC` sobre `#0D0E10` / `#181B20` / `#1F2329` | 9,68 / 8,65 / 7,91 | ✔ |
| `#8E949A` (muted) sobre `#0D0E10` / `#181B20` / `#1F2329` | 6,30 / 5,63 / 5,15 | ✔ |
| `#C4A87B` (oro) sobre `#0D0E10` / `#181B20` / `#1F2329` | 8,49 / 7,59 / 6,94 | ✔ |
| `#A88A5C` (oro oscuro) sobre `#0D0E10` / `#181B20` / `#1F2329` | 5,94 / 5,31 / **4,85** | ✔ |
| `#0D0E10` sobre botón oro `#C4A87B` (y hover `#DCC49C`) | 8,49 / 11,42 | ✔ |
| `#FFB3B3` sobre `#241315` (error) | 10,48 | ✔ |
| `#6E747A` placeholder sobre `#0D0E10` (input) | **4,09** | ✘ (ver D-01) |
| `#D6242B` (crimson) sobre `#0D0E10` | 3,81 | n/a: solo bordes y un punto decorativo, **nunca texto** |

- **Rojo solo puntual**: `--crimson` aparece en 3 reglas: borde/`box-shadow` de campo en error, borde del resumen de errores y el punto de 9 px del bloque de éxito. Acierto: no se usa como color de marca.
- **Foco visible**: `:focus-visible { outline: 2px solid #DCC49C; outline-offset: 3px }` (11,42:1 sobre fondo). Verificado con Tab real: 1.er foco “Saltar al contenido”, 4.º foco “Ver catálogo →”, ambos con `solid 2px rgb(220, 196, 156)` y offset 3 px.
- Extras de a11y comprobados: `lang="es"`, skip link, `main`, un solo `h1` por página, `aria-expanded`/`aria-controls` en el botón de menú (44×44 px, `aria-label`), `role="alert"` en el resumen de errores, `role="status"` en el contador del catálogo, `aria-current="page"` en el enlace activo.

## 4. Responsive (390 y 1440)

- **Sin desbordamiento horizontal**: `scrollWidth == clientWidth` en index 390 (390/390), index 1440 (1425/1425 con barra de scroll), catálogo 390 y 1440, ficha 1440, vender 390 y 1440. Barrido de elementos con `right > clientWidth` → **0** en index 390 y catálogo 390.
- **Menú móvil usable**: botón 44×44 visible < 1024 px, `aria-expanded=false` con menú `display:none` (no queda en el orden de tabulación); al pulsar, panel 390×299 con los 5 enlaces; al pulsar “Sobre nosotros” cierra (`aria-expanded=false`, `display:none`) y navega al ancla (`scrollY=5179`, 0 desbordes). En 1440 el botón se oculta y el menú es `display:block` con 5 enlaces.
- **Filtros en móvil**: panel `display:none` con `aria-expanded=false`; botón “Filtrar vehículos” 308×47 px (área táctil OK) que abre `#panel-filtros` (308×655) y cambia `aria-expanded` a `true`; sin desborde al abrirlo.
- **Imágenes proporcionadas**: tarjetas 1,60 natural = 1,60 mostrado; hero 1425×928 con `cover`; rejillas colapsan (catálogo a 1 columna en 390; ficha 719×448 + datos). El único recorte extra está en la galería de la ficha → D-02.

## 5. Navegador

- **0 errores de consola** en index, catálogo, ficha (incluido id inválido y sin id), vender (error y éxito) y contacto (error, éxito y reset): hook sobre `window.onerror`, `console.error` y `unhandledrejection` → `errors: []`, `rejects: []` en todas.
- **0 peticiones externas** en todas las navegaciones (`resource` entries con origen ≠ `127.0.0.1` = 0). Fuente Instrument Sans **autoalojada** (`assets/fuentes/`), sin Google Fonts ni CDNs.
- **Flujos**: filtro por marca por UI → URL + 4 resultados + contador “Filtros activos: 1 · 12 vehículos en stock”; ficha por id + cambio de miniatura → `mv-004-d1.jpg` (900×750) con `aria-pressed` correcto; formularios vender y contacto en error y éxito (arriba).

## 6. Defectos (priorizados)

| ID | Sev. | Descripción | Evidencia | Dónde |
|---|---|---|---|---|
| **D-01** | Menor | Placeholder de los inputs con `#6E747A` sobre `#0D0E10` = **4,09:1**, por debajo de 4,5:1 (AA texto normal). Los placeholders son ayudas, no etiquetas (las etiquetas sí cumplen), pero conviene subir el token a ~`#7B838B` (≈5:1). | cálculo WCAG en este informe | `assets/css/estilos.css` L661 |
| **D-02** | Menor | Galería de la ficha: las fotos de detalle son 900×750 (1,20) y se pintan en un marco `aspect-ratio: 16/10` con `object-fit: cover` (caja 719×448): se recorta otro ~25 % vertical y parte del detalle que justifica la foto se pierde. Coherente entre sí, pero se podría permitir `contain`/marco 4:5 en detalles. | `ratio 1.20 vs 1.60`, `object-fit: cover` | `coche.html` + CSS `.ficha__media` |
| **D-03** | Menor | Fotos de stock con poca coherencia local: `mv-006` muestra matrícula de **Nueva York** y rótulo de concesionario al fondo; `mv-001` lleva la matrícula tapada con un rectángulo blanco liso del fotógrafo. No es marca de agua, pero resta credibilidad en una compraventa “de Madrid”. Sustituir por fotografía propia antes de publicar stock real (ya está como riesgo en `VERIFICACION.md`). | inspección visual | `assets/img/coches/mv-001.jpg`, `mv-006.jpg` |
| **D-04** | Menor (a11y) | El bloque de éxito de ambos formularios recibe el foco (`tabindex="-1"`) pero tiene `.exito:focus { outline: none }`: un usuario de teclado que ve la pantalla pierde la pista de foco (el lector de pantalla sí lo anuncia). Mantener el foco pero con un indicador discreto o `outline` visible en `:focus-visible`. | CSS L720 + `document.activeElement.id = exito-…` | `assets/css/estilos.css` |
| **D-05** | Menor (informativo) | El `select` de `vender.html` usa las etiquetas visibles como `value` (`"Híbrido"`, `"Automático"`, `"Bueno"`), a diferencia de otras páginas con códigos en minúscula. Sin impacto funcional en estático; si se conecta a un backend conviene normalizar los valores. | `options` leídas en DOM | `vender.html` |

Observaciones sin la categoría de defecto:
- El `<title>` que devolvía el DOM incluía un prefijo `🐴`; **no viene del sitio**: `curl` y `fetch('index.html')` devuelven el título limpio, y no hay emojis en ningún HTML/JS/CSS. Es un artefacto del navegador headless de esta sesión (no reproducible en el HTML servido). No se cuenta como defecto.
- Los datos (modelos, precios, km, reseñas) son ficticios y así se declara en la barra “MAQUETA DE DEMOSTRACIÓN” y en el pie; coherente.
- La URL de Pexels de `mv-004` conserva un slug de Mercedes que no coincide con el VW Golf R; está documentado y la foto coincide con el coche descrito.

## 7. Opinión honesta

**Sí: el resultado se percibe moderno, serio y atractivo.** El salto respecto a la v2 es evidente: fondo carbón con superficies escalonadas, tipografía sans única (Instrument Sans) con titulares en mayúsculas y tracking, oro champán solo como acento (antetítulos, subrayado del enlace activo, botón primario), fotografía real de coche en el hero con degradado y titular en dos tonos (blanco + oro), y un buscador limpio. Se lee como una marca premium, no como una plantilla.

Puntos que afean poco y que conviene pulir si hay una siguiente iteración: (1) el hero a 1440 queda algo alto y el buscador cae por debajo del pliegue, así que en la primera pantalla no se ve el inicio de la búsqueda; (2) los placeholders muy tenues (D-01) y el recorte de las fotos de detalle (D-02); (3) la coherencia de las fotos de stock (D-03: matrícula de NY, matrícula tapada con un rectángulo). Nada de esto es visualmente grave en las capturas revisadas: no hay solapes, cortes, huecos, imágenes deformadas ni texto ilegible. El pie con el lockup dorado y las tres legales cierra bien la página.

## 8. Evidencia en `capturas-qa/`

- `index-1440.png` (view por defecto 1440×900), `index-390.png` (página completa 390×8761)
- `catalogo-390.png`, `coche-1440.png`, `vender-390.png` (estado de éxito), `index-contacto-1440.png`
- `vender-390-error.png` (captura extra: estado de error), `montaje-1-index-1440-fotos.png` (usada en el único análisis visual)

**Límites de la revisión:** solo Chromium headless; no se ha pasado axe ni un lector de pantalla real; el análisis con visión se limitó a 1 imagen (2 llamadas posteriores al proveedor agotaron tiempo y no se insistió, tal como pedía el encargo); no se ha probado Safari/Firefox ni anchos distintos de 390 y 1440 (v2 sí cubrió 320–1440).
