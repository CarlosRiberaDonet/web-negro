/* Cálculo puntual de los ejemplos de financiación que aparecen en la maqueta. */
const ruta = require('path');
require(ruta.join(__dirname, '..', 'assets', 'js', 'logica.js'));
const L = globalThis.MVLogica;

const precio = 16900;
const entrada = Math.round(precio * 0.2);
[48, 60, 72].forEach((plazo) => {
  const r = L.calcularCuota({ precio, entrada, plazoMeses: plazo, tinAnual: 7.95 });
  console.log(plazo, 'meses ->', L.formatearEuros(r.cuotaMensual, 2) + '/mes', '| intereses', L.formatearEuros(r.interesTotal, 2), '| total', L.formatearEuros(r.totalPagado, 2), '| TAE', r.taeAproximada + ' %');
});
console.log('precio', L.formatearEuros(precio), 'entrada', L.formatearEuros(entrada));
[12, 24, 36, 60, 84].forEach((m) => {
  console.log('mv-002', m, L.formatearEuros(L.calcularCuota({ precio: 21900, entrada: 4380, plazoMeses: m, tinAnual: 7.95 }).cuotaMensual, 2));
});
