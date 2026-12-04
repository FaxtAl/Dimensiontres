/* navidad.js - Tema blanco (mismo blanco que Invid) con detalles en el azul de DimensionTres. Sin decoración.
   Pone la clase "nv-activa" en <html>; los colores están en navidad-colores.css y navidad.css.
   Además cambia los colores escritos en línea (style="...") que trae el HTML o agrega el JavaScript.
   Se apaga sola desde el 7 de enero de 2027. Para probar: ?navidad=1 (forzar) o ?navidad=0 (apagar).
   Se carga en el <head> sin defer para poner la clase antes de pintar y evitar parpadeos. */
(function () {
  'use strict';

  var FIN = new Date(2027, 0, 7); // 7 de enero de 2027, 00:00 hora local
  var forzar = /[?&]navidad=([01])/.exec(location.search);
  var activa = forzar ? forzar[1] === '1' : new Date() < FIN;
  if (!activa) return;

  document.documentElement.classList.add('nv-activa');

  /* ---------- Colores puestos en línea (style="...") ----------
     Misma regla que navidad-colores.css: fondos oscuros -> blanco, texto claro -> oscuro, azules -> #0070d1. */
  function rgbAHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2, d = mx - mn;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function hslARgb(h, s, l) {
    h /= 360;
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    function f(t) {
      t = (t + 1) % 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 0.5) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(function (v) { return Math.round(v * 255); });
  }
  // modo: 'texto', 'sombra' o 'fondo'. Devuelve [r,g,b], [r,g,b,factorDeAlfa,alfaMaximo] o null (sin cambio).
  function mapearColor(r, g, b, a, modo) {
    var hsl = rgbAHsl(r, g, b), h = hsl[0], s = hsl[1], l = hsl[2];
    var AZUL = [0, 112, 209], SOMBRA = [16, 24, 40];
    if (s > 0.25 && h >= 170 && h <= 275) {
      if (modo === 'texto') {
        if (l >= 0.7 && s < 0.5) return hslARgb(220, 0.1, 0.3);
        return l >= 0.25 ? AZUL : [33, 37, 41];
      }
      if (modo === 'sombra') return l >= 0.3 ? AZUL : SOMBRA;
      if (l >= 0.3) return AZUL;
      return l < 0.07 ? [248, 249, 250] : [255, 255, 255];
    }
    if (s <= 0.14 || l < 0.1 || l > 0.9) {
      if (modo === 'sombra') return l === 0 ? [16, 24, 40, 0.5, 1] : null;
      if (modo === 'texto') return l >= 0.4 ? hslARgb(220, 0.1, 0.12 + (1 - l) * 0.55) : null;
      if (l >= 0.9) return a < 1 && s <= 0.14 ? [0, 0, 0, 0.5, 0.08] : null;
      if (l === 0 && a < 1) return null;
      if (l < 0.07) return [248, 249, 250];
      if (l < 0.3) return [255, 255, 255];
      if (l < 0.6) return [233, 236, 239];
      return null;
    }
    if (modo === 'texto' && l >= 0.5) return hslARgb(h, Math.min(s, 0.7), 0.26);
    return null;
  }
  var RE_RGB = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/g;
  function recolorearEstilo(el) {
    var st = el.style;
    if (!st || !st.length) return;
    for (var i = 0; i < st.length; i++) {
      var prop = st[i];
      if (prop === 'color' && (el.classList.contains('nv-sobre-acento') || el.classList.contains('nv-azul-tenue'))) continue; // color puesto a propósito
      var val = st.getPropertyValue(prop);
      if (val.indexOf('rgb') < 0) continue;
      var modo = (prop === 'color' || prop === '-webkit-text-fill-color') ? 'texto' : (/shadow$/.test(prop) ? 'sombra' : 'fondo');
      var nuevo = val.replace(RE_RGB, function (m, r, g, b, a) {
        var alfa = a === undefined ? 1 : parseFloat(a);
        // Brillos de color en degradados radiales (decoración del diseño oscuro): transparentes
        if (modo === 'fondo' && alfa < 0.5 && val.indexOf('radial-gradient') >= 0 && rgbAHsl(+r, +g, +b)[1] > 0.25) return 'transparent';
        var c = mapearColor(+r, +g, +b, alfa, modo);
        if (!c) return m;
        if (c.length === 4) {
          alfa = Math.min(alfa * c[3], c[4]);
          return 'rgba(' + c.slice(0, 3).join(', ') + ', ' + alfa.toFixed(3) + ')';
        }
        return a === undefined ? 'rgb(' + c.join(', ') + ')' : 'rgba(' + c.join(', ') + ', ' + a + ')';
      });
      if (nuevo !== val) st.setProperty(prop, nuevo, st.getPropertyPriority(prop));
    }
  }
  function recolorearDentro(raiz) {
    if (raiz.nodeType !== 1) return;
    if (raiz.hasAttribute('style')) recolorearEstilo(raiz);
    var lista = raiz.querySelectorAll('[style]');
    for (var i = 0; i < lista.length; i++) recolorearEstilo(lista[i]);
  }
  /* ---------- Letra blanca sobre fondo azul ----------
     El cambio de colores oscurece el texto blanco; donde el fondo quedó azul fuerte (cintas, botones),
     se marca con la clase "nv-sobre-acento" y se le pone letra blanca. */
  function esAcento(r, g, b) {
    var hsl = rgbAHsl(r, g, b);
    return hsl[0] >= 190 && hsl[0] <= 235 && hsl[1] > 0.6 && hsl[2] > 0.25 && hsl[2] < 0.6;
  }
  // Fondo propio del elemento: 'acento', 'otro' (fondo opaco de otro color) o null (transparente)
  function fondoPropio(el) {
    var s = getComputedStyle(el);
    // El degradado se pinta encima del color de fondo: se mira primero
    if (s.backgroundImage.indexOf('gradient') >= 0) {
      var c = s.backgroundImage.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (c && (c[4] === undefined || parseFloat(c[4]) > 0.6)) return esAcento(+c[1], +c[2], +c[3]) ? 'acento' : 'otro';
    }
    var m = s.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
    if (m && (m[4] === undefined || parseFloat(m[4]) > 0.6)) return esAcento(+m[1], +m[2], +m[3]) ? 'acento' : 'otro';
    return null;
  }
  function tieneTexto(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.textContent.trim()) return true;
    }
    return false;
  }
  // Marca el texto cuyo fondo más cercano es azul fuerte (no el que está sobre una tarjeta blanca dentro de algo azul)
  function marcarSobreAcento() {
    var cache = new Map();
    function fondoDe(el) {
      if (cache.has(el)) return cache.get(el);
      var f = el === document.body || !el.parentElement ? 'otro' : (fondoPropio(el) || fondoDe(el.parentElement));
      cache.set(el, f);
      return f;
    }
    var todos = document.body.getElementsByTagName('*');
    for (var i = 0; i < todos.length; i++) {
      var el = todos[i];
      if (el instanceof SVGElement) continue;
      var texto = tieneTexto(el);
      var acento = texto && fondoDe(el) === 'acento';
      // Azul sobre un fondo celeste clarito: se oscurece un poco para que se lea mejor
      var tenue = !acento && texto &&
        (el.classList.contains('nv-azul-tenue') || getComputedStyle(el).color === 'rgb(0, 112, 209)') &&
        fondoCeleste(el);
      if (acento !== el.classList.contains('nv-sobre-acento')) {
        el.classList.toggle('nv-sobre-acento', acento);
        // En línea con !important para ganarle a cualquier estilo de la página
        if (acento) el.style.setProperty('color', '#fff', 'important');
        else if (!tenue) el.style.removeProperty('color');
      }
      if (tenue !== el.classList.contains('nv-azul-tenue')) {
        el.classList.toggle('nv-azul-tenue', tenue);
        if (tenue) el.style.setProperty('color', '#005bb0', 'important');
        else if (!acento) el.style.removeProperty('color');
      }
    }
  }
  // ¿El fondo visible detrás del elemento es un celeste suave (azul semitransparente o muy claro)?
  function fondoCeleste(el) {
    for (var x = el; x && x !== document.documentElement; x = x.parentElement) {
      var m = getComputedStyle(x).backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
      if (!m) continue;
      var a = m[4] === undefined ? 1 : parseFloat(m[4]);
      if (a < 0.02) continue;
      var hsl = rgbAHsl(+m[1], +m[2], +m[3]);
      var azulado = hsl[0] >= 190 && hsl[0] <= 235 && hsl[1] > 0.4;
      if (azulado && (a < 0.6 || hsl[2] > 0.8)) return true;
      if (a >= 0.6) return false;
    }
    return false;
  }
  var esperaAcento;
  function marcarLuego() {
    clearTimeout(esperaAcento);
    esperaAcento = setTimeout(marcarSobreAcento, 250);
  }

  function vigilarEstilos() {
    recolorearDentro(document.documentElement);
    marcarSobreAcento();
    window.addEventListener('load', marcarLuego);
    if (!window.MutationObserver) return;
    new MutationObserver(function (cambios) {
      var hayCambio = false;
      cambios.forEach(function (c) {
        if (c.type === 'attributes') {
          if (c.attributeName === 'style') { recolorearEstilo(c.target); hayCambio = true; }
          // Un cambio de clase (botón activo, etc.) puede cambiar el fondo; la clase propia no cuenta
          else if (c.target.classList.contains('nv-sobre-acento') !== (c.oldValue || '').indexOf('nv-sobre-acento') >= 0 ||
                   c.target.classList.contains('nv-azul-tenue') !== (c.oldValue || '').indexOf('nv-azul-tenue') >= 0) return;
          else hayCambio = true;
        } else {
          c.addedNodes.forEach(recolorearDentro);
          hayCambio = true;
        }
      });
      if (hayCambio) marcarLuego();
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['style', 'class'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', vigilarEstilos);
  } else {
    vigilarEstilos();
  }
})();
