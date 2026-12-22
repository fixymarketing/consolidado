/* Fixy — de dónde vino la visita.
   El formulario de contacto manda la campaña (utm_*) y el clic del anuncio (gclid, fbclid) sólo si están en la
   dirección de la página donde se completa. Quien entra por un anuncio y pasa a otra página los perdía.
   Acá se guardan al llegar y se agregan al formulario con su función pública setMeta, en el mismo formato que usa él.
   No lee ni guarda datos personales y no envía nada a otro lado. */
(function origenDeLaVisita() {
  'use strict';

  var CLAVE = 'fixy_origen';
  var DIAS = 90;
  var CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];

  function deLaDireccion() {
    var q = new URLSearchParams(window.location.search);
    var datos = {};
    CAMPOS.forEach(function (c) {
      var v = (q.get(c) || '').trim();
      if (v && v.length <= 500) datos[c] = v;
    });
    return Object.keys(datos).length ? datos : null;
  }

  function guardado() {
    try {
      var g = JSON.parse(window.localStorage.getItem(CLAVE) || 'null');
      if (g && g.datos && Date.now() - g.fecha < DIAS * 864e5) return g.datos;
      window.localStorage.removeItem(CLAVE);
    } catch (e) { /* sin almacenamiento: todo sigue como antes */ }
    return null;
  }

  var actual = deLaDireccion();
  if (actual) {
    /* Una llegada nueva reemplaza a la anterior entera: no se mezclan dos campañas. El formulario ya la toma de la dirección. */
    try { window.localStorage.setItem(CLAVE, JSON.stringify({ fecha: Date.now(), datos: actual })); } catch (e) { /* idem */ }
    return;
  }

  var form = window.amo_forms_params;
  var datos = form && typeof form.setMeta === 'function' && guardado();
  if (!datos) return;

  form.setMeta({
    lead: {
      custom_fields_values: CAMPOS.filter(function (c) { return typeof datos[c] === 'string'; }).map(function (c) {
        return { field_code: c.toUpperCase(), values: [{ value: datos[c] }] };
      })
    }
  });
}());
