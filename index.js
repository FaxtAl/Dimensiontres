/**
 * index.js - Página de inicio.
 */

function handleSearch() {
  var desktopInput = document.getElementById('search-input');
  var query = (desktopInput ? desktopInput.value : '').trim();
  if (!query) return;
  window.location.href = 'catalogo.html?q=' + encodeURIComponent(query);
}

function handleViewCatalog() {
  window.location.href = 'catalogo.html';
}

// Carrusel de banners de inicio. Los banners traen su texto; el botón lo pone la web.
// srcSmall: versión de 1000 px; srcMobile: versión vertical para celular.
// boton: texto, enlace y posición (en píxeles de la imagen de 2000 px y de la de celular).
var HOME_HERO_VERSION = 'comprar-20261204';
var HOME_HERO_IMAGES = [
  { src: 'img/banners/tienda-juegos-sin-boton.webp?v=' + HOME_HERO_VERSION, srcSmall: 'img/banners/tienda-juegos-1000-sin-boton.webp?v=' + HOME_HERO_VERSION, srcMobile: 'img/banners/tienda-juegos-celular-sin-boton.webp?v=' + HOME_HERO_VERSION, id: 'tienda-juegos', alt: 'Grandes juegos, historias épicas. Todo en un solo lugar en DimensionTres', banner: true,
    boton: { texto: 'Comprar ahora', href: 'catalogo.html?catid=cat-juegos-fisicos', x: 111, y: 419, yCel: 1283 } },
  { src: 'img/banners/gta6-comprar.webp?v=' + HOME_HERO_VERSION, srcSmall: 'img/banners/gta6-comprar-1000.webp?v=' + HOME_HERO_VERSION, srcMobile: 'img/banners/gta6-comprar-celular.webp?v=' + HOME_HERO_VERSION, id: 'gta6-comprar', alt: 'Comprá GTA VI digital para PS5 en DimensionTres', banner: true,
    boton: { texto: 'Comprar', href: 'catalogo.html?q=gta%20vi', x: 124, y: 432, yCel: 1283 } },
  { src: 'img/banners/perifericos-sin-boton.webp?v=' + HOME_HERO_VERSION, srcSmall: 'img/banners/perifericos-1000-sin-boton.webp?v=' + HOME_HERO_VERSION, srcMobile: 'img/banners/perifericos-celular-sin-boton.webp?v=' + HOME_HERO_VERSION, id: 'perifericos', alt: 'Equipá tu setup con periféricos gamer en DimensionTres', banner: true,
    boton: { texto: 'Ver periféricos', href: 'catalogo.html?catid=cat-perifericos-pc', x: 134, y: 415, yCel: 1293 } }
];

function initHomeHeroCarousel() {
  var image = document.getElementById('home-hero-image');
  var seccion = document.getElementById('inicio');
  var dots = Array.from(document.querySelectorAll('[data-home-hero-dot]'));
  if (!image || !seccion) return;
  seccion.classList.add('es-banner');
  if (HOME_HERO_IMAGES.length < 2) return;

  // Los banners van en una tira horizontal que se desliza.
  // Al final hay una copia del primero para que el avance sea continuo.
  var total = HOME_HERO_IMAGES.length;
  var track = document.createElement('div');
  track.className = 'home-hero-track';
  // La primera imagen viene en el HTML dentro de un <picture>:
  // se reemplaza por la tira y se reutiliza como primera diapositiva.
  var firstPicture = image.parentNode && image.parentNode.tagName === 'PICTURE' ? image.parentNode : null;
  (firstPicture || image).parentNode.replaceChild(track, firstPicture || image);

  // Cada banner va en un <picture> con su versión para celular.
  function slideFor(item, index) {
    if (index === 0 && firstPicture) {
      firstPicture.removeAttribute('id');
      firstPicture.className = 'home-hero-slide';
      firstPicture.dataset.banner = item.id || '';
      image.removeAttribute('id');
      image.className = '';
      // Usa siempre las imágenes de la lista, aunque el HTML tenga otras.
      var primeraFuente = firstPicture.querySelector('source');
      if (primeraFuente && item.srcMobile) primeraFuente.srcset = item.srcMobile;
      if (item.srcSmall) image.srcset = item.srcSmall + ' 1000w, ' + item.src + ' 2000w';
      image.src = item.src;
      return firstPicture;
    }
    var picture = document.createElement('picture');
    picture.className = 'home-hero-slide';
    picture.dataset.banner = item.id || '';
    if (item.srcMobile) {
      var source = document.createElement('source');
      source.media = '(max-width: 767px)';
      source.srcset = item.srcMobile;
      picture.appendChild(source);
    }
    var img = index === 0 ? image : document.createElement('img');
    img.removeAttribute('id');
    img.className = '';
    if (index > 0) {
      img.decoding = 'async';
      img.alt = index === total ? '' : item.alt;
      if (index === total) picture.setAttribute('aria-hidden', 'true');
    }
    img.sizes = '100vw';
    if (item.srcSmall) img.srcset = item.srcSmall + ' 1000w, ' + item.src + ' 2000w';
    img.src = item.src;
    picture.appendChild(img);
    return picture;
  }

  HOME_HERO_IMAGES.concat([HOME_HERO_IMAGES[0]]).forEach(function(item, index) {
    track.appendChild(slideFor(item, index));
  });

  // Botón de cada banner. Va dentro de la tira para deslizarse con ella,
  // y se ubica sobre la imagen igual que object-fit: cover.
  var botones = [];
  HOME_HERO_IMAGES.concat([HOME_HERO_IMAGES[0]]).forEach(function(item, index) {
    if (!item.boton) return;
    var a = document.createElement('a');
    a.className = 'home-hero-boton';
    a.href = item.boton.href;
    a.innerHTML = '<span></span><span aria-hidden="true">→</span>';
    a.firstChild.textContent = item.boton.texto;
    if (index === total) { a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); }
    track.appendChild(a);
    botones.push({ el: a, index: index, boton: item.boton });
  });

  function ubicarBotones() {
    var ancho = track.clientWidth;
    var alto = track.clientHeight;
    if (!ancho || !alto) return;
    var celular = window.matchMedia('(max-width: 767px)').matches;
    var imgAncho = celular ? 1092 : 2000;
    var imgAlto = celular ? 1440 : 668;
    var escala = Math.max(ancho / imgAncho, alto / imgAlto);
    var corteX = (ancho - imgAncho * escala) / 2;
    var corteY = (alto - imgAlto * escala) / 2;
    botones.forEach(function(b) {
      var st = b.el.style;
      st.fontSize = (celular ? 38 : 28) * escala + 'px';
      st.top = corteY + (celular ? b.boton.yCel : b.boton.y) * escala + 'px';
      st.left = b.index * ancho + (celular ? ancho / 2 : corteX + b.boton.x * escala) + 'px';
      st.transform = celular ? 'translateX(-50%)' : '';
    });
  }
  ubicarBotones();
  window.addEventListener('resize', ubicarBotones);
  window.addEventListener('load', ubicarBotones);

  var current = 0;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Miniaturas debajo del banner: tocar una lleva a ese banner.
  var thumbsEl = document.getElementById('home-hero-miniaturas');
  var thumbs = [];
  if (thumbsEl) {
    HOME_HERO_IMAGES.forEach(function(item, index) {
      var thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'home-hero-miniatura';
      thumb.setAttribute('aria-label', item.alt);
      var img = document.createElement('img');
      img.src = item.srcSmall || item.src;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      thumb.appendChild(img);
      thumb.addEventListener('click', function() {
        normalize();
        if (index !== current) goTo(index, true);
        restart();
      });
      thumbsEl.appendChild(thumb);
      thumbs.push(thumb);
    });
  }

  function setActiveDot() {
    dots.forEach(function(dot, index) {
      dot.classList.toggle('is-active', index === current % total);
    });
    thumbs.forEach(function(thumb, index) {
      var activa = index === current % total;
      thumb.classList.toggle('is-active', activa);
      if (activa) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });
  }

  function goTo(index, animate) {
    track.style.transition = animate && !reduceMotion
      ? 'transform 0.75s cubic-bezier(0.65, 0, 0.35, 1)'
      : 'none';
    track.style.transform = 'translateX(' + (-index * 100) + '%)';
    current = index;
    setActiveDot();
  }

  // Desde la copia final vuelve al primero sin animación.
  function normalize() {
    if (current === total) {
      goTo(0, false);
      void track.offsetWidth;
    }
  }
  track.addEventListener('transitionend', function(e) {
    if (e.target === track) normalize();
  });

  function next() {
    normalize();
    goTo(current + 1, true);
  }

  function prev() {
    if (current === 0) {
      goTo(total, false);
      void track.offsetWidth;
    }
    goTo(current - 1, true);
  }

  var timer = null;
  function restart() {
    window.clearInterval(timer);
    timer = window.setInterval(function() {
      if (!document.hidden) next();
    }, 7000);
  }

  // Deslizamiento táctil en ambas direcciones.
  var startX = null;
  var startY = null;
  seccion.addEventListener('touchstart', function(event) {
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
  }, { passive: true });
  seccion.addEventListener('touchend', function(event) {
    if (startX === null) return;
    var dx = event.changedTouches[0].clientX - startX;
    var dy = event.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) next(); else prev();
    restart();
  });

  goTo(0, false);
  restart();
}

