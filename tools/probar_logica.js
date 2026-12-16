/* Pruebas de la lógica de la maqueta Elegance Auto (sin dependencias).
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
  igual(L.formatearEuros(16900), '16.900 €', 'euros enteros');
  igual(L.formatearEuros(39500), '39.500 €', 'euros 39.500');
  igual(L.formatearNumero(0, 2), '0,00', 'cero con decimales');
  igual(L.formatearNumero(273.81, 2), '273,81', 'cuota 273,81');
  igual(L.formatearKm(48500), '48.500 km', 'kilómetros');
  igual(L.formatearKm(0), '0 km', 'cero km');
  igual(L.formatearEuros(-12.5, 2), '\u221212,50 €', 'negativo');
});

/* ---------- Datos e imágenes ---------- */
grupo('Integridad de datos e imágenes', () => {
  igual(D.vehiculos.length, 12, '12 vehículos');
  const ids = new Set(D.vehiculos.map((v) => v.id));
  igual(ids.size, 12, 'ids únicos');
  const destacados = D.vehiculos.filter((v) => v.destacado);
  ok(destacados.length >= 4 && destacados.length <= 6, 'entre 4 y 6 destacados (' + destacados.length + ')');
  let imagenesOk = true;
  let coherenciaOk = true;
  for (const v of D.vehiculos) {
    for (const sufijo of ['', '-d1', '-d2']) {
      const ruta = path.join(RAIZ, 'assets', 'img', 'coches', v.id + sufijo + '.jpg');
      if (!fs.existsSync(ruta)) { imagenesOk = false; console.log('  falta', ruta); }
    }
    if (!(v.precio > 3000 && v.precio < 60000)) coherenciaOk = false;
    if (!(v.anio >= 2018 && v.anio <= 2023)) coherenciaOk = false;
    if (!(v.km > 0)) coherenciaOk = false;
    if (!(v.garantiaMeses >= 12)) coherenciaOk = false;
    if (!v.descripcion || v.descripcion.length < 40) coherenciaOk = false;
    if (!Array.isArray(v.equipamiento) || v.equipamiento.length < 8) coherenciaOk = false;
  }
  ok(imagenesOk, '36 fotos JPG presentes (12 × foto + 2 detalles)');
  ok(coherenciaOk, 'precios, años, km, garantía y equipamiento coherentes');
  const requisitos = ['assets/img/logo-emblema.png', 'assets/img/logo-lockup.png', 'assets/img/favicon.png', 'assets/img/mapa.svg', 'assets/img/coches/hero.jpg', 'assets/css/estilos.css', 'assets/js/app.js', 'assets/js/datos.js', 'assets/js/logica.js'];
  ok(requisitos.every((r) => fs.existsSync(path.join(RAIZ, r))), 'recursos base presentes');
  igual(D.resenas.length, 3, '3 reseñas de ejemplo');
  ok(D.avisoMaqueta.includes('Maqueta de demostración'), 'aviso de maqueta definido');
});

/* ---------- Filtros ---------- */
grupo('Filtros del catálogo', () => {
  const V = D.vehiculos;
  const F = (parcial) => L.filtrarVehiculos(V, Object.assign(L.filtrosVacios(), parcial));
  igual(F({}).length, 12, 'sin filtros devuelve 12');
  igual(F({ marca: 'Mercedes-AMG' }).map((v) => v.id), ['mv-001'], 'marca Mercedes-AMG');
  igual(F({ marca: 'mercedes-amg' }).length, 1, 'marca sin distinguir mayúsculas');
  igual(F({ tipo: 'SUV' }).length, 4, 'tipo SUV');
  igual(F({ tipo: 'suv' }).length, 4, 'tipo SUV minúsculas');
  igual(F({ combustible: 'Gasolina' }).length, 6, 'combustible Gasolina');
  igual(F({ combustible: 'eléctrico' }).length, 1, 'combustible Eléctrico sin tilde');
  igual(F({ cambio: 'Manual' }).length, 2, 'cambio Manual');
  igual(F({ marca: 'BMW', combustible: 'Diésel' }).length, 1, 'marca BMW + Diésel');
  igual(F({ tipo: 'SUV', precioMax: '45000' }).map((v) => v.id).sort(), ['mv-002', 'mv-008'], 'tipo + precio máximo');
  igual(F({ precioMax: 20000 }).map((v) => v.id).sort(), ['mv-004', 'mv-007', 'mv-009'], 'precio máximo 20.000');
  igual(F({ texto: 'clase g 330' }).map((v) => v.id), ['mv-005'], 'búsqueda con varias palabras');
  igual(F({ texto: 'sport' }).map((v) => v.id).sort(), ['mv-002', 'mv-006', 'mv-007', 'mv-012'], 'búsqueda por versión M Sport / Sport Line / Sportback');
  igual(F({ texto: 'AUDI s line' }).map((v) => v.id).sort(), ['mv-008'], 'búsqueda marca + acabado');
  igual(F({ texto: 'eléctrico' }).map((v) => v.id), ['mv-003'], 'búsqueda por combustible');
  igual(F({ texto: 'toyota' }).length, 0, 'marca que ya no está en stock');
  igual(F({ texto: 'inexistente' }).length, 0, 'estado vacío');
  igual(F({ precioMax: '1000' }).length, 0, 'precio máximo por debajo del stock');
  igual(F({ marca: '', tipo: '', combustible: '', cambio: '', precioMax: '', texto: '' }).length, 12, 'filtros vacíos');
});

