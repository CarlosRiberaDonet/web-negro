/* Pruebas de la lógica y de los datos de Elegance Auto (sin dependencias).
 * Catálogo de 21 vehículos reales vendidos, con las fotos de sus anuncios.
 * Uso: node tools/probar_logica.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
require(path.join(RAIZ, 'assets', 'js', 'logica.js'));
require(path.join(RAIZ, 'assets', 'js', 'datos.js'));
const L = globalThis.MVLogica;
const D = globalThis.MV_DATOS;

let pasadas = 0;
let fallidas = 0;
function ok(condicion, nombre) {
  if (condicion) { pasadas += 1; }
  else { fallidas += 1; console.log('  FALLO:', nombre); }
}
function igual(a, b, nombre) {
  const bien = JSON.stringify(a) === JSON.stringify(b);
  if (!bien) { console.log('  FALLO:', nombre, '→ obtenido', JSON.stringify(a), 'esperado', JSON.stringify(b)); }
  ok(bien, nombre);
}
function grupo(nombre, fn) {
  console.log('\n' + nombre);
  fn();
}

/* ---------- Formato español ---------- */
grupo('Formato español', () => {
  igual(L.formatearEuros(1234.56, 2), '1.234,56 €', 'euros con decimales');
  igual(L.formatearEuros(4590), '4.590 €', 'euros enteros');
  igual(L.formatearEuros(8990), '8.990 €', 'euros 8.990');
  igual(L.formatearNumero(0, 2), '0,00', 'cero con decimales');
  igual(L.formatearNumero(250, 0), '250', '250 sin decimales');
  igual(L.formatearKm(101500), '101.500 km', 'kilómetros');
  igual(L.formatearKm(0), '0 km', 'cero km');
  igual(L.formatearEuros(-12.5, 2), '\u221212,50 €', 'negativo');
});

/* ---------- Datos del negocio ---------- */
grupo('Datos reales del negocio', () => {
  igual(D.sede.telefono, '610 20 51 57', 'teléfono');
  igual(D.sede.telefonoEnlace, '+34610205157', 'enlace tel:');
  igual(D.sede.whatsappEnlace, 'https://wa.me/34610205157', 'enlace WhatsApp');
  igual(D.sede.ciudad, 'Valencia', 'ciudad');
  igual(D.sede.cp, '46009', 'código postal');
  igual(D.sede.desde, 2018, 'trayectoria desde 2018');
  ok(/menos de 1 hora/.test(D.sede.respuesta), 'respuesta en menos de 1 hora');
  igual(D.sede.gestionDocumental, 250, 'gestión documental 250 €');
  ok(/concertad/.test(D.sede.visitas), 'visitas concertadas por teléfono o WhatsApp');
  ok(!('perfil' in D.sede) && !(('wall' + 'apop') in D.sede), 'sede sin identidad de plataforma');
  ok(!('ventas' in D.sede) && !('valoraciones' in D.sede) && !('resenas' in D.sede), 'sede sin ventas, valoraciones ni reseñas');
  ok(!('horario' in D.sede) && !('direccion' in D.sede) && !('email' in D.sede), 'sin horario, dirección ni correo inventados');
});