(function initDestCarousel() {
  var track;
  var cards = [];
  var dots = [];
  var current = 0;
  var dragging = false;
  var startX = 0;

  function getPerPage() {
    return window.innerWidth >= 768 ? 3 : 1;
  }

  function setSlide(idx) {
    if (!track || !cards.length) return;
    var perPage = getPerPage();
    var maxIdx = Math.max(0, cards.length - perPage);
    current = Math.max(0, Math.min(idx, maxIdx));

    var wrap = track.parentElement;
    var gap = perPage > 1 ? 32 : 0;
    var cardW = (wrap.offsetWidth - gap * (perPage - 1)) / perPage;

    cards.forEach(function(card) {
      card.style.minWidth = cardW + 'px';
      card.style.maxWidth = cardW + 'px';
    });

    track.style.transform = 'translateX(' + (-(current * (cardW + gap))) + 'px)';

    dots.forEach(function(dot, index) {
      dot.style.background = index === current ? '#4da3ff' : '#262626';
      dot.style.width = index === current ? '20px' : '8px';
    });
  }

  window.destCarousel = function(dir) {
    setSlide(current + dir);
  };

  function buildDots() {
    var dotsEl = document.getElementById('dest-dots');
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    dots = [];
    var perPage = getPerPage();
    var total = Math.max(1, cards.length - perPage + 1);
    for (var i = 0; i < total; i++) {
      var dot = document.createElement('button');
      dot.style.cssText = 'height:8px;border-radius:4px;border:none;background:#262626;cursor:pointer;transition:all .3s;padding:0;width:8px;';
      (function(index) {
        dot.addEventListener('click', function() { setSlide(index); });
      })(i);
      dotsEl.appendChild(dot);
      dots.push(dot);
    }
  }

  document.addEventListener('DOMContentLoaded', function() {
    track = document.getElementById('dest-track');
    if (!track) return;
    cards = Array.from(track.children);
    buildDots();
    setSlide(0);

    var wrap = track.parentElement;
    wrap.addEventListener('touchstart', function(event) {
      startX = event.touches[0].clientX;
    }, { passive: true });
    wrap.addEventListener('touchend', function(event) {
      var dx = event.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) window.destCarousel(dx < 0 ? 1 : -1);
    }, { passive: true });

    wrap.addEventListener('mousedown', function(event) {
      dragging = true;
      startX = event.clientX;
      wrap.style.cursor = 'grabbing';
    });
    window.addEventListener('mouseup', function(event) {
      if (!dragging) return;
      dragging = false;
      wrap.style.cursor = 'grab';
      var dx = event.clientX - startX;
      if (Math.abs(dx) > 40) window.destCarousel(dx < 0 ? 1 : -1);
    });

    window.addEventListener('resize', function() {
      buildDots();
      setSlide(Math.min(current, cards.length - getPerPage()));
    });
  });
})();

var STORE_HOLIDAYS = new Set([
  '2026-01-01',
  '2026-02-16', '2026-02-17',
  '2026-03-23', '2026-03-24',
  '2026-04-02', '2026-04-03',
  '2026-05-01', '2026-05-25',
  '2026-06-15', '2026-06-20',
  '2026-07-09', '2026-07-10',
  '2026-08-17',
  '2026-10-12',
  '2026-11-23',
  '2026-12-07', '2026-12-08', '2026-12-25'
]);