/* ---------- Ordenación ---------- */
grupo('Ordenación', () => {
  const V = D.vehiculos;
  const asc = L.ordenarVehiculos(V, 'precio-asc');
  igual(asc[0].id, 'mv-009', 'precio asc primero');
  igual(asc[asc.length - 1].id, 'mv-001', 'precio asc último');
  igual(L.ordenarVehiculos(V, 'precio-desc')[0].id, 'mv-001', 'precio desc primero');
  const anio = L.ordenarVehiculos(V, 'anio-desc');
  igual(anio[0].anio, 2022, 'año desc empieza en 2022');
  igual(anio[0].id, 'mv-003', 'año desc desempata por km');
  igual(L.ordenarVehiculos(V, 'km-asc')[0].id, 'mv-001', 'km asc primero');
  igual(L.ordenarVehiculos(V, 'relevancia')[0].id, 'mv-003', 'relevancia: destacado más reciente y barato');
  const copia = V.slice();
  L.ordenarVehiculos(V, 'precio-asc');
  igual(V.map((v) => v.id), copia.map((v) => v.id), 'ordenar no muta la lista original');
  ok(asc.every((v, i) => i === 0 || asc[i - 1].precio <= v.precio), 'precio asc ordenado de verdad');
});

/* ---------- Similares y URL ---------- */
grupo('Similares y filtros en URL', () => {
  const actual = D.vehiculos.find((v) => v.id === 'mv-004');
  const sim = L.vehiculosSimilares(D.vehiculos, actual, 3);
  igual(sim.length, 3, '3 similares');
  ok(sim.every((v) => v.id !== 'mv-004'), 'sin el propio vehículo');
  igual(sim[0].tipo, 'Compacto', 'prioriza mismo tipo');

  const consulta = L.construirConsulta({ marca: 'Audi', texto: 'line', precioMax: '30000', combustible: 'Gasolina', tipo: '', cambio: '', orden: '' });
  igual(consulta, 'marca=Audi&q=line&combustible=Gasolina&precioMax=30000', 'consulta desde el buscador');
  const leidos = L.leerFiltrosDeUrl('?' + consulta);
  igual(leidos.marca, 'Audi', 'lee marca');
  igual(leidos.texto, 'line', 'lee texto');
  igual(leidos.precioMax, '30000', 'lee precioMax');
  igual(leidos.combustible, 'Gasolina', 'lee combustible');
  igual(leidos.orden, 'relevancia', 'orden por defecto');

  const marcas = L.listaMarcas(D.vehiculos);
  igual(marcas.length, 8, '8 marcas distintas');
  ok(marcas.indexOf('Audi') < marcas.indexOf('BMW'), 'marcas ordenadas en español');
});

