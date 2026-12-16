# Elegance Auto · Decisiones de diseño (v3)

## 1. Punto de partida

La v2 (MotorVega, verde y crema, con ilustraciones SVG) se descarta: el propietario pidió una web
**más moderna, seria y atractiva**, con el **logotipo real** del cliente, **fotos reales** de coches
y solo **5 secciones**. La v3 conserva de la v2 la lógica (`logica.js`), los tests y las
herramientas, pero rehace identidad, fotografía, CSS y estructura.

## 2. Identidad

- **Marca:** ELEGANCE AUTO · Compra • Venta.
- **Concepto:** catálogo de automoción premium en oscuro. Fondo carbón, mucho aire, titulares en
  mayúsculas con tracking amplio, filetes finos oro champán y fotografía real a sangre en el hero.
  El oro es acento (no fondo de bloques grandes); el rojo carmesí aparece solo como detalle muy
  puntual (borde de error y guiño del emblema).
- **Tipografía:** Instrument Sans (autoalojada, OFL) 400–700; respaldo `system-ui`, sin serif.
  Escala fluida con `clamp()`. `text-transform: uppercase` y `letter-spacing` en h1–h4, botones,
  antetítulos y etiquetas; párrafos en caja alta/baja para lectura cómoda.
- **Logo:** recorte del logotipo real con PIL:
  - `logo-emblema.png` (560×107, RGBA): silueta del cupé + detalle carmesí, fondo transparente;
    en cabecera se combina con el wordmark en texto/CSS (`ELEGANCE AUTO` + `COMPRA • VENTA`).
  - `favicon.png` (96×96): mismo emblema para la pestaña.
  - `logo-lockup.png` (760×330): lockup completo del cliente para el pie sobre fondo oscuro.
  - No se usa el JPEG con bordes ni `logos/logo-a.jpeg` (captura de móvil).

### Paleta y contraste

| Token | Hex | Uso |
|---|---|---|
| `--bg` | `#0D0E10` | Fondo base |
| `--bg-2` | `#14161A` | Secciones alternas, menú móvil |
| `--surface` | `#181B20` | Tarjetas y paneles |
| `--surface-2` | `#1F2329` | Campos y elementos elevados |
| `--line` / `--line-2` | `#2A2F36` / `#3B424B` | Bordes |
| `--text` | `#E8EAEC` | Texto principal (≈ 15:1 sobre `--bg`) |
| `--text-2` | `#B4B8BC` | Texto secundario (≈ 9,5:1 sobre `--bg`) |
| `--muted` | `#8E949A` | Texto de apoyo (≈ 6,3:1 sobre `--bg`, AA) |
| `--gold` | `#C4A87B` | Acento: antetítulos, enlaces, foco (≈ 8:1 sobre `--bg`) |
| `--gold-strong` | `#A88A5C` | Líneas y bordes dorados |
| `--gold-bright` | `#DCC49C` | Hover de enlaces/acentos |
| `--crimson` | `#D6242B` | Detalle puntual y borde de error |
| `--danger-text` | `#FFB3B3` | Texto de error sobre `--danger-bg` `#241315` |

Los botones oro usan texto `#0D0E10` sobre `#C4A87B` (≈ 8:1). Los grises de apoyo se mantienen en
`#8E949A` o más claros para no bajar de 4,5:1. El foco visible es un contorno oro de 2 px con
offset (`:focus-visible`) además del halo en campos.

## 3. Estructura y navegación

Solo 5 secciones visibles: **Inicio, Catálogo, Vende tu coche, Sobre nosotros y Contacto**.
Sobre nosotros y Contacto viven como secciones del index (`#sobre-nosotros`, `#contacto`);
desde otras páginas se enlaza a `index.html#sobre-nosotros` / `index.html#contacto`.
Cabecera sticky con emblema + wordmark, menú y CTA oro «Vende tu coche»; en móvil el CTA se oculta
para dejar sitio al logo y al botón de menú (panel desplegable a ancho completo, cierre con Escape
y al pulsar un enlace). Legales solo en el pie.

