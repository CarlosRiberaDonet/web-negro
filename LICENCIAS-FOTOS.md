# Licencias de las fotografías

Todas las fotografías de vehículos y la foto de portada proceden de **Pexels** y se usan bajo la
**[licencia Pexels](https://www.pexels.com/license/)** (uso comercial permitido, sin atribución
obligatoria; se documenta igualmente autor y origen). Se descargaron el **16 de diciembre de 2026** y
se almacenan en local en `assets/img/coches/` (sin hotlinks; la web no hace peticiones externas).

- **Hero:** `hero.jpg` (1600 × 900, recorte 16:9).
- **Vehículos:** para cada `mv-XXX.jpg` (1120 × 700, recorte 16:10) se generan dos ampliaciones
  recortadas de la misma fotografía: `mv-XXX-d1.jpg` y `mv-XXX-d2.jpg` (900 × 750). Son derivados
  de la foto original del mismo autor y licencia.

| Archivo local | Vehículo | URL original | Autor | Licencia | Fecha descarga |
|---|---|---|---|---|---|
| `hero.jpg` | Portada (Audi RS5 negro en movimiento) | https://www.pexels.com/photo/a-car-on-the-road-13627425/ | Deane Bayas | Pexels License | 2026-12-16 |
| `mv-001.jpg`, `mv-001-d1.jpg`, `mv-001-d2.jpg` | Mercedes-AMG GT R azul | https://www.pexels.com/photo/a-modern-blue-mercedes-amg-gt-r-parked-in-front-of-the-car-salon-16511358/ | Mike Bird | Pexels License | 2026-12-16 |
| `mv-002.jpg`, `mv-002-d1.jpg`, `mv-002-d2.jpg` | BMW X5 blanco | https://www.pexels.com/photo/front-view-of-a-bmw-x5-12532746/ | Jon Gol | Pexels License | 2026-12-16 |
| `mv-003.jpg`, `mv-003-d1.jpg`, `mv-003-d2.jpg` | Tesla Model 3 blanco | https://www.pexels.com/photo/white-sedan-parked-on-a-road-10029873/ | I'm Zion | Pexels License | 2026-12-16 |
| `mv-004.jpg`, `mv-004-d1.jpg`, `mv-004-d2.jpg` | Volkswagen Golf R gris antracita | https://www.pexels.com/photo/black-mercedes-benz-c-class-on-road-12992872/ | Omar Ramadan | Pexels License | 2026-12-16 |
| `mv-005.jpg`, `mv-005-d1.jpg`, `mv-005-d2.jpg` | Mercedes-Benz Clase G azul | https://www.pexels.com/photo/luxury-suv-driving-on-open-country-road-36782669/ | Dextar Studio ™ | Pexels License | 2026-12-16 |
| `mv-006.jpg`, `mv-006-d1.jpg`, `mv-006-d2.jpg` | BMW Serie 3 azul | https://www.pexels.com/photo/bmw-330i-in-arlington-tx-car-park-28522338/ | HRK Gallery | Pexels License | 2026-12-16 |
| `mv-007.jpg`, `mv-007-d1.jpg`, `mv-007-d2.jpg` | BMW Serie 1 negro | https://www.pexels.com/photo/black-bmw-on-a-road-in-mountains-15512498/ | Artem Yellow | Pexels License | 2026-12-16 |
| `mv-008.jpg`, `mv-008-d1.jpg`, `mv-008-d2.jpg` | Audi Q5 blanco | https://www.pexels.com/photo/white-suv-1005634/ | Toms Svilans | Pexels License | 2026-12-16 |
| `mv-009.jpg`, `mv-009-d1.jpg`, `mv-009-d2.jpg` | Renault Clio negro | https://www.pexels.com/photo/a-black-modern-renault-clio-sport-16634761/ | Mike Bird | Pexels License | 2026-12-16 |
| `mv-010.jpg`, `mv-010-d1.jpg`, `mv-010-d2.jpg` | Mercedes-Benz Clase C gris | https://www.pexels.com/photo/a-black-mercedes-benz-in-the-parking-lot-11770453/ | Mike Bird | Pexels License | 2026-12-16 |
| `mv-011.jpg`, `mv-011-d1.jpg`, `mv-011-d2.jpg` | Ford Mustang negro | https://www.pexels.com/photo/black-ford-mustang-on-street-16284856/ | Vitali Adutskevich | Pexels License | 2026-12-16 |
| `mv-012.jpg`, `mv-012-d1.jpg`, `mv-012-d2.jpg` | BMW X5 híbrido enchufable negro | https://www.pexels.com/photo/a-front-view-of-a-black-suv-14850138/ | AMBADY KOLAZHIKKARAN | Pexels License | 2026-12-16 |

## Notas

- Las fotografías se recortaron a 16:10 (vehículos) y 16:9 (hero), se redimensionaron y se
  comprimieron en JPG progresivo (calidad 78–82) para que las tarjetas pesen ≤ 150 KB, los detalles
  ≤ 120 KB y el hero ≤ 300 KB. No se añadieron marcas de agua ni textos.
- Las fotos son de vehículos reales; los modelos, versiones, precios y kilometrajes de
  `assets/js/datos.js` son ficticios y se ajustaron al tipo y color del coche visible.
- La URL de Pexels de `mv-004` conserva un slug antiguo («black-mercedes-benz-c-class-on-road»),
  pero la imagen y el texto alternativo original de Pexels corresponden a un Volkswagen Golf R
  (compacto hatchback), que es el vehículo con el que se ha emparejado.
- El logotipo de cabecera y pie (`assets/img/logo-emblema.png`, `logo-lockup.png`, `favicon.png`)
  es el logotipo facilitado por el cliente (`logos/logo-b.jpeg`), procesado con PIL para recortar el
  emblema y el lockup. `logos/logo-a.jpeg` (captura de móvil) no se ha utilizado.
- El mapa de la sección de contacto (`assets/img/mapa.svg`) es un SVG esquemático propio, sin datos
  de mapas de terceros.