/* ---------- Datos e imágenes ---------- */
grupo('Integridad de datos e imágenes', () => {
  igual(D.vehiculos.length, 21, 'exactamente 21 vehículos reales');
  igual(D.vehiculos.map((v) => v.id), Array.from({ length: 21 }, (_, i) => 'mv-' + String(i + 1).padStart(3, '0')), 'ids consecutivos mv-001…mv-021');
  ok(D.vehiculos.filter((v) => v.estado === 'vendido').length === 20 && D.vehiculos.filter((v) => v.estado === 'disponible').length === 1, '20 vehículos vendidos y 1 disponible');
  ok(D.vehiculos.every((v) => v.marca && v.modelo && v.version && v.tipo && v.combustible && v.cambio), 'marca, modelo, versión, tipo, combustible y cambio en todos');
  ok(D.vehiculos.every((v) => Number.isInteger(v.anio) && v.anio >= 2000 && v.anio <= 2020), 'años entre 2000 y 2020');
  ok(D.vehiculos.every((v) => v.precio >= 500 && v.precio <= 10000), 'precios dentro del rango real (500-10.000 €)');
  ok(D.vehiculos.every((v) => v.km > 50000 && v.km < 400000), 'kilometrajes reales');
  ok(D.vehiculos.every((v) => v.potencia > 0 && v.plazas > 0 && v.puertas > 0), 'potencia, plazas y puertas informadas');
  ok(D.vehiculos.every((v) => !('llaves' in v) && !('color' in v) && !('procedencia' in v)), 'sin campos de llaves, color ni procedencia inventados');
  ok(D.vehiculos.every((v) => /^(B|C|Sin etiqueta)$/.test(v.etiqueta)), 'etiqueta ambiental B, C o «Sin etiqueta» (según anuncio)');
  ok(D.vehiculos.filter((v) => v.itv).length === 20 && D.vehiculos.find((v) => v.id === 'mv-005').itv === '', '20 con ITV; el Clio no la indica en el anuncio');
  ok(D.vehiculos.every((v) => !('garantiaMeses' in v)), 'sin meses de garantía');

  let imagenesOk = true;
  let coherenciaOk = true;
  let sinProhibidos = true;
  const fotosEsperadas = [];
  for (const v of D.vehiculos) {
    const minimo = 4;
    if (!Array.isArray(v.fotos) || v.fotos.length < minimo) { imagenesOk = false; console.log('  fotos insuficientes', v.id); }
    v.fotos.forEach((f) => {
      fotosEsperadas.push(f.archivo);
      const ruta = path.join(RAIZ, 'assets', 'img', 'coches', f.archivo);
      if (!fs.existsSync(ruta)) { imagenesOk = false; console.log('  falta', ruta); }
      if (!f.pie || f.pie.length < 4) { imagenesOk = false; }
    });
    if (!v.descripcion || v.descripcion.length < 90) { coherenciaOk = false; console.log('  descripción corta', v.id); }
    if (!Array.isArray(v.revision) || v.revision.length < 2) { coherenciaOk = false; console.log('  revisión corta', v.id); }
    if (!Array.isArray(v.equipamiento) || v.equipamiento.length < 4) { coherenciaOk = false; console.log('  equipamiento corto', v.id); }
    if (!/Etiqueta|distintivo/i.test(v.revision.join(' '))) { coherenciaOk = false; console.log('  revisión sin etiqueta ambiental', v.id); }
    if (v.id !== 'mv-005' && !/ITV/i.test(v.revision.join(' '))) { coherenciaOk = false; console.log('  revisión sin mención de ITV', v.id); }
    const texto = JSON.stringify(v);
    const prohibido = new RegExp('garant[ií]a|financiaci[oó]n|' + 'cost' + 'e\\s+apart' + 'e|' + '2\\s+llav' + 'es|' + '3\\s+llav' + 'es|' + 'Walla' + 'pop', 'i');
    if (prohibido.test(texto)) { sinProhibidos = false; console.log('  término retirado en', v.id); }
  }
  ok(imagenesOk, 'cada vehículo con 4+ fotos reales presentes (mv-001 con 8) y descritas');
  ok(coherenciaOk, 'descripciones, mantenimiento y equipamiento completos en los 21');
  ok(sinProhibidos, 'sin garantía, financiación ni términos retirados en los datos');
  igual(fotosEsperadas.length, 88, '88 fotos reales en datos.js (8 del Ibiza + 20 × 4)');

  const reales = fs.readdirSync(path.join(RAIZ, 'assets', 'img', 'coches')).filter((f) => f.endsWith('.jpg')).sort();
  const esperadas = fotosEsperadas.concat(['hero.jpg']).sort();
  igual(reales, esperadas, 'assets/img/coches solo contiene las 88 fotos reales + hero (0 stock, 0 huérfanas)');

  let pesosOk = true;
  for (const foto of reales) {
    const kb = fs.statSync(path.join(RAIZ, 'assets', 'img', 'coches', foto)).size / 1024;
    if (foto === 'hero.jpg') { if (kb > 300) { pesosOk = false; console.log('  hero demasiado grande', kb); } }
    else if (/^mv-\d{3}\.jpg$/.test(foto)) { if (kb > 150) { pesosOk = false; console.log('  portada demasiado grande', foto, kb); } }
    else if (kb > 120) { pesosOk = false; console.log('  detalle demasiado grande', foto, kb); }
  }
  ok(pesosOk, 'pesos optimizados: hero ≤ 300 KB, portadas ≤ 150 KB, detalles ≤ 120 KB');

  const requisitos = ['assets/img/logo-emblema.png', 'assets/img/logo-lockup.png', 'assets/img/favicon.png', 'assets/img/coches/hero.jpg', 'assets/css/estilos.css', 'assets/js/app.js', 'assets/js/datos.js', 'assets/js/logica.js'];
  ok(requisitos.every((r) => fs.existsSync(path.join(RAIZ, r))), 'recursos base presentes');
  ok(!fs.existsSync(path.join(RAIZ, 'assets', 'img', 'mapa.svg')), 'mapa con pin eliminado');

  const hero = fs.statSync(path.join(RAIZ, 'assets', 'img', 'coches', 'hero.jpg'));
  igual(hero.size, 128788, 'hero restaurado: tamaño del archivo original');
  const ibiza = D.vehiculos[0];
  igual(ibiza.id, 'mv-001', 'id del SEAT Ibiza');
  igual(ibiza.marca + ' ' + ibiza.modelo, 'SEAT Ibiza', '1er vehículo real: SEAT Ibiza');
  igual(ibiza.precio, 4590, 'Ibiza 4.590 €');
  igual(ibiza.km, 159000, 'Ibiza 159.000 km');
  igual(ibiza.anio, 2007, 'Ibiza 2007');
  ok(/stylance/i.test(ibiza.version), 'Ibiza Stylance');
  ok(/185\.000 km/.test(ibiza.descripcion), 'Ibiza: distribución hasta 185.000 km');

  const c3 = D.vehiculos.find((v) => v.id === 'mv-003');
  igual(c3.marca + ' ' + c3.modelo, 'Citroën C3', 'mv-003: Citroën C3 real');
  igual(c3.precio, 3600, 'C3 3.600 €');
  igual(c3.km, 101500, 'C3 101.500 km');
  igual(c3.anio, 2007, 'C3 2007');
  ok(/furió/i.test(c3.version), 'C3 Furió');
  ok(/bomba de agua/.test(c3.descripcion), 'C3: distribución con bomba de agua');

  const getz = D.vehiculos.find((v) => v.id === 'mv-002');
  igual(getz.marca + ' ' + getz.modelo, 'Hyundai Getz', 'mv-002: Hyundai Getz');
  igual(getz.precio, 1000, 'Getz 1.000 €');
  igual(getz.km, 173000, 'Getz 173.000 km');

  const c5 = D.vehiculos.find((v) => v.id === 'mv-015');
  igual(c5.precio, 8990, 'Citroën C5 Aircross 8.990 € (el más caro)');
  igual(c5.anio, 2018, 'C5 Aircross 2018');
  const golfDsg = D.vehiculos.find((v) => v.id === 'mv-009');
  igual(golfDsg.cambio, 'Automático', 'Golf 2.0 TDI DSG: único automático');
  const a3 = D.vehiculos.find((v) => v.id === 'mv-021');
  igual(a3.precio, 7590, 'Audi A3 Sportback 7.590 €');
  const golf25 = D.vehiculos.find((v) => v.id === 'mv-006');
  igual(golf25.etiqueta, 'Sin etiqueta', 'Golf 25 Aniversario sin etiqueta ambiental');
  igual(golf25.precio, 2890, 'Golf 25 Aniversario 2.890 €');

  ok(D.vehiculos.every((v) => !/mv-02[2-9]/.test(v.id)), 'sin vehículos de relleno mv-022 o superiores');
  igual(D.destacados.length, 6, '6 vehículos destacados para Inicio');
  ok(D.destacados.every((v) => v.destacado), 'todos los destacados son reales');
  ok(D.destacados.some((v) => v.estado === 'disponible') && D.destacados.some((v) => v.estado === 'vendido'), 'destacados con el disponible y vendidos');
});