Se eliminaron `financiacion.html` (y todo su rastro: menú, textos y llamadas), `contacto.html` y
`sobre-nosotros.html`.

## 4. Componentes

- **Hero:** foto `hero.jpg` 1600×900 a sangre con degradado carbón para legibilidad; antetítulo,
  h1 en dos tonos (plata + oro), entradilla, dos CTA y tarjeta de buscador rápido (marca, tipo,
  precio máximo) que hace GET a `catalogo.html`.
- **Tarjeta de vehículo (`.ficha`):** foto 16:10 con `aspect-ratio`, etiqueta de tipo, marca/modelo,
  versión, datos resumidos (año · km · combustible · cambio), precio en oro y enlace a la ficha.
  Rejilla autoajustable (`auto-fit` + `minmax`) que colapsa a 1 columna en móvil.
- **Ventajas:** 4 bloques numerados (01–04) con línea superior fina y texto concreto, sin fluff.
- **Cifras:** `<dl>` de 4 cifras en rejilla 2×2 / 4 columnas.
- **Formularios:** campos oscuros con borde `--line-2`, foco oro, errores con `aria-invalid`,
  `aria-describedby`, resumen `role="alert"` y estado de éxito que recibe el foco. Solo cliente.
- **Galería de ficha:** imagen principal 16:10 + 3 miniaturas (principal, detalle frontal, detalle
  trasero) con `aria-pressed`; los recortes `-d1`/`-d2` salen de la misma foto.
- **Buscador y filtros:** `<select>` poblados desde `datos.js`; botón «Filtrar vehículos» en móvil;
  contador `aria-live`; estado vacío con CTA para limpiar filtros. Estado reflejado en la URL.
- **Mapa:** SVG estático propio, sin API ni cookies de terceros.
- **Pie:** lockup, resumen, listas de secciones y legales, aviso de maqueta.

## 5. Fotografía

13 fotos reales de Pexels (licencia Pexels) en `assets/img/coches/`: hero horizontal de un Audi
negro en movimiento y 12 vehículos (deportivo azul, SUV blancos/negros, berlinas, compactos,
Clio, Mustang…). Cada vehículo de `datos.js` se ajustó al tipo y color de su foto (Golf R gris,
Ford Mustang negro, BMW X5 híbrido negro, etc.). Recortes 16:10 (1120×700) y 16:9 para el hero
(1600×900); JPG progresivo calidad 78–82 con límites de peso (hero ≤ 300 KB, tarjeta ≤ 150 KB,
detalle ≤ 120 KB). Detalles y autoría en `LICENCIAS-FOTOS.md`.

## 6. Accesibilidad y movimiento

- Contraste AA verificado en los pares principales; foco visible; skip link; landmarks y ARIA;
  menú móvil con `aria-expanded`/`aria-controls`, cierre con Escape y clic; formularios con
  etiquetas, errores asociados y foco al éxito; `aria-current="page"` en la sección activa.
- `prefers-reduced-motion: reduce` desactiva animaciones, scroll suave y transformaciones.
- Imágenes con `width`/`height` o `aspect-ratio`; `loading="lazy"` fuera del primer pantallazo.
- Sin desbordamiento horizontal de 320 a 1440 px; se corrigieron cabecera móvil, paneles de
  contacto/vender y la tabla de cookies (marco con scroll horizontal propio).

## 7. Decisiones técnicas

- CSS único con tokens, mobile-first y media queries en 560/620/760/900/960/1020/1024 px.
- `app.js` sin dependencias; `datos.js` y `logica.js` mantienen los nombres `MV_DATOS`/`MVLogica`
  para no romper los tests existentes.
- `logica.js` conserva `calcularCuota` y sus pruebas (109/109) aunque la página de financiación ya
  no se muestre, por trazabilidad con la base v2.
