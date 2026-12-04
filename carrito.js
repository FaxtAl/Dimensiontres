/**
 * carrito.js - Página del carrito.
 * Requiere config.js y cart.js cargados antes.
 */

// CONFIG se define en config.js.
// Los precios de Access ya incluyen IVA: el carrito no suma impuestos.
var TAX         = 0;
var mercadoPagoInstallments = 12;
var TRANSFER_PAYMENT = {
  alias: 'dimension3',
  holder: 'Carlos Priarollo',
  email: 'carlos_p4525@hotmail.com'
};

// Cupones de descuento. El servidor (api/order-create.php) recibe el código
// en promo_code y es quien debe validarlo y aplicarlo al total real del pedido.
var CUPONES = {
  PRIMERACOMPRA: { porcentaje: 5, descripcion: '5% de descuento en tu primera compra' }
};
var CUPON_STORAGE_KEY = 'dt_cupon_carrito';
var cuponAplicado = leerCuponGuardado();

// Se guarda en sessionStorage para no perderlo al ir a iniciar sesión y volver.
function leerCuponGuardado() {
  try {
    var code = sessionStorage.getItem(CUPON_STORAGE_KEY) || '';
    return CUPONES[code] ? code : '';
  } catch (error) {
    return '';
  }
}

function guardarCupon(code) {
  try {
    if (code) sessionStorage.setItem(CUPON_STORAGE_KEY, code);
    else sessionStorage.removeItem(CUPON_STORAGE_KEY);
  } catch (error) {}
}

function applyCartCoupon(event) {
  if (event) event.preventDefault();
  var input = document.getElementById('coupon-code');
  var status = document.getElementById('coupon-status');
  if (!input || !status) return;
  var code = String(input.value || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!code) {
    status.className = 'is-error';
    status.textContent = 'Ingresá un código de cupón.';
    input.focus();
    return;
  }
  if (!CUPONES[code]) {
    status.className = 'is-error';
    status.textContent = 'Ese cupón no es válido o ya venció.';
    return;
  }
  cuponAplicado = code;
  guardarCupon(code);
  updateTotals();
}

function removeCartCoupon() {
  cuponAplicado = '';
  guardarCupon('');
  var input = document.getElementById('coupon-code');
  if (input) input.value = '';
  updateTotals();
  if (input) input.focus();
}

// Muestra el estado del cupón en el formulario según cuponAplicado.
function updateCouponUI() {
  var input = document.getElementById('coupon-code');
  var status = document.getElementById('coupon-status');
  var remove = document.getElementById('coupon-remove');
  if (!status) return;
  if (!cuponAplicado) {
    if (status.className === 'is-success') {
      status.className = '';
      status.textContent = '';
    }
    if (remove) remove.hidden = true;
    return;
  }
  if (input) input.value = cuponAplicado;
  status.className = 'is-success';
  status.textContent = 'Cupón ' + cuponAplicado + ' aplicado: ' + CUPONES[cuponAplicado].descripcion + '.';
  if (remove) remove.hidden = false;
}

// Líneas del cupón para los mensajes de WhatsApp.
function couponMessageLines(totals) {
  if (!totals || !totals.descuento) return [];
  return [
    'Subtotal: ' + formatMoney(totals.subtotal),
    'Cupón ' + totals.cupon + ' (-' + totals.porcentajeDescuento + '%): -' + formatMoney(totals.descuento)
  ];
}

function selectMercadoPagoInstallments() {
  mercadoPagoInstallments = 12;
  var label = document.getElementById('mp-selected-label');
  if (label) label.textContent = 'Hasta 12 cuotas en Mercado Pago';
}

function updatePaymentMethodAmounts(totals) {
  var totalText = formatMoney(totals && totals.total ? totals.total : 0);
  var transferPrice = document.getElementById('transfer-selected-price');
  var mercadoPagoPrice = document.getElementById('mp-selected-price');
  var transferDetail = document.getElementById('transfer-total-detail');
  if (transferPrice) transferPrice.textContent = totalText;
  if (mercadoPagoPrice) mercadoPagoPrice.textContent = totalText;
  if (transferDetail) transferDetail.textContent = totalText;
  paintMercadoPagoCuotas(totals && totals.total ? totals.total : 0);
}

// Cuotas que se muestran en el botón de Mercado Pago (solo 3, 6 y 12).
// Tasas de api/mp-cuotas.php; si falla, las de respaldo (23/09/2026).
var MP_CUOTAS_VISIBLES = [3, 6, 12];
var MP_TASAS_RESPALDO = { 3: 19.69, 6: 32.14, 12: 55.39 };
var mpTasas = null;
var mpTasasPromesa = null;