/* ---------- Filtros ---------- */
grupo('Filtros del catálogo', () => {
  const V = D.vehiculos;
  const F = (parcial) => L.filtrarVehiculos(V, Object.assign(L.filtrosVacios(), parcial));
  const ids = (lista) => lista.map((v) => v.id);
  igual(F({}).length, 21, 'sin filtros devuelve 21');
  igual(ids(F({ marca: 'SEAT' })), ['mv-001'], 'marca SEAT');
  igual(ids(F({ marca: 'seat' })), ['mv-001'], 'marca sin distinguir mayúsculas');
  igual(ids(F({ marca: 'Citroën' })), ['mv-003', 'mv-007', 'mv-015', 'mv-016'], 'marca Citroën (4)');
  igual(ids(F({ marca: 'citroen' })), ['mv-003', 'mv-007', 'mv-015', 'mv-016'], 'marca sin diéresis');
  igual(ids(F({ marca: 'Volkswagen' })), ['mv-006', 'mv-008', 'mv-009', 'mv-012', 'mv-014'], 'marca Volkswagen (5)');
  igual(ids(F({ marca: 'Ford' })), ['mv-010', 'mv-013', 'mv-017'], 'marca Ford (3)');
  igual(ids(F({ marca: 'BMW' })), ['mv-004', 'mv-020'], 'marca BMW (2)');
  igual(ids(F({ marca: 'Audi' })), ['mv-019', 'mv-021'], 'marca Audi (2)');
  igual(ids(F({ tipo: 'SUV/4X4' })), ['mv-011', 'mv-015'], 'tipo SUV/4X4');
  igual(ids(F({ tipo: 'Coupé' })), ['mv-004'], 'tipo Coupé');
  igual(ids(F({ tipo: 'Berlina' })), ['mv-018'], 'tipo Berlina');
  igual(ids(F({ tipo: 'utilitario' })), ['mv-002', 'mv-003', 'mv-007'], 'tipo Utilitario minúsculas');
  igual(F({ tipo: 'Compacto' }).length, 14, 'tipo Compacto (14)');
  igual(F({ combustible: 'Gasolina' }).length, 6, 'combustible Gasolina (6)');
  igual(ids(F({ combustible: 'Gasolina' })), ['mv-003', 'mv-007', 'mv-012', 'mv-014', 'mv-015', 'mv-016'], 'gasolina: lista concreta');
  igual(F({ combustible: 'diesel' }).length, 15, 'combustible Diésel sin tilde (15)');
  igual(F({ cambio: 'Manual' }).length, 20, 'cambio Manual (20)');
  igual(ids(F({ cambio: 'Automático' })), ['mv-009'], 'cambio Automático (1)');
  igual(ids(F({ marca: 'SEAT', combustible: 'Diésel' })), ['mv-001'], 'marca SEAT + Diésel');
  igual(ids(F({ marca: 'Volkswagen', combustible: 'Diésel' })), ['mv-006', 'mv-008', 'mv-009'], 'Volkswagen + Diésel');
  igual(ids(F({ tipo: 'SUV/4X4', precioMax: '7000' })), ['mv-011'], 'tipo + precio máximo');
  igual(F({ precioMax: '2000' }).length, 3, 'precio máximo 2.000 (3)');
  igual(ids(F({ precioMax: '2000' })), ['mv-002', 'mv-014', 'mv-017'], 'hasta 2.000: Getz, Golf 2002 y Focus Ghia');
  igual(F({ precioMax: '3500' }).length, 10, 'precio máximo 3.500 (10)');
  igual(F({ precioMax: '5000' }).length, 16, 'precio máximo 5.000 (16)');
  igual(F({ precioMax: '7000' }).length, 19, 'precio máximo 7.000 (19)');
  igual(F({ precioMax: '9000' }).length, 21, 'precio máximo 9.000 (21)');
  igual(F({ precioMax: '900' }).length, 0, 'precio máximo por debajo del catálogo');
  igual(F({ texto: 'tdi' }).length, 6, 'búsqueda por motor TDI (6)');
  igual(ids(F({ texto: 'tdi' })), ['mv-001', 'mv-006', 'mv-008', 'mv-009', 'mv-019', 'mv-021'], 'TDI: lista concreta');
  igual(F({ texto: 'golf' }).length, 5, 'búsqueda por modelo Golf (5)');
  igual(F({ texto: 'focus' }).length, 3, 'búsqueda por modelo Focus (3)');
  igual(ids(F({ texto: 'c3' })), ['mv-003', 'mv-007'], 'búsqueda por modelo C3 (2)');
  igual(ids(F({ texto: 'bmw' })), ['mv-004', 'mv-020'], 'búsqueda por marca BMW');
  igual(F({ texto: 'toyota' }).length, 0, 'marca que no está en el catálogo');
  igual(F({ texto: 'inexistente' }).length, 0, 'estado vacío');
  igual(F({ marca: '', tipo: '', combustible: '', cambio: '', precioMax: '', texto: '' }).length, 21, 'filtros vacíos');
});