function getStoreClock(date) {
  var parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Cordoba',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date || new Date());
  var values = {};
  parts.forEach(function(part) {
    if (part.type !== 'literal') values[part.type] = part.value;
  });
  return {
    dateKey: values.year + '-' + values.month + '-' + values.day,
    weekday: values.weekday,
    totalMinutes: Number(values.hour) * 60 + Number(values.minute)
  };
}

function getStoreStatus(date) {
  var clock = getStoreClock(date);
  var isHoliday = STORE_HOLIDAYS.has(clock.dateKey);
  var isSunday = clock.weekday === 'Sun';
  var isBusinessDay = !isSunday && !isHoliday;
  var isWithinHours = (clock.totalMinutes >= 540 && clock.totalMinutes < 780) ||
                      (clock.totalMinutes >= 990 && clock.totalMinutes < 1230);

  return {
    isOpen: isBusinessDay && isWithinHours,
    reason: isHoliday ? 'holiday' : (isSunday ? 'sunday' : 'hours'),
    dateKey: clock.dateKey
  };
}

function checkStoreStatus() {
  var status = getStoreStatus(new Date());

  var badge = document.getElementById('store-status');
  if (!badge) return;

  badge.dataset.state = status.isOpen ? 'open' : 'closed';
  badge.dataset.reason = status.reason;

  if (status.isOpen) {
    badge.innerHTML = '<span style="color:#00f0e0">&bull;</span> Abierto ahora';
    badge.style.color = '#008fd4';
    badge.style.borderColor = '#00aeef';
    badge.style.background = 'rgba(0, 174, 239, 0.07)';
  } else {
    var closedText = status.reason === 'holiday' ? 'Cerrado por feriado' :
                     (status.reason === 'sunday' ? 'Cerrado hoy' : 'Cerrado ahora');
    badge.innerHTML = '<span style="color:#ff716c">&bull;</span> ' + closedText;
    badge.style.color = '#c62828';
    badge.style.borderColor = '#ff716c';
    badge.style.background = 'rgba(198, 40, 40, 0.07)';
  }
}

window.DT_STORE_SCHEDULE = {
  getStatus: getStoreStatus,
  holidays: Array.from(STORE_HOLIDAYS)
};

function formatHomeMoney(value) {
  var amount = Number(value || 0);
  var hasCents = Math.abs(amount - Math.round(amount)) > 0.009;
  return (CONFIG.CURRENCY_SYMBOL || '$') + amount.toLocaleString('es-AR', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2
  });
}

function normalizeHomeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function homeCatalogHref(item) {
  if (item && item.href) return item.href;
  return 'catalogo.html?catid=' + encodeURIComponent(item.id);
}

function homeProductHref(product) {
  return 'producto.html?id=' + encodeURIComponent(product.slug);
}

function homeCategoryMeta(name) {
  var text = normalizeHomeText(name);
  if (text.indexOf('placas de video') !== -1) {
    return {
      title: 'Placas de video',
      subtitle: 'GPU - RTX - Radeon',
      icon: 'memory',
      image: 'img/hadware.jpg'
    };
  }
  if (text === 'consolas' || text.indexOf('consolas de juegos') !== -1) {
    return {
      title: 'Consolas',
      subtitle: 'PS4 - Retro - Consolas',
      icon: 'sports_esports',
      image: 'img/categorias/consolas.png?v=categorias-iguales-20260923'
    };
  }
  if (text.indexOf('juegos fisicos') !== -1 || text.indexOf('juegos originales') !== -1) {
    return {
      title: 'Juegos Físicos',
      subtitle: 'PS5 - PS4 - PS3',
      icon: 'stadia_controller',
      image: 'img/categorias/juegos-fisicos.png?v=fc27-fisico-20261022'
    };
  }
  if (text.indexOf('accesorios consolas') !== -1 || text.indexOf('accesorios para consolas') !== -1) {
    return {
      title: 'Accesorios Consolas',
      subtitle: 'PS5 - PS4 - PS3 - PS2',
      icon: 'gamepad',
      image: 'img/categorias/accesorios-consolas.png?v=categorias-iguales-20260923'
    };
  }
  if (text.indexOf('pc y componentes') !== -1) {
    return {
      title: 'PC y Componentes',
      subtitle: 'Procesador - Mother - Placa de Video',
      icon: 'memory',
      image: 'img/categorias/pc-componentes.png?v=categorias-iguales-20260923'
    };
  }
  if (text.indexOf('hardware') !== -1) {
    return {
      title: 'PC y Componentes',
      subtitle: 'Procesadores - Mother - Fuentes',
      icon: 'memory',
      image: 'img/categorias/pc-componentes.png?v=categorias-iguales-20260923'
    };
  }
  if (text.indexOf('accesorio pc') !== -1) {
    return {
      title: 'Accesorio PC',
      subtitle: 'Discos - Redes - Otros',
      icon: 'storage',
      image: 'img/hadware.jpg'
    };
  }
  if (text.indexOf('perifericos pc') !== -1) {
    return {
      title: 'Periféricos PC',
      subtitle: 'Mouse - Teclados - Monitores',
      icon: 'mouse',
      image: 'img/categorias/perifericos-pc.png?v=categorias-iguales-20260923'
    };
  }
  if (text.indexOf('monitores') !== -1) {
    return {
      title: 'Monitores',
      subtitle: 'Gaming - Oficina - 144Hz',
      icon: 'desktop_windows',
      image: 'img/perifericos.jpg'
    };
  }
  if (text.indexOf('pc gamers') !== -1 || text.indexOf('pc gamer') !== -1) {
    return {
      title: 'PC Gamers',
      subtitle: 'Gabinetes - Setups - Armados',
      icon: 'desktop_windows',
      image: 'img/hadware.jpg'
    };
  }
  if (text.indexOf('teclados mecanicos') !== -1 || text.indexOf('teclados') !== -1) {
    return {
      title: 'Teclados mecánicos',
      subtitle: 'Redragon - Gamer - RGB',
      icon: 'keyboard',
      image: 'img/perifericos.jpg'
    };
  }
  if (text.indexOf('almacenamiento') !== -1) {
    return {
      title: 'Almacenamiento',
      subtitle: 'SSD - HDD - Pendrives - MicroSD',
      icon: 'storage',
      image: 'img/categorias/almacenamiento.png?v=categorias-iguales-20260923'
    };
  }
  if (text.indexOf('memoria') !== -1) {
    return {
      title: 'Memorias',
      subtitle: 'SSD - Discos - Pendrives',
      icon: 'storage',
      image: 'img/hadware.jpg'
    };
  }
  if (text.indexOf('auricular') !== -1) {
    return {
      title: 'Auriculares',
      subtitle: 'Gamer - Vincha - In ear',
      icon: 'headphones',
      image: 'img/categorias/auriculares.png?v=categorias-iguales-20260923'
    };
  }
  if (text.indexOf('parlante') !== -1) {
    return {
      title: 'Parlantes',
      subtitle: 'Bluetooth - PC - Portatil',
      icon: 'speaker',
      image: 'img/parlantes.jpg'
    };
  }
  if (text.indexOf('silla') !== -1) {
    return {
      title: 'Silla Gamer',
      subtitle: 'Comodidad para setup',
      icon: 'chair',
      image: 'img/silla-gamer.jpg'
    };
  }
  if (text.indexOf('accesorio celular') !== -1 || text.indexOf('celular') !== -1) {
    return {
      title: 'Accesorio Celular',
      subtitle: 'Cables - Cargadores - Powerbank',
      icon: 'inventory_2',
      image: 'img/categorias/accesorio-celular.png?v=inova-20261022'
    };
  }
  if (text.indexOf('adaptador') !== -1) {
    return {
      title: 'Adaptadores',
      subtitle: 'Conversores - Hubs - Carga',
      icon: 'device_hub',
      image: 'img/categorias/adaptadores.png?v=categorias-iguales-20260923'
    };
  }
  if (text.indexOf('cable') !== -1) {
    return {
      title: 'Cables',
      subtitle: 'HDMI - USB - Red - Corriente',
      icon: 'cable',
      image: 'img/categorias/cables.png?v=categorias-iguales-20260923'
    };
  }
  if (text === 'otros' || text.indexOf('otros') !== -1) {
    return {
      title: 'Otros',
      subtitle: 'Productos varios del catalogo',
      icon: 'inventory_2',
      image: 'img/Water%20cooler%20corner.jpg'
    };
  }
  return {
    title: name,
    subtitle: 'Ver productos disponibles',
    icon: 'inventory_2',
    image: 'img/Water%20cooler%20corner.jpg'
  };
}