function fetchMercadoPagoTasas(amount) {
  if (mpTasas) return Promise.resolve(mpTasas);
  if (mpTasasPromesa) return mpTasasPromesa;
  mpTasasPromesa = fetch('api/mp-cuotas.php?amount=' + encodeURIComponent(amount))
    .then(function(res) { return res.ok ? res.json() : null; })
    .then(function(data) {
      var tasas = {};
      if (data && data.ok && data.options) {
        data.options.forEach(function(o) { tasas[Number(o.installments)] = Number(o.rate_percent) || 0; });
      }
      mpTasas = MP_CUOTAS_VISIBLES.every(function(n) { return n in tasas; }) ? tasas : MP_TASAS_RESPALDO;
      return mpTasas;
    })
    .catch(function() { mpTasas = MP_TASAS_RESPALDO; return mpTasas; });
  return mpTasasPromesa;
}

function paintMercadoPagoCuotas(total) {
  var lista = document.getElementById('mp-cuotas');
  if (!lista) return;
  if (!(total > 0)) { lista.innerHTML = ''; return; }
  fetchMercadoPagoTasas(total).then(function(tasas) {
    lista.innerHTML = '';
    MP_CUOTAS_VISIBLES.forEach(function(n) {
      var rate = tasas[n] || 0;
      var cuota = Math.round(total * (1 + rate / 100) / n);
      var li = document.createElement('span');
      li.innerHTML = n + ' cuotas' + (rate <= 0 ? ' sin interés' : '') + ' de <b>' + formatMoney(cuota) + '</b>';
      lista.appendChild(li);
    });
  });
}

function fallbackCopy(text) {
  var input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', 'readonly');
  input.style.position = 'fixed';
  input.style.left = '-9999px';
  document.body.appendChild(input);
  input.select();
  try { document.execCommand('copy'); } catch (error) {}
  document.body.removeChild(input);
}

function copyTransferAlias(button) {
  var alias = TRANSFER_PAYMENT.alias;
  function done() {
    var texto = button && button.querySelector('.transfer-alias-texto');
    if (!texto) { alert('Alias copiado: ' + alias); return; }
    button.classList.add('is-copied');
    texto.textContent = '¡Copiado!';
    clearTimeout(button._copiadoTimer);
    button._copiadoTimer = setTimeout(function() {
      button.classList.remove('is-copied');
      texto.textContent = 'Copiar';
    }, 2000);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(alias).then(done).catch(function() {
      fallbackCopy(alias);
      done();
    });
    return;
  }
  fallbackCopy(alias);
  done();
}

// Los datos de transferencia se muestran al elegir ese medio de pago.
function focusTransferPanel() {
  var panel = document.querySelector('.transfer-panel');
  if (!panel) return;

  panel.classList.add('is-open');

  var boton = document.querySelector('.payment-method.is-active');
  if (boton) boton.setAttribute('aria-expanded', 'true');

  if (panel.scrollIntoView) {
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}


function formatMoney(value) {
  var amount = Number(value || 0);
  var hasCents = Math.abs(amount - Math.round(amount)) > 0.009;
  return (CONFIG.CURRENCY_SYMBOL || '$') + amount.toLocaleString('es-AR', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2
  });
}

function calculateCartTotals() {
  var sub = CartStore.getSubtotal();
  var cupon = CUPONES[cuponAplicado];
  var porcentaje = cupon ? cupon.porcentaje : 0;
  var descuento = Math.round(sub * porcentaje / 100);

  return {
    subtotal: sub,
    base: sub,
    iva: 0,
    cupon: cupon ? cuponAplicado : '',
    porcentajeDescuento: porcentaje,
    descuento: descuento,
    total: sub - descuento
  };
}

function getCartStockLabel(item) {
  if (typeof CartStore !== 'undefined' && typeof CartStore.getStockLabel === 'function') {
    return CartStore.getStockLabel(item);
  }
  var stock = item && item.stock !== undefined && item.stock !== null ? Number(item.stock) : null;
  return stock !== null && stock > 0 ? 'Stock ' + stock : 'Consultar';
}

function showCartNotice(message) {
  if (typeof cartToastMessage === 'function') {
    cartToastMessage(message, 'error');
    return;
  }
  alert(message);
}

function isPaymentSessionExpiredError(error) {
  var message = String(error && error.message ? error.message : error || '').toLowerCase();
  if (isPaymentBackendJwtConfigError(error)) return false;
  return (error && (error.code === 'session_expired' || error.code === 'session_required')) ||
    message.indexOf('session_expired') !== -1 ||
    message.indexOf('session_required') !== -1 ||
    message.indexOf('tu sesion vencio') !== -1 ||
    message.indexOf('sesion invalida') !== -1 ||
    message.indexOf('inicia sesion') !== -1 ||
    message.indexOf('sesión') !== -1;
}

