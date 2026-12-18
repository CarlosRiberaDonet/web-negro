/* Elegance Auto · catálogo de vehículos reales
 * 20 vehículos vendidos y 1 disponible, con las fotos de sus anuncios originales.
 * Sin dependencias. Expone window.MV_DATOS.
 */
(function (global) {
  'use strict';

var SEDE = {
    nombre: 'Elegance Auto',
    telefono: '610 20 51 57',
    telefonoEnlace: '+34610205157',
    whatsapp: '610 20 51 57',
    whatsappEnlace: 'https://wa.me/34610205157',
    cp: '46009',
    ciudad: 'Valencia',
    zona: 'Valencia capital',
    desde: 2018,
    respuesta: 'Respuesta habitual en menos de 1 hora',
    visitas: 'Visitas concertadas por teléfono o WhatsApp',
    gestionDocumental: 250
  };

  /* Catálogo: 21 coches reales (20 vendidos y 1 disponible), con las fotos de sus anuncios originales.
   * Se muestran como referencia real del tipo de vehículo con el que trabaja la compraventa.
   * Los datos proceden de cada anuncio (año, km, precio, combustible, cambio, potencia,
   * plazas, puertas, etiqueta, ITV, descripción, mantenimiento y equipamiento).
   */
  var VEHICULOS = [
    {
      id: 'mv-001',
      marca: 'SEAT',
      modelo: 'Ibiza',
      version: '1.9 TDI 100 CV Stylance',
      tipo: 'Compacto',
      anio: 2007,
      km: 159000,
      precio: 4590,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 100,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'diciembre de 2027',
      estado: 'disponible',
      destacado: true,
      fotos: [
        { archivo: 'mv-001.jpg', pie: 'Vista lateral' },
        { archivo: 'mv-001-2.jpg', pie: 'Frontal tres cuartos' },
        { archivo: 'mv-001-3.jpg', pie: 'Trasera tres cuartos' },
        { archivo: 'mv-001-4.jpg', pie: 'Frontal desde el otro lado' },
        { archivo: 'mv-001-5.jpg', pie: 'Lateral opuesto' },
        { archivo: 'mv-001-6.jpg', pie: 'Interior y salpicadero' },
        { archivo: 'mv-001-7.jpg', pie: 'Salpicadero' },
        { archivo: 'mv-001-8.jpg', pie: 'Detalle del salpicadero' }
      ],
      descripcion: 'SEAT Ibiza 1.9 TDI 100 CV Stylance de 2007, diésel y cambio manual. Único titular, vehículo muy cuidado y en buen estado de conservación, siempre guardado en garaje, con roces mínimos por el uso. Interior y asientos cuidados. Se revisó y entregó con aceite y todos los filtros, neumáticos, discos y pastillas en buen estado y el kit completo de distribución hecho hasta los 185.000 km. Monta el conocido 1.9 TDI de SEAT, apreciado por su fiabilidad y durabilidad.',
      revision: [
        'Revisión de aceite y todos los filtros',
        'Kit completo de distribución hecho hasta los 185.000 km',
        'Neumáticos, discos y pastillas en buen estado',
        'ITV en vigor hasta diciembre de 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.9 TDI de 100 CV',
        'Acabado Stylance',
        'Cambio manual',
        'Cinco puertas',
        'Asientos tapizados',
        'Llantas de aleación',
        'Radio con lector de CD'
      ]
    },
    {
      id: 'mv-002',
      marca: 'Hyundai',
      modelo: 'Getz',
      version: '1.5 CRDi 82 CV 5p',
      tipo: 'Utilitario',
      anio: 2004,
      km: 173000,
      precio: 1000,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 82,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'noviembre de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-002.jpg', pie: 'Vista principal' },
        { archivo: 'mv-002-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-002-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-002-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Hyundai Getz 1.5 CRDi de 82 CV de 2004, cinco puertas, diésel y cambio manual, con 173.000 km. Buen funcionamiento general, con el desgaste propio de los años y un interior muy cuidado y en excelente estado de tapicería. Se entrega con el cambio de aceite y todos los filtros sustituidos. Equipa aire acondicionado y elevalunas eléctricos en las cuatro ventanas.',
      revision: [
        'Se entrega con todos los filtros sustituidos y cambio de aceite',
        'Interior muy cuidado y tapicería en excelente estado',
        'Aire acondicionado y elevalunas eléctricos',
        'ITV en vigor hasta noviembre de 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.5 CRDi de 82 CV',
        'Cambio manual',
        'Cinco puertas',
        'Aire acondicionado',
        'Elevalunas eléctricos en las cuatro ventanas',
        'Asientos tapizados'
      ]
    },
    {
      id: 'mv-003',
      marca: 'Citroën',
      modelo: 'C3',
      version: '1.4 75 CV Furió',
      tipo: 'Utilitario',
      anio: 2007,
      km: 101500,
      precio: 3600,
      combustible: 'Gasolina',
      cambio: 'Manual',
      potencia: 75,
      plazas: 5,
      puertas: 5,
      etiqueta: 'C',
      itv: 'diciembre de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-003.jpg', pie: 'Vista principal' },
        { archivo: 'mv-003-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-003-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-003-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Citroën C3 1.4 de 75 CV Furió de 2007, gasolina y cambio manual de 5 velocidades. Vehículo muy cuidado para sus años: salpicadero e interior en buen estado y exterior con algunos detalles acordes al uso diario. Se entrega totalmente revisado, con aceite y filtros al día, kit completo de distribución sustituido (bomba de agua y correa), neumáticos delanteros y traseros al 80 %, bujías nuevas y sonda lambda sustituida. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Aceite y filtros al día',
        'Kit completo de distribución sustituido (bomba de agua y correa)',
        'Neumáticos delanteros y traseros al 80 % · bujías nuevas',
        'Sonda lambda sustituida',
        'ITV en vigor hasta diciembre de 2027 · Etiqueta C'
      ],
      equipamiento: [
        'Motor 1.4 de 75 CV',
        'Versión Furió',
        'Cambio manual de 5 velocidades',
        'Aire acondicionado',
        'Clima bizona',
        'Mandos en el volante',
        'Control de crucero',
        'Isofix traseros'
      ]
    },
    {
      id: 'mv-004',
      marca: 'BMW',
      modelo: 'Serie 3',
      version: 'E92 Coupé 320d 177 CV',
      tipo: 'Coupé',
      anio: 2009,
      km: 289000,
      precio: 5650,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 177,
      plazas: 4,
      puertas: 2,
      etiqueta: 'B',
      itv: 'en vigor hasta 2027',
      estado: 'vendido',
      destacado: true,
      fotos: [
        { archivo: 'mv-004.jpg', pie: 'Vista principal' },
        { archivo: 'mv-004-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-004-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-004-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'BMW Serie 3 E92 Coupé 320d de 177 CV de 2009, diésel y cambio manual, con 289.000 km y motor N47. Unidad nacional en buen estado de conservación, con desgaste normal por los años en el interior y roces mínimos en carrocería. Mantenimiento: kit de cadenas sustituido en 2020, embrague cambiado hacia los 190.000 km, batería nueva, soportes del cardan y aceite y filtros al día; neumáticos 225/40 R18 al 80-90 % de vida. Detalles a tener en cuenta: roturas en la piel de los asientos y del apoyabrazos, techo pendiente de tapizar y un botón del elevalunas del conductor. Se entrega con informe de diagnosis. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Kit de cadenas sustituido en 2020',
        'Embrague sustituido hacia los 190.000 km',
        'Aceite y filtros sustituidos',
        'Batería nueva y soportes del cardan sustituidos',
        'Neumáticos 225/40 R18 al 80-90 % de vida',
        'ITV en vigor hasta 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 2.0d N47 de 177 CV',
        'Carrocería Coupé E92',
        'Cambio manual',
        'Llantas de 18 pulgadas',
        'Dos puertas y cuatro plazas',
        'Se entrega informe de diagnosis'
      ]
    },
    {
      id: 'mv-005',
      marca: 'Renault',
      modelo: 'Clio',
      version: '1.5 dCi 90 CV Limited Energy',
      tipo: 'Compacto',
      anio: 2017,
      km: 309000,
      precio: 4000,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 90,
      plazas: 5,
      puertas: 5,
      etiqueta: 'C',
      itv: '',
      estado: 'vendido',
      destacado: true,
      fotos: [
        { archivo: 'mv-005.jpg', pie: 'Vista principal' },
        { archivo: 'mv-005-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-005-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-005-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Renault Clio 1.5 dCi 90 Limited Energy de 2017, cinco puertas, diésel y cambio manual, con 309.000 km realizados principalmente en autopista y un único propietario. Excelente estado de conservación exterior e interior: tapicería de estreno y pintura exterior de origen. Totalmente revisado y con distribución sustituida a los 267.000 km y aceite y filtros al día. Se acepta cualquier prueba mecánica. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Distribución sustituida a los 267.000 km',
        'Aceite y filtros sustituidos',
        'Tapicería de estreno y pintura exterior de origen',
        'Kilometraje realizado en autopista · Etiqueta C'
      ],
      equipamiento: [
        'Motor 1.5 dCi de 90 CV',
        'Versión Limited Energy',
        'Cambio manual',
        'Cinco puertas',
        'Start&Stop',
        'Único propietario'
      ]
    },
    {
      id: 'mv-006',
      marca: 'Volkswagen',
      modelo: 'Golf',
      version: '1.9 TDI 110 CV 25 Aniversario',
      tipo: 'Compacto',
      anio: 2002,
      km: 265000,
      precio: 2890,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 110,
      plazas: 5,
      puertas: 5,
      etiqueta: 'Sin etiqueta',
      itv: 'julio de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-006.jpg', pie: 'Vista principal' },
        { archivo: 'mv-006-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-006-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-006-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Volkswagen Golf 1.9 TDI de 110 CV 25 Aniversario de 2002, diésel y cambio manual, con 265.000 km. Se entrega con revisión de aceite y filtros, kit de distribución sustituido a los 178.000 km, neumáticos al 80 % e ITV en vigor hasta julio de 2027. Interior recién limpiado a fondo, con tapicería muy bien conservada para los años que tiene, y consola central y pomo de cambio nuevos. Detalle a tener en cuenta: la cerradura delantera izquierda falla a veces. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Revisión de aceite y filtros',
        'Kit de distribución sustituido a los 178.000 km',
        'Neumáticos al 80 %',
        'Interior limpiado a fondo y tapicería bien conservada',
        'ITV en vigor hasta julio de 2027 · Sin distintivo ambiental'
      ],
      equipamiento: [
        'Motor 1.9 TDI de 110 CV',
        'Serie 25 Aniversario',
        'Cambio manual',
        'Cinco puertas',
        'Consola central y pomo de cambio nuevos',
        'Tapicería bien conservada'
      ]
    },
    {
      id: 'mv-007',
      marca: 'Citroën',
      modelo: 'C3',
      version: '1.4 75 CV Furió',
      tipo: 'Utilitario',
      anio: 2008,
      km: 122000,
      precio: 3350,
      combustible: 'Gasolina',
      cambio: 'Manual',
      potencia: 75,
      plazas: 5,
      puertas: 5,
      etiqueta: 'C',
      itv: 'febrero de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-007.jpg', pie: 'Vista principal' },
        { archivo: 'mv-007-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-007-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-007-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Citroën C3 1.4 de 75 CV Furió de 2008, gasolina y cambio manual, con 122.000 km. Vehículo cuidado y en buen estado de conservación interior y exterior a pesar de sus años. Se entrega totalmente revisado, con aceite y todos los filtros recién cambiados, kit completo de distribución sustituido a los 115.000 km y facturas de los cambios y del material. Equipa control de crucero y limitador, climatizador bizona, Isofix traseros, retrovisores eléctricos y volante con mandos laterales. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Kit completo de distribución sustituido a los 115.000 km',
        'Aceite y todos los filtros recién cambiados',
        'Facturas de los cambios y del material aportadas',
        'ITV en vigor hasta febrero de 2027 · Etiqueta C'
      ],
      equipamiento: [
        'Motor 1.4 de 75 CV',
        'Versión Furió',
        'Cambio manual',
        'Control de crucero y limitador',
        'Climatizador bizona',
        'Isofix traseros',
        'Retrovisores eléctricos',
        'Volante con mandos laterales'
      ]
    },
    {
      id: 'mv-008',
      marca: 'Volkswagen',
      modelo: 'Golf',
      version: '1.9 TDI 105 CV Highline Bluemotion',
      tipo: 'Compacto',
      anio: 2008,
      km: 267000,
      precio: 3800,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 105,
      plazas: 5,
      puertas: 3,
      etiqueta: 'B',
      itv: 'agosto de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-008.jpg', pie: 'Vista principal' },
        { archivo: 'mv-008-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-008-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-008-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Volkswagen Golf 1.9 TDI de 105 CV Bluemotion de 2008, tres puertas, diésel y cambio manual, con 267.000 km y solo dos titulares. Óptimo estado de conservación a pesar de sus años, con las marcas del uso diario y el interior en buen estado. Se entrega totalmente revisado: aceite y filtros al día, compresor nuevo, neumáticos delanteros nuevos, fuelles delanteros y kit completo de distribución sustituido a los 183.000 km; embrague sustituido con 197.000 km. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Aceite y filtros al día',
        'Compresor nuevo y fuelles delanteros sustituidos',
        'Neumáticos delanteros nuevos',
        'Kit completo de distribución sustituido a los 183.000 km',
        'Embrague sustituido con 197.000 km',
        'ITV en vigor hasta agosto de 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.9 TDI de 105 CV',
        'Versión Highline Bluemotion',
        'Tres puertas',
        'Cambio manual',
        'Dos titulares',
        'Tapicería e interior en buen estado'
      ]
    },
    {
      id: 'mv-009',
      marca: 'Volkswagen',
      modelo: 'Golf',
      version: '2.0 TDI 140 CV Highline DSG',
      tipo: 'Compacto',
      anio: 2006,
      km: 300000,
      precio: 3490,
      combustible: 'Diésel',
      cambio: 'Automático',
      potencia: 140,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'julio de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-009.jpg', pie: 'Vista principal' },
        { archivo: 'mv-009-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-009-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-009-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Volkswagen Golf 2.0 TDI de 140 CV Highline de 2006, diésel y cambio automático DSG de 6 velocidades con levas en el volante, con 300.000 km. Vehículo cuidado para el tiempo que tiene. Se entrega totalmente revisado: aceite y filtros al día, display nuevo, rótulas de amortiguación y dirección sustituidas, mantenimiento de la caja DSG con aceite y filtro y bieletas de dirección. Tapicería beige, mandos en el volante, control de crucero, clima bizona e Isofix traseros. Ligero desgaste o marcas de uso diario en la pintura. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Aceite y filtros al día',
        'Display nuevo',
        'Rótulas de amortiguación y dirección sustituidas',
        'Mantenimiento de la caja DSG: aceite y filtro',
        'Bieletas de dirección sustituidas',
        'ITV en vigor hasta julio de 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 2.0 TDI de 140 CV',
        'Versión Highline',
        'Cambio automático DSG de 6 velocidades',
        'Levas en el volante',
        'Tapicería beige',
        'Mandos en el volante',
        'Control de crucero',
        'Clima bizona',
        'Isofix traseros'
      ]
    },
    {
      id: 'mv-010',
      marca: 'Ford',
      modelo: 'Focus',
      version: '1.8 TDCi 115 CV Trend 3p',
      tipo: 'Compacto',
      anio: 2007,
      km: 249000,
      precio: 2150,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 115,
      plazas: 5,
      puertas: 3,
      etiqueta: 'B',
      itv: 'octubre de 2026',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-010.jpg', pie: 'Vista principal' },
        { archivo: 'mv-010-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-010-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-010-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Ford Focus 1.8 TDCi de 115 CV Trend de 2007, tres puertas, diésel y cambio manual, con 249.000 km y motor Duratorq. Muy buen estado de conservación exterior e interior. Distribución completa cambiada a los 110.000 km y a los 220.000 km, con la revisión próxima a los 257.000 km. Equipa climatizador, volante multifunción, control de velocidad, ordenador de a bordo, ABS y ESP, seis airbags y llantas de aleación. El bimasa empieza a sonar: el coche funciona perfectamente y no afecta al rendimiento. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Distribución completa cambiada a los 110.000 km y a los 220.000 km',
        'Próxima revisión a los 257.000 km',
        'Bimasa empezando a sonar; funciona con normalidad',
        'ITV en vigor hasta octubre de 2026 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.8 TDCi Duratorq de 115 CV',
        'Versión Trend',
        'Tres puertas',
        'Climatizador',
        'Volante multifunción y mandos de audio',
        'Control de velocidad',
        'Ordenador de a bordo',
        'ABS y ESP',
        'Seis airbags',
        'Llantas de aleación'
      ]
    },
    {
      id: 'mv-011',
      marca: 'Jeep',
      modelo: 'Compass',
      version: '2.2 CRD 136 CV Limited',
      tipo: 'SUV/4X4',
      anio: 2011,
      km: 151000,
      precio: 6000,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 136,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'enero de 2027',
      estado: 'vendido',
      destacado: true,
      fotos: [
        { archivo: 'mv-011.jpg', pie: 'Vista principal' },
        { archivo: 'mv-011-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-011-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-011-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Jeep Compass 2.2 CRD de 136 CV Limited de 2011, diésel, cambio manual de 6 velocidades y tracción 4x2/4x4, con 151.000 km. Motor 2.2 diésel con cadena y mantenimiento en Jeep oficial desde los 100.000 km. Acabado Limited con climatizador automático, volante multifunción en cuero, navegador, asientos delanteros eléctricos y calefactables, control de estabilidad y tracción y ayuda al arranque en pendiente. Interior en perfecto estado de conservación; la luna delantera, que tenía una grieta, se entrega sustituida. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Se entrega totalmente revisado y con el mantenimiento hecho',
        'Mantenimiento en Jeep oficial desde los 100.000 km',
        'Luna delantera sustituida',
        'ITV en vigor hasta enero de 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 2.2 CRD de 136 CV',
        'Acabado Limited',
        'Cambio manual de 6 velocidades',
        'Tracción 4x2/4x4',
        'Climatizador automático',
        'Volante multifunción en cuero',
        'Navegador',
        'Asientos delanteros eléctricos y calefactables',
        'Control de estabilidad y control de tracción',
        'Ayuda al arranque en pendiente'
      ]
    },
    {
      id: 'mv-012',
      marca: 'Volkswagen',
      modelo: 'Golf',
      version: '1.6 102 CV Highline',
      tipo: 'Compacto',
      anio: 2005,
      km: 161000,
      precio: 4350,
      combustible: 'Gasolina',
      cambio: 'Manual',
      potencia: 102,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'agosto de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-012.jpg', pie: 'Vista principal' },
        { archivo: 'mv-012-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-012-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-012-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Volkswagen Golf 1.6 de 102 CV Highline de 2005, gasolina y cambio manual, con 161.000 km. Se entrega totalmente revisado: aceite y filtros al día, kit completo de distribución recién cambiado a los 160.000 km, discos delanteros y pastillas nuevos, neumáticos en buen estado, rótulas de amortiguación y dirección sustituidas, bieleta delantera izquierda y tubo de admisión de aire nuevos. Estado general 8/10, prácticamente pintado entero, con interior en color beige. Gestión documental y cambio de titular: 250 €.',
      revision: [
        'Aceite y filtros al día',
        'Kit completo de distribución recién cambiado a los 160.000 km',
        'Discos delanteros y pastillas nuevos',
        'Rótulas de amortiguación y dirección sustituidas',
        'Bieleta delantera izquierda y tubo de admisión nuevos',
        'ITV en vigor hasta agosto de 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.6 de 102 CV',
        'Versión Highline',
        'Gasolina y cambio manual',
        'Interior en color beige',
        'Neumáticos en buen estado',
        'Prácticamente pintado entero'
      ]
    },
    {
      id: 'mv-013',
      marca: 'Ford',
      modelo: 'Focus',
      version: '1.8 TDCi 115 CV Ghia 5p',
      tipo: 'Compacto',
      anio: 2007,
      km: 210000,
      precio: 2990,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 115,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'junio de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-013.jpg', pie: 'Vista principal' },
        { archivo: 'mv-013-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-013-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-013-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Ford Focus 1.8 TDCi de 115 CV de 2007, cinco puertas, diésel y cambio manual, con 210.000 km. Perfecto funcionamiento, embrague nuevo y revisión hasta los 226.000 km. Tapicería e interior muy cuidados. ITV en vigor hasta junio de 2027 y cambio de titular incluido.',
      revision: [
        'Embrague nuevo',
        'Revisión hasta los 226.000 km',
        'Tapicería e interior muy cuidados',
        'ITV en vigor hasta junio de 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.8 TDCi de 115 CV',
        'Cambio manual',
        'Cinco puertas',
        'Tapicería e interior muy cuidados',
        'Cambio de titular incluido'
      ]
    },
    {
      id: 'mv-014',
      marca: 'Volkswagen',
      modelo: 'Golf',
      version: '1.6 105 CV Highline',
      tipo: 'Compacto',
      anio: 2002,
      km: 330000,
      precio: 1290,
      combustible: 'Gasolina',
      cambio: 'Manual',
      potencia: 105,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'mayo de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-014.jpg', pie: 'Vista principal' },
        { archivo: 'mv-014-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-014-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-014-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Volkswagen Golf IV 1.6 Highline de 105 CV de 2002, gasolina y cambio manual de 5 velocidades, con 330.000 km. Motor funcionando perfectamente y amortiguadores cambiados. Aire acondicionado, retrovisores eléctricos e ITV recién pasada en mayo de 2027. Detalles de desgaste interior: asiento desgastado, botonera del elevalunas, tapizado de la moqueta del suelo y de la puerta delantera izquierda y display central del cuadro sin funcionar. Ruido en las copelas.',
      revision: [
        'Motor funcionando perfectamente',
        'Amortiguadores cambiados',
        'ITV recién pasada en mayo de 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.6 de 105 CV',
        'Versión Highline',
        'Gasolina y cambio manual de 5 velocidades',
        'Aire acondicionado',
        'Retrovisores eléctricos'
      ]
    },
    {
      id: 'mv-015',
      marca: 'Citroën',
      modelo: 'C5 Aircross',
      version: '1.2 PureTech 130 CV Feel',
      tipo: 'SUV/4X4',
      anio: 2018,
      km: 114000,
      precio: 8990,
      combustible: 'Gasolina',
      cambio: 'Manual',
      potencia: 130,
      plazas: 5,
      puertas: 5,
      etiqueta: 'C',
      itv: '2027',
      estado: 'vendido',
      destacado: true,
      fotos: [
        { archivo: 'mv-015.jpg', pie: 'Vista principal' },
        { archivo: 'mv-015-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-015-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-015-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Citroën C5 Aircross 1.2 PureTech de 130 CV Feel de 2018, gasolina y cambio manual, con 114.000 km y solo dos propietarios. Libro de mantenimiento oficial Citroën con las revisiones al día e interior en perfecto estado, prácticamente de estreno. Acabado Feel con pantalla táctil con conectividad, climatizador, control de crucero y limitador, aviso de cambio involuntario de carril, reconocimiento de señales, sensor de presión de neumáticos, frenada de emergencia automática, luces diurnas LED, barras de techo y llantas de aleación. Se acepta cualquier prueba mecánica.',
      revision: [
        'Libro de mantenimiento oficial Citroën al día',
        'Solo dos propietarios',
        'Interior prácticamente de estreno',
        'ITV en vigor hasta 2027 · Etiqueta C'
      ],
      equipamiento: [
        'Motor 1.2 PureTech de 130 CV',
        'Acabado Feel',
        'Pantalla táctil con conectividad',
        'Climatizador',
        'Control de crucero y limitador',
        'Aviso de cambio involuntario de carril',
        'Reconocimiento de señales',
        'Sensor de presión de neumáticos',
        'Frenada de emergencia automática',
        'Luces diurnas LED',
        'Barras de techo',
        'Llantas de aleación',
        'Retrovisores eléctricos',
        'Volante multifunción'
      ]
    },
    {
      id: 'mv-016',
      marca: 'Citroën',
      modelo: 'C4',
      version: '1.6 110 CV Collection',
      tipo: 'Compacto',
      anio: 2006,
      km: 102000,
      precio: 2700,
      combustible: 'Gasolina',
      cambio: 'Manual',
      potencia: 110,
      plazas: 5,
      puertas: 5,
      etiqueta: 'C',
      itv: 'en vigor',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-016.jpg', pie: 'Vista principal' },
        { archivo: 'mv-016-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-016-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-016-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Citroën C4 1.6 de 110 CV Collection de 2006, cinco puertas, gasolina y cambio manual de 5 velocidades, con 102.000 km y solo dos propietarios. Se entrega totalmente revisado, con aceite y filtros al día, kit completo de distribución sustituido (bomba de agua y correa) con factura, correa auxiliar nueva y neumáticos delanteros y traseros al 80 %. Pastillas delanteras pendientes de sustituir. Equipa aire acondicionado, mandos en el volante, control de crucero, clima bizona e Isofix traseros. ITV en vigor y etiqueta C.',
      revision: [
        'Aceite y filtros al día',
        'Kit completo de distribución sustituido (bomba de agua y correa) con factura',
        'Correa auxiliar nueva',
        'Neumáticos delanteros y traseros al 80 %',
        'Pastillas delanteras pendientes de sustituir',
        'ITV en vigor · Etiqueta C'
      ],
      equipamiento: [
        'Motor 1.6 de 110 CV',
        'Versión Collection',
        'Gasolina y cambio manual de 5 velocidades',
        'Aire acondicionado',
        'Mandos en el volante',
        'Control de crucero',
        'Clima bizona',
        'Isofix traseros'
      ]
    },
    {
      id: 'mv-017',
      marca: 'Ford',
      modelo: 'Focus',
      version: '1.8 TDCi 115 CV Ghia',
      tipo: 'Compacto',
      anio: 2005,
      km: 142000,
      precio: 2000,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 115,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'febrero de 2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-017.jpg', pie: 'Vista principal' },
        { archivo: 'mv-017-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-017-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-017-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Ford Focus 1.8 TDCi de 115 CV Ghia de 2005, cinco puertas, diésel y cambio manual de 5 velocidades, con 142.000 km. Se entrega totalmente revisado, con aceite y filtros al día, valvulina sustituida, distribución cambiada y neumáticos en buen estado; puede comprobarse sin compromiso. Equipa aire acondicionado, mandos en el volante, control de crucero, clima bizona y retrovisores eléctricos. Presenta alguna marca de roce en la carrocería y el interior está limpio y cuidado a pesar de sus años. ITV en vigor hasta febrero de 2027.',
      revision: [
        'Aceite y filtros al día',
        'Valvulina sustituida',
        'Neumáticos en buen estado',
        'Distribución sustituida, comprobable',
        'ITV en vigor hasta febrero de 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.8 TDCi Duratorq de 115 CV',
        'Versión Ghia',
        'Cambio manual de 5 velocidades',
        'Aire acondicionado',
        'Mandos en el volante',
        'Control de crucero',
        'Clima bizona',
        'Retrovisores eléctricos'
      ]
    },
    {
      id: 'mv-018',
      marca: 'Mercedes-Benz',
      modelo: 'Clase C',
      version: '220 CDI 170 CV Avantgarde',
      tipo: 'Berlina',
      anio: 2008,
      km: 198000,
      precio: 7000,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 170,
      plazas: 5,
      puertas: 4,
      etiqueta: 'B',
      itv: 'en vigor',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-018.jpg', pie: 'Vista principal' },
        { archivo: 'mv-018-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-018-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-018-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Mercedes-Benz C 220 CDI Avantgarde de 2008, diésel, cambio manual y tracción trasera, con 198.000 km y dos propietarios. Mecánica funcionando perfectamente e ITV en vigor; se acepta prueba mecánica. Acabado Avantgarde con llantas de aleación originales Mercedes, parrilla deportiva con estrella integrada, suspensión específica, molduras interiores en aluminio, volante multifunción, climatizador bizona automático, control de velocidad y sensores de luces y lluvia. Tapicería de cuero y tela en excelente estado, con algunas marcas propias del uso diario. Cambio de nombre incluido.',
      revision: [
        'Mecánica funcionando perfectamente',
        'ITV en vigor',
        'Tapicería de cuero y tela en excelente estado',
        'Se acepta prueba mecánica · Etiqueta B'
      ],
      equipamiento: [
        'Motor C 220 CDI de 170 CV',
        'Acabado Avantgarde',
        'Tracción trasera',
        'Llantas de aleación originales Mercedes',
        'Parrilla deportiva con estrella integrada',
        'Suspensión Avantgarde',
        'Molduras interiores en aluminio',
        'Volante multifunción',
        'Climatizador bizona automático',
        'Control de velocidad (Tempomat)',
        'Sensor de luces y lluvia',
        'Reposabrazos central'
      ]
    },
    {
      id: 'mv-019',
      marca: 'Audi',
      modelo: 'A3',
      version: '1.6 TDI 105 CV Ambition 3p',
      tipo: 'Compacto',
      anio: 2010,
      km: 305000,
      precio: 3900,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 105,
      plazas: 5,
      puertas: 3,
      etiqueta: 'B',
      itv: '2027',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-019.jpg', pie: 'Vista principal' },
        { archivo: 'mv-019-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-019-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-019-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Audi A3 1.6 TDI de 105 CV Ambition de 2010, tres puertas, diésel y cambio manual de 5 velocidades, con 305.000 km. Unidad nacional en muy buen estado, con pintura muy bien conservada e interior con el desgaste normal acorde a los kilómetros y un daño leve en el asidero. Climatizador bizona, llantas de aleación y sistema de audio Audi connect. Mantenimiento al día: aceite y todos los filtros cambiados, neumáticos al 80-90 % y pastillas delanteras y traseras en buen estado; el kit de distribución queda para sustituir en 10.000 o 15.000 km. ITV hasta 2027 y cambio de titular incluido.',
      revision: [
        'Mantenimiento al día: aceite y todos los filtros cambiados',
        'Kit de distribución para sustituir en 10.000 o 15.000 km',
        'Neumáticos delanteros y traseros al 80-90 %',
        'Pastillas delanteras y traseras en buen estado',
        'ITV en vigor hasta 2027 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.6 TDI de 105 CV',
        'Acabado Ambition',
        'Tres puertas',
        'Cambio manual de 5 velocidades',
        'Climatizador bizona',
        'Llantas de aleación',
        'Sistema de audio Audi connect'
      ]
    },
    {
      id: 'mv-020',
      marca: 'BMW',
      modelo: 'Serie 1',
      version: '118d 143 CV',
      tipo: 'Compacto',
      anio: 2007,
      km: 267000,
      precio: 3400,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 143,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'mayo de 2026',
      estado: 'vendido',
      destacado: false,
      fotos: [
        { archivo: 'mv-020.jpg', pie: 'Vista principal' },
        { archivo: 'mv-020-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-020-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-020-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'BMW Serie 1 118d de 143 CV de 2007, cinco puertas, diésel, cambio manual y tracción trasera, con 267.000 km y tres propietarios. Unidad nacional con la mecánica en buen estado y funcionando correctamente. Kit de cadena de distribución sustituido a los 190.000 km con factura y mantenimiento al día con aceite y filtros cambiados. Climatizador y llantas de aleación. Ruedas traseras con ligero desgaste e interior con desgaste normal acorde a los kilómetros. ITV en vigor hasta mayo de 2026.',
      revision: [
        'Kit de cadena de distribución sustituido a los 190.000 km con factura',
        'Mantenimiento al día: aceite y filtros cambiados',
        'Ruedas traseras con ligero desgaste',
        'ITV en vigor hasta mayo de 2026 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 2.0 diésel de 143 CV',
        'Cambio manual',
        'Tracción trasera',
        'Cinco puertas',
        'Climatizador',
        'Llantas de aleación'
      ]
    },
    {
      id: 'mv-021',
      marca: 'Audi',
      modelo: 'A3',
      version: 'Sportback 1.6 TDI 105 CV Ambition',
      tipo: 'Compacto',
      anio: 2012,
      km: 168000,
      precio: 7590,
      combustible: 'Diésel',
      cambio: 'Manual',
      potencia: 105,
      plazas: 5,
      puertas: 5,
      etiqueta: 'B',
      itv: 'finales de 2026',
      estado: 'vendido',
      destacado: true,
      fotos: [
        { archivo: 'mv-021.jpg', pie: 'Vista principal' },
        { archivo: 'mv-021-2.jpg', pie: 'Vista adicional 2' },
        { archivo: 'mv-021-3.jpg', pie: 'Vista adicional 3' },
        { archivo: 'mv-021-4.jpg', pie: 'Vista adicional 4' }
      ],
      descripcion: 'Audi A3 1.6 TDI de 105 CV Sportback Ambition de 2012, cinco puertas, diésel y cambio manual de 6 velocidades, con 168.000 km, unidad nacional y segundo propietario. Vehículo muy cuidado, con exterior e interior en excelente estado de conservación. Se entrega totalmente revisado, con aceite y filtros al día y facturas desde los 98.000 km, kit completo de distribución sustituido (bomba de agua y correa) con factura, inyectores recién sustituidos, neumáticos al 80 % y pastillas delanteras nuevas. Equipa navegador original Audi, clima bizona, control de crucero, mandos en el volante e Isofix traseros.',
      revision: [
        'Aceite y filtros al día con facturas desde los 98.000 km',
        'Kit completo de distribución sustituido (bomba de agua y correa) con factura',
        'Inyectores recién sustituidos',
        'Neumáticos delanteros y traseros al 80 %',
        'Pastillas delanteras nuevas',
        'ITV hasta finales de 2026 · Etiqueta B'
      ],
      equipamiento: [
        'Motor 1.6 TDI de 105 CV',
        'Versión Sportback Ambition',
        'Cambio manual de 6 velocidades',
        'Aire acondicionado',
        'Clima bizona',
        'Control de crucero',
        'Mandos en el volante',
        'Navegador original Audi',
        'Isofix traseros'
      ]
    }
  ];

  /* Selección que se muestra en Inicio: los vehículos marcados como destacados. */
  var DESTACADOS = VEHICULOS.filter(function (v) { return v.destacado; });

  global.MV_DATOS = {
    sede: SEDE,
    vehiculos: VEHICULOS,
    destacados: DESTACADOS
  };
})(typeof window !== 'undefined' ? window : globalThis);
