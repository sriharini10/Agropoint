/**
 * AgroPoint - Cart Module JS
 */
let cartData = [];

const decodeTamilText = (value = '') => {
  try {
    return decodeURIComponent(escape(String(value)));
  } catch {
    return String(value);
  }
};
const localizeCart = (en, ta) => getCurrentLanguage() === 'ta' ? decodeTamilText(ta) : en;
const tamilCropNameMap = {
  tomato: '\u0BA4\u0B95\u0BCD\u0B95\u0BBE\u0BB3\u0BBF',
  paddy: '\u0BA8\u0BC6\u0BB2\u0BCD',
  millets: '\u0B95\u0BC7\u0BB4\u0BCD\u0BB5\u0BB0\u0B95\u0BC1',
  millet: '\u0B95\u0BC7\u0BB4\u0BCD\u0BB5\u0BB0\u0B95\u0BC1',
  onion: '\u0BB5\u0BC6\u0B99\u0BCD\u0B95\u0BBE\u0BAF\u0BAE\u0BCD',
  potato: '\u0B89\u0BB0\u0BC1\u0BB3\u0BC8\u0B95\u0BCD\u0B95\u0BBF\u0BB4\u0B99\u0BCD\u0B95\u0BC1',
  brinjal: '\u0B95\u0BA4\u0BCD\u0BA4\u0BBF\u0BB0\u0BBF\u0B95\u0BCD\u0B95\u0BBE\u0BAF\u0BCD',
  mango: '\u0BAE\u0BBE\u0BAE\u0BCD\u0BAA\u0BB4\u0BAE\u0BCD',
  banana: '\u0BB5\u0BBE\u0BB4\u0BC8\u0BAA\u0BCD\u0BAA\u0BB4\u0BAE\u0BCD',
  wheat: '\u0B95\u0BCB\u0BA4\u0BC1\u0BAE\u0BC8',
  grapes: '\u0BA4\u0BBF\u0BB0\u0BBE\u0B9F\u0BCD\u0B9A\u0BC8',
  turmeric: '\u0BAE\u0B9E\u0BCD\u0B9A\u0BB3\u0BCD',
  rice: '\u0B85\u0BB0\u0BBF\u0B9A\u0BBF',
  chilli: '\u0BAE\u0BBF\u0BB3\u0B95\u0BBE\u0BAF\u0BCD',
  orange: '\u0B86\u0BB0\u0B9E\u0BCD\u0B9A\u0BC1',
  greens: '\u0B95\u0BC0\u0BB0\u0BC8',
};

function getLocalizedCartProductName(item = {}) {
  if (getCurrentLanguage() !== 'ta') return item.name || '';
  if (item.nameTa) return decodeTamilText(item.nameTa);
  const normalizedName = String(item.name || '').trim().toLowerCase();
  return decodeTamilText(tamilCropNameMap[normalizedName] || item.name || '');
}

function escapeCartHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth('consumer')) return;

  const checkoutBtn = document.querySelector('[onclick="proceedToCheckout()"]');
  if (checkoutBtn) {
    checkoutBtn.removeAttribute('onclick');
    checkoutBtn.addEventListener('click', proceedToCheckout);
  }

  await loadCart();
});

async function loadCart() {
  const container = document.getElementById('cartItems');
  cartData = cartCache.get();
  if (cartData.length) {
    renderCart();
    updateSummary();
  }

  try {
    const res = await api.get('/cart');
    const apiItems = Array.isArray(res) ? res : [];
    cartData = cartCache.merge(apiItems);
    if (!cartData.length) {
      container.innerHTML = `
        <div class="empty-cart">
          <span class="empty-cart-icon">${localizeCart('Cart', '\u0B95\u0BC2\u0B9F\u0BC8')}</span>
          <h2>${localizeCart('Your cart is empty', '\u0B89\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0B95\u0BC2\u0B9F\u0BC8 \u0B95\u0BBE\u0BB2\u0BBF\u0BAF\u0BBE\u0B95 \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1')}</h2>
          <p class="text-muted">${localizeCart('Start adding fresh produce from nearby farmers!', '\u0B85\u0BB0\u0BC1\u0B95\u0BBF\u0BB2\u0BC1\u0BB3\u0BCD\u0BB3 \u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF\u0B95\u0BB3\u0BBF\u0BA9\u0BCD \u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BB5\u0BBF\u0BB3\u0BC8\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BC8 \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95 \u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD!')}</p>
          <a href="/frontend/modules/consumer/pages/dashboard.html" class="btn btn-primary mt-md">${localizeCart('Browse Products', '\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BC8 \u0BAA\u0BBE\u0BB0\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD')}</a>
        </div>`;
      return;
    }
    renderCart();
    updateSummary();
  } catch {
    cartData = cartCache.get();
    if (!cartData.length) {
      container.innerHTML = `<p class="text-muted">${localizeCart('Failed to load cart.', '\u0B95\u0BC2\u0B9F\u0BC8 \u0BB5\u0BBF\u0BB5\u0BB0\u0B99\u0BCD\u0B95\u0BB3\u0BC8 \u0B8F\u0BB1\u0BCD\u0BB1 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.')}</p>`;
      return;
    }
    renderCart();
    updateSummary();
  }
}

