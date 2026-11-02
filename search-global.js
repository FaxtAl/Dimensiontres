/**
 * search-global.js - Sugerencias de productos en el buscador del nav.
 * Busca en el catálogo real (SupabaseStore) y abre el catálogo con la búsqueda.
 */
(function() {
  var productCache = null;
  var loadingPromise = null;
  var timers = new WeakMap();
  var searchRanking = window.DimensionTresSearch;

  function normalize(value) {
    if (searchRanking) return searchRanking.normalize(value);
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatPrice(value) {
    var amount = Number(value || 0);
    if (!Number.isFinite(amount) || amount <= 0) return '';
    return (CONFIG.CURRENCY_SYMBOL || '$') + amount.toLocaleString('es-AR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
  }


  function productUrl(product) {
    var slug = product.slug || (product.source === 'access' ? 'access-' + product.id : product.id);
    return 'producto.html?id=' + encodeURIComponent(slug);
  }

  function collectSubcategoryIds(items, out) {
    (items || []).forEach(function(item) {
      var fallback = String(item.id || '').match(/^subcat-(.+)$/);
      var subId = item.accessSubcategoryId || (fallback ? fallback[1] : '');
      if (subId) out.push(String(subId));
      if (item.children && item.children.length) collectSubcategoryIds(item.children, out);
    });
  }

  function collectInvidCategoryNames(items, out) {
    (items || []).forEach(function(item) {
      var name = item.invidCategoryName || item.name;
      if (name) out.push(String(name));
      if (item.children && item.children.length) collectInvidCategoryNames(item.children, out);
    });
  }

  function uniqueProducts(products) {
    var seen = new Set();
    return (products || []).filter(function(product) {
      if (!product) return false;
      var id = [
        product.source || '',
        product.id || product.accessId || product.productId || product.codigo || product.code || product.name || ''
      ].join(':');
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }

  async function runChunks(values, size, worker) {
    var out = [];
    for (var i = 0; i < values.length; i += size) {
      var chunk = values.slice(i, i + size);
      var rows = await Promise.all(chunk.map(worker));
      rows.forEach(function(list) { out.push.apply(out, list || []); });
    }
    return out;
  }

  async function loadProducts() {
    if (productCache) return productCache;
    if (loadingPromise) return loadingPromise;

    loadingPromise = (async function() {
      if (!window.SupabaseStore || !window.SupabaseStore.isReady()) return [];

      var accessPromise = (async function() {
        if (!window.SupabaseStore.fetchAccessCatalogTree || !window.SupabaseStore.fetchAccessProductsBySubcategory) return [];
        var tree = await window.SupabaseStore.fetchAccessCatalogTree();
        var ids = [];
        collectSubcategoryIds(tree, ids);
        ids = Array.from(new Set(ids));
        return runChunks(ids, 6, function(id) {
          return window.SupabaseStore.fetchAccessProductsBySubcategory(id);
        });
      })();

      var invidPromise = (async function() {
        if (!window.SupabaseStore.fetchInvidPcCatalogTree) return [];
        var tree = await window.SupabaseStore.fetchInvidPcCatalogTree();
        var names = [];
        collectInvidCategoryNames(tree, names);
        names = Array.from(new Set(names));
        if (!names.length) return [];
        if (window.SupabaseStore.fetchInvidPcProductsByCategories) {
          return window.SupabaseStore.fetchInvidPcProductsByCategories(names);
        }
        if (window.SupabaseStore.fetchInvidPcProductsByCategory) {
          return runChunks(names, 6, function(name) {
            return window.SupabaseStore.fetchInvidPcProductsByCategory(name);
          });
        }
        return [];
      })();

      var results = await Promise.allSettled([accessPromise, invidPromise]);
      var products = [];
      results.forEach(function(result) {
        if (result.status === 'fulfilled') products = products.concat(result.value || []);
      });
      products = uniqueProducts(products);
      // Mismas reglas que el catálogo: sin stock no se muestra.
      if (typeof window.dtFiltrarProductosVisibles === 'function') products = window.dtFiltrarProductosVisibles(products);
      productCache = products;
      return productCache;
    })();

    return loadingPromise;
  }

  function scoreProduct(product, query) {
    return searchRanking ? searchRanking.scoreProduct(product, query) : 0;
  }

  // Resalta en el nombre las palabras buscadas, sin distinguir mayúsculas ni acentos.
  function appendHighlighted(el, text, query) {
    text = String(text || '');
    var tokens = normalize(query).split(' ').filter(function(token) { return token.length >= 2; });
    var plain = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      plain += ch.length === 1 ? ch : text[i].toLowerCase();
    }
    var marks = new Array(text.length).fill(false);
    tokens.forEach(function(token) {
      var from = 0;
      var at;
      while ((at = plain.indexOf(token, from)) !== -1) {
        for (var k = at; k < at + token.length; k++) marks[k] = true;
        from = at + token.length;
      }
    });
    var buffer = '';
    var marked = false;
    function flush() {
      if (!buffer) return;
      if (marked) {
        var mark = document.createElement('mark');
        mark.className = 'global-search-hl';
        mark.textContent = buffer;
        el.appendChild(mark);
      } else {
        el.appendChild(document.createTextNode(buffer));
      }
      buffer = '';
    }
    for (var j = 0; j < text.length; j++) {
      if (marks[j] !== marked) { flush(); marked = marks[j]; }
      buffer += text[j];
    }
    flush();
  }

  // Etiqueta de disponibilidad para la lista de sugerencias.
  function availabilityTag(product) {
    product = product || {};
    var raw = product.stock;
    var known = raw !== null && raw !== undefined && raw !== '' && Number.isFinite(Number(raw));
    if (!product.byOrder && known && Number(raw) <= 0) return { text: 'Sin stock', cls: 'is-out' };
    if (product.byOrder) return { text: 'A pedido', cls: 'is-order' };
    if (product.fulfillment === 'provider' || product.source === 'invid') return { text: 'Llega en 48 hs', cls: 'is-provider' };
    return { text: 'En el local', cls: 'is-local' };
  }

  function getSuggestions(products, query) {
    var normalized = normalize(query);
    if (normalized.length < 2) return [];

    return products
      .map(function(product) {
        return { product: product, score: scoreProduct(product, normalized) };
      })
      .filter(function(entry) { return entry.score > 0; })
      .sort(function(a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return String(a.product.name || '').localeCompare(String(b.product.name || ''));
      })
      .slice(0, 8)
      .map(function(entry) { return entry.product; });
  }

  function ensureBox(input) {
    var host = input.closest('.relative') || input.parentElement;
    if (!host) return null;
    host.classList.add('global-search-host');

    var box = host.querySelector('.global-search-suggestions');
    if (!box) {
      box = document.createElement('div');
      box.className = 'global-search-suggestions';
      host.appendChild(box);
    }
    return box;
  }

  function getSearchImageCandidates(product, image) {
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

  function attachSearchImageFallback(img, product, thumb) {
    var candidates = getSearchImageCandidates(product, img && img.getAttribute('src'));
    img.dataset.fallbackIndex = '0';
    img.onerror = function() {
      var nextIndex = Number(img.dataset.fallbackIndex || 0) + 1;
      if (nextIndex < candidates.length) {
        img.dataset.fallbackIndex = String(nextIndex);
        product.image = candidates[nextIndex];
        img.src = candidates[nextIndex];
        return;
      }
      thumb.innerHTML = '<span class="material-symbols-outlined">inventory_2</span>';
    };
  }

  function hideBox(input) {
    var box = ensureBox(input);
    if (box) box.classList.remove('active');
  }

  function renderLoading(input) {
    var box = ensureBox(input);
    if (!box) return;
    box.innerHTML = '<div class="global-search-empty">Buscando en todo el catalogo...</div>';
    box.classList.add('active');
  }

  function productSearchLocation(product) {
    product = product || {};
    return product.sourceLabel ||
      product.subcategory ||
      product.subcategoria ||
      product.category ||
      product.categoria ||
      product.rootCategory ||
      product.subtitle ||
      product.brand ||
      product.marca ||
      'Catalogo';
  }

  function renderViewAll(input, query, box) {
    var item = document.createElement('button');
    item.type = 'button';
    item.className = 'global-search-suggestion global-search-view-all';
    item.addEventListener('click', function() {
      goToCatalog(input);
    });

    var thumb = document.createElement('span');
    thumb.className = 'global-search-thumb';
    thumb.innerHTML = '<span class="material-symbols-outlined">search</span>';

    var copy = document.createElement('span');
    copy.className = 'global-search-copy';

    var name = document.createElement('span');
    name.className = 'global-search-name';
    name.textContent = 'Ver todos los resultados';

    var meta = document.createElement('span');
    meta.className = 'global-search-meta';
    meta.textContent = String(query || '').trim();

    copy.appendChild(name);
    copy.appendChild(meta);
    item.appendChild(thumb);
    item.appendChild(copy);
    box.appendChild(item);
  }

  function renderSuggestions(input, products, query, similar) {
    var box = ensureBox(input);
    if (!box) return;

    box.innerHTML = '';
    if (!products.length) {
      var none = document.createElement('div');
      none.className = 'global-search-empty';
      none.textContent = 'No encontramos "' + String(query || '').trim() + '". Probá con otra palabra o con el código.';
      box.appendChild(none);
      renderViewAll(input, query, box);
      box.classList.add('active');
      return;
    }
    if (similar) {
      var note = document.createElement('div');
      note.className = 'global-search-empty';
      note.textContent = 'No encontramos "' + String(query || '').trim() + '" exacto. Te pueden servir:';
      box.appendChild(note);
    }

    products.forEach(function(product) {
      var productName = product.name || product.nombre || product.title || product.titulo || product.producto || product.descripcion || product.description || product.codigo || product.code || product.id || 'Producto';
      var productMeta = 'En ' + productSearchLocation(product);

      var item = document.createElement('button');
      item.type = 'button';
      item.className = 'global-search-suggestion';
      item.addEventListener('click', function() {
        window.location.href = productUrl(product);
      });

      var thumb = document.createElement('span');
      thumb.className = 'global-search-thumb';
      if (product.image) {
        var img = document.createElement('img');
        img.src = product.image;
        img.alt = productName || 'Producto';
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        attachSearchImageFallback(img, product, thumb);
        thumb.appendChild(img);
      } else {
        thumb.innerHTML = '<span class="material-symbols-outlined">' + (product.icon || 'inventory_2') + '</span>';
      }

      var copy = document.createElement('span');
      copy.className = 'global-search-copy';

      var name = document.createElement('span');
      name.className = 'global-search-name';
      appendHighlighted(name, productName || 'Producto', query);

      var meta = document.createElement('span');
      meta.className = 'global-search-meta';
      var tag = availabilityTag(product);
      var tagEl = document.createElement('span');
      tagEl.className = 'global-search-tag ' + tag.cls;
      tagEl.textContent = tag.text;
      meta.appendChild(tagEl);
      meta.appendChild(document.createTextNode(productMeta || 'En Catalogo'));

      var price = document.createElement('span');
      price.className = 'global-search-price';
      price.textContent = formatPrice(product.price);

      copy.appendChild(name);
      copy.appendChild(meta);
      item.appendChild(thumb);
      item.appendChild(copy);
      item.appendChild(price);
      box.appendChild(item);
    });

    renderViewAll(input, query, box);
    box.classList.add('active');
  }

  function renderCatalogShortcut(input, query) {
    var box = ensureBox(input);
    if (!box) return;

    box.innerHTML = '';
    box.innerHTML = '<div class="global-search-empty">No aparecio en la vista rapida.</div>';
    renderViewAll(input, query, box);
    box.classList.add('active');
  }

  function goToCatalog(input) {
    var query = String(input.value || '').trim();
    if (!query) return;
    window.location.href = 'catalogo.html?q=' + encodeURIComponent(query);
  }

  function attachSearch(input) {
    if (!input || input.dataset.globalSearchReady === 'true') return;
    input.dataset.globalSearchReady = 'true';

    var host = input.closest('.relative') || input.parentElement;
    var button = host ? host.querySelector('button[aria-label="Buscar"], button') : null;

    input.setAttribute('autocomplete', 'off');
    input.addEventListener('keydown', function(event) {
      var box = ensureBox(input);
      var items = box && box.classList.contains('active')
        ? Array.prototype.slice.call(box.querySelectorAll('.global-search-suggestion'))
        : [];
      var current = items.findIndex(function(item) { return item.classList.contains('is-active'); });
      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && items.length) {
        // Flechas arriba/abajo para recorrer las sugerencias.
        event.preventDefault();
        var next = event.key === 'ArrowDown'
          ? (current + 1) % items.length
          : (current <= 0 ? items.length - 1 : current - 1);
        items.forEach(function(item, index) { item.classList.toggle('is-active', index === next); });
        items[next].scrollIntoView({ block: 'nearest' });
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (current >= 0 && items[current]) items[current].click();
        else goToCatalog(input);
      } else if (event.key === 'Escape') {
        hideBox(input);
      }
    });

    input.addEventListener('input', function() {
      var query = input.value;
      clearTimeout(timers.get(input));
      if (normalize(query).length < 2) {
        hideBox(input);
        return;
      }

      renderLoading(input);
      var timer = setTimeout(async function() {
        try {
          var products = await loadProducts();
          if (!products.length) {
            renderCatalogShortcut(input, query);
            return;
          }
          var found = getSuggestions(products, query);
          var similar = false;
          if (!found.length && searchRanking && searchRanking.similarProducts) {
            found = searchRanking.similarProducts(products, query, 6);
            similar = found.length > 0;
          }
          renderSuggestions(input, found, query, similar);
        } catch (error) {
          console.warn('No se pudo cargar la busqueda global:', error);
          renderCatalogShortcut(input, query);
        }
      }, 220);
      timers.set(input, timer);
    });

    input.addEventListener('focus', function() {
      if (normalize(input.value).length >= 2) input.dispatchEvent(new Event('input'));
    });

    if (button) {
      button.addEventListener('click', function(event) {
        event.preventDefault();
        goToCatalog(input);
      });
    }
  }

  document.addEventListener('click', function(event) {
    if (!event.target.closest('.global-search-host')) {
      document.querySelectorAll('.global-search-suggestions.active').forEach(function(box) {
        box.classList.remove('active');
      });
    }
  });

  document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('[data-global-search], #search-input').forEach(attachSearch);
  });

})();