function isPaymentBackendJwtConfigError(error) {
  var message = String(error && error.message ? error.message : error || '').toLowerCase();
  return message.indexOf('bad_jwt') !== -1 ||
    message.indexOf('jwt') !== -1 ||
    message.indexOf('unrecognized jwt') !== -1 ||
    message.indexOf('unable to parse or verify signature') !== -1 ||
    message.indexOf('keyfunc') !== -1;
}

async function resetCheckoutSessionAndRedirect(message) {
  try {
    if (window.SupabaseStore && window.SupabaseStore.signOutAccount) {
      await window.SupabaseStore.signOutAccount();
    }
  } catch (error) {}

  try {
    for (var i = localStorage.length - 1; i >= 0; i--) {
      var key = localStorage.key(i);
      var normalized = String(key || '').toLowerCase();
      if (normalized.indexOf('supabase') !== -1 || (normalized.indexOf('sb-') === 0 && normalized.indexOf('auth') !== -1)) {
        localStorage.removeItem(key);
      }
    }
  } catch (error) {}

  alert(message || 'Tu sesion vencio. Inicia sesion de nuevo para continuar con el pago.');
  window.location.href = 'cuenta.html?from=checkout&return=' + encodeURIComponent('carrito.html#pago');
}

function cleanCartText(value) {
  return String(value || '')
    .replace(/\bCodigo\b/gi, 'Código')
    .replace(/\bPeriféricos\b/gi, 'Periféricos')
    .replace(/\bCatalogo\b/gi, 'Catálogo')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCartItemMeta(item) {
  var category = cleanCartText(item.sourceLabel || item.category || '');
  var codeText = cleanCartText(item.codigo || item.code || item.ref || '');
  var codeMatch = codeText.match(/[0-9]{5,}/);
  var parts = [];

  if (category) parts.push(category);
  if (codeMatch) parts.push('Código ' + codeMatch[0]);

  return parts.join(' · ');
}

/* Render */
async function hydrateCartImages() {
  if (!window.SupabaseStore || !window.SupabaseStore.fetchAccessProductById || !CartStore.replaceAll) {
    return false;
  }

  var items = CartStore.getAll();
  if (!items.length) return false;
  var changed = false;

  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    if (item.image) continue;

    var productId = item.accessId || item.id_productos || '';
    if (!productId) {
      var match = String(item.id || '').match(/^access-(.+)$/);
      productId = match ? match[1] : '';
    }
    if (!productId) continue;

    try {
      var product = await window.SupabaseStore.fetchAccessProductById(productId);
      if (!product || !product.image) continue;

      item.image = product.image;
      item.accessId = product.accessId || product.id || item.accessId || productId;
      item.codigo = item.codigo || product.codigo || product.code || '';
      item.code = item.code || product.code || product.codigo || '';
      item.sourceLabel = item.sourceLabel || product.sourceLabel || '';
      item.description = item.description || product.description || product.subtitle || '';
      if ((item.stock === undefined || item.stock === null || item.stock === '') && product.stock !== undefined) {
        item.stock = product.stock;
      }
      changed = true;
    } catch (error) {
      console.warn('No se pudo completar la imagen del carrito:', error);
    }
  }

  if (changed) CartStore.replaceAll(items);
  return changed;
}

function render() {
  var grid  = document.getElementById('cart-grid');
  var empty = document.getElementById('cart-empty');
  var checkoutGrid = document.getElementById('checkout-grid');
  var checkoutEmpty = document.getElementById('checkout-empty');
  if (!grid || !empty) {
    if (checkoutGrid && checkoutEmpty) renderCheckoutSummary(checkoutGrid, checkoutEmpty);
    return;
  }

  if (CartStore.removeByOrderItems && CartStore.removeByOrderItems() > 0) {
    showCartNotice('Sacamos del carrito los productos a pedido. Consultanos por WhatsApp para reservarlos.');
  }

  var items = CartStore.getAll();

  if (items.length === 0) {
    grid.style.display  = 'none';
    empty.style.display = 'flex';
    return;
  }

  grid.style.display  = '';
  empty.style.display = 'none';

  var tbody = document.getElementById('cart-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  items.forEach(function(item, idx) {
    var tr = buildRow(item);
    tr.style.animationDelay = (idx * 0.04) + 's';
    tbody.appendChild(tr);
    requestAnimationFrame(function() { tr.classList.add('row-in'); });
  });

  updateTotals();
}