function renderCart() {
  const byFarmer = cartData.reduce((acc, item) => {
    const key = item.farmerId;
    if (!acc[key]) acc[key] = { farmerName: item.farmerName, items: [] };
    acc[key].items.push(item);
    return acc;
  }, {});

  document.getElementById('cartItems').innerHTML = Object.entries(byFarmer).map(([, group]) => `
    <div class="farmer-group" style="margin-bottom:var(--sp-lg);">
      <div class="farmer-group-header">${localizeCart('Farmer', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF')} ${escapeCartHtml(group.farmerName || '')}</div>
      ${group.items.map((item) => `
        <div class="cart-item" id="item-${escapeCartHtml(item.productId)}">
          <div class="cart-item-emoji">${localizeCart('Item', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD')}</div>
          <div class="cart-item-info">
            <h3>${escapeCartHtml(getLocalizedCartProductName(item))}</h3>
            <div class="cart-item-price">${format.currency(item.price)} / ${escapeCartHtml(item.unit || 'kg')}</div>
            <div class="qty-control">
              <button type="button" class="qty-btn" data-qty-action="decrease" data-product-id="${escapeCartHtml(item.productId)}">-</button>
              <span class="qty-val" id="qty-${escapeCartHtml(item.productId)}">${item.quantity}</span>
              <button type="button" class="qty-btn" data-qty-action="increase" data-product-id="${escapeCartHtml(item.productId)}">+</button>
              <span class="text-muted" style="font-size:13px;margin-left:8px;">= ${format.currency(item.price * item.quantity)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-danger btn-sm" data-remove-item="${escapeCartHtml(item.productId)}">${localizeCart('Remove', '\u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BC1')}</button>
        </div>
      `).join('')}
    </div>
  `).join('');

  document.querySelectorAll('[data-remove-item]').forEach((button) => {
    button.addEventListener('click', () => removeItem(button.dataset.removeItem));
  });

  document.querySelectorAll('[data-qty-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const delta = button.dataset.qtyAction === 'increase' ? 1 : -1;
      changeQty(button.dataset.productId, delta);
    });
  });
}

function updateSummary() {
  const subtotal = cartData.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = subtotal > 500 ? 0 : 40;
  document.getElementById('subtotal').textContent = format.currency(subtotal);
  document.getElementById('deliveryCharge').textContent = delivery === 0 ? localizeCart('FREE', '\u0B87\u0BB2\u0BB5\u0B9A\u0BAE\u0BCD') : format.currency(delivery);
  document.getElementById('totalAmount').textContent = format.currency(subtotal + delivery);

  const tip = document.getElementById('nearbyTip');
  if (!tip) return;
  if (delivery === 0 && subtotal > 0) {
    tip.style.display = 'block';
    tip.textContent = localizeCart('Free delivery on orders above Rs.500!', '\u20B9500 \u0B95\u0BCD\u0B95\u0BC1 \u0BAE\u0BC7\u0BB1\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0B86\u0BB0\u0BCD\u0B9F\u0BB0\u0BCD\u0B95\u0BB3\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B87\u0BB2\u0BB5\u0B9A \u0B9F\u0BC6\u0BB2\u0BBF\u0BB5\u0BB0\u0BBF!');
  } else {
    tip.style.display = 'none';
    tip.textContent = '';
  }
}

async function changeQty(productId, delta) {
  const item = cartData.find((entry) => itemMatchesProduct(entry, productId));
  if (!item) return;

  const newQty = item.quantity + delta;
  if (newQty < 1) return;
  if (newQty > item.maxStock) {
    toast.warning(localizeCart('Not enough stock!', '\u0BAA\u0BCB\u0BA4\u0BC1\u0BAE\u0BBE\u0BA9 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0B87\u0BB2\u0BCD\u0BB2\u0BC8!'));
    return;
  }

  item.quantity = newQty;
  cartCache.updateQty(productId, newQty);
  document.getElementById(`qty-${productId}`).textContent = newQty;
  renderCart();
  updateSummary();

  try {
    await api.patch(`/cart/update/${productId}`, { quantity: newQty });
  } catch (_) {
    toast.warning(localizeCart('Quantity updated locally.', '\u0B85\u0BB3\u0BB5\u0BC1 \u0B89\u0BB3\u0BCD\u0BB3\u0BC2\u0BB0\u0BBF\u0BB2\u0BCD \u0BAA\u0BC1\u0BA4\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1.'));
  }
}

function itemMatchesProduct(entry, productId) {
  return String(entry.productId) === String(productId);
}

async function removeItem(productId) {
  cartData = cartData.filter((item) => !itemMatchesProduct(item, productId));
  cartCache.removeItem(productId);

  if (cartData.length) {
    renderCart();
    updateSummary();
  } else {
    await loadCart();
  }

  toast.info(localizeCart('Item removed from cart', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0B95\u0BC2\u0B9F\u0BC8\u0BAF\u0BBF\u0BB2\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1'));

  try {
    await api.delete(`/cart/remove/${productId}`);
  } catch (_) {
    // Local removal already applied.
  }
}

function proceedToCheckout() {
  window.location.href = '/frontend/modules/order/pages/checkout.html';
}

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  if (!cartData.length) {
    loadCart();
    return;
  }
  renderCart();
  updateSummary();
});


