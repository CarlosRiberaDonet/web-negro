# Diseño · Elegance Auto v3 · iteración «catálogo real»

## Principio

Compraventa de coches de ocasión en Valencia desde 2018 con una imagen sobria y premium: negro
carbón, plata y oro champán, tipografía Instrument Sans autoalojada y fotografías reales de los
coches del cliente. **Sin rediseño estructural ni cambio de paleta/logo en esta iteración**: se
restaura el banner anterior, se renombra el apartado a «Catálogo» y se amplía el catálogo a los 21
coches vendidos reales.

## Paleta y tipografía

- Fondo `#0D0E10` / `#14161A`; superficies `#181B20` / `#1F2329`; líneas `#2A2F36` / `#3B424B`.
- Texto `#E8EAEC` / `#B4B8BC` / `#8E949A`; acento oro `#C4A87B` / `#A88A5C` / `#DCC49C`.
- Carmesí `#D6242B` reservado a detalles: distintivo «Vendido», foco de error y punto del emblema.
- Titulares en mayúsculas con tracking amplio; texto de apoyo en gris plata; sin serif.
- Escala fluida con `clamp()`; `text-wrap: balance` en titulares. Sin cambios.

## Hero

Se restaura la fotografía anterior a la iteración «vendidos»: `assets/img/coches/hero.jpg`
(1600×900, 128.788 bytes, md5 `00da89c7db70c1e8c3c689389b0ec897`), la imagen Pexels del Audi RS
negro en movimiento (autor Deane Bayas, golden hour, desenfoque de movimiento). Es el mismo
archivo del respaldo `elegance-auto-v3.tar.gz`, sin recodificar ni recortar. El overlay
(degradado izquierdo + inferior), el antetítulo, el titular, los CTA y el buscador «Busca en el
catálogo» se mantienen; solo cambia el texto alternativo para describir la imagen.

## Apartado «Catálogo» y distintivo «Vendido»

- El apartado se llama **«Catálogo»** en la navegación (cabecera y pie de las 7 páginas),
  breadcrumbs, `<title>`, metas, H1 y documentación. Ya no se usa «Vendidos» ni «Ventas» como
  nombre de sección.
- Inicio incorpora la sección **«Lo que dicen nuestros clientes»** entre «Por qué elegirnos» y
  «Sobre nosotros»: slider con un máximo de 4 tarjetas visibles (4 en escritorio, 2 en tablet,
  1 en móvil) y flechas anterior/siguiente; 28 tarjetas (todas las reseñas de ventas del perfil)
  con 5 estrellas + «5/5», comentario real y nombre del cliente como aparece en su perfil, sin
  nombrar plataformas; las cuentas eliminadas se muestran como «Cliente».
- Inicio: bloque titulado **«Catálogo»** con subtítulo «Una selección de nuestros últimos
  vehículos, con fotos y ficha técnica de cada anuncio» y CTA «Ver catálogo completo (21)».
  El vehículo disponible se muestra primero en la selección.
- `catalogo.html`: H1 **«Catálogo de vehículos de ocasión»**; la entradilla describe el catálogo,
  la ficha de cada anuncio y los filtros, sin hablar de coches vendidos.
- El **distintivo «Vendido»** (rojo carmesí) se mantiene en cada coche vendido: tarjetas del catálogo y de Inicio
  (píldora carmesí con filo oro sobre la foto) y ficha (junto al título, sobre la galería y en el
  panel de precio). El SEAT Ibiza, único vehículo **disponible**, usa el distintivo verde
  **«Disponible»** en los mismos puntos, con CTA «Solicitar información» y nota de visita concertada.
- Estados vacíos con el mismo lenguaje: «Ver el catálogo completo» / «Vender mi coche» y
  «Vehículo no disponible» en la ficha.

## Secciones y ritmo

Cinco secciones en Inicio: hero con imagen de cabecera y overlay legible, buscador en el catálogo,
bloque «Catálogo» (6 tarjetas reales de ventas ya cerradas), «Por qué elegirnos» (4 hechos reales),
«Sobre nosotros» con panel de datos (2018 · < 1 h · 250 € · 46009) y «Contacto» (formulario +
panel de atención). Espaciado vertical `clamp(64px, 9vw, 116px)`; sin cambios.

## Catálogo y ficha

- Rejilla de tarjetas con `auto-fit` y mínimo de 320 px: con 21 coches, 2 columnas en escritorio
  (la 21.ª queda sola en la última fila) y 1 en móvil. Tarjetas con borde, elevación al pasar el
  ratón, degradado sutil sobre la foto y pie separado con precio destacado.
- Filtros laterales (marca, tipo, combustible, cambio, precio máximo con presets 2.000 / 3.500 /
  5.000 / 7.000 / 9.000 € para el rango real 1.000–8.990 €, texto), contador, orden y estado vacío
  con dos CTA. En móvil los filtros quedan visibles en el flujo, sin botón de plegado.
- Ficha en dos columnas: galería con las **4 fotos reales** del anuncio (8 en el SEAT Ibiza) —
  imagen principal con `object-fit: contain` para no recortar fotos verticales, miniaturas en tira
  horizontal — y panel lateral sticky con distintivo, precio de venta, aviso de vendido, CTA de
  WhatsApp «¿Buscas un coche así? Consúltanos», teléfono, «Vender mi coche» y datos de
  ITV/etiqueta/gestión/visitas.
- La ficha técnica muestra solo los campos que constan en el anuncio (año, km, combustible, cambio,
  potencia, etiqueta, ITV, plazas, puertas, versión); si un dato falta (p. ej. ITV en el Renault
  Clio) la fila no se pinta. El Golf 25 Aniversario muestra «Sin etiqueta» tal como indica su
  anuncio.
- Las descripciones son resúmenes fieles de cada anuncio: sin «2 llaves», sin «coste aparte», sin
  menciones de garantía y conservando «Gestión documental y cambio de titular: 250 €» solo en los
  anuncios que la indican.

## Contenido

- Titulares breves y orientados a confianza y conversión; sin auto-desprecio, sin promesas falsas
  y sin cifras de ventas, valoraciones o reseñas.
- Hechos disponibles: compraventa desde 2018, Valencia 46009, teléfono 610 20 51 57, atención por
  teléfono/WhatsApp con respuesta habitual en menos de 1 hora, vehículos revisados, visitas
  concertadas y gestión documental y cambio de titular 250 €.
- Nada de identidad de plataforma ni de condiciones de vendedor en el copy visible, tampoco en los
  legales.

## Accesibilidad, foco y movimiento

- Un `<h1>` por página, `<h2>`/`<h3>` jerárquicos, skip link, `aria-current`, `aria-expanded`,
  `aria-live`, foco visible con contorno oro y `prefers-reduced-motion`.
- Botones en bloque permiten salto de línea para que los CTA largos no desborden a 390 px.
- Imágenes con `width`/`height` o `aspect-ratio`; `loading="lazy"` + `decoding="async"` en las
  tarjetas del catálogo y en las miniaturas de la galería.