function renderCheckoutSummary(grid, empty) {
  var items = CartStore.getAll();
  var list = document.getElementById('checkout-items');

  if (!items.length) {
    grid.style.display = 'none';
    empty.style.display = 'flex';
    return;
  }

  empty.style.display = 'none';
  grid.style.display = '';
  if (!list) return;
  list.innerHTML = '';

  items.forEach(function(item) {
    var row = document.createElement('div');
    row.className = 'dt-checkout-item';

    var img = document.createElement('img');
    img.src = item.image || '';
    img.alt = item.name || 'Producto';
    img.onerror = function() { this.style.visibility = 'hidden'; };

    var copy = document.createElement('div');
    copy.className = 'dt-checkout-item-copy';
    var name = document.createElement('strong');
    name.textContent = cleanCartText(item.name || 'Producto');
    var qty = document.createElement('span');
    qty.textContent = item.qty + ' × ' + formatMoney(item.price);
    copy.appendChild(name);
    copy.appendChild(qty);

    var total = document.createElement('strong');
    total.textContent = formatMoney(item.price * item.qty);

    row.appendChild(img);
    row.appendChild(copy);
    row.appendChild(total);
    list.appendChild(row);
  });

  updateTotals();
}

/* Fila de producto */
function buildRow(item) {
  var lineTotal = item.price * item.qty;
  var tr = document.createElement('tr');
  tr.className  = 'cart-row group transition-colors hover:bg-surface-container-high/50';
  tr.dataset.id = item.id;

  var meta = getCartItemMeta(item);

  /* Celda principal */
  var mainCell = document.createElement('td');
  mainCell.className = 'cart-main-cell px-4 md:px-6 py-6';

  var flexDiv = document.createElement('div');
  flexDiv.className = 'cart-item-layout flex items-center gap-4';

  // Imagen
  var imgDiv = document.createElement('div');
  imgDiv.className = 'cart-image-box w-16 h-16 md:w-24 md:h-24 flex-shrink-0 flex items-center justify-center p-2';
  var img = document.createElement('img');
  img.className = 'w-full h-full object-contain transition-all duration-500';
  img.src = item.image || '';
  img.alt = item.name;
  img.onerror = function() { this.style.display = 'none'; };
  imgDiv.appendChild(img);

  // Información
  var infoDiv = document.createElement('div');
  infoDiv.className = 'cart-item-info';
  var h3 = document.createElement('h3');
  h3.className = 'cart-item-title font-headline font-bold text-base md:text-lg leading-tight uppercase';
  h3.textContent = cleanCartText(item.name);
  infoDiv.appendChild(h3);

  if (meta) {
    var metaP = document.createElement('p');
    metaP.className = 'cart-item-meta text-xs text-on-surface-variant font-label mt-1';
    metaP.textContent = meta;
    infoDiv.appendChild(metaP);
  }

  var stockP = document.createElement('p');
  stockP.className = 'text-xs font-label mt-1';
  stockP.style.color = '#8ff5ff';
  stockP.textContent = getCartStockLabel(item);
  infoDiv.appendChild(stockP);

  if (typeof isDelayedDeliveryProduct === 'function' && isDelayedDeliveryProduct(item)) {
    var delayP = document.createElement('p');
    delayP.className = 'cart-item-delay';
    delayP.textContent = 'Demora aproximada: 48 hs';
    infoDiv.appendChild(delayP);
  }

  var priceP = document.createElement('p');
  priceP.className = 'text-primary font-headline font-bold text-sm mt-1 md:hidden';
  priceP.textContent = formatMoney(lineTotal);
  infoDiv.appendChild(priceP);

  // Controles para celular
  var controlsDiv = document.createElement('div');
  controlsDiv.className = 'flex items-center gap-3 mt-3 md:hidden';

  var minusBtn = document.createElement('button');
  minusBtn.className = 'qty-btn';
  minusBtn.onclick = function() { changeQty(item.id, -1); };
  var minusSpan = document.createElement('span');
  minusSpan.className = 'material-symbols-outlined text-sm';
  minusSpan.textContent = 'remove';
  minusBtn.appendChild(minusSpan);
  controlsDiv.appendChild(minusBtn);

  var qtySpanMob = document.createElement('span');
  qtySpanMob.id = 'qty-mob-' + item.id;
  qtySpanMob.className = 'font-headline font-bold text-base w-4 text-center';
  qtySpanMob.textContent = item.qty;
  controlsDiv.appendChild(qtySpanMob);

  var plusBtn = document.createElement('button');
  plusBtn.className = 'qty-btn';
  plusBtn.onclick = function() { changeQty(item.id, 1); };
  var plusSpan = document.createElement('span');
  plusSpan.className = 'material-symbols-outlined text-sm';
  plusSpan.textContent = 'add';
  plusBtn.appendChild(plusSpan);
  controlsDiv.appendChild(plusBtn);

  infoDiv.appendChild(controlsDiv);
  flexDiv.appendChild(imgDiv);
  flexDiv.appendChild(infoDiv);
  mainCell.appendChild(flexDiv);
  tr.appendChild(mainCell);

  /* Precio unitario (escritorio) */
  var unitCell = document.createElement('td');
  unitCell.className = 'cart-unit-cell px-6 py-6 text-right hidden md:table-cell';
  var unitSpan = document.createElement('span');
  unitSpan.className = 'font-headline font-semibold text-base text-on-surface-variant';
  unitSpan.textContent = formatMoney(item.price);
  unitCell.appendChild(unitSpan);
  tr.appendChild(unitCell);

  /* Cantidad (escritorio) */
  var qtyCell = document.createElement('td');
  qtyCell.className = 'cart-qty-cell px-6 py-6 hidden md:table-cell';
  var qtyFlex = document.createElement('div');
  qtyFlex.className = 'flex items-center justify-center gap-3';

  var dMinusBtn = document.createElement('button');
  dMinusBtn.className = 'qty-btn';
  dMinusBtn.onclick = function() { changeQty(item.id, -1); };
  var dMinusSpan = document.createElement('span');
  dMinusSpan.className = 'material-symbols-outlined text-sm';
  dMinusSpan.textContent = 'remove';
  dMinusBtn.appendChild(dMinusSpan);
  qtyFlex.appendChild(dMinusBtn);

  var dQtySpan = document.createElement('span');
  dQtySpan.id = 'qty-' + item.id;
  dQtySpan.className = 'font-headline font-bold text-lg w-4 text-center';
  dQtySpan.textContent = item.qty;
  qtyFlex.appendChild(dQtySpan);

  var dPlusBtn = document.createElement('button');
  dPlusBtn.className = 'qty-btn';
  dPlusBtn.onclick = function() { changeQty(item.id, 1); };
  var dPlusSpan = document.createElement('span');
  dPlusSpan.className = 'material-symbols-outlined text-sm';
  dPlusSpan.textContent = 'add';
  dPlusBtn.appendChild(dPlusSpan);
  qtyFlex.appendChild(dPlusBtn);

  qtyCell.appendChild(qtyFlex);
  tr.appendChild(qtyCell);

  /* Precio (escritorio) */
  var priceCell = document.createElement('td');
  priceCell.className = 'cart-price-cell px-6 py-6 text-right hidden md:table-cell';
  var priceSpan = document.createElement('span');
  priceSpan.id = 'price-' + item.id;
  priceSpan.className = 'font-headline font-bold text-xl text-primary';
  priceSpan.textContent = formatMoney(lineTotal);
  priceCell.appendChild(priceSpan);
  tr.appendChild(priceCell);

  /* Eliminar */
  var deleteCell = document.createElement('td');
  deleteCell.className = 'cart-delete-cell px-4 md:px-6 py-6 text-right';
  var deleteBtn = document.createElement('button');
  deleteBtn.className = 'text-on-surface-variant hover:text-error transition-colors';
  deleteBtn.title = 'Eliminar';
  deleteBtn.onclick = function() { removeItem(item.id); };
  var deleteSpan = document.createElement('span');
  deleteSpan.className = 'material-symbols-outlined';
  deleteSpan.textContent = 'delete';
  deleteBtn.appendChild(deleteSpan);
  deleteCell.appendChild(deleteBtn);
  tr.appendChild(deleteCell);

  return tr;
}