/* ---------- Financiación (lógica conservada de la v2) ---------- */
grupo('Cuota orientativa (lógica conservada)', () => {
  const r = L.calcularCuota({ precio: 16900, entrada: 3380, plazoMeses: 60, tinAnual: 7.95 });
  ok(r.valido, 'simulación válida');
  igual(r.importeFinanciado, 13520, 'importe financiado');
  igual(r.cuotaMensual, 273.81, 'cuota 60 meses');
  igual(r.interesTotal, 2908.81, 'intereses totales');
  igual(r.totalPagado, 16428.81, 'total pagado');
  igual(r.taeAproximada, 8.25, 'TAE aproximada');
  igual(L.calcularCuota({ precio: 16900, entrada: 3380, plazoMeses: 48, tinAnual: 7.95 }).cuotaMensual, 329.75, 'cuota 48 meses');
  igual(L.calcularCuota({ precio: 16900, entrada: 3380, plazoMeses: 72, tinAnual: 7.95 }).cuotaMensual, 236.72, 'cuota 72 meses');
  igual(L.calcularCuota({ precio: 12000, entrada: 0, plazoMeses: 12, tinAnual: 0 }).cuotaMensual, 1000, 'TIN 0 %');
  ok(L.calcularCuota({ precio: 10000, entrada: 2000, plazoMeses: 60, tinAnual: 9.5 }).cuotaMensual > L.calcularCuota({ precio: 10000, entrada: 2000, plazoMeses: 60, tinAnual: 7.95 }).cuotaMensual, 'más TIN, más cuota');
  ok(L.calcularCuota({ precio: 10000, entrada: 2000, plazoMeses: 48, tinAnual: 7.95 }).cuotaMensual > L.calcularCuota({ precio: 10000, entrada: 2000, plazoMeses: 60, tinAnual: 7.95 }).cuotaMensual, 'menos plazo, más cuota');
  ok(!L.calcularCuota({ precio: 0, entrada: 0, plazoMeses: 60, tinAnual: 7.95 }).valido, 'precio 0 inválido');
  ok(!L.calcularCuota({ precio: 10000, entrada: 10000, plazoMeses: 60, tinAnual: 7.95 }).valido, 'entrada igual al precio inválida');
  ok(!L.calcularCuota({ precio: 10000, entrada: -5, plazoMeses: 60, tinAnual: 7.95 }).valido, 'entrada negativa inválida');
  ok(!L.calcularCuota({ precio: 10000, entrada: 1000, plazoMeses: 6, tinAnual: 7.95 }).valido, 'plazo de 6 meses inválido');
  ok(!L.calcularCuota({ precio: 10000, entrada: 1000, plazoMeses: 60, tinAnual: 30 }).valido, 'TIN 30 inválido');
  const invalido = L.calcularCuota({ precio: 0, entrada: 0, plazoMeses: 60, tinAnual: 7.95 });
  ok(invalido.errores.length > 0 && invalido.cuotaMensual === 0, 'error devuelve cuota 0 y mensaje');
  ok(L.PLAZOS.join(',') === '12,24,36,48,60,72,84', 'plazos publicados');

  /* TIN vacío no equivale a 0 % */
  const tinVacio = L.calcularCuota({ precio: 16900, entrada: 3380, plazoMeses: 60, tinAnual: '' });
  ok(!tinVacio.valido && tinVacio.cuotaMensual === 0, 'TIN vacío invalido y sin calcular');
  igual(tinVacio.errores, ['Introduce el TIN anual.'], 'TIN vacío: mensaje específico');
  ok(L.calcularCuota({ precio: 16900, entrada: 3380, plazoMeses: 60, tinAnual: '0' }).valido, 'TIN 0 escrito sí es válido');

  /* Precio vacío inválido sin error de entrada adicional */
  const precioVacio = L.calcularCuota({ precio: '', entrada: 3380, plazoMeses: 60, tinAnual: 7.95 });
  igual(precioVacio.errores, ['El precio debe ser mayor que 0 €.'], 'precio vacío: mensaje único');
  const precioCero = L.calcularCuota({ precio: 0, entrada: 0, plazoMeses: 60, tinAnual: 7.95 });
  igual(precioCero.errores, ['El precio debe ser mayor que 0 €.'], 'precio 0: mensaje único');

  /* Máximo de precio alineado en 60.000 */
  igual(L.PRECIO_MAX, 60000, 'PRECIO_MAX publicado');
  ok(L.calcularCuota({ precio: 60000, entrada: 0, plazoMeses: 60, tinAnual: 7.95 }).valido, '60.000 € permitido');
  const precioExcesivo = L.calcularCuota({ precio: 80000, entrada: 0, plazoMeses: 60, tinAnual: 7.95 });
  ok(!precioExcesivo.valido && precioExcesivo.errores.length === 1 && precioExcesivo.errores[0].indexOf('60.000') >= 0, 'precio > 60.000 rechazado con un único error');
});