/* ---------- Ordenación ---------- */
grupo('Ordenación', () => {
  const V = D.vehiculos;
  const asc = L.ordenarVehiculos(V, 'precio-asc');
  igual(asc[0].id, 'mv-002', 'precio asc primero: Hyundai Getz (1.000 €)');
  igual(asc[asc.length - 1].id, 'mv-015', 'precio asc último: C5 Aircross (8.990 €)');
  igual(L.ordenarVehiculos(V, 'precio-desc')[0].id, 'mv-015', 'precio desc primero: C5 Aircross');
  const anio = L.ordenarVehiculos(V, 'anio-desc');
  igual(anio[0].id, 'mv-015', 'año desc primero: C5 Aircross (2018)');
  igual(anio[1].id, 'mv-005', 'año desc segundo: Clio (2017)');
  igual(anio[2].id, 'mv-021', 'año desc tercero: A3 Sportback (2012)');
  igual(L.ordenarVehiculos(V, 'km-asc')[0].id, 'mv-003', 'km asc primero: C3 (101.500 km)');
  igual(L.ordenarVehiculos(V, 'relevancia').slice(0, 6).map((v) => v.id), ['mv-015', 'mv-005', 'mv-021', 'mv-011', 'mv-004', 'mv-001'], 'relevancia: los 6 destacados por año');
  const copia = V.map((v) => v.id);
  L.ordenarVehiculos(V, 'precio-asc');
  igual(V.map((v) => v.id), copia, 'ordenar no muta la lista original');
  ok(asc.every((v, i) => i === 0 || asc[i - 1].precio <= v.precio), 'precio asc ordenado de verdad');
});