/* Totales */
/**
 * Aviso de demora en el resumen, arriba de los medios de pago.
 */
function updateDelayNote() {
  var note = document.getElementById('cart-delay-note');
  var text = document.getElementById('cart-delay-note-text');
  if (!note || !text) return;

  var delayed = CartStore.getAll().filter(function(item) {
    return typeof isDelayedDeliveryProduct === 'function' && isDelayedDeliveryProduct(item);
  });

  if (!delayed.length) {
    note.hidden = true;
    return;
  }

  text.textContent = delayed.length === 1
    ? 'Un producto de tu pedido llega en 48 hs. Te avisamos cuando esté listo para retirar.'
    : delayed.length + ' productos de tu pedido llegan en 48 hs. Te avisamos cuando estén listos para retirar.';
  note.hidden = false;
}

function updateTotals() {
  var totals = calculateCartTotals();

  var elSub   = document.getElementById('sum-sub');
  var elTotal = document.getElementById('sum-total');

  updateDelayNote();

  if (elSub)   elSub.textContent   = formatMoney(totals.subtotal);
  var elDiscountLine = document.getElementById('sum-descuento-linea');
  var elDiscount = document.getElementById('sum-descuento');
  var elDiscountLabel = document.getElementById('sum-descuento-label');
  if (elDiscountLine) elDiscountLine.hidden = !totals.descuento;
  if (elDiscount) elDiscount.textContent = '-' + formatMoney(totals.descuento);
  if (elDiscountLabel) elDiscountLabel.textContent = 'Descuento (' + totals.porcentajeDescuento + '%)';
  updateCouponUI();
  if (elTotal) {
    elTotal.textContent = formatMoney(totals.total);
    elTotal.classList.remove('total-flash');
    void elTotal.offsetWidth;
    elTotal.classList.add('total-flash');
  }
  updatePaymentMethodAmounts(totals);
}