function pickHomeCategories(tree) {
  // Accesos a las categorías del catálogo.
  var wanted = [
    { title: 'Consolas', source: 'Consolas de juegos', href: 'catalogo.html?catid=cat-consolas-de-juegos' },
    { title: 'Juegos físicos', source: 'Juegos Fisicos', href: 'catalogo.html?catid=cat-juegos-fisicos' },
    { title: 'Accesorios para consolas', source: 'Accesorios Consolas', href: 'catalogo.html?catid=cat-accesorios-consolas' },
    { title: 'PC y componentes', source: 'PC y Componentes', href: 'catalogo.html?catid=cat-pc-y-componentes' },
    { title: 'Periféricos PC', source: 'Periféricos PC', href: 'catalogo.html?catid=cat-perifericos-pc' },
    { title: 'Almacenamiento', source: 'Almacenamiento', href: 'catalogo.html?catid=cat-almacenamiento' },
    { title: 'Cables', source: 'Cables', href: 'catalogo.html?catid=cat-cables' },
    { title: 'Adaptadores', source: 'Adaptadores', href: 'catalogo.html?catid=cat-adaptadores' },
    { title: 'Accesorios para celular', source: 'Accesorio Celular', href: 'catalogo.html?catid=cat-accesorio-celular' },
    { title: 'Auriculares', source: 'Auriculares', href: 'catalogo.html?catid=cat-auriculares' }
  ];

  // Valores fijos de respaldo (mismo slug que catalogSlug de supabase-client.js).
  function slug(name) {
    return 'cat-' + String(name || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  var fallbacks = wanted.reduce(function(acc, entry) {
    var source = entry.source || entry.title;
    acc[normalizeHomeText(source)] = { id: slug(source), name: source };
    return acc;
  }, {});

  return wanted.map(function(entry) {
    var target = normalizeHomeText(entry.source || entry.title);
    var found = (tree || []).find(function(item) { return normalizeHomeText(item.name) === target; });
    var base = found || fallbacks[target] || null;
    if (!base) return null;
    var item = Object.assign({}, base);
    item.homeTitle = entry.title;
    if (entry.href) item.href = entry.href;
    return item;
  }).filter(Boolean);
}

function renderHomeCategories(tree) {
  var grid = document.getElementById('home-category-grid');
  if (!grid) return;
  var categories = pickHomeCategories(tree);
  if (!categories.length) return;

  grid.innerHTML = '';
  categories.forEach(function(item) {
    var meta = homeCategoryMeta(item.homeTitle || item.name);
    var card = document.createElement('a');
    card.className = 'home-category-card';
    card.href = homeCatalogHref(item);
    card.setAttribute('aria-label', 'Ver categoria ' + meta.title);

    var img = document.createElement('img');
    img.alt = meta.title;
    img.src = meta.image;
    var media = document.createElement('span');
    media.className = 'home-category-media';
    media.appendChild(img);
    card.appendChild(media);

    // La tarjeta muestra solo la foto; el nombre va en aria-label.
    grid.appendChild(card);
  });
}

function renderHomePromo(tree) {
  var promo = document.getElementById('home-promo-card');
  if (!promo) return;
  var item = tree.find(function(cat) {
    var text = normalizeHomeText(cat.name);
    return text === 'hardware' || text === 'pc y componentes';
  }) || tree[0];
  if (!item) return;

  var meta = homeCategoryMeta(item.name);
  var img = promo.querySelector('img');
  if (img) {
    img.src = meta.image;
    img.alt = meta.title;
  }
  var kicker = promo.querySelector('.setup-kicker');
  var title = promo.querySelector('.setup-promo-title');
  var text = promo.querySelector('.setup-promo-text');
  var link = promo.querySelector('.setup-promo-link');

  // Cantidad de productos de la categoría (item.productCount).
  var cantidad = Number(item.productCount || 0);
  if (kicker) {
    kicker.textContent = cantidad > 0
      ? cantidad.toLocaleString('es-AR') + ' productos disponibles'
      : 'Productos del catalogo';
  }
  if (title) title.textContent = meta.title;
  if (text) {
    text.textContent = '';
    text.style.display = 'none';
  }
  if (link) link.innerHTML = 'Ver productos <span class="material-symbols-outlined text-[18px]">arrow_forward</span>';
  promo.onclick = function() { window.location.href = homeCatalogHref(item); };
}

function setFeaturedProductImage(media, product, image) {
  if (!media || !product || !image || media.querySelector('img')) return;
  product.image = image;
  var icon = media.querySelector('.feat-icon');
  if (icon) icon.remove();
  var img = document.createElement('img');
  img.className = 'feat-card-img';
  img.src = image;
  img.alt = product.name || 'Producto';
  img.referrerPolicy = 'no-referrer';
  attachFeaturedImageFallback(img, product, media);
  media.insertBefore(img, media.firstChild);
}

function getFeaturedImageCandidates(product, image) {
  var list = [];
  function push(url) {
    url = String(url || '').trim();
    if (url && list.indexOf(url) === -1) list.push(url);
  }
  push(image);
  push(product && product.image);
  push(product && product.supplierImage);
  var extra = product && (product.imageCandidates || product.apiImageCandidates);
  if (Array.isArray(extra)) extra.forEach(push);
  else push(extra);
  return list;
}

function attachFeaturedImageFallback(img, product, media) {
  if (!img || !product || !media) return;
  var candidates = getFeaturedImageCandidates(product, img.getAttribute('src'));
  img.dataset.fallbackIndex = '0';
  img.onerror = function() {
    var nextIndex = Number(img.dataset.fallbackIndex || 0) + 1;
    if (nextIndex < candidates.length) {
      img.dataset.fallbackIndex = String(nextIndex);
      product.image = candidates[nextIndex];
      img.src = candidates[nextIndex];
      return;
    }
    img.remove();
    if (!media.querySelector('.feat-icon')) {
      var icon = document.createElement('span');
      icon.className = 'material-symbols-outlined feat-icon';
      icon.textContent = product.icon || 'inventory_2';
      media.insertBefore(icon, media.firstChild);
    }
  };
}

async function hydrateFeaturedProductImage(product, media) {
  if (!window.SupabaseStore || !window.SupabaseStore.findMercadoLibreImage) return;
  var image = await window.SupabaseStore.findMercadoLibreImage(product);
  setFeaturedProductImage(media, product, image);
}

function createFeaturedProductCard(product) {
  var card = document.createElement('div');
  card.className = 'featured-card group';
  card.dataset.productCard = '';
  card.onclick = function() { window.location.href = homeProductHref(product); };

  var media = document.createElement('div');
  media.className = 'feat-img-wrap';
  if (product.image) {
    var img = document.createElement('img');
    img.className = 'feat-card-img';
    img.src = product.image;
    img.alt = product.name;
    img.referrerPolicy = 'no-referrer';
    attachFeaturedImageFallback(img, product, media);
    media.appendChild(img);
  } else {
    var icon = document.createElement('span');
    icon.className = 'material-symbols-outlined feat-icon';
    icon.textContent = product.icon || 'inventory_2';
    media.appendChild(icon);
    hydrateFeaturedProductImage(product, media);
  }
  // Tarjeta de producto, igual a la del catálogo.
  var esProveedor = product.fulfillment === 'provider' || product.sourceIntegration === 'invid';
  card.appendChild(media);

  var body = document.createElement('div');
  body.className = 'feat-body';

  var stockState = typeof getProductStockState === 'function' ? getProductStockState(product) : null;

  var tag = document.createElement('p');
  tag.className = 'feat-tag';
  // Corrige textos de categoría mal escritos en Access (displayCatalogText).
  tag.textContent = String(product.sourceLabel || product.category || 'Catálogo')
    .replace(/\bAccessorios\b/gi, 'Accesorios')
    .replace(/\bAccessorio\b/gi, 'Accesorio');
  body.appendChild(tag);

  var name = document.createElement('p');
  name.className = 'feat-name';
  name.textContent = product.name;
  body.appendChild(name);

  var foot = document.createElement('div');
  foot.className = 'feat-foot';
  var priceWrap = document.createElement('div');
  priceWrap.className = 'feat-price-wrap';
  var price = document.createElement('p');
  price.className = 'feat-price';
  price.textContent = formatHomeMoney(product.price);
  priceWrap.appendChild(price);
  // Una sola línea de estado bajo el precio: manda el stock, si no la entrega.
  var estadoStock = stockState ? stockState.status : 'unknown';
  var estado = document.createElement('span');
  if (estadoStock === 'out') {
    estado.className = 'feat-state is-out';
    estado.textContent = 'Sin stock';
  } else if (estadoStock === 'low') {
    estado.className = 'feat-state is-low';
    estado.textContent = 'Quedan pocas';
  } else if (esProveedor) {
    estado.className = 'feat-state is-provider';
    estado.textContent = 'Llega en 48 hs';
  } else {
    estado.className = 'feat-state is-local';
    estado.textContent = 'En local';
  }
  priceWrap.appendChild(estado);
  foot.appendChild(priceWrap);

  var btn = document.createElement('button');
  btn.className = 'feat-btn';
  btn.type = 'button';
  var byOrder = typeof isByOrderProduct === 'function' && isByOrderProduct(product);
  var btnIcon = document.createElement('span');
  btnIcon.className = 'material-symbols-outlined';
  btnIcon.setAttribute('aria-hidden', 'true');
  btnIcon.textContent = byOrder ? 'schedule' : 'add_shopping_cart';
  btn.appendChild(btnIcon);
  btn.title = byOrder ? 'A pedido' : 'Agregar al carrito';
  btn.setAttribute('aria-label', 'Agregar ' + (product.name || 'producto') + ' al carrito');
  btn.addEventListener('click', function(event) {
    event.stopPropagation();
    if (typeof addToCartUI !== 'function') return;
    addToCartUI(btn, {
      id: product.slug,
      name: product.name,
      price: product.price,
      ref: product.model || '',
      category: product.sourceLabel || product.category || '',
      image: product.image || '',
      stock: product.stock,
      accessId: product.accessId || product.id || '',
      productId: product.productId || '',
      source: product.source || '',
      sourceIntegration: product.sourceIntegration || '',
      sourceLabel: product.sourceLabel || '',
      byOrder: byOrder
    });
  });
  foot.appendChild(btn);
  body.appendChild(foot);
  card.appendChild(body);
  return card;
}

function homeFeaturedProductText(product) {
  return normalizeHomeText([
    product && product.name,
    product && product.subtitle,
    product && product.description,
    product && product.sourceLabel,
    product && product.category,
    product && product.rootCategory,
    product && product.model,
    product && product.codigo,
    product && product.code
  ].filter(Boolean).join(' '));
}

function isUsableHomeFeaturedProduct(product) {
  if (!product || !product.name || !product.slug) return false;
  if (Number(product.price || 0) <= 0) return false;
  var text = homeFeaturedProductText(product);
  var hiddenTerms = [
    'servicio',
    'arreglo',
    'consola de juego',
    'juegos digitales',
    'cargar mercado pago',
    'nota de credito',
    'estacionamiento',
    'actualizacion kinect'
  ];
  return !hiddenTerms.some(function(term) {
    if (term === 'consola de juego') {
      return text.indexOf(term) !== -1 && text.indexOf('playstation 5') === -1 && text.indexOf('ps5') === -1;
    }
    return text.indexOf(term) !== -1;
  });
}

function compareHomeFeaturedProducts(a, b) {
  var imageDiff = Number(!!b.image) - Number(!!a.image);
  if (imageDiff !== 0) return imageDiff;

  var stockDiff = Number(Number(b.stock || 0) > 0) - Number(Number(a.stock || 0) > 0);
  if (stockDiff !== 0) return stockDiff;

  return String(a.name || '').localeCompare(String(b.name || ''), 'es');
}

function productMatchesFeaturedRule(product, rule) {
  var text = homeFeaturedProductText(product);
  var categoryText = normalizeHomeText([product && product.category, product && product.rootCategory].filter(Boolean).join(' '));
  var labelText = normalizeHomeText(product && product.sourceLabel);
  var isConsoleCategory = categoryText.indexOf('consolas de juegos') !== -1 || labelText.indexOf('consola') === 0;
  var isConsoleAccessoryCategory = categoryText.indexOf('accesorios consolas') !== -1 || labelText.indexOf('accessorios') !== -1 || labelText.indexOf('accesorios') !== -1;
  var isJoystickAccessoryOnly = ['adaptador', 'base', 'cable', 'funda', 'cubre', 'bateria', 'caja', 'pilas', 'cargador', 'ventilador', 'cooler', 'usb hub'].some(function(term) {
    return text.indexOf(term) !== -1;
  });
  var isJoystick = (text.indexOf('joystick') !== -1 || text.indexOf('dualsense') !== -1 || text.indexOf('dualshock') !== -1) && !isJoystickAccessoryOnly;
  var isPs5 = text.indexOf('ps5') !== -1 || text.indexOf('playstation 5') !== -1;
  var isPs4 = text.indexOf('ps4') !== -1 || text.indexOf('playstation 4') !== -1;

  if (rule === 'ps5-console') return isPs5 && isConsoleCategory && !isJoystick;
  if (rule === 'ps4-console') return isPs4 && isConsoleCategory && !isJoystick;
  if (rule === 'ps5-joystick') return isPs5 && isJoystick;
  if (rule === 'ps4-joystick') return isPs4 && isJoystick;
  if (rule === 'any-joystick') return isJoystick;
  if (rule === 'console-extra') return isConsoleCategory || isConsoleAccessoryCategory;
  return false;
}

function pickPreferredHomeFeaturedProducts(products) {
  var seen = {};
  var pool = (products || [])
    .filter(isUsableHomeFeaturedProduct)
    .filter(function(product) {
      if (!product.slug || seen[product.slug]) return false;
      seen[product.slug] = true;
      return true;
    })
    .sort(compareHomeFeaturedProducts);

  var selected = [];
  var selectedSlugs = {};
  function addFirst(rule) {
    var found = pool.find(function(product) {
      return !selectedSlugs[product.slug] && productMatchesFeaturedRule(product, rule);
    });
    if (!found) return;
    selected.push(found);
    selectedSlugs[found.slug] = true;
  }

  [
    'ps5-console',
    'ps4-console',
    'ps5-joystick',
    'ps4-joystick',
    'any-joystick',
    'console-extra'
  ].forEach(addFirst);

  pool.forEach(function(product) {
    if (selected.length >= 6 || selectedSlugs[product.slug]) return;
    if (productMatchesFeaturedRule(product, 'any-joystick')) {
      selected.push(product);
      selectedSlugs[product.slug] = true;
    }
  });

  pool.forEach(function(product) {
    if (selected.length >= 6 || selectedSlugs[product.slug]) return;
    if (productMatchesFeaturedRule(product, 'console-extra')) {
      selected.push(product);
      selectedSlugs[product.slug] = true;
    }
  });

  pool.forEach(function(product) {
    if (selected.length >= 6 || selectedSlugs[product.slug]) return;
    selected.push(product);
    selectedSlugs[product.slug] = true;
  });

  return selected.slice(0, 6);
}

/* "Mejorá tu setup": una fila por categoría.
   Cada fila es un carrusel con productos del local (Access) y de Invid. */
var SETUP_GROUPS = [
  { gridId: 'home-featured-processors', words: ['procesador'], invid: ['AMD', 'Intel'] },
  // Periféricos solo de Invid (words vacío: no busca en Access).
  { gridId: 'home-featured-perifericos', words: [], invid: ['Mouse', 'Teclados', 'Teclado + Mouse', 'Mousepads', 'Web Cam', 'Micrófonos'] },
  // "consolas de juegos" para no incluir "Accesorios Consolas".
  { gridId: 'home-featured-consolas', words: ['consolas de juegos'] }
];

function findHomeTreeNode(tree, words) {
  var found = null;
  (function walk(nodes) {
    (nodes || []).forEach(function(node) {
      if (found || !node) return;
      var name = normalizeHomeText(node.name);
      if (words.some(function(word) { return name.indexOf(normalizeHomeText(word)) !== -1; })) {
        found = node;
        return;
      }
      walk(node.children);
    });
  })(tree);
  return found;
}

async function loadSetupGroupProducts(tree, group) {
  var lists = [];
  var node = findHomeTreeNode(tree, group.words);
  if (node) {
    lists.push(await fetchHomeProductsForCategory(node).catch(function() { return []; }));
  }

  var store = window.SupabaseStore;
  if (group.invid && group.invid.length && store && store.fetchInvidPcProductsByCategories) {
    lists.push(await store.fetchInvidPcProductsByCategories(group.invid).catch(function() { return []; }));
  }

  var seen = {};
  return lists
    .reduce(function(all, list) { return all.concat(list || []); }, [])
    .filter(isUsableHomeFeaturedProduct)
    .filter(function(product) {
      if (seen[product.slug]) return false;
      seen[product.slug] = true;
      return true;
    })
    .sort(compareHomeFeaturedProducts)
    .slice(0, 12);
}

function renderSetupGroup(gridId, products) {
  var grid = document.getElementById(gridId);
  if (!grid) return;
  var section = grid.closest('.setup-product-group');

  // Esconde lo que no tiene stock y lo de Invid que ya tenemos en el local.
  if (typeof dtFiltrarProductosVisibles === 'function') products = dtFiltrarProductosVisibles(products);
  products = products || [];

  // Sin productos se oculta la fila.
  if (!products.length) {
    if (section) section.style.display = 'none';
    return;
  }

  if (section) section.style.display = '';
  grid.innerHTML = '';
  products.forEach(function(product) {
    grid.appendChild(createFeaturedProductCard(product));
  });
}

async function loadHomeSetupGroups(tree) {
  await Promise.all(SETUP_GROUPS.map(async function(group) {
    var products = await loadSetupGroupProducts(tree, group).catch(function() { return []; });
    renderSetupGroup(group.gridId, products);
  }));
  startSetupAutoplay();
}

var SETUP_AUTOPLAY_MS = 2500;
// Un solo reloj para todas las filas: avanzan juntas y al mismo ritmo.
var setupAutoplayReloj = null;
var setupAutoplayPausadas = {};

// Avance automático; se pausa con hover, foco, toque, pestaña oculta
// o preferencia de movimiento reducido.
function startSetupAutoplay() {
  var menosMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (menosMovimiento) return;

  SETUP_GROUPS.forEach(function(group) {
    var grid = document.getElementById(group.gridId);
    if (!grid || grid.dataset.autoplayListo === '1') return;
    var section = grid.closest('.setup-product-group');
    if (!section || section.style.display === 'none') return;

    grid.dataset.autoplayListo = '1';

    function frenar() { detenerSetupAutoplay(group.gridId); }
    function seguir() { reanudarSetupAutoplay(group.gridId); }

    section.addEventListener('pointerenter', frenar);
    section.addEventListener('pointerleave', seguir);
    section.addEventListener('focusin', frenar);
    section.addEventListener('focusout', seguir);
    grid.addEventListener('touchstart', frenar, { passive: true });
    grid.addEventListener('touchend', seguir, { passive: true });
  });

  iniciarRelojSetup();

  if (!document.body.dataset.autoplayVisibilidad) {
    document.body.dataset.autoplayVisibilidad = '1';
    document.addEventListener('visibilitychange', function() {
      if (document.hidden) {
        window.clearInterval(setupAutoplayReloj);
        setupAutoplayReloj = null;
      } else {
        iniciarRelojSetup();
      }
    });
  }
}

function iniciarRelojSetup() {
  if (setupAutoplayReloj || document.hidden) return;
  setupAutoplayReloj = window.setInterval(function() {
    SETUP_GROUPS.forEach(function(group) {
      var grid = document.getElementById(group.gridId);
      if (!grid || grid.dataset.autoplayListo !== '1') return;
      if (setupAutoplayPausadas[group.gridId]) return;
      if (grid.scrollWidth <= grid.clientWidth + 4) return;
      moveSetupCarousel(group.gridId, 1);
    });
  }, SETUP_AUTOPLAY_MS);
}

function detenerSetupAutoplay(gridId) {
  setupAutoplayPausadas[gridId] = true;
}

// La fila retoma en el próximo paso del reloj común, así sigue sincronizada.
function reanudarSetupAutoplay(gridId) {
  delete setupAutoplayPausadas[gridId];
  iniciarRelojSetup();
}

/* Flechas de cada fila (reciben el id de la grilla). */
function moveSetupCarousel(gridId, direction) {
  var grid = document.getElementById(gridId);
  var card = grid && grid.querySelector('.featured-card');
  if (!grid || !card) return;

  var styles = window.getComputedStyle(grid);
  var gap = parseFloat(styles.columnGap || styles.gap || 0) || 0;
  var step = card.getBoundingClientRect().width + gap;
  var atEnd = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 4;
  var atStart = grid.scrollLeft <= 4;

  // El destino se calcula por número de tarjeta para que siempre quede
  // alineada al borde, sin tarjetas cortadas a la izquierda.
  var target;
  if (direction > 0 && atEnd) target = 0;
  else if (direction < 0 && atStart) target = grid.scrollWidth;
  else target = Math.max(0, Math.round(grid.scrollLeft / step) + direction) * step;

  var from = grid.scrollLeft;
  grid.scrollTo({ left: target, behavior: 'smooth' });

  // Si el navegador no anima el desplazamiento, se mueve directo
  // para que la flecha siempre responda.
  window.setTimeout(function () {
    if (Math.abs(grid.scrollLeft - from) < 2) {
      var snap = grid.style.scrollSnapType;
      var behavior = grid.style.scrollBehavior;
      grid.style.scrollSnapType = 'none';
      grid.style.scrollBehavior = 'auto';
      grid.scrollLeft = target;
      grid.style.scrollSnapType = snap;
      grid.style.scrollBehavior = behavior;
    }
  }, 350);
}

function collectHomeAccessSubcategoryIds(item) {
  var ids = [];
  function walk(node) {
    if (!node) return;
    if (node.accessSubcategoryId && ids.indexOf(String(node.accessSubcategoryId)) === -1) {
      ids.push(String(node.accessSubcategoryId));
    }
    (node.children || []).forEach(walk);
  }
  walk(item);
  return ids;
}

async function fetchHomeProductsForCategory(item) {
  if (!window.SupabaseStore) return [];

  var subcategoryIds = collectHomeAccessSubcategoryIds(item);
  if ((item.useChildrenForProducts || !item.accessCategoryId) && subcategoryIds.length && window.SupabaseStore.fetchAccessProductsBySubcategory) {
    var groups = await Promise.all(subcategoryIds.map(function(id) {
      return window.SupabaseStore.fetchAccessProductsBySubcategory(id).catch(function() { return []; });
    }));
    return groups.reduce(function(all, group) {
      return all.concat(group || []);
    }, []);
  }

  if (item.accessCategoryId && window.SupabaseStore.fetchAccessProductsByCategory) {
    return window.SupabaseStore.fetchAccessProductsByCategory(item.accessCategoryId).catch(function() { return []; });
  }

  return [];
}

async function loadHomeCatalogSections() {
  if (!window.SupabaseStore || !window.SupabaseStore.isReady || !window.SupabaseStore.isReady()) return;
  if (!window.SupabaseStore.fetchAccessCatalogTree) return;

  try {
    var tree = await window.SupabaseStore.fetchAccessCatalogTree();
    if (!tree || !tree.length) return;
    renderHomeCategories(tree);
    await loadHomeSetupGroups(tree);
  } catch (err) {
    console.warn('No se pudo actualizar el inicio desde Supabase:', err);
  }
}

function setHomeAdminLinksVisible(visible) {
  document.querySelectorAll('[data-admin-link]').forEach(function(link) {
    link.style.display = visible ? '' : 'none';
  });
}

// Contador de pedidos pendientes junto a "Admin" (mismo estilo que .dt-badge).
// Solo se consulta si el usuario es administrador.
function setHomeAdminBadge(cantidad) {
  document.querySelectorAll('[data-admin-link]').forEach(function(link) {
    link.style.position = 'relative';
    var badge = link.querySelector('.dt-badge');
    if (!cantidad) { badge && badge.remove(); return; }
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'dt-badge';
      badge.style.cssText = 'position:absolute;top:-8px;right:-14px;background:#5b6cff;color:#fff;font-family:"Space Grotesk",sans-serif;font-weight:700;font-size:10px;min-width:18px;height:18px;display:flex;align-items:center;justify-content:center;padding:0 3px;pointer-events:none;z-index:10;border-radius:9px;';
      link.appendChild(badge);
    }
    badge.textContent = cantidad > 99 ? '99+' : cantidad;
  });
}

async function checkHomePendingOrders(token) {
  var cfg = window.CONFIG || {};
  try {
    var response = await fetch(cfg.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/rpc/admin_list_orders', {
      method: 'POST',
      headers: {
        apikey: cfg.SUPABASE_PUBLISHABLE_KEY,
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ limit_count: 80 })
    });
    if (!response.ok) return;
    var orders = await response.json();
    var pendientes = (orders || []).filter(function(o) { return o && o.estado === 'pendiente'; }).length;
    setHomeAdminBadge(pendientes);
  } catch (error) {
    // Si falla, no se muestra el contador.
  }
}