/* ---------- Similares y URL ---------- */
grupo('Similares y filtros en URL', () => {
  const actual = D.vehiculos.find((v) => v.id === 'mv-001');
  const sim = L.vehiculosSimilares(D.vehiculos, actual, 3);
  igual(sim.length, 3, '3 similares para el Ibiza');
  ok(sim.every((v) => v.id !== 'mv-001'), 'sin el propio vehículo');
  ok(sim.every((v) => v.estado === 'vendido' || v.id !== 'mv-001'), 'los similares no repiten el vehículo actual');
  const sim2 = L.vehiculosSimilares(D.vehiculos, D.vehiculos.find((v) => v.id === 'mv-018'), 3);
  igual(sim2.length, 3, '3 similares para la Clase C');
  ok(sim2.every((v) => v.id !== 'mv-018'), 'sin la Clase C entre sus similares');

  const consulta = L.construirConsulta({ marca: 'SEAT', texto: 'tdi', precioMax: '5000', combustible: 'Diésel', tipo: '', cambio: '', orden: '' });
  igual(consulta, 'marca=SEAT&q=tdi&combustible=Di%C3%A9sel&precioMax=5000', 'consulta desde el buscador');
  const leidos = L.leerFiltrosDeUrl('?' + consulta);
  igual(leidos.marca, 'SEAT', 'lee marca');
  igual(leidos.texto, 'tdi', 'lee texto');
  igual(leidos.precioMax, '5000', 'lee precioMax');
  igual(leidos.combustible, 'Diésel', 'lee combustible');
  igual(leidos.orden, 'relevancia', 'orden por defecto');

  igual(L.listaMarcas(D.vehiculos).length, 10, '10 marcas distintas');
  igual(L.listaMarcas(D.vehiculos), ['Audi', 'BMW', 'Citroën', 'Ford', 'Hyundai', 'Jeep', 'Mercedes-Benz', 'Renault', 'SEAT', 'Volkswagen'], 'marcas ordenadas en español');
  igual(L.listaValores(D.vehiculos, 'tipo'), ['Berlina', 'Compacto', 'Coupé', 'SUV/4X4', 'Utilitario'], '5 tipos de carrocería');
  igual(L.listaValores(D.vehiculos, 'cambio'), ['Automático', 'Manual'], '2 tipos de cambio');
});