/* Cambiar cantidad */
function changeQty(id, delta) {
  var result = CartStore.updateQty(id, delta);
  if (result && !result.ok && result.reason === 'pedido') {
    showCartNotice('Este producto es a pedido. Consultanos para reservarlo.');
    return;
  }
  if (result && !result.ok && result.reason === 'stock') {
    showCartNotice('No hay suficiente stock. Disponible: ' + result.available + '.');
    return;
  }

  var item = CartStore.getAll().find(function(i) { return i.id === id; });
  if (!item) { animRemove(id); return; }

  var qEl = document.getElementById('qty-' + id);
  var pEl = document.getElementById('price-' + id);
  if (qEl) {
    qEl.textContent = item.qty;
    qEl.classList.remove('qty-pop');
    void qEl.offsetWidth;
    qEl.classList.add('qty-pop');
  }
  if (pEl) pEl.textContent = formatMoney(item.price * item.qty);

  var qMob = document.getElementById('qty-mob-' + id);
  if (qMob) qMob.textContent = item.qty;

  var row = document.querySelector('tr[data-id="' + id + '"]');
  if (row) {
    var mPrice = row.querySelector('p.text-primary');
    if (mPrice) mPrice.textContent = formatMoney(item.price * item.qty);
  }

  updateTotals();
  updateCartBadge();
}

/* Eliminar con animación */
function animRemove(id) {
  var row = document.querySelector('tr[data-id="' + id + '"]');
  if (!row) return;
  row.classList.add('row-out');
  setTimeout(function() {
    row.remove();
    if (CartStore.getAll().length === 0) render();
    else { updateTotals(); updateCartBadge(); }
  }, 260);
}

function removeItem(id) { CartStore.remove(id); animRemove(id); }
function clearCartUI()  {
  if (CartStore.getAll().length && !confirm('¿Vaciar el carrito? Se van a quitar todos los productos.')) return;
  CartStore.clear();
  render();
  updateCartBadge();
}

function cartHasByOrderItems(items) {
  return (items || []).some(function(item) {
    return typeof isByOrderProduct === 'function' && isByOrderProduct(item);
  });
}

function warnByOrderCheckout() {
  showCartNotice('Tenes productos a pedido. Sacalos del carrito y consultanos por WhatsApp para reservarlos.');
}

/* Finalizar compra */
function checkoutWhatsApp() {
  var items = CartStore.getAll();
  if (!items.length) return;

  var totals = calculateCartTotals();

  var lines = items.map(function(i) {
    return '• ' + i.name + ' x' + i.qty + ' — ' + formatMoney(i.price * i.qty);
  });
  lines.push('');
  lines = lines.concat(couponMessageLines(totals));
  lines.push('*TOTAL: ' + formatMoney(totals.total) + '*');

  var text = '¡Hola! Quiero hacer un pedido en DimensionTres:\n\n' + lines.join('\n');
  var phone = CONFIG.CONTACT_PHONE || '5493534019085';
  window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(text), '_blank');
}

function checkoutUnavailable(methodName) {
  alert(methodName + ' queda para el siguiente paso.');
}

// Antes de comprar valida la sesión de Supabase;
// sin sesión activa redirige a cuenta.html.
async function resolveCheckoutUser() {
  if (window.SupabaseStore && window.SupabaseStore.getCurrentAccount) {
    try {
      var account = await window.SupabaseStore.getCurrentAccount();
      if (account && account.user && account.user.id) {
        localStorage.setItem('d3_user', JSON.stringify(account.user));
        return account.user;
      }
    } catch (error) {
      console.warn('No se pudo restaurar la sesion de compra:', error);
    }
  }

  try { localStorage.removeItem('d3_user'); } catch (error) {}

  window.location.href = 'cuenta.html?from=checkout&return=' + encodeURIComponent('carrito.html#pago');
  return null;
}

