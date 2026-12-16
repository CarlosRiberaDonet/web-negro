/* Elegance Auto · Maqueta de demostración
 * Interacción: cabecera, buscador, catálogo, ficha de vehículo y validación
 * de formularios. Sin dependencias. Todo ocurre en el navegador: no se envía
 * ningún dato a ningún servidor.
 */
(function () {
  'use strict';

  var D = window.MV_DATOS;
  var L = window.MVLogica;
  if (!D || !L) { return; }

  var raiz = document.body.getAttribute('data-raiz') || '';

  function $(selector, contexto) { return (contexto || document).querySelector(selector); }
  function $$(selector, contexto) { return Array.prototype.slice.call((contexto || document).querySelectorAll(selector)); }
  function esc(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function euros(valor, decimales) { return L.formatearEuros(valor, decimales); }

  /* ------------------------------------------------------------------ *
   * Cabecera: menú móvil, sombra al hacer scroll y año del pie
   * ------------------------------------------------------------------ */
  function initGlobal() {
    var cabecera = $('.cabecera');
    var boton = $('.cabecera__menu');
    var nav = $('#menu-principal');

    if (cabecera && boton && nav) {
      var cerrar = function () {
        cabecera.classList.remove('nav-abierta');
        boton.setAttribute('aria-expanded', 'false');
        boton.setAttribute('aria-label', 'Abrir menú de navegación');
      };
      boton.addEventListener('click', function () {
        var abierto = cabecera.classList.toggle('nav-abierta');
        boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        boton.setAttribute('aria-label', abierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
      });
      nav.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) { cerrar(); }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && cabecera.classList.contains('nav-abierta')) {
          cerrar();
          boton.focus();
        }
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 1020) { cerrar(); }
      });
    }

    if (cabecera) {
      var sombra = function () {
        cabecera.classList.toggle('cabecera--sombra', window.scrollY > 8);
      };
      sombra();
      window.addEventListener('scroll', sombra, { passive: true });
    }

    $$('[data-anio]').forEach(function (nodo) {
      nodo.textContent = String(new Date().getFullYear());
    });
  }

  /* ------------------------------------------------------------------ *
   * Tarjeta de vehículo (inicio, catálogo y similares)
   * ------------------------------------------------------------------ */
  function fichaHTML(v) {
    var nombre = v.marca + ' ' + v.modelo;
    var alt = nombre + ' ' + v.version + ', color ' + v.color;
    return `
      <li>
        <article class="ficha">
          <a class="ficha__enlace" href="${raiz}coche.html?id=${encodeURIComponent(v.id)}"
             aria-label="${esc(nombre + ' ' + v.version + ', ' + euros(v.precio) + '. Ver ficha del vehículo')}">
            <div class="ficha__media">
              <img src="${raiz}assets/img/coches/${v.id}.jpg" alt="${esc(alt)}" loading="lazy" width="1120" height="700">
              ${v.destacado ? '<span class="ficha__sello">Destacado</span>' : ''}
            </div>
            <div class="ficha__cuerpo">
              <p class="ficha__tipo">${esc(v.tipo)} · Etiqueta ${esc(v.etiqueta)}</p>
              <h3 class="ficha__titulo">${esc(nombre)}<span>${esc(v.version)}</span></h3>
              <ul class="ficha__datos">
                <li>${v.anio}</li>
                <li>${L.formatearKm(v.km)}</li>
                <li>${esc(v.combustible)}</li>
                <li>${esc(v.cambio)}</li>
              </ul>
              <div class="ficha__pie">
                <span class="ficha__precio">${euros(v.precio)}</span>
                <span class="ficha__ver">Ver ficha <span class="flecha" aria-hidden="true">→</span></span>
              </div>
            </div>
          </a>
        </article>
      </li>`;
  }

  /* ------------------------------------------------------------------ *
   * Inicio: destacados y buscador rápido
   * ------------------------------------------------------------------ */
  function initInicio() {
    var contenedor = $('#destacados');
    if (contenedor) {
      var destacados = D.vehiculos.filter(function (v) { return v.destacado; })
        .sort(function (a, b) { return b.precio - a.precio; })
        .slice(0, 6);
      contenedor.innerHTML = destacados.map(fichaHTML).join('');
    }

    var form = $('#buscador-rapido');
    if (form) {
      var selMarca = $('#b-marca');
      var selTipo = $('#b-tipo');
      var selPrecio = $('#b-precioMax');
      L.listaMarcas(D.vehiculos).forEach(function (m) {
        selMarca.appendChild(new Option(m, m));
      });
      L.listaValores(D.vehiculos, 'tipo').forEach(function (t) {
        selTipo.appendChild(new Option(t, t));
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var consulta = L.construirConsulta({
          marca: form.elements.marca.value,
          tipo: form.elements.tipo.value,
          precioMax: form.elements.precioMax.value
        });
        window.location.href = raiz + 'catalogo.html' + (consulta ? '?' + consulta : '');
      });
      if (selPrecio) { /* las opciones de precio están en el HTML */ }
    }
  }

  /* ------------------------------------------------------------------ *
   * Catálogo: filtros, orden, contador, estado vacío y URL compartible
   * ------------------------------------------------------------------ */
  function initCatalogo() {
    var pagina = $('#pagina-catalogo');
    if (!pagina) { return; }

    var estado = L.leerFiltrosDeUrl(window.location.search);
    var form = $('#form-filtros');
    var lista = $('#lista-catalogo');
    var contador = $('#contador-resultados');
    var vacio = $('#estado-vacio');
    var btnFiltros = $('#btn-filtros');
    var panelFiltros = $('#panel-filtros');
    var resumenFiltros = $('#filtros-resumen');
    var ctrls = {
      marca: $('#f-marca'),
      tipo: $('#f-tipo'),
      combustible: $('#f-combustible'),
      cambio: $('#f-cambio'),
      precioMax: $('#f-precio'),
      texto: $('#f-q'),
      orden: $('#f-orden')
    };

    function rellenarSelect(select, valores) {
      valores.forEach(function (valor) {
        select.appendChild(new Option(valor, valor));
      });
    }
    rellenarSelect(ctrls.marca, L.listaMarcas(D.vehiculos));
    rellenarSelect(ctrls.tipo, L.listaValores(D.vehiculos, 'tipo'));
    rellenarSelect(ctrls.combustible, L.listaValores(D.vehiculos, 'combustible'));
    rellenarSelect(ctrls.cambio, L.listaValores(D.vehiculos, 'cambio'));

    function opcionEquivalente(select, valor) {
      var normalizado = L.normalizar(valor);
      for (var i = 0; i < select.options.length; i++) {
        if (L.normalizar(select.options[i].value) === normalizado) { return select.options[i].value; }
      }
      return '';
    }

    function sincronizarControles() {
      ['marca', 'tipo', 'combustible', 'cambio'].forEach(function (clave) {
        estado[clave] = estado[clave] ? opcionEquivalente(ctrls[clave], estado[clave]) : '';
        ctrls[clave].value = estado[clave];
      });
      if (estado.precioMax && !isFinite(Number(estado.precioMax))) { estado.precioMax = ''; }
      if (estado.precioMax) {
        var existe = Array.prototype.some.call(ctrls.precioMax.options, function (o) { return o.value === String(estado.precioMax); });
        if (!existe) {
          ctrls.precioMax.add(new Option('Hasta ' + euros(Number(estado.precioMax)), String(estado.precioMax)), 1);
        }
      }
      ctrls.precioMax.value = estado.precioMax || '';
      ctrls.texto.value = estado.texto || '';
      var ordenes = ['relevancia', 'precio-asc', 'precio-desc', 'anio-desc', 'km-asc'];
      if (ordenes.indexOf(estado.orden) === -1) { estado.orden = 'relevancia'; }
      ctrls.orden.value = estado.orden;
    }

    function leerControles() {
      estado.marca = ctrls.marca.value;
      estado.tipo = ctrls.tipo.value;
      estado.combustible = ctrls.combustible.value;
      estado.cambio = ctrls.cambio.value;
      estado.precioMax = ctrls.precioMax.value;
      estado.texto = ctrls.texto.value.trim();
      estado.orden = ctrls.orden.value;
    }

    function contarActivos() {
      return ['marca', 'tipo', 'combustible', 'cambio', 'precioMax', 'texto'].filter(function (k) {
        return String(estado[k] || '').trim() !== '';
      }).length;
    }

    function pintar() {
      var filtrados = L.filtrarVehiculos(D.vehiculos, estado);
      var ordenados = L.ordenarVehiculos(filtrados, estado.orden);
      var n = ordenados.length;
      var activos = contarActivos();

      lista.innerHTML = ordenados.map(fichaHTML).join('');
      lista.hidden = n === 0;
      vacio.hidden = n !== 0;

      contador.innerHTML = (n === 1 ? '1 vehículo encontrado' : n + ' vehículos encontrados') +
        '<span>' + (activos ? 'Filtros activos: ' + activos + ' · ' + D.vehiculos.length + ' vehículos en stock' : 'Mostrando todo el stock disponible') + '</span>';

      if (resumenFiltros) {
        var abierto = panelFiltros && panelFiltros.classList.contains('filtros--abierto');
        resumenFiltros.textContent = activos ? activos + (activos === 1 ? ' activo' : ' activos') + (abierto ? ' · ocultar' : ' · mostrar') : (abierto ? 'Ocultar' : 'Mostrar');
      }

      var consulta = L.construirConsulta(estado);
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + (consulta ? '?' + consulta : ''));
      }
    }

    function aplicarDesdeControles() {
      leerControles();
      pintar();
    }

    function limpiar() {
      estado = L.filtrosVacios();
      sincronizarControles();
      pintar();
    }

    if (form) {
      form.addEventListener('submit', function (e) { e.preventDefault(); aplicarDesdeControles(); });
      form.addEventListener('input', aplicarDesdeControles);
      form.addEventListener('change', aplicarDesdeControles);
      form.addEventListener('reset', function () {
        window.setTimeout(function () { estado = L.filtrosVacios(); sincronizarControles(); pintar(); }, 0);
      });
    }
    if (ctrls.orden) { ctrls.orden.addEventListener('change', aplicarDesdeControles); }

    $$('[data-accion="limpiar"]').forEach(function (boton) {
      boton.addEventListener('click', function () {
        limpiar();
        if (ctrls.texto) { ctrls.texto.focus(); }
      });
    });

    if (btnFiltros && panelFiltros) {
      btnFiltros.addEventListener('click', function () {
        var abierto = panelFiltros.classList.toggle('filtros--abierto');
        btnFiltros.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        pintar();
      });
    }

    sincronizarControles();
    pintar();
  }

  /* ------------------------------------------------------------------ *
   * Ficha de vehículo (?id=...) y vehículos similares
   * ------------------------------------------------------------------ */
  function initCoche() {
    var pagina = $('#pagina-coche');
    if (!pagina) { return; }

    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    var vehiculo = D.vehiculos.filter(function (v) { return v.id === id; })[0];
    var contenido = $('#coche-contenido');
    var noEncontrado = $('#coche-no-encontrado');

    if (!vehiculo) {
      if (contenido) { contenido.hidden = true; }
      var h1Contenido = contenido ? contenido.querySelector('h1') : null;
      if (h1Contenido) {
        var h2Contenido = document.createElement('h2');
        h2Contenido.id = h1Contenido.id;
        h2Contenido.className = h1Contenido.className;
        h2Contenido.textContent = h1Contenido.textContent;
        h1Contenido.parentNode.replaceChild(h2Contenido, h1Contenido);
      }
      if (noEncontrado) { noEncontrado.hidden = false; }
      var tituloError = $('#titulo-no-encontrado');
      if (tituloError) {
        var h1Error = document.createElement('h1');
        h1Error.id = tituloError.id;
        h1Error.className = tituloError.className;
        h1Error.textContent = tituloError.textContent;
        tituloError.parentNode.replaceChild(h1Error, tituloError);
      }
      document.title = 'Vehículo no disponible · Elegance Auto (maqueta)';
      return;
    }

    var nombreCompleto = vehiculo.marca + ' ' + vehiculo.modelo;
    document.title = nombreCompleto + ' ' + vehiculo.version + ' · Elegance Auto (maqueta)';

    var miga = $('#miga-vehiculo');
    if (miga) { miga.textContent = nombreCompleto; }

    var titulo = $('#coche-titulo');
    if (titulo) {
      titulo.innerHTML = esc(nombreCompleto) + ' <span>' + esc(vehiculo.version) + '</span>';
    }

    var sub = $('#coche-sub');
    if (sub) {
      sub.innerHTML = '<span>Código ' + esc(vehiculo.id.toUpperCase()) + '</span>' +
        '<span>' + esc(vehiculo.tipo) + '</span>' +
        '<span>Etiqueta ambiental ' + esc(vehiculo.etiqueta) + '</span>' +
        '<span>' + esc(vehiculo.procedencia) + '</span>';
    }

    /* Galería: foto principal + dos recortes de detalle de la misma foto */
    var vistas = [
      { sufijo: '', pie: 'Vista principal' },
      { sufijo: '-d1', pie: 'Detalle frontal' },
      { sufijo: '-d2', pie: 'Detalle trasero' }
    ];
    var imgPrincipal = $('#galeria-principal');
    var piePrincipal = $('#galeria-pie');
    var miniaturas = $('#galeria-miniaturas');

    function rutaVista(i) { return raiz + 'assets/img/coches/' + vehiculo.id + vistas[i].sufijo + '.jpg'; }
    function altVista(i) { return 'Foto del ' + nombreCompleto + ' ' + vehiculo.version + ' · ' + vistas[i].pie.toLowerCase(); }

    if (imgPrincipal && miniaturas) {
      imgPrincipal.src = rutaVista(0);
      imgPrincipal.alt = altVista(0);
      if (piePrincipal) { piePrincipal.textContent = vistas[0].pie; }

      miniaturas.innerHTML = vistas.map(function (vista, i) {
        return '<li><button type="button" class="galeria__miniatura" data-indice="' + i + '" ' +
          'aria-pressed="' + (i === 0 ? 'true' : 'false') + '" ' +
          'aria-label="Ver ' + esc(vista.pie.toLowerCase()) + '">' +
          '<img src="' + rutaVista(i) + '" alt="" width="1120" height="700" loading="lazy"></button></li>';
      }).join('');

      miniaturas.addEventListener('click', function (e) {
        var boton = e.target.closest ? e.target.closest('.galeria__miniatura') : null;
        if (!boton) { return; }
        var indice = Number(boton.getAttribute('data-indice'));
        if (!vistas[indice]) { return; }
        imgPrincipal.src = rutaVista(indice);
        imgPrincipal.alt = altVista(indice);
        if (piePrincipal) { piePrincipal.textContent = vistas[indice].pie; }
        $$('.galeria__miniatura', miniaturas).forEach(function (b) {
          b.setAttribute('aria-pressed', b === boton ? 'true' : 'false');
        });
      });
    }

    /* Precio y CTA de contacto */
    var precioEl = $('#compra-precio');
    if (precioEl) { precioEl.textContent = euros(vehiculo.precio); }

    $$('[data-cta-contacto]').forEach(function (enlace) {
      enlace.href = raiz + 'index.html?vehiculo=' + encodeURIComponent(vehiculo.id) + '#contacto';
    });

    /* Descripción y datos clave */
    var descripcion = $('#coche-descripcion');
    if (descripcion) { descripcion.textContent = vehiculo.descripcion; }

    var datosClave = $('#datos-clave');
    if (datosClave) {
      var datos = [
        ['Año', String(vehiculo.anio)],
        ['Kilómetros', L.formatearKm(vehiculo.km)],
        ['Combustible', vehiculo.combustible],
        ['Cambio', vehiculo.cambio],
        ['Potencia', vehiculo.potencia + ' CV'],
        ['Etiqueta', vehiculo.etiqueta],
        ['Plazas', String(vehiculo.plazas)],
        ['Color', vehiculo.color]
      ];
      datosClave.innerHTML = datos.map(function (d) {
        return '<div class="dato"><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>';
      }).join('');
    }

    var equipamiento = $('#equipamiento');
    if (equipamiento) {
      equipamiento.innerHTML = vehiculo.equipamiento.map(function (item) {
        return '<li>' + esc(item) + '</li>';
      }).join('');
    }

    var garantia = $('#garantia-meses');
    if (garantia) { garantia.textContent = String(vehiculo.garantiaMeses); }

    $$('[data-vehiculo-nombre]').forEach(function (nodo) {
      nodo.textContent = nombreCompleto + ' ' + vehiculo.version;
    });

    /* Vehículos similares */
    var similares = $('#lista-relacionados');
    if (similares) {
      var listaSimilares = L.vehiculosSimilares(D.vehiculos, vehiculo, 3);
      similares.innerHTML = listaSimilares.map(fichaHTML).join('');
    }
  }

  /* ------------------------------------------------------------------ *
   * Formularios: utilidades de validación accesible
   * ------------------------------------------------------------------ */
  function limpiarErrores(form) {
    $$('.campo--error', form).forEach(function (c) { c.classList.remove('campo--error'); });
    $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    $$('.campo__error', form).forEach(function (el) { el.textContent = ''; });
    var resumen = $('.resumen-errores', form);
    if (resumen) {
      resumen.classList.remove('resumen-errores--visible');
      resumen.textContent = '';
    }
  }

  function marcarErrores(form, errores) {
    var primero = null;
    var total = 0;
    Object.keys(errores).forEach(function (nombre) {
      var campo = form.elements[nombre];
      if (!campo) { return; }
      var contenedor = campo.closest ? (campo.closest('[data-campo]') || campo.closest('.campo')) : null;
      if (contenedor) { contenedor.classList.add('campo--error'); }
      if (campo.setAttribute) { campo.setAttribute('aria-invalid', 'true'); }
      var error = document.getElementById('err-' + nombre);
      if (error) { error.textContent = errores[nombre]; }
      if (!primero) { primero = campo; }
      total += 1;
    });
    var resumen = $('.resumen-errores', form);
    if (resumen) {
      resumen.textContent = total === 1
        ? 'Hay un campo por revisar. Corrige el que aparece marcado.'
        : 'Hay ' + total + ' campos por revisar. Corrige los que aparecen marcados.';
      resumen.classList.add('resumen-errores--visible');
    }
    if (primero && primero.focus) { primero.focus(); }
  }

  function datosFormulario(form) {
    var datos = {};
    var nombres = ['marca', 'modelo', 'version', 'anio', 'km', 'combustible', 'cambio', 'estado',
      'nombre', 'telefono', 'email', 'mensaje', 'motivo', 'vehiculo'];
    nombres.forEach(function (nombre) {
      var campo = form.elements[nombre];
      if (campo) { datos[nombre] = String(campo.value || '').trim(); }
    });
    var privacidad = form.elements['privacidad'];
    datos.privacidad = !!(privacidad && privacidad.checked);
    return datos;
  }

  function initTasacion() {
    var form = $('#form-tasacion');
    if (!form) { return; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      limpiarErrores(form);
      var datos = datosFormulario(form);
      var resultado = L.validarTasacion(datos, new Date().getFullYear());
      if (!resultado.valido) { marcarErrores(form, resultado.errores); return; }

      var referencia = 'TZ-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      var resumen = $('#exito-tasacion-resumen');
      if (resumen) {
        resumen.innerHTML = 'Hemos recibido la solicitud de tasación de tu <strong>' + esc(datos.marca + ' ' + datos.modelo) + '</strong> (' +
          esc(datos.anio) + ', ' + L.formatearKm(Number(datos.km)) + '). Referencia <strong>' + esc(referencia) + '</strong>.';
      }
      var nombre = $('#exito-tasacion-nombre');
      if (nombre) { nombre.textContent = datos.nombre; }
      form.hidden = true;
      var exito = $('#exito-tasacion');
      if (exito) { exito.hidden = false; exito.focus(); }
    });

    var btnOtra = $('#btn-otra-tasacion');
    if (btnOtra) {
      btnOtra.addEventListener('click', function () {
        form.reset();
        limpiarErrores(form);
        var exito = $('#exito-tasacion');
        if (exito) { exito.hidden = true; }
        form.hidden = false;
        if (form.elements['marca']) { form.elements['marca'].focus(); }
      });
    }
  }

  function initContacto() {
    var form = $('#form-contacto');
    if (!form) { return; }

    /* Si llegamos desde una ficha (?vehiculo=mv-00X), precargamos la consulta */
    var params = new URLSearchParams(window.location.search);
    var idVehiculo = params.get('vehiculo');
    if (idVehiculo) {
      var v = D.vehiculos.filter(function (x) { return x.id === idVehiculo; })[0];
      if (v) {
        if (form.elements['motivo']) { form.elements['motivo'].value = 'Comprar un vehículo'; }
        if (form.elements['mensaje'] && !form.elements['mensaje'].value) {
          form.elements['mensaje'].value = 'Hola, me interesa el ' + v.marca + ' ' + v.modelo + ' ' + v.version +
            ' (ref. ' + v.id.toUpperCase() + ', ' + euros(v.precio) + '). ¿Podéis darme más información y concertar una visita?';
        }
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      limpiarErrores(form);
      var datos = datosFormulario(form);
      var resultado = L.validarContacto(datos);
      if (!resultado.valido) { marcarErrores(form, resultado.errores); return; }

      var referencia = 'CT-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      var resumen = $('#exito-contacto-resumen');
      if (resumen) {
        resumen.innerHTML = 'Gracias, <strong>' + esc(datos.nombre) + '</strong>. Tu consulta sobre «' + esc(datos.motivo) +
          '» ha quedado registrada con la referencia <strong>' + esc(referencia) + '</strong>. Te responderemos en el correo ' +
          esc(datos.email) + ' en un plazo máximo de 24 horas laborables.';
      }
      form.hidden = true;
      var exito = $('#exito-contacto');
      if (exito) { exito.hidden = false; exito.focus(); }
    });

    var btnOtro = $('#btn-otro-mensaje');
    if (btnOtro) {
      btnOtro.addEventListener('click', function () {
        form.reset();
        limpiarErrores(form);
        var exito = $('#exito-contacto');
        if (exito) { exito.hidden = true; }
        form.hidden = false;
        if (form.elements['nombre']) { form.elements['nombre'].focus(); }
      });
    }
  }

  /* ------------------------------------------------------------------ */
  function iniciar() {
    initGlobal();
    initInicio();
    initCatalogo();
    initCoche();
    initTasacion();
    initContacto();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
