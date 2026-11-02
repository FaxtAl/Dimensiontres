/* playstation.js - Fondo animado con ondas y símbolos △ ○ ✕ □, insignia de plataforma (PS5/PS4) en las tarjetas.
   No toca el carrito ni los pagos. Se desactiva solo si el visitante pide menos movimiento. */
(function () {
  'use strict';

  var sinMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var equipoLento = (navigator.hardwareConcurrency || 8) <= 4;
  var esCelular = window.innerWidth < 768;

  var SIMBOLOS = {
    triangulo: '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"><path d="M50 12 90 82H10Z"/></svg>',
    circulo:   '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7"><circle cx="50" cy="50" r="38"/></svg>',
    equis:     '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"><path d="M18 18 82 82M82 18 18 82"/></svg>',
    cuadrado:  '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"><rect x="15" y="15" width="70" height="70" rx="4"/></svg>'
  };
  var ONDA = '<svg viewBox="0 0 1200 200" preserveAspectRatio="none"><path fill="none" stroke="#4da3ff" stroke-width="1.6" d="' +
    'M0 120 C150 60 300 180 450 120 S750 60 900 120 1050 180 1200 120 ' + '"/>' +
    '<path fill="rgba(0,112,209,.10)" d="M0 120 C150 60 300 180 450 120 S750 60 900 120 1050 180 1200 120 V200 H0Z"/></svg>';

  function crearFondo() {
    if (document.querySelector('.ps-fondo')) return;
    var fondo = document.createElement('div');
    fondo.className = 'ps-fondo';
    fondo.setAttribute('aria-hidden', 'true');

    if (!equipoLento) {
      ['ps-ondas-1', 'ps-ondas-2'].forEach(function (clase) {
        var onda = document.createElement('div');
        onda.className = 'ps-ondas ' + clase;
        onda.innerHTML = ONDA + ONDA;
        onda.firstChild.style.cssText = 'position:absolute;left:0;top:0;width:50%;height:100%';
        onda.lastChild.style.cssText = 'position:absolute;left:50%;top:0;width:50%;height:100%';
        fondo.appendChild(onda);
      });
    }

    var cantidad = esCelular ? 4 : (equipoLento ? 4 : 8);
    var formas = ['triangulo', 'circulo', 'equis', 'cuadrado'];
    var puestos = [
      [6, 12, 64], [88, 8, 90], [14, 58, 80], [78, 48, 56],
      [48, 84, 96], [93, 82, 60], [30, 28, 48], [64, 18, 52]
    ];
    var simbolos = [];
    for (var i = 0; i < cantidad; i++) {
      var p = puestos[i];
      var caja = document.createElement('div');
      caja.className = 'ps-simbolo';
      caja.style.cssText = 'left:' + p[0] + '%;top:' + p[1] + '%;width:' + p[2] + 'px;height:' + p[2] + 'px;' +
        'animation-duration:' + (22 + i * 4) + 's;animation-delay:-' + (i * 3) + 's';
      var interior = document.createElement('div');
      interior.className = 'ps-simbolo-i';
      interior.style.cssText = 'width:100%;height:100%;--ps-vel:' + (i % 2 ? -0.12 : 0.08);
      interior.innerHTML = SIMBOLOS[formas[i % 4]];
      caja.appendChild(interior);
      fondo.appendChild(caja);
      simbolos.push(interior);
    }
    document.body.insertBefore(fondo, document.body.firstChild);

    if (!sinMovimiento && !equipoLento) {
      var pendiente = false;
      window.addEventListener('scroll', function () {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(function () {
          document.documentElement.style.setProperty('--ps-scroll', window.scrollY);
          pendiente = false;
        });
      }, { passive: true });
    }
  }

  /* Insignia PS5 / PS4 en las tarjetas que lo dicen en el nombre. */
  function marcarPlataforma(raiz) {
    var tarjetas = (raiz || document).querySelectorAll('.featured-card:not([data-ps])');
    Array.prototype.forEach.call(tarjetas, function (tarjeta) {
      var nombre = tarjeta.querySelector('.feat-name');
      var imagen = tarjeta.querySelector('.feat-img-wrap');
      if (!nombre || !imagen) return;
      tarjeta.setAttribute('data-ps', '1');
      var coincidencia = /\bPS\s?([45])\b/i.exec(nombre.textContent);
      if (!coincidencia) return;
      var insignia = document.createElement('span');
      insignia.className = 'ps-plataforma';
      insignia.textContent = 'PS' + coincidencia[1];
      imagen.appendChild(insignia);
    });
  }

  function iniciar() {
    crearFondo();
    marcarPlataforma();
    if ('MutationObserver' in window) {
      var espera = null;
      new MutationObserver(function () {
        clearTimeout(espera);
        espera = setTimeout(function () { marcarPlataforma(); }, 150);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