/* ---------- Validaciones ---------- */
grupo('Validaciones de formularios', () => {
  ok(L.esEmailValido('nombre@ejemplo.com'), 'email válido');
  ok(!L.esEmailValido('nombre@ejemplo'), 'email sin dominio');
  ok(!L.esEmailValido(''), 'email vacío');
  ok(L.esTelefonoValido('610 20 51 57'), 'teléfono con espacios');
  ok(L.esTelefonoValido('+34 600123456'), 'teléfono con prefijo');
  ok(L.esTelefonoValido('960-111-222'), 'teléfono fijo con guiones');
  ok(!L.esTelefonoValido('12345'), 'teléfono corto');
  ok(!L.esTelefonoValido('500123456'), 'teléfono que empieza por 5');

  const base = { marca: 'SEAT', modelo: 'Ibiza', anio: '2007', km: '159000', combustible: 'Diésel', cambio: 'Manual', nombre: 'Ana Pérez', telefono: '600 123 456', email: 'ana@ejemplo.com', privacidad: true };
  function errorEn(resultado, campo) { return Boolean(resultado.errores[campo]); }
  ok(L.validarTasacion(base, 2026).valido, 'tasación válida');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { marca: '' }), 2026), 'marca'), 'marca obligatoria');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { anio: '1980' }), 2026), 'anio'), 'año fuera de rango');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { anio: '2030' }), 2026), 'anio'), 'año futuro inválido');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { km: '-1' }), 2026), 'km'), 'km negativos');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { km: '' }), 2026), 'km'), 'km vacío');
  const anioDecimal = L.validarTasacion(Object.assign({}, base, { anio: '2007.5' }), 2026);
  ok(errorEn(anioDecimal, 'anio') && /entero/.test(anioDecimal.errores.anio), 'año decimal inválido con mensaje de entero');
  const kmDecimal = L.validarTasacion(Object.assign({}, base, { km: '85000.5' }), 2026);
  ok(errorEn(kmDecimal, 'km') && /enteros/.test(kmDecimal.errores.km), 'km decimal inválido con mensaje de entero');
  ok(L.validarTasacion(Object.assign({}, base, { anio: '2007', km: '159000' }), 2026).valido, 'año y km enteros válidos');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { telefono: '123' }), 2026), 'telefono'), 'teléfono inválido');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { privacidad: false }), 2026), 'privacidad'), 'privacidad obligatoria');
  igual(Object.keys(L.validarTasacion({}, 2026).errores).length, 10, 'formulario vacío: 10 errores');
  ok(!('calcularCuota' in L) && !('PLAZOS' in L) && !('PRECIO_MAX' in L), 'sin lógica de financiación');
  ok(!('validarReserva' in L), 'sin validación de reserva (no hay reservas)');

  const contacto = { nombre: 'Luis Gómez', email: 'luis@ejemplo.com', telefono: '', motivo: 'Buscar un coche', mensaje: 'Busco un Ibiza parecido.', privacidad: true };
  ok(L.validarContacto(contacto).valido, 'contacto válido con teléfono opcional');
  ok(errorEn(L.validarContacto(Object.assign({}, contacto, { telefono: '99' })), 'telefono'), 'teléfono opcional mal escrito');
  ok(errorEn(L.validarContacto(Object.assign({}, contacto, { motivo: '' })), 'motivo'), 'motivo obligatorio');
  ok(errorEn(L.validarContacto(Object.assign({}, contacto, { mensaje: 'Hola' })), 'mensaje'), 'mensaje demasiado corto');
  ok(errorEn(L.validarContacto(Object.assign({}, contacto, { email: 'mal' })), 'email'), 'email inválido en contacto');
});