/* ---------- Validaciones ---------- */
grupo('Validaciones de formularios', () => {
  ok(L.esEmailValido('nombre@ejemplo.com'), 'email válido');
  ok(!L.esEmailValido('nombre@ejemplo'), 'email sin dominio');
  ok(!L.esEmailValido(''), 'email vacío');
  ok(L.esTelefonoValido('600 123 456'), 'teléfono con espacios');
  ok(L.esTelefonoValido('+34 600123456'), 'teléfono con prefijo');
  ok(L.esTelefonoValido('910-000-000'), 'teléfono fijo con guiones');
  ok(!L.esTelefonoValido('12345'), 'teléfono corto');
  ok(!L.esTelefonoValido('500123456'), 'teléfono que empieza por 5');

  const base = { marca: 'SEAT', modelo: 'León', anio: '2020', km: '85000', combustible: 'Gasolina', cambio: 'Manual', nombre: 'Ana Pérez', telefono: '600 123 456', email: 'ana@ejemplo.com', privacidad: true };
  function errorEn(resultado, campo) { return Boolean(resultado.errores[campo]); }
  ok(L.validarTasacion(base, 2026).valido, 'tasación válida');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { marca: '' }), 2026), 'marca'), 'marca obligatoria');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { anio: '1980' }), 2026), 'anio'), 'año fuera de rango');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { anio: '2030' }), 2026), 'anio'), 'año futuro inválido');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { km: '-1' }), 2026), 'km'), 'km negativos');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { km: '' }), 2026), 'km'), 'km vacío');
  const anioDecimal = L.validarTasacion(Object.assign({}, base, { anio: '2020.5' }), 2026);
  ok(errorEn(anioDecimal, 'anio') && /entero/.test(anioDecimal.errores.anio), 'año decimal inválido con mensaje de entero');
  const kmDecimal = L.validarTasacion(Object.assign({}, base, { km: '85000.5' }), 2026);
  ok(errorEn(kmDecimal, 'km') && /enteros/.test(kmDecimal.errores.km), 'km decimal inválido con mensaje de entero');
  ok(L.validarTasacion(Object.assign({}, base, { anio: '2020', km: '85000' }), 2026).valido, 'año y km enteros válidos');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { telefono: '123' }), 2026), 'telefono'), 'teléfono inválido');
  ok(errorEn(L.validarTasacion(Object.assign({}, base, { privacidad: false }), 2026), 'privacidad'), 'privacidad obligatoria');
  igual(Object.keys(L.validarTasacion({}, 2026).errores).length, 10, 'formulario vacío: 10 errores');

  const contacto = { nombre: 'Luis Gómez', email: 'luis@ejemplo.com', telefono: '', motivo: 'Comprar un vehículo', mensaje: 'Quiero información sobre el Golf.', privacidad: true };
  ok(L.validarContacto(contacto).valido, 'contacto válido con teléfono opcional');
  ok(errorEn(L.validarContacto(Object.assign({}, contacto, { telefono: '99' })), 'telefono'), 'teléfono opcional mal escrito');
  ok(errorEn(L.validarContacto(Object.assign({}, contacto, { motivo: '' })), 'motivo'), 'motivo obligatorio');
  ok(errorEn(L.validarContacto(Object.assign({}, contacto, { mensaje: 'Hola' })), 'mensaje'), 'mensaje demasiado corto');
  ok(errorEn(L.validarContacto(Object.assign({}, contacto, { email: 'mal' })), 'email'), 'email inválido en contacto');

  const reserva = { nombre: 'Marta Ruiz', telefono: '611222333', email: 'marta@ejemplo.com', privacidad: true };
  ok(L.validarReserva(reserva).valido, 'reserva válida');
  ok(!L.validarReserva(Object.assign({}, reserva, { privacidad: false })).valido, 'reserva sin privacidad');
  ok(!L.validarReserva(Object.assign({}, reserva, { telefono: '' })).valido, 'reserva sin teléfono');
});

console.log('\n----------------------------------------');
console.log('Pruebas superadas: ' + pasadas + ' · Fallidas: ' + fallidas);
process.exit(fallidas ? 1 : 0);
