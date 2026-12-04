/* navidad.js - Temática de Navidad: nieve, estrellas, luces en el menú, escena con árbol y muñeco de nieve
   en el inicio y paisaje nevado antes del pie en todas las páginas.
   Se apaga sola desde el 7 de enero de 2027. Para probar: ?navidad=1 (forzar) o ?navidad=0 (apagar).
   Se carga en el <head> sin defer para poner la clase antes de pintar y evitar parpadeos. */
(function () {
  'use strict';

  var FIN = new Date(2027, 0, 7); // 7 de enero de 2027, 00:00 hora local
  var forzar = /[?&]navidad=([01])/.exec(location.search);
  var activa = forzar ? forzar[1] === '1' : new Date() < FIN;
  if (!activa) return;

  document.documentElement.classList.add('nv-activa');

  var sinMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esCelular = window.innerWidth < 768;
  var uid = 0;

  /* ---------- Íconos chicos ---------- */
  var ICONOS = {
    estrella: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z"/></svg>',
    mando: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10a5 5 0 0 1 4.9 6l-.7 3.4a2.4 2.4 0 0 1-4.1 1.1L15 15.4H9l-2.1 2.1a2.4 2.4 0 0 1-4.1-1.1L2.1 13A5 5 0 0 1 7 7Z"/><path d="M7 10v3M5.5 11.5h3M15.5 11h.01M17.5 12.5h.01"/></svg>',
    teclado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>',
    auris: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2" y="14" width="5" height="7" rx="1.5"/><rect x="17" y="14" width="5" height="7" rx="1.5"/></svg>',
    disco: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3a9 9 0 0 1 9 9" stroke-linecap="round" opacity=".5"/></svg>',
    flecha: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    copo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5M3.5 10.5l3.6-1.2L6.4 5.6M20.5 13.5l-3.6 1.2.7 3.7M3.5 13.5l3.6 1.2-.7 3.7M20.5 10.5l-3.6-1.2.7-3.7"/></svg>'
  };

  /* ---------- Ilustraciones (SVG con degradados para dar volumen) ---------- */

  // Árbol de Navidad con estrella, bolas y lucecitas
  function svgArbol() {
    var i = 'nva' + (uid++);
    var bolas = [
      [86, 78, '#f5c76a'], [114, 86, '#e2453c'], [72, 128, '#4da3ff'], [104, 122, '#f5c76a'], [130, 134, '#e2453c'],
      [60, 176, '#f5c76a'], [92, 168, '#e2453c'], [122, 178, '#4da3ff'], [150, 182, '#f5c76a'], [82, 196, '#4da3ff']
    ];
    var luces = [
      [100, 56], [94, 96], [120, 104], [80, 110], [60, 150], [118, 150], [140, 160], [100, 146],
      [48, 194], [110, 196], [136, 200], [70, 188], [164, 196]
    ];
    var s = '<svg viewBox="0 0 200 250" class="nv-ilus nv-arbol" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + i + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9a62"/><stop offset="1" stop-color="#0f4a2c"/></linearGradient>' +
        '<linearGradient id="' + i + 's" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>' +
        '<linearGradient id="' + i + 'l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="' + i + 't" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4b2c"/><stop offset="1" stop-color="#3f2414"/></linearGradient>' +
        '<radialGradient id="' + i + 'e" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d8"/><stop offset=".5" stop-color="#f5c76a"/><stop offset="1" stop-color="#f5c76a" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="100" cy="240" rx="78" ry="8" fill="#000" opacity=".35"/>' +
      '<rect x="89" y="206" width="22" height="30" rx="3" fill="url(#' + i + 't)"/>';
    var capas = [
      'M100 30 Q116 58 144 92 Q100 104 56 92 Q84 58 100 30Z',
      'M100 66 Q124 106 160 144 Q100 158 40 144 Q76 106 100 66Z',
      'M100 104 Q132 154 176 200 Q100 218 24 200 Q68 154 100 104Z'
    ];
    capas.slice().reverse().forEach(function (d) {
      s += '<path d="' + d + '" fill="url(#' + i + 'v)"/><path d="' + d + '" fill="url(#' + i + 's)"/><path d="' + d + '" fill="url(#' + i + 'l)"/>';
    });
    // Nieve sobre las puntas de cada capa
    s += '<path d="M56 92 Q100 104 144 92 Q136 99 128 96 Q118 104 106 99 Q96 106 86 99 Q74 104 66 97 Q60 99 56 92Z" fill="#f4f8ff" opacity=".9"/>' +
      '<path d="M40 144 Q100 158 160 144 Q150 152 140 148 Q128 158 114 151 Q100 160 88 151 Q74 158 62 149 Q50 152 40 144Z" fill="#f4f8ff" opacity=".9"/>' +
      '<path d="M24 200 Q100 218 176 200 Q166 210 152 205 Q138 216 120 208 Q102 218 86 208 Q66 216 52 206 Q36 210 24 200Z" fill="#f4f8ff" opacity=".95"/>';
    // Guirnalda dorada
    s += '<path d="M70 80 Q100 92 128 76 M54 128 Q100 146 146 122 M38 184 Q100 204 164 176" fill="none" stroke="#f5c76a" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round" opacity=".9"/>';
    bolas.forEach(function (b, n) {
      s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + (n % 3 ? 6 : 7) + '" fill="' + b[2] + '"/>' +
        '<circle cx="' + (b[0] - 2) + '" cy="' + (b[1] - 2.5) + '" r="2" fill="#fff" opacity=".7"/>';
    });
    luces.forEach(function (l, n) {
      s += '<circle class="nv-titila" style="animation-delay:-' + (n * .41).toFixed(2) + 's" cx="' + l[0] + '" cy="' + l[1] + '" r="2.2" fill="' + (n % 2 ? '#fff4dc' : '#ffd77a') + '"/>';
    });
    // Estrella con brillo
    s += '<circle cx="100" cy="26" r="22" fill="url(#' + i + 'e)" class="nv-brilla"/>' +
      '<path d="M100 10l4.7 9.6 10.6 1.5-7.7 7.4 1.8 10.5L100 34l-9.4 5 1.8-10.5-7.7-7.4 10.6-1.5Z" fill="#ffd97a" stroke="#c8913a" stroke-width="1"/>' +
      '</svg>';
    return s;
  }

  // Muñeco de nieve con sombreado (efecto 3D), bufanda roja y galera
  function svgMuneco() {
    var i = 'nvm' + (uid++);
    return '<svg viewBox="0 0 200 250" class="nv-ilus nv-muneco" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="' + i + 'n" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e6eefc"/><stop offset="1" stop-color="#9fb3d6"/></radialGradient>' +
        '<linearGradient id="' + i + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ef4a3f"/><stop offset="1" stop-color="#9c1c1c"/></linearGradient>' +
        '<linearGradient id="' + i + 'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#34405c"/><stop offset=".5" stop-color="#1c2438"/><stop offset="1" stop-color="#0e1322"/></linearGradient>' +
        '<linearGradient id="' + i + 'z" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb05a"/><stop offset="1" stop-color="#e0620d"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="100" cy="242" rx="72" ry="8" fill="#000" opacity=".35"/>' +
      // Brazos de ramitas
      '<path d="M66 132 L24 100 M38 111 L30 96 M134 132 L176 104 M163 114 L174 100" stroke="#5b3a24" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      // Cuerpo: tres bolas
      '<circle cx="100" cy="192" r="52" fill="url(#' + i + 'n)"/>' +
      '<circle cx="100" cy="126" r="38" fill="url(#' + i + 'n)"/>' +
      '<circle cx="100" cy="72" r="28" fill="url(#' + i + 'n)"/>' +
      // Botones de carbón
      '<circle cx="100" cy="114" r="4" fill="#1b2232"/><circle cx="100" cy="130" r="4" fill="#1b2232"/><circle cx="100" cy="146" r="4" fill="#1b2232"/>' +
      '<circle cx="99" cy="113" r="1.2" fill="#fff" opacity=".5"/><circle cx="99" cy="129" r="1.2" fill="#fff" opacity=".5"/>' +
      // Cara
      '<circle cx="90" cy="66" r="3.4" fill="#1b2232"/><circle cx="110" cy="66" r="3.4" fill="#1b2232"/>' +
      '<path d="M100 73 L128 79 L100 81Z" fill="url(#' + i + 'z)"/>' +
      '<circle cx="88" cy="86" r="1.6" fill="#1b2232"/><circle cx="94" cy="89" r="1.6" fill="#1b2232"/><circle cx="100" cy="90" r="1.6" fill="#1b2232"/><circle cx="106" cy="89" r="1.6" fill="#1b2232"/><circle cx="112" cy="86" r="1.6" fill="#1b2232"/>' +
      '<circle cx="82" cy="76" r="5" fill="#ff8b8b" opacity=".35"/><circle cx="118" cy="76" r="5" fill="#ff8b8b" opacity=".35"/>' +
      // Bufanda
      '<path d="M70 96 Q100 110 130 96 L132 108 Q100 122 68 108Z" fill="url(#' + i + 'b)"/>' +
      '<path d="M116 104 L128 146 L114 148 L106 108Z" fill="url(#' + i + 'b)"/>' +
      '<path d="M116 140 l12 6 M114 144 l12 4" stroke="#ffd2cc" stroke-width="1.4" opacity=".6"/>' +
      '<path d="M74 101 Q100 114 126 101" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>' +
      // Galera con cinta dorada
      '<ellipse cx="100" cy="47" rx="36" ry="7" fill="#151b2b"/>' +
      '<rect x="77" y="8" width="46" height="40" rx="4" fill="url(#' + i + 'g)"/>' +
      '<rect x="77" y="34" width="46" height="8" fill="#f5c76a"/>' +
      '<path d="M112 34 l6 -6 l4 4 l-4 6Z" fill="#2f9a62"/><circle cx="114" cy="36" r="3" fill="#e2453c"/>' +
      '</svg>';
  }

  // Dos regalos apilados
  function svgRegalos() {
    var i = 'nvr' + (uid++);
    return '<svg viewBox="0 0 160 120" class="nv-ilus nv-cajas" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + i + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b8cf0"/><stop offset="1" stop-color="#0b3d91"/></linearGradient>' +
        '<linearGradient id="' + i + 'r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ef4a3f"/><stop offset="1" stop-color="#8f1717"/></linearGradient>' +
        '<linearGradient id="' + i + 'o" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe2a3"/><stop offset="1" stop-color="#c8913a"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="80" cy="114" rx="76" ry="6" fill="#000" opacity=".3"/>' +
      // Caja azul grande
      '<rect x="6" y="50" width="78" height="62" rx="3" fill="url(#' + i + 'a)"/>' +
      '<rect x="2" y="40" width="86" height="16" rx="3" fill="#2f7fe0"/>' +
      '<rect x="39" y="40" width="12" height="72" fill="url(#' + i + 'o)"/>' +
      '<path d="M45 40 C30 22 18 30 28 40Z M45 40 C60 22 72 30 62 40Z" fill="url(#' + i + 'o)"/>' +
      // Caja roja chica
      '<rect x="92" y="70" width="58" height="42" rx="3" fill="url(#' + i + 'r)"/>' +
      '<rect x="89" y="62" width="64" height="12" rx="3" fill="#e2453c"/>' +
      '<rect x="116" y="62" width="9" height="50" fill="#f6f1e6"/>' +
      '<path d="M120 62 C108 48 100 56 108 62Z M120 62 C132 48 140 56 132 62Z" fill="#f6f1e6"/>' +
      '<rect x="2" y="40" width="86" height="4" rx="2" fill="#fff" opacity=".2"/>' +
      '</svg>';
  }

  // Pino nevado para el paisaje
  function svgPino(color) {
    return '<svg viewBox="0 0 60 100" class="nv-pino" aria-hidden="true">' +
      '<rect x="27" y="84" width="6" height="14" fill="#24324d"/>' +
      '<path d="M30 2 L46 32 L38 32 L54 60 L44 60 L58 88 L2 88 L16 60 L6 60 L22 32 L14 32Z" fill="' + color + '"/>' +
      '<path d="M30 2 L38 17 L33 15 L30 19 L26 15 L22 17Z M22 32 L38 32 L42 38 L35 36 L30 40 L25 36 L18 38Z M16 60 L44 60 L49 67 L40 64 L33 68 L26 64 L11 67Z M2 88 L58 88 L52 82 L44 86 L36 82 L28 86 L20 82 L10 86Z" fill="#eef4ff" opacity=".85"/>' +
      '</svg>';
  }

  var REGALOS = [
    { titulo: 'Para gamers', texto: 'Consolas', icono: 'mando', url: 'catalogo.html?catid=cat-consolas-de-juegos' },
    { titulo: 'Juegos', texto: 'Físicos', icono: 'disco', url: 'catalogo.html?catid=cat-juegos-fisicos' },
    { titulo: 'Para el setup', texto: 'Periféricos', icono: 'teclado', url: 'catalogo.html?catid=cat-perifericos-pc' },
    { titulo: 'Para escuchar', texto: 'Auriculares', icono: 'auris', url: 'catalogo.html?catid=cat-auriculares' }
  ];

  /* ---------- Piezas de la página ---------- */

  // Estrellas en el fondo (el fondo lo crea playstation.js)
  function ponerEstrellas() {
    var fondo = document.querySelector('.ps-fondo');
    if (!fondo || fondo.querySelector('.nv-estrellas')) return;
    var capa = document.createElement('div');
    capa.className = 'nv-estrellas';
    fondo.insertBefore(capa, fondo.firstChild);
  }

  // Guirnalda de luces bajo la barra de navegación
  function ponerLuces() {
    var nav = document.querySelector('body > nav.fixed') || document.querySelector('nav.fixed');
    if (!nav) return;
    var tira = nav.querySelector('.nv-luces');
    if (!tira) {
      tira = document.createElement('div');
      tira.className = 'nv-luces';
      tira.setAttribute('aria-hidden', 'true');
      nav.appendChild(tira);
    }
    var cantidad = Math.max(8, Math.round(nav.clientWidth / (esCelular ? 30 : 38)));
    if (tira.childElementCount === cantidad) return;
    var html = '';
    for (var i = 0; i < cantidad; i++) {
      html += '<span class="nv-luz" style="animation-delay:-' + ((i * 0.37) % 2.6).toFixed(2) + 's"></span>';
    }
    tira.innerHTML = html;
  }

  // Destello dorado junto al logo
  function ponerDestello() {
    document.querySelectorAll('.dt-nav-logo, .dt-nav-top-logo').forEach(function (logo) {
      if (logo.querySelector('.nv-destello')) return;
      var d = document.createElement('span');
      d.className = 'nv-destello';
      d.setAttribute('aria-hidden', 'true');
      d.innerHTML = ICONOS.estrella;
      logo.appendChild(d);
    });
  }

  // Nieve acumulada al pie del banner principal
  function ponerNieveBanner() {
    var hero = document.getElementById('inicio');
    if (!hero || hero.querySelector('.nv-banner-nieve')) return;
    var capa = document.createElement('div');
    capa.className = 'nv-banner-nieve';
    capa.setAttribute('aria-hidden', 'true');
    capa.innerHTML = '<svg viewBox="0 0 1440 40" preserveAspectRatio="none"><path d="M0 40 V22 Q60 8 130 18 T270 16 T420 20 T560 12 T720 20 T880 14 T1030 22 T1180 12 T1320 20 T1440 14 V40Z" fill="#eef4ff"/><path d="M0 40 V30 Q90 20 200 28 T420 26 T660 30 T900 24 T1140 30 T1440 26 V40Z" fill="#c9d8f2"/></svg>';
    hero.appendChild(capa);
  }

  // Escena "Regalos de Navidad" en el inicio, antes de las categorías
  function ponerRegalos() {
    var categorias = document.getElementById('categorias');
    if (!categorias || document.querySelector('.nv-regalos')) return;
    var items = REGALOS.map(function (r) {
      return '<a class="nv-regalo" href="' + r.url + '">' +
        '<span class="nv-regalo-ico">' + ICONOS[r.icono] + '</span>' +
        '<span><b>' + r.titulo + '</b><small>' + r.texto + ICONOS.flecha + '</small></span></a>';
    }).join('');
    var bloque = document.createElement('section');
    bloque.className = 'nv-regalos';
    bloque.setAttribute('aria-label', 'Ideas de regalo para Navidad');
    bloque.innerHTML =
      '<div class="nv-regalos-caja">' +
        '<div class="nv-regalos-texto">' +
          '<span class="nv-regalos-eti">' + ICONOS.estrella + 'Felices fiestas</span>' +
          '<h2>Regalá <em>tecnología</em> esta Navidad</h2>' +
          '<p>Ideas para cada persona de la familia, con stock en el local de Villa María.</p>' +
          '<div class="nv-regalos-lista">' + items + '</div>' +
        '</div>' +
        '<div class="nv-escena" aria-hidden="true">' +
          '<span class="nv-escena-luna"></span>' +
          '<span class="nv-escena-copo nv-c1">' + ICONOS.copo + '</span>' +
          '<span class="nv-escena-copo nv-c2">' + ICONOS.copo + '</span>' +
          '<span class="nv-escena-copo nv-c3">' + ICONOS.copo + '</span>' +
          '<div class="nv-escena-pinos">' + svgPino('#16315a') + svgPino('#1b3a68') + '</div>' +
          '<div class="nv-escena-suelo"></div>' +
          '<div class="nv-escena-arbol">' + svgArbol() + '</div>' +
          '<div class="nv-escena-muneco">' + svgMuneco() + '</div>' +
          '<div class="nv-escena-cajas">' + svgRegalos() + '</div>' +
        '</div>' +
      '</div>';
    categorias.parentNode.insertBefore(bloque, categorias);
  }

  // Paisaje nevado con pinos, árbol y muñeco, justo antes del pie (en todas las páginas)
  function ponerPaisaje() {
    if (document.querySelector('.nv-paisaje')) return;
    var pie = document.querySelector('footer');
    var paisaje = document.createElement('div');
    paisaje.className = 'nv-paisaje';
    paisaje.setAttribute('aria-hidden', 'true');
    var pinos = [
      [2, 64, '#132a4d'], [7, 92, '#18355f'], [13, 58, '#132a4d'], [22, 74, '#1b3a68'],
      [33, 54, '#132a4d'], [58, 60, '#132a4d'], [66, 82, '#1b3a68'], [76, 56, '#132a4d'],
      [84, 96, '#18355f'], [91, 66, '#132a4d'], [96, 84, '#1b3a68']
    ];
    var html = '<svg class="nv-colinas" viewBox="0 0 1440 140" preserveAspectRatio="none">' +
      '<path d="M0 70 Q180 30 360 62 T720 52 T1080 66 T1440 46 V140 H0Z" fill="#9fb3d6" opacity=".35"/>' +
      '<path d="M0 96 Q240 62 480 92 T960 84 T1440 80 V140 H0Z" fill="#c9d8f2"/>' +
      '<path d="M0 116 Q300 96 620 114 T1180 108 T1440 112 V140 H0Z" fill="#eef4ff"/>' +
      '</svg>';
    pinos.forEach(function (p, n) {
      if (esCelular && n % 2) return;
      html += '<span class="nv-paisaje-pino" style="left:' + p[0] + '%;height:' + p[1] + 'px">' + svgPino(p[2]) + '</span>';
    });
    html += '<span class="nv-paisaje-arbol">' + svgArbol() + '</span>' +
      '<span class="nv-paisaje-muneco">' + svgMuneco() + '</span>' +
      '<span class="nv-paisaje-cajas">' + svgRegalos() + '</span>' +
      '<p class="nv-paisaje-texto">' + ICONOS.copo + 'Felices fiestas te desea DimensionTres' + ICONOS.copo + '</p>';
    paisaje.innerHTML = html;
    if (pie) pie.parentNode.insertBefore(paisaje, pie);
    else document.body.appendChild(paisaje);
  }

  // Nieve: copos chicos y lentos dibujados en un canvas
  function ponerNieve() {
    if (sinMovimiento) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'nv-nieve';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var ancho = 0, alto = 0, copos = [];
    var total = esCelular ? 45 : 90;

    function medir() {
      ancho = window.innerWidth;
      alto = window.innerHeight;
      canvas.width = ancho * dpr;
      canvas.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nuevo(arriba) {
      var r = Math.random() * 2.2 + 0.6;
      return {
        x: Math.random() * ancho,
        y: arriba ? -10 : Math.random() * alto,
        r: r,
        vy: r * 0.3 + 0.2,
        fase: Math.random() * Math.PI * 2,
        a: Math.random() * 0.5 + 0.3
      };
    }
    medir();
    for (var i = 0; i < total; i++) copos.push(nuevo(false));

    var corriendo = true;
    function cuadro() {
      if (!corriendo) return;
      ctx.clearRect(0, 0, ancho, alto);
      for (var i = 0; i < copos.length; i++) {
        var c = copos[i];
        c.y += c.vy;
        c.fase += 0.01;
        c.x += Math.sin(c.fase) * 0.35;
        if (c.y > alto + 10) copos[i] = c = nuevo(true);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,255,255,' + c.a + ')';
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(cuadro);
    }
    requestAnimationFrame(cuadro);

    document.addEventListener('visibilitychange', function () {
      var antes = corriendo;
      corriendo = !document.hidden;
      if (corriendo && !antes) requestAnimationFrame(cuadro);
    });
    window.addEventListener('resize', medir);
  }

  function iniciar() {
    ponerEstrellas();
    setTimeout(ponerEstrellas, 0); // por si playstation.js crea el fondo después
    ponerLuces();
    ponerDestello();
    ponerNieveBanner();
    ponerRegalos();
    ponerPaisaje();
    ponerNieve();
    var espera;
    window.addEventListener('resize', function () {
      clearTimeout(espera);
      espera = setTimeout(ponerLuces, 200);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