async function checkHomeAdminAccess() {
  setHomeAdminLinksVisible(false);

  var cfg = window.CONFIG || {};
  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_PUBLISHABLE_KEY) return;
  if (!window.SupabaseStore || !window.SupabaseStore.getAccessToken) return;

  try {
    var token = await window.SupabaseStore.getAccessToken();
    if (!token) return;

    // El botón de administración solo se muestra con sesión de administrador.
    var response = await fetch(cfg.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/rpc/admin_current_user', {
      method: 'POST',
      headers: {
        apikey: cfg.SUPABASE_PUBLISHABLE_KEY,
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: '{}'
    });
    if (!response.ok) return;

    var admin = await response.json();
    var esAdmin = Boolean(admin && admin.is_admin);
    setHomeAdminLinksVisible(esAdmin);
    if (esAdmin) checkHomePendingOrders(token);
  } catch (error) {
    setHomeAdminLinksVisible(false);
  }
}

document.addEventListener('DOMContentLoaded', function() {
  updateCartBadge();
  checkStoreStatus();
  setInterval(checkStoreStatus, 60000);
  initHomeHeroCarousel();
  loadHomeCatalogSections();
  checkHomeAdminAccess();
});

/* Aparición de secciones al hacer scroll (IntersectionObserver). */

(function initRevelado() {
  function arrancar() {
    // El hero no se anima.
    var selectores = [
      '#categorias > .container > *',
      '#categorias > *:not(.dt-halo)',
      '#destacados > *:not(.dt-halo)',
      '#servicios > *:not(.dt-halo)',
      '#contacto > *:not(.dt-halo)'
    ];

    var bloques = [];
    selectores.forEach(function(sel) {
      try {
        [].forEach.call(document.querySelectorAll(sel), function(el) {
          if (bloques.indexOf(el) === -1) bloques.push(el);
        });
      } catch (e) {}
    });

    if (!bloques.length) return;

    // Sin soporte: se muestra todo.
    if (!('IntersectionObserver' in window)) return;

    bloques.forEach(function(el, i) {
      el.classList.add('dt-reveal');
      // Pequeño retraso escalonado.
      el.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms';
    });

    var obs = new IntersectionObserver(function(entradas) {
      entradas.forEach(function(e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('dt-visible');
        obs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    bloques.forEach(function(el) { obs.observe(el); });

    // Respaldo: a los 2 segundos se muestra todo aunque el observador no dispare.
    window.setTimeout(function() {
      bloques.forEach(function(el) { el.classList.add('dt-visible'); });
    }, 2000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arrancar);
  } else {
    arrancar();
  }
})();

// Halo azul de categorías y servicios: guarda dónde está el mouse dentro de la tarjeta.
document.addEventListener('mousemove', function (e) {
  var card = e.target.closest && e.target.closest('#home-category-grid .home-category-card, #servicios .grid > article');
  if (!card) return;
  var r = card.getBoundingClientRect();
  card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  card.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { passive: true });