/* ---------- Términos retirados y apartado «Catálogo» ---------- */
grupo('Textos: términos retirados y apartado Catálogo', () => {
  const terminos = [
    '37' + ' ventas',
    '100' + ' valoraciones',
    '53' + '7',
    '2' + ' llaves',
    'dos' + ' llaves',
    'llav' + 'es',
    'cost' + 'e' + ' ' + 'apart' + 'e',
    'apart' + 'e',
    'no' + ' incluido',
    'trato' + ' directo',
    'negocio' + ' peque',
    'part' + 'icular',
    'anón' + 'imo',
    'anunci' + 'ante',
    'ELEGANCE' + ' AUTO V.',
    'Walla' + 'pop'
  ];
  const paginas = ['index.html', 'catalogo.html', 'coche.html', 'vender.html', 'legal/aviso-legal.html', 'legal/privacidad.html', 'legal/cookies.html'];
  const ficheros = paginas.concat(['assets/js/datos.js', 'assets/js/logica.js', 'assets/js/app.js']);
  let limpios = true;
  for (const rel of ficheros) {
    const txt = fs.readFileSync(path.join(RAIZ, rel), 'utf8');
    for (const t of terminos) {
      if (txt.toLowerCase().includes(t.toLowerCase())) {
        limpios = false;
        console.log('  término retirado en', rel, '→', t);
      }
    }
  }
  ok(limpios, '0 términos retirados en HTML y JS');

  const index = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  ok(/Vender mi coche/.test(index) && /Consúltanos/.test(index), 'Inicio con CTA «Vender mi coche» y «Consúltanos»');
  ok(/<h2 id="titulo-destacados">Catálogo<\/h2>/.test(index), 'Inicio con bloque titulado «Catálogo»');
  ok(/Ver catálogo completo/.test(index), 'Inicio con CTA «Ver catálogo completo»');
  ok(!/>Vendidos</.test(index) && !/Vendidos recientes/.test(index), 'Inicio sin «Vendidos» como sección');

  const catalogo = fs.readFileSync(path.join(RAIZ, 'catalogo.html'), 'utf8');
  ok(/<h1 id="titulo-catalogo">Catálogo de vehículos de ocasión<\/h1>/.test(catalogo), 'catálogo con H1 «Catálogo de vehículos de ocasión»');
  ok(/>Catálogo<\/a>/.test(catalogo) && !/>Vendidos</.test(catalogo), 'navegación del catálogo con el nombre «Catálogo»');
  ok(/Hasta 9\.000 €/.test(catalogo) && /Hasta 2\.000 €/.test(catalogo), 'presets de precio ajustados al rango real');

  const coche = fs.readFileSync(path.join(RAIZ, 'coche.html'), 'utf8');
  ok(/¿Buscas un coche así\? Consúltanos/.test(coche) && /Vender mi coche/.test(coche), 'ficha con CTA de captación y venta');
  ok(/badge-vendido/.test(coche) && /Vendido<\/span>/.test(coche), 'ficha con distintivo «Vendido»');
  ok(/Vehículo no disponible/.test(coche), 'ficha con estado «Vehículo no disponible»');

  const app = fs.readFileSync(path.join(RAIZ, 'assets', 'js', 'app.js'), 'utf8');
  ok(/data-badge-estado/.test(coche) && /badge-vendido--disponible/.test(app), 'ficha y tarjetas con estado disponible en verde');
  ok(/ficha__estado ficha__estado--vendido">Vendido</.test(app), 'las tarjetas generan el distintivo «Vendido»');
  ok(/ficha__estado--disponible">Disponible</.test(app), 'las tarjetas generan el distintivo «Disponible»');
  ok(/etiquetaCorta/.test(app), 'las tarjetas toleran vehículos sin etiqueta ambiental');
  ok(/Gestión documental y cambio de titular/.test(app), 'ficha con gestión documental 250 €');
  ok(/Vehículo no disponible/.test(app), '?id inexistente → «Vehículo no disponible»');
  ok(/loading="lazy"/.test(app), 'imágenes de tarjetas con carga diferida');

  ok(/Gestión documental y cambio de titular: 250 €/.test(index + catalogo + coche), 'gestión documental 250 € presente en las páginas');
  ok(/Compraventa desde 2018|desde 2018/.test(index), '«desde 2018» presente en Inicio');
  const prohibidoAparte = new RegExp('cost' + 'e' + '\\s+' + 'apart' + 'e', 'i');
  ok(!prohibidoAparte.test(index + catalogo + coche + app), 'sin «coste aparte»');
});

console.log('\n----------------------------------------');
console.log('Pruebas superadas: ' + pasadas + ' · Fallidas: ' + fallidas);
process.exit(fallidas ? 1 : 0);