// Guarda el pedido en Supabase. El historial de la cuenta y Mercado Pago
// usan este order_id.
async function createSavedOrder(method, notes) {
  var items = CartStore.getAll();
  if (!items.length) return { cancelled: true };
  if (cartHasByOrderItems(items)) {
    warnByOrderCheckout();
    return { cancelled: true };
  }
  if (!window.SupabaseStore || !window.SupabaseStore.createWebOrder) {
    return { error: { message: 'No se pudo conectar con Supabase para guardar el pedido.' } };
  }

  var currentUser = await resolveCheckoutUser();
  if (!currentUser) return { cancelled: true };

  var totals = calculateCartTotals();
  var saved = await window.SupabaseStore.createWebOrder({
    items: items,
    account: currentUser || {},
    totals: {
      subtotal: totals.subtotal,
      iva: totals.iva,
      total: totals.total
    },
    method: method || 'whatsapp',
    promoCode: totals.cupon,
    notes: notes || 'Pedido creado desde carrito web.'
  });

  return { saved: saved, totals: totals, items: items };
}

// Avisa al local por WhatsApp Cloud API cuando entra un pedido web.
async function notifyStoreOrder(saved, eventType) {
  if (!saved || saved.reused || !saved.order || !saved.order.id) return;
  if (!window.SupabaseStore || !window.SupabaseStore.getAccessToken) return;

  try {
    var token = await window.SupabaseStore.getAccessToken();
    if (!token) return;

    await fetch('api/whatsapp-order-notify.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
        'X-Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({
        order_id: saved.order.id,
        event: eventType || 'created',
        access_token: token
      })
    });
  } catch (error) {
    console.warn('No se pudo avisar el pedido por WhatsApp Cloud API:', error);
  }
}

function setCheckoutButtonLoading(button, loadingText) {
  if (!button) return '';
  var originalHtml = button.innerHTML;
  button.disabled = true;
  button.innerHTML = '<span class="material-symbols-outlined" style="font-size:18px;">sync</span> ' + loadingText;
  return originalHtml;
}

function restoreCheckoutButton(button, originalHtml) {
  if (!button) return;
  button.disabled = false;
  button.innerHTML = originalHtml;
}

// WhatsApp: guarda el pedido y abre el mensaje con el detalle.
async function checkoutSavedOrder(button, method) {
  var originalHtml = setCheckoutButtonLoading(button, 'Guardando pedido...');

  var result = await createSavedOrder(method || 'whatsapp');
  restoreCheckoutButton(button, originalHtml);

  if (!result || result.cancelled) return;
  if (result.error || !result.saved) {
    if (isPaymentSessionExpiredError(result.error)) {
      await resetCheckoutSessionAndRedirect('Inicia sesion para guardar el pedido y comprar.');
      return;
    }
    alert((result.error && result.error.message) || 'No se pudo guardar el pedido.');
    return;
  }

  var saved = result.saved;
  var items = result.items;
  var totals = result.totals;

  if (saved.error) {
    alert(saved.error.message || 'No se pudo guardar el pedido.');
    return;
  }

  if ((method || 'whatsapp') === 'whatsapp') {
    notifyStoreOrder(saved, 'created');
  }

  var orderRef = saved.order && saved.order.external_reference ? saved.order.external_reference : '';
  var lines = items.map(function(i) {
    return '- ' + i.name + ' x' + i.qty + ' - ' + formatMoney(i.price * i.qty);
  });

  lines.push('');
  if (orderRef) lines.push('Pedido: ' + orderRef);
  lines = lines.concat(couponMessageLines(totals));
  lines.push('*TOTAL: ' + formatMoney(totals.total) + '*');

  var text = 'Hola! Quiero hacer un pedido en DimensionTres:\n\n' + lines.join('\n');
  var phone = CONFIG.CONTACT_PHONE || '5493534019085';
  localStorage.setItem('dt_last_order_reference', orderRef || '');
  window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(text), '_blank');
}

