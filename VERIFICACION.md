# Verificación · iteración «catálogo real» (21 coches vendidos)

Fecha: 17 de diciembre de 2026. Entorno: `python3 -m http.server 8765` + navegador Chromium real
(viewport 1440×900 y 390×844).

## 1. Pruebas de lógica y datos

```bash
node tools/probar_logica.js
```

Resultado: **175 pruebas superadas · 0 fallidas**.

Cubre:
- Datos del negocio: teléfono 610 20 51 57, enlace `tel:+34610205157`, WhatsApp, Valencia 46009,
  desde 2018, respuesta habitual en menos de 1 hora, visitas concertadas, gestión documental
  250 €. Sin perfil de plataforma, ventas, valoraciones ni reseñas.
- Catálogo: **21 vehículos reales** con ids consecutivos `mv-001`…`mv-021`, todos
  `estado: 'vendido'`, sin `llaves`, `color`, `procedencia` ni `garantiaMeses`; años 2000-2020,
  precios 1.000-8.990 €, km 101.500-330.000; 20 con ITV y el Renault Clio (`mv-005`) sin ITV
  porque su anuncio no la indica; etiquetas B/C/«Sin etiqueta» (Golf 25 Aniversario).
- Fotos: **88 fotos reales** (SEAT Ibiza `mv-001` con 8; `mv-002`…`mv-021` con 4 cada uno),
  presentes en disco, descritas, sin repetidas y **sin ninguna foto sobrante** en
  `assets/img/coches/` (solo esas 88 + `hero.jpg`); pesos: hero ≤ 300 KB, portadas ≤ 150 KB,
  galería ≤ 120 KB; hero con el tamaño exacto del archivo original (128.788 bytes).
- Muescas concretas de varios anuncios: Ibiza 4.590 €/159.000 km/2007 Stylance; Getz 1.000 €/
  173.000 km; C3 3.600 €/101.500 km Furió; Golf 2.0 TDI DSG único automático; Golf 25 Aniversario
  2.890 € sin etiqueta; C5 Aircross 8.990 €/2018; Audi A3 Sportback 7.590 €.
- Filtros con 21 vehículos: marca (Citroën 4, Volkswagen 5, Ford 3, BMW 2, Audi 2, SEAT 1),
  tipo (Compacto 14, Utilitario 3, SUV/4X4 2, Coupé 1, Berlina 1), combustible (Gasolina 6,
  Diésel 15), cambio (Manual 20, Automático 1), precio máximo (2.000 → 3, 3.500 → 10, 5.000 → 16,
  7.000 → 19, 9.000 → 21, 900 → 0), texto (`tdi` 6, `golf` 5, `focus` 3, `c3` 2, `bmw` 2,
  `toyota` 0, `inexistente` 0), filtros combinados y estado vacío.
- Ordenación: precio asc (Getz → C5 Aircross), desc (C5 Aircross), año desc (2018, 2017, 2012),
  km asc (C3 101.500), relevancia (los 6 destacados por año), sin mutar la lista original.
- Similares (3 para el Ibiza y 3 para la Clase C, sin el propio vehículo), URL compartible,
  validaciones de los dos formularios y ausencia de lógica de financiación/reservas.
- Términos retirados: 0 apariciones en HTML y JS. Apartado «Catálogo»: H1 «Catálogo de vehículos
  de ocasión», bloque «Catálogo» en Inicio, CTA «Ver catálogo completo», navegación con
  `>Catálogo</a>` y 0 `>Vendidos<`; distintivo «Vendido» en tarjetas y ficha; «Vehículo no
  disponible» para `?id` inexistente; `loading="lazy"` en las tarjetas; 250 € presente y 0 «coste
  aparte».

## 2. Verificación estática de enlaces y textos

```bash
python3 tools/verificar_enlaces.py
```

Resultado: **7 páginas · 188 enlaces/recursos relativos · 21 vehículos · 88 fotos + hero ·
0 avisos · 0 problemas**.

Comprueba enlaces y anclas, ausencia de páginas eliminadas, ausencia de enlaces externos (salvo
`https://wa.me/34610205157`), firma del pie, `lang="es"`, scripts base, imágenes con `alt` y
dimensiones, `label for` y controles con `name`, CSS sin `url()` rotas ni llaves desequilibradas,
que las 88 fotos referenciadas existen y no hay sobrantes, que los ids son consecutivos, que los
21 están vendidos, que no hay campo `llaves` ni vehículos de relleno, que el hero coincide con el
archivo original (md5 `00da89c7db70c1e8c3c689389b0ec897` y 128.788 bytes), que el teléfono
enlazado es el del cliente y que no aparecen términos prohibidos o retirados.

