/* Elegance Auto · versión final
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
  function enlaceWhatsapp(texto) {
    var base = (D.sede && D.sede.whatsappEnlace) || 'https://wa.me/34610205157';
    return base + (texto ? '?text=' + encodeURIComponent(texto) : '');
  }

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
  function etiquetaCorta(v) {
    if (!v.etiqueta) { return ''; }
    return /^sin/i.test(v.etiqueta) ? v.etiqueta : 'Etiqueta ' + v.etiqueta;
  }

  function fichaHTML(v) {
    var nombre = v.marca + ' ' + v.modelo;
    var alt = nombre + ' ' + v.version + ' (' + v.anio + ') · foto del anuncio';
    var portada = (v.fotos && v.fotos.length) ? v.fotos[0].archivo : v.id + '.jpg';
    var vendido = v.estado === 'vendido';
    var subtipo = [v.tipo, etiquetaCorta(v)].filter(Boolean).join(' · ');
    return `
      <li>
        <article class="ficha">
          <a class="ficha__enlace" href="${raiz}coche.html?id=${encodeURIComponent(v.id)}"
             aria-label="${esc(nombre + ' ' + v.version + ', ' + euros(v.precio) + (vendido ? ', vendido' : ', disponible') + '. Ver ficha del vehículo')}">
            <div class="ficha__media">
              <img src="${raiz}assets/img/coches/${portada}" alt="${esc(alt)}" loading="lazy" decoding="async" width="1024" height="768">
              ${vendido ? '<span class="ficha__estado ficha__estado--vendido">Vendido</span>' : '<span class="ficha__estado ficha__estado--disponible">Disponible</span>'}
            </div>
            <div class="ficha__cuerpo">
              <p class="ficha__tipo">${esc(subtipo)}</p>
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
      var seleccion = (D.destacados && D.destacados.length) ? D.destacados : D.vehiculos;
      var destacados = seleccion.slice()
        .sort(function (a, b) {
          var ea = a.estado === 'vendido' ? 1 : 0;
          var eb = b.estado === 'vendido' ? 1 : 0;
          if (ea !== eb) { return ea - eb; }
          return b.precio - a.precio;
        })
        .slice(0, 6);
      contenedor.innerHTML = destacados.map(fichaHTML).join('');
    }

    var form = $('#buscador-rapido');
    if (form) {
      var selMarca = $('#b-marca');
      var selTipo = $('#b-tipo');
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
        '<span>' + (activos ? 'Filtros activos: ' + activos + ' · ' + D.vehiculos.length + ' vehículos en catálogo' : 'Mostrando los ' + D.vehiculos.length + ' vehículos del catálogo') + '</span>';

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
      document.title = 'Vehículo no disponible · Elegance Auto';
      return;
    }

    var nombreCompleto = vehiculo.marca + ' ' + vehiculo.modelo;
    document.title = nombreCompleto + ' ' + vehiculo.version + ' · Elegance Auto';

    var miga = $('#miga-vehiculo');
    if (miga) { miga.textContent = nombreCompleto; }

    var titulo = $('#coche-titulo');
    if (titulo) {
      titulo.innerHTML = esc(nombreCompleto) + ' <span>' + esc(vehiculo.version) + '</span>';
    }

    var esVendido = vehiculo.estado === 'vendido';
    $$('[data-badge-estado]').forEach(function (nodo) {
      nodo.textContent = esVendido ? 'Vendido' : 'Disponible';
      nodo.classList.toggle('badge-vendido--disponible', !esVendido);
      nodo.hidden = false;
    });
    var notaCompra = $('#compra-nota');
    if (notaCompra) {
      notaCompra.textContent = esVendido
        ? 'Este vehículo ya está vendido. Si buscas un coche parecido, consúltanos y te ayudamos a encontrarlo.'
        : 'Vehículo disponible. Puedes verlo con visita concertada en Valencia (46009); te atendemos por teléfono o WhatsApp.';
    }

    var sub = $('#coche-sub');
    if (sub) {
      sub.innerHTML = [vehiculo.tipo, etiquetaCorta(vehiculo), 'Año ' + vehiculo.anio, 'Ref. ' + vehiculo.id.toUpperCase()]
        .filter(Boolean)
        .map(function (texto) { return '<span>' + esc(texto) + '</span>'; })
        .join('');
    }

    /* Galería: fotos reales del anuncio del vehículo */
    var fotos = (vehiculo.fotos && vehiculo.fotos.length)
      ? vehiculo.fotos
      : [{ archivo: vehiculo.id + '.jpg', pie: 'Vista principal' }];
    var imgPrincipal = $('#galeria-principal');
    var piePrincipal = $('#galeria-pie');
    var miniaturas = $('#galeria-miniaturas');

    function rutaVista(i) { return raiz + 'assets/img/coches/' + fotos[i].archivo; }
    function altVista(i) { return 'Foto del ' + nombreCompleto + ' ' + vehiculo.version + ' · ' + fotos[i].pie.toLowerCase(); }

    if (imgPrincipal && miniaturas) {
      imgPrincipal.src = rutaVista(0);
      imgPrincipal.alt = altVista(0);
      if (piePrincipal) { piePrincipal.textContent = fotos[0].pie; }

      miniaturas.innerHTML = fotos.map(function (foto, i) {
        return '<li><button type="button" class="galeria__miniatura" data-indice="' + i + '" ' +
          'aria-pressed="' + (i === 0 ? 'true' : 'false') + '" ' +
          'aria-label="Ver ' + esc(foto.pie.toLowerCase()) + '">' +
          '<img src="' + rutaVista(i) + '" alt="" width="1024" height="768" loading="lazy"></button></li>';
      }).join('');

      miniaturas.addEventListener('click', function (e) {
        var boton = e.target.closest ? e.target.closest('.galeria__miniatura') : null;
        if (!boton) { return; }
        var indice = Number(boton.getAttribute('data-indice'));
        if (!fotos[indice]) { return; }
        imgPrincipal.src = rutaVista(indice);
        imgPrincipal.alt = altVista(indice);
        if (piePrincipal) { piePrincipal.textContent = fotos[indice].pie; }
        $$('.galeria__miniatura', miniaturas).forEach(function (b) {
          b.setAttribute('aria-pressed', b === boton ? 'true' : 'false');
        });
      });
    }

    /* Precio y CTA de captación */
    var precioEl = $('#compra-precio');
    if (precioEl) { precioEl.textContent = euros(vehiculo.precio); }

    var mensaje = esVendido
      ? 'Hola, he visto el ' + nombreCompleto + ' ' + vehiculo.version + ' que ya habéis vendido. Busco un coche parecido, ¿me podéis ayudar?'
      : 'Hola, me interesa el ' + nombreCompleto + ' ' + vehiculo.version +
        ' (ref. ' + vehiculo.id.toUpperCase() + ', ' + euros(vehiculo.precio) + '). ¿Puedes darme más información?';
    var textoCta = esVendido ? '¿Buscas un coche así? Consúltanos' : 'Solicitar información';
    $$('[data-cta-whatsapp]').forEach(function (enlace) {
      enlace.href = enlaceWhatsapp(mensaje);
      enlace.textContent = textoCta;
    });
    $$('[data-cta-contacto]').forEach(function (enlace) {
      enlace.href = raiz + 'index.html?vehiculo=' + encodeURIComponent(vehiculo.id) + '#contacto';
    });

    /* Descripción, datos clave, revisión y equipamiento */
    var descripcion = $('#coche-descripcion');
    if (descripcion) { descripcion.textContent = vehiculo.descripcion; }

    var datosClave = $('#datos-clave');
    if (datosClave) {
      var datos = [
        ['Año', String(vehiculo.anio)],
        ['Kilómetros', L.formatearKm(vehiculo.km)],
        ['Combustible', vehiculo.combustible],
        ['Cambio', vehiculo.cambio],
        ['Potencia', vehiculo.potencia ? vehiculo.potencia + ' CV' : ''],
        ['Etiqueta', vehiculo.etiqueta && !/^sin/i.test(vehiculo.etiqueta) ? vehiculo.etiqueta : (vehiculo.etiqueta || '')],
        ['ITV', vehiculo.itv],
        ['Plazas', vehiculo.plazas ? String(vehiculo.plazas) : ''],
        ['Puertas', vehiculo.puertas ? String(vehiculo.puertas) : ''],
        ['Versión', vehiculo.version]
      ];
      datosClave.innerHTML = datos
        .filter(function (d) { return String(d[1] || '').trim() !== ''; })
        .map(function (d) {
          return '<div class="dato"><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>';
        }).join('');
    }

    var revision = $('#revision-lista');
    if (revision) {
      revision.innerHTML = (vehiculo.revision || []).map(function (item) {
        return '<li>' + esc(item) + '</li>';
      }).join('');
    }

    var equipamiento = $('#equipamiento');
    if (equipamiento) {
      equipamiento.innerHTML = vehiculo.equipamiento.map(function (item) {
        return '<li>' + esc(item) + '</li>';
      }).join('');
    }

    var listaCompra = $('#compra-lista');
    if (listaCompra) {
      var puntos = [];
      if (vehiculo.itv) { puntos.push('ITV: ' + vehiculo.itv); }
      if (vehiculo.etiqueta && !/^sin/i.test(vehiculo.etiqueta)) { puntos.push('Etiqueta ambiental ' + vehiculo.etiqueta); }
      puntos.push('Gestión documental y cambio de titular: ' + euros(D.sede.gestionDocumental));
      puntos.push('Visitas concertadas · Valencia, ' + D.sede.cp);
      listaCompra.innerHTML = puntos.map(function (p) {
        return '<li>' + esc(p) + '</li>';
      }).join('');
    }

    $$('[data-vehiculo-nombre]').forEach(function (nodo) {
      nodo.textContent = nombreCompleto + ' ' + vehiculo.version;
    });

    /* Otros vehículos del catálogo */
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
        resumen.innerHTML = 'Datos de tu <strong>' + esc(datos.marca + ' ' + datos.modelo) + '</strong> (' +
          esc(datos.anio) + ', ' + L.formatearKm(Number(datos.km)) + ') comprobados. Referencia <strong>' + esc(referencia) + '</strong>.';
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
        if (form.elements['motivo']) { form.elements['motivo'].value = 'Buscar un coche'; }
        if (form.elements['mensaje'] && !form.elements['mensaje'].value) {
          form.elements['mensaje'].value = 'Hola, he visto el ' + v.marca + ' ' + v.modelo + ' ' + v.version +
            (v.estado === 'vendido'
              ? ' que ya está vendido. Busco un coche parecido, ¿me podéis ayudar?'
              : ' que está disponible. ¿Puedes darme más información?');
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
          '» está lista, con la referencia <strong>' + esc(referencia) + '</strong>.';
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

  /* ------------------------------------------------------------------ *
   * Opiniones de clientes: slider de 4 tarjetas con flechas
   * ------------------------------------------------------------------ */
  function initResenas() {
    var ventana = $('#resenas-ventana');
    if (!ventana) { return; }
    var prev = $('#resenas-prev');
    var next = $('#resenas-next');
    var items = $$('.resenas > li', ventana);

    function paso() {
      if (!items.length) { return ventana.clientWidth; }
      var r1 = items[0].getBoundingClientRect();
      var r2 = items[1] ? items[1].getBoundingClientRect() : null;
      var gap = r2 ? (r2.left - r1.right) : 0;
      return r1.width + gap;
    }
    function visibles() {
      if (!items.length) { return 1; }
      var p = paso();
      var ancho = items[0].getBoundingClientRect().width;
      return Math.max(1, Math.round((ventana.clientWidth + (p - ancho)) / p));
    }
    function actualizar() {
      var p = paso();
      var n = items.length;
      var inicio = Math.min(n, Math.round(ventana.scrollLeft / p) + 1);
      var fin = Math.min(n, inicio + Math.min(visibles(), n) - 1);
      if (prev) { prev.disabled = ventana.scrollLeft <= 2; }
      if (next) { next.disabled = ventana.scrollLeft + ventana.clientWidth >= ventana.scrollWidth - 2; }
    }
    function mover(dir) {
      ventana.scrollBy({ left: dir * ventana.clientWidth, behavior: 'smooth' });
    }

    if (prev) { prev.addEventListener('click', function () { mover(-1); }); }
    if (next) { next.addEventListener('click', function () { mover(1); }); }
    var temporizador = null;
    ventana.addEventListener('scroll', function () {
      window.clearTimeout(temporizador);
      temporizador = window.setTimeout(actualizar, 80);
    });
    window.addEventListener('resize', actualizar);
    actualizar();
  }

  /* ------------------------------------------------------------------ */
  function iniciar() {
    initGlobal();
    initInicio();
    initResenas();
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