// Transferencia: guarda el pedido y abre WhatsApp para enviar el comprobante.
async function checkoutBankTransfer(button) {
  var originalHtml = setCheckoutButtonLoading(button, 'Guardando transferencia...');

  var result = await createSavedOrder(
    'transferencia',
    'Pedido creado desde carrito web para transferencia bancaria. Alias: ' + TRANSFER_PAYMENT.alias + '.'
  );
  restoreCheckoutButton(button, originalHtml);

  if (!result || result.cancelled) return;
  if (result.error || !result.saved) {
    if (isPaymentSessionExpiredError(result.error)) {
      await resetCheckoutSessionAndRedirect('Inicia sesion para guardar el pedido y comprar.');
      return;
    }
    alert((result.error && result.error.message) || 'No se pudo guardar el pedido.');
    return;
  }

  var saved = result.saved;
  if (saved.error) {
    alert(saved.error.message || 'No se pudo guardar el pedido.');
    return;
  }

  notifyStoreOrder(saved, 'created');

  var items = result.items;
  var totals = result.totals;
  var orderRef = saved.order && saved.order.external_reference ? saved.order.external_reference : '';
  var lines = items.map(function(i) {
    return '- ' + i.name + ' x' + i.qty + ' - ' + formatMoney(i.price * i.qty);
  });

  lines.push('');
  if (orderRef) lines.push('Pedido: ' + orderRef);
  lines.push('Pago: Transferencia bancaria');
  lines.push('Transferir a:');
  lines.push('Alias: ' + TRANSFER_PAYMENT.alias);
  lines.push('Titular: ' + TRANSFER_PAYMENT.holder);
  lines.push('Email: ' + TRANSFER_PAYMENT.email);
  couponMessageLines(totals).forEach(function(line) { lines.push(line); });
  lines.push('*Total a transferir: ' + formatMoney(totals.total) + '*');
  lines.push('');
  lines.push('Te paso el comprobante por acá 👇');

  var text = 'Hola! Hice este pedido por transferencia en DimensionTres:\n\n' + lines.join('\n');
  var phone = CONFIG.CONTACT_PHONE || '5493534019085';
  localStorage.setItem('dt_last_order_reference', orderRef || '');
  window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(text), '_blank');
}
// Mercado Pago: guarda el pedido, valida la sesión y crea la preferencia de pago.
async function checkoutMercadoPago(button) {
  var originalHtml = setCheckoutButtonLoading(button, 'Preparando pago...');
  var selectedInstallments = 12;

  try {
    var items = CartStore.getAll();
    if (!items.length) return;
    if (cartHasByOrderItems(items)) {
      warnByOrderCheckout();
      return;
    }

    var orderResult = await createSavedOrder(
      'mercadopago',
      'Pedido creado desde carrito web para Mercado Pago hasta en 12 cuotas.'
    );
    if (!orderResult || orderResult.cancelled) return;
    if (orderResult.error || !orderResult.saved || !orderResult.saved.order || !orderResult.saved.order.id) {
      throw new Error((orderResult.error && orderResult.error.message) || 'No se pudo guardar el pedido antes de pagar.');
    }

    var token = '';
    if (window.SupabaseStore && window.SupabaseStore.getAccessToken) {
      token = await window.SupabaseStore.getAccessToken();
    }
    if (!token) {
      var sessionError = new Error('Inicia sesion para pagar con Mercado Pago.');
      sessionError.code = 'session_required';
      throw sessionError;
    }

    var response = await fetch('api/mp-create-preference.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
        'X-Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({
        order_id: orderResult.saved.order.id,
        access_token: token,
        max_installments: selectedInstallments
      })
    });

    var raw = await response.text();
    var data = null;
    try { data = raw ? JSON.parse(raw) : null; } catch (error) {}
    if (!response.ok || !data || !data.ok) {
      var checkoutError = new Error((data && data.error) || raw.slice(0, 180) || ('HTTP ' + response.status));
      if (data && data.code) checkoutError.code = data.code;
      throw checkoutError;
    }

    localStorage.setItem('dt_last_order_reference', data.order_ref || '');
    window.location.href = data.checkout_url;
  } catch (error) {
    console.error('Error Mercado Pago:', error);
    if (isPaymentBackendJwtConfigError(error)) {
      alert('El pago no puede validar tu sesion porque la API de pagos esta usando otra clave de Supabase. Subi api/payment-config.php actualizado y volve a probar.');
      return;
    }
    if (isPaymentSessionExpiredError(error)) {
      await resetCheckoutSessionAndRedirect();
      return;
    }
    alert(error.message || 'No se pudo iniciar Mercado Pago.');
  } finally {
    restoreCheckoutButton(button, originalHtml);
  }
}


/* Inicio */
window.addEventListener('storage', function(e) { if (e.key === 'dt_cart_v1') render(); });
document.addEventListener('DOMContentLoaded', function() {
  render();
  updateCartBadge();
  selectMercadoPagoInstallments(mercadoPagoInstallments);
  hydrateCartImages().then(function(changed) {
    if (changed) render();
  });
});