## 3. Navegador real

Comprobado en Inicio, Catálogo, Ficha `mv-019`, Ficha `mv-006` (sin etiqueta), Ficha `mv-005` (sin
ITV), Ficha `mv-002`, Ficha inexistente (`?id=no-existe` y `?id=mv-099`), Vender y Aviso legal:

- **Consola:** 0 errores y 0 avisos (hook en `Page.addScriptToEvaluateOnNewDocument` para `error`,
  `unhandledrejection` y `console.error`).
- **Red:** 0 recursos externos (`performance.getEntriesByType('resource')` solo con origen local).
- **Imágenes:** 0 rotas (todas `complete && naturalWidth > 0` tras hacer scroll).
- **Inicio:** hero cargado (`hero.jpg`, 1600×900), 6 tarjetas en «Catálogo» con 6 distintivos
  «Vendido», CTA «Ver catálogo completo (21)», texto «Gestión documental y cambio de titular:
  250 €», buscador que navega a `catalogo.html`.
- **Catálogo:** 21 tarjetas con 21 badges «Vendido», contador «21 vehículos encontrados · Mostrando
  los 21 vehículos del catálogo»; filtros: Volkswagen → 5, +Diésel → 3, +Automático → 1, SUV/4X4 →
  2, ≤2.000 € → 3, ≤9.000 € → 21, texto `tdi` → 6, texto `zzzz` → 0 con estado vacío visible y CTA;
  limpiar → 21; orden precio asc/desc/año/km/relevancia verificado (Getz primero en asc, C5
  Aircross primero en desc y en año); URL sincronizada (`?marca=Volkswagen&combustible=Di%C3%A9sel…`).
- **Ficha `mv-019` (Audi A3):** título «AUDI A3 · 1.6 TDI 105 CV Ambition 3p», badge «Vendido»
  visible, 3.900 €, 4 miniaturas reales, clic en la 2.ª cambia la imagen principal a
  `mv-019-2.jpg` y el pie a «Vista adicional 2», 10 datos de ficha técnica, 5 puntos de
  mantenimiento, 7 de equipamiento, 3 vehículos del catálogo, CTA WhatsApp con texto
  prerrellenado, `tel:+34610205157`, «Vender mi coche» y lista con ITV/etiqueta/250 €/visitas.
- **Ficha `mv-006`:** etiqueta «Sin etiqueta» y «Sin etiqueta» en la ficha técnica (sin fila de
  etiqueta en la lista lateral); **`mv-005`**: sin fila de ITV (el anuncio no la indica).
- **Ficha inexistente:** mensaje «Vehículo no disponible», un solo `<h1>`, contenido oculto.
- **Formularios:** Vender (10 errores con envío vacío; éxito con referencia) y Contacto de Inicio
  (5 errores; éxito) siguen funcionando.
- **Peso transferido (Chromium):** Inicio 1.026 KB (890 KB de imágenes), Catálogo 2.177 KB (2.043
  KB de imágenes, 21 tarjetas), Ficha 906 KB. Las tarjetas y miniaturas llevan
  `loading="lazy"` + `decoding="async"` (22 imágenes lazy en el catálogo).
- **Responsive:** 390×844 y 1440×900 sin desbordamiento horizontal ni textos cortados en Inicio,
  Catálogo y Ficha (revisión visual de capturas de página completa).

## 4. Hero restaurado

```
archivo: assets/img/coches/hero.jpg (extraído de elegance-auto-v3.tar.gz, sin recodificar)
tamaño:  128.788 bytes (1600 × 900, JPG progresivo, sin EXIF)
md5:     00da89c7db70c1e8c3c689389b0ec897
sha256:  19c735a532b860e82308360448ee45a72b46f278f0e9d80d779b7d49241ea3d8
```

Verificado en navegador que es la imagen que pinta `.hero__fondo` en la portada
(`complete: true`, 1600×900) y que su md5 coincide con el del respaldo.

## 5. Capturas de evidencia

En `capturas-qa/iteracion-catalogo-real/`:
- `index-1440.png` · `index-390.png`
- `catalogo-1440.png` · `catalogo-390.png`
- `ficha-mv-019-1440.png` · `ficha-mv-019-390.png`

Revisión visual: hero restaurado visible con overlay legible, bloque «Catálogo» con 6 tarjetas y
badges «Vendido», catálogo con H1 «Catálogo de vehículos de ocasión», filtros a la izquierda y 21
tarjetas con badge «Vendido», ficha con galería, ficha técnica, precio y CTA sin solapes ni cortes.
