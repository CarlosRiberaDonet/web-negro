/* Elegance Auto · versión final
 * Lógica pura (sin DOM) para filtros, ordenación y validaciones.
 * Se puede ejecutar en el navegador y en Node para pruebas.
 */
(function (global) {
  'use strict';

  /* ---------- Formato español ---------- */

  function formatearNumero(valor, decimales) {
    var dec = typeof decimales === 'number' ? decimales : 0;
    var n = Number(valor);
    if (!isFinite(n)) { n = 0; }
    var negativo = n < 0;
    var partes = Math.abs(n).toFixed(dec).split('.');
    partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    var texto = partes.join(',');
    return (negativo ? '\u2212' : '') + texto;
  }

  function formatearEuros(valor, decimales) {
    return formatearNumero(valor, decimales) + ' €';
  }

  function formatearKm(valor) {
    return formatearNumero(valor, 0) + ' km';
  }

  function normalizar(texto) {
    return String(texto == null ? '' : texto)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  /* ---------- Filtros y ordenación del catálogo ---------- */

  function filtrosVacios() {
    return {
      marca: '',
      tipo: '',
      combustible: '',
      cambio: '',
      precioMax: '',
      texto: '',
      orden: 'relevancia'
    };
  }

  function filtrarVehiculos(vehiculos, filtros) {
    var f = filtros || {};
    var texto = normalizar(f.texto);
    var marca = normalizar(f.marca);
    var tipo = normalizar(f.tipo);
    var combustible = normalizar(f.combustible);
    var cambio = normalizar(f.cambio);
    var precioMax = f.precioMax === '' || f.precioMax == null ? null : Number(f.precioMax);

    return vehiculos.filter(function (v) {
      if (marca && normalizar(v.marca) !== marca) { return false; }
      if (tipo && normalizar(v.tipo) !== tipo) { return false; }
      if (combustible && normalizar(v.combustible) !== combustible) { return false; }
      if (cambio && normalizar(v.cambio) !== cambio) { return false; }
      if (precioMax !== null && isFinite(precioMax) && v.precio > precioMax) { return false; }
      if (texto) {
        var pajar = normalizar([v.marca, v.modelo, v.version, v.tipo, v.combustible, v.cambio, v.color, v.etiqueta].join(' '));
        var palabras = texto.split(/\s+/).filter(Boolean);
        for (var k = 0; k < palabras.length; k++) {
          if (pajar.indexOf(palabras[k]) === -1) { return false; }
        }
      }
      return true;
    });
  }

  function ordenarVehiculos(lista, criterio) {
    var copia = lista.slice();
    var porRelevancia = function (a, b) {
      if (!!b.destacado !== !!a.destacado) { return b.destacado ? 1 : -1; }
      if (b.anio !== a.anio) { return b.anio - a.anio; }
      return a.precio - b.precio;
    };
    switch (criterio) {
      case 'precio-asc': copia.sort(function (a, b) { return a.precio - b.precio; }); break;
      case 'precio-desc': copia.sort(function (a, b) { return b.precio - a.precio; }); break;
      case 'anio-desc': copia.sort(function (a, b) { return b.anio - a.anio || a.km - b.km; }); break;
      case 'km-asc': copia.sort(function (a, b) { return a.km - b.km; }); break;
      default: copia.sort(porRelevancia);
    }
    return copia;
  }

  function listaMarcas(vehiculos) {
    var vistas = {};
    var marcas = [];
    vehiculos.forEach(function (v) {
      if (!vistas[v.marca]) { vistas[v.marca] = true; marcas.push(v.marca); }
    });
    return marcas.sort(function (a, b) { return a.localeCompare(b, 'es'); });
  }

  function listaValores(vehiculos, campo) {
    var vistas = {};
    var valores = [];
    vehiculos.forEach(function (v) {
      if (!vistas[v[campo]]) { vistas[v[campo]] = true; valores.push(v[campo]); }
    });
    return valores.sort(function (a, b) { return a.localeCompare(b, 'es'); });
  }

  function vehiculosSimilares(vehiculos, actual, maximo) {
    var tope = maximo || 3;
    return vehiculos
      .filter(function (v) { return v.id !== actual.id; })
      .map(function (v) {
        var puntos = 0;
        if (normalizar(v.tipo) === normalizar(actual.tipo)) { puntos += 3; }
        if (v.marca === actual.marca) { puntos += 2; }
        if (normalizar(v.combustible) === normalizar(actual.combustible)) { puntos += 1; }
        if (v.precio >= actual.precio * 0.75 && v.precio <= actual.precio * 1.25) { puntos += 1; }
        return { vehiculo: v, puntos: puntos };
      })
      .sort(function (a, b) {
        if (b.puntos !== a.puntos) { return b.puntos - a.puntos; }
        return Math.abs(a.vehiculo.precio - actual.precio) - Math.abs(b.vehiculo.precio - actual.precio);
      })
      .slice(0, tope)
      .map(function (x) { return x.vehiculo; });
  }

  /* ---------- Búsqueda rápida del inicio ---------- */

  function construirConsulta(filtros) {
    var f = filtros || {};
    var partes = [];
    var mapa = { marca: 'marca', texto: 'q', combustible: 'combustible', precioMax: 'precioMax', tipo: 'tipo', cambio: 'cambio', orden: 'orden' };
    Object.keys(mapa).forEach(function (clave) {
      var valor = f[clave];
      if (clave === 'orden' && (valor === '' || valor === 'relevancia' || valor == null)) { return; }
      if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
        partes.push(encodeURIComponent(mapa[clave]) + '=' + encodeURIComponent(String(valor).trim()));
      }
    });
    return partes.join('&');
  }

  function leerFiltrosDeUrl(search) {
    var params = new URLSearchParams(search || '');
    var f = filtrosVacios();
    f.marca = params.get('marca') || '';
    f.tipo = params.get('tipo') || '';
    f.combustible = params.get('combustible') || '';
    f.cambio = params.get('cambio') || '';
    f.precioMax = params.get('precioMax') || '';
    f.texto = params.get('q') || '';
    f.orden = params.get('orden') || 'relevancia';
    return f;
  }

  /* ---------- Validaciones de formularios ---------- */

  function esEmailValido(valor) {
    return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(String(valor || '').trim());
  }

  function esTelefonoValido(valor) {
    var limpio = String(valor || '').replace(/[\s.\-()]/g, '');
    return /^(\+34)?[6-9]\d{8}$/.test(limpio);
  }

  function validarTasacion(datos, anioActual) {
    var d = datos || {};
    var errores = {};
    var anioMax = (anioActual || new Date().getFullYear()) + 1;
    var anioTexto = String(d.anio == null ? '' : d.anio).trim();
    var anio = Number(anioTexto);

    if (!String(d.marca || '').trim()) { errores.marca = 'Indica la marca de tu coche.'; }
    if (!String(d.modelo || '').trim()) { errores.modelo = 'Indica el modelo.'; }
    if (anioTexto === '' || !isFinite(anio) || !Number.isInteger(anio) || anio < 1990 || anio > anioMax) {
      errores.anio = 'Introduce un año entero entre 1990 y ' + anioMax + '.';
    }
    var kmTexto = String(d.km == null ? '' : d.km).trim();
    var km = Number(kmTexto);
    if (kmTexto === '' || !isFinite(km) || !Number.isInteger(km) || km < 0 || km > 1000000) {
      errores.km = 'Introduce los kilómetros en números enteros (0 a 1.000.000).';
    }
    if (!String(d.combustible || '').trim()) { errores.combustible = 'Selecciona el combustible.'; }
    if (!String(d.cambio || '').trim()) { errores.cambio = 'Selecciona el cambio.'; }
    if (!String(d.nombre || '').trim() || String(d.nombre).trim().length < 2) { errores.nombre = 'Escribe tu nombre.'; }
    if (!esTelefonoValido(d.telefono)) { errores.telefono = 'Introduce un teléfono español válido de 9 cifras.'; }
    if (!esEmailValido(d.email)) { errores.email = 'Introduce un correo electrónico válido.'; }
    if (!d.privacidad) { errores.privacidad = 'Debes aceptar la política de privacidad para continuar.'; }

    return { valido: Object.keys(errores).length === 0, errores: errores };
  }

  function validarContacto(datos) {
    var d = datos || {};
    var errores = {};
    if (!String(d.nombre || '').trim() || String(d.nombre).trim().length < 2) { errores.nombre = 'Escribe tu nombre.'; }
    if (!esEmailValido(d.email)) { errores.email = 'Introduce un correo electrónico válido.'; }
    if (String(d.telefono || '').trim() && !esTelefonoValido(d.telefono)) { errores.telefono = 'Revisa el teléfono: debe tener 9 cifras (o +34).'; }
    if (!String(d.motivo || '').trim()) { errores.motivo = 'Selecciona el motivo de tu consulta.'; }
    if (!String(d.mensaje || '').trim() || String(d.mensaje).trim().length < 10) { errores.mensaje = 'Cuéntanos brevemente tu consulta (mínimo 10 caracteres).'; }
    if (!d.privacidad) { errores.privacidad = 'Debes aceptar la política de privacidad para continuar.'; }
    return { valido: Object.keys(errores).length === 0, errores: errores };
  }

  global.MVLogica = {
    formatearNumero: formatearNumero,
    formatearEuros: formatearEuros,
    formatearKm: formatearKm,
    normalizar: normalizar,
    filtrosVacios: filtrosVacios,
    filtrarVehiculos: filtrarVehiculos,
    ordenarVehiculos: ordenarVehiculos,
    listaMarcas: listaMarcas,
    listaValores: listaValores,
    vehiculosSimilares: vehiculosSimilares,
    construirConsulta: construirConsulta,
    leerFiltrosDeUrl: leerFiltrosDeUrl,
    esEmailValido: esEmailValido,
    esTelefonoValido: esTelefonoValido,
    validarTasacion: validarTasacion,
    validarContacto: validarContacto
  };
})(typeof window !== 'undefined' ? window : globalThis);
