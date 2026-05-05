/**
 * AgroPoint - Order Module JS
 */
const localizeOrder = (en, ta) => getCurrentLanguage() === 'ta' ? ta : en;
const orderTamilValueMap = {
  tomato: 'தக்காளி',
  paddy: 'நெல்',
  millets: 'கேழ்வரகு',
  millet: 'கேழ்வரகு',
  onion: 'வெங்காயம்',
  potato: 'உருளைக்கிழங்கு',
  brinjal: 'கத்திரிக்காய்',
  mango: 'மாம்பழம்',
  banana: 'வாழைப்பழம்',
  wheat: 'கோதுமை',
  grapes: 'திராட்சை',
  'tamil nadu': 'தமிழ்நாடு',
  mayiladuthurai: 'மயிலாடுதுறை',
  chennai: 'சென்னை',
  madurai: 'மதுரை',
  salem: 'சேலம்',
  coimbatore: 'கோயம்புத்தூர்',
  trichy: 'திருச்சி',
  tiruchirappalli: 'திருச்சிராப்பள்ளி',
  erode: 'ஈரோடு',
  thanjavur: 'தஞ்சாவூர்',
  tirunelveli: 'திருநெல்வேலி',
  cod: 'பணம் கொடுத்து பெறுதல்',
  upi: 'யூபிஐ',
  card: 'அட்டை',
  netbanking: 'நெட் பேங்கிங்',
  wallet: 'வாலெட்',
};

Object.assign(orderTamilValueMap, {
  turmeric: '\u0bae\u0b9e\u0bcd\u0b9a\u0bb3\u0bcd',
  greens: '\u0b95\u0bc0\u0bb0\u0bc8',
  kg: '\u0b95\u0bbf\u0bb2\u0bcb',
  dozen: '\u0b9f\u0b9c\u0ba9\u0bcd',
  piece: '\u0ba4\u0bc1\u0ba3\u0bcd\u0b9f\u0bc1',
  ton: '\u0b9f\u0ba9\u0bcd',
});

function localizeOrderValue(value = '') {
  const text = String(value ?? '').trim();
  if (!text || getCurrentLanguage() !== 'ta') return text;
  if (/[அ-ஹ]/.test(text)) return text;
  return orderTamilValueMap[text.toLowerCase()] || text;
}

function localizeOrderLocation(city = '', state = '') {
  return [localizeOrderValue(city), localizeOrderValue(state)].filter(Boolean).join(', ');
}

function formatOrderDateTime(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '-';
  if (getCurrentLanguage() === 'ta') {
    return `${date.toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' })} ${date.toLocaleTimeString('ta-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}`;
  }
  return `${format.date(date)} ${format.time(date)}`;
}

function formatOrderDate(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '-';
  return getCurrentLanguage() === 'ta'
    ? date.toLocaleDateString('ta-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : format.date(date);
}

function formatOrderCurrency(amount = 0) {
  const value = Number(amount || 0);
  return `₹${value.toLocaleString('en-IN')}`;
}

function localizeFarmerOrderCardValues(root, orders = []) {
  if (getCurrentLanguage() !== 'ta' || !root) return;

  const cards = root.querySelectorAll('.farmer-order-card');
  cards.forEach((card, index) => {
    const order = orders[index];
    if (!order) return;

    const paragraphs = card.querySelectorAll('p');
    if (paragraphs[0]) {
      paragraphs[0].textContent = `பொருள்: ${localizeOrderValue(order.itemName)} | பொருட்களின் எண்ணிக்கை: ${order.itemCount || order.itemsCount || 0} | நுகர்வோர்: ${order.consumerName || '-'}`;
    }
    if (paragraphs[1]) {
      paragraphs[1].textContent = `ஆர்டர் செய்த தேதி: ${formatOrderDateTime(order.createdAt)}`;
    }
    if (paragraphs[2]) {
      paragraphs[2].textContent = formatOrderCurrency(order.totalAmount || 0);
    }

    const sectionTitles = card.querySelectorAll('h4');
    if (sectionTitles[0]) sectionTitles[0].textContent = 'நுகர்வோர் விவரங்கள்';
    if (sectionTitles[1]) sectionTitles[1].textContent = 'டெலிவரி விவரங்கள்';
    if (sectionTitles[2]) sectionTitles[2].textContent = 'ஆர்டர் பொருட்கள்';

    const detailParagraphs = card.querySelectorAll('.farmer-order-panel p');
    if (detailParagraphs[0]) detailParagraphs[0].innerHTML = `<strong>பெயர்:</strong> ${order.consumerName || '-'}`;
    if (detailParagraphs[1]) detailParagraphs[1].innerHTML = `<strong>தொலைபேசி:</strong> ${order.consumerPhone || '-'}`;
    if (detailParagraphs[2]) detailParagraphs[2].innerHTML = `<strong>மின்னஞ்சல்:</strong> ${order.consumerEmail || '-'}`;
    if (detailParagraphs[3]) detailParagraphs[3].innerHTML = `<strong>இடம்:</strong> ${localizeOrderLocation(order.consumerLocation?.city, order.consumerLocation?.state) || '-'}`;
    if (detailParagraphs[4]) detailParagraphs[4].innerHTML = `<strong>முகவரி:</strong> ${order.deliveryAddress?.address || 'AgroPoint default address'}`;
    if (detailParagraphs[5]) detailParagraphs[5].innerHTML = `<strong>நகரம்:</strong> ${localizeOrderValue(order.deliveryAddress?.city) || '-'}`;
    if (detailParagraphs[6]) detailParagraphs[6].innerHTML = `<strong>மாநிலம்:</strong> ${localizeOrderValue(order.deliveryAddress?.state) || '-'}`;
    if (detailParagraphs[7]) detailParagraphs[7].innerHTML = `<strong>அஞ்சல் குறியீடு:</strong> ${order.deliveryAddress?.pincode || '-'}`;
    if (detailParagraphs[8]) detailParagraphs[8].innerHTML = `<strong>எதிர்பார்க்கப்படும் தேதி:</strong> ${order.estimatedDelivery ? formatOrderDate(order.estimatedDelivery) : '-'}`;

    card.querySelectorAll('.farmer-order-item').forEach((itemNode, itemIndex) => {
      const item = (order.items || [])[itemIndex];
      if (!item) return;
      const nameNode = itemNode.querySelector('strong');
      if (nameNode) nameNode.textContent = localizeOrderValue(item.name);
      const valueNodes = itemNode.querySelectorAll('strong');
      if (valueNodes[1]) valueNodes[1].textContent = formatOrderCurrency(item.subtotal || 0);
      const metaNode = itemNode.querySelector('.text-muted');
      if (metaNode) {
        metaNode.textContent = `${item.quantity} x ${formatOrderCurrency(item.price)} / ${item.unit}${item.isOrganic ? ' • இயற்கை' : ''}`;
      }
    });

    const chips = card.querySelectorAll('.farmer-order-chip');
    if (chips[0]) chips[0].textContent = `கட்டணம்: ${localizeOrderValue(order.paymentMethod || 'cod')}`;
    if (chips[1]) chips[1].textContent = `கட்டண நிலை: ${localizeOrderStatus(order.paymentStatus)}`;
  });
}

function localizeConsumerOrderCardValues(root, orders = []) {
  if (getCurrentLanguage() !== 'ta' || !root) return;

  const cards = [...root.querySelectorAll('.card-body > div')].filter((node) => !node.classList.contains('flex-between'));
  cards.forEach((card, index) => {
    const order = orders[index];
    if (!order) return;

    const headerStrong = card.querySelector('.flex-between strong');
    if (headerStrong) headerStrong.textContent = `ஆர்டர் ${order._id}`;

    const paragraphs = card.querySelectorAll(':scope > p');
    if (paragraphs[0]) paragraphs[0].textContent = `பொருட்கள்: ${(order.items || []).length}`;
    if (paragraphs[1]) paragraphs[1].textContent = `ஆர்டர் செய்த தேதி: ${formatOrderDateTime(order.createdAt)}`;
    if (paragraphs[2]) paragraphs[2].textContent = formatOrderCurrency(order.totalAmount || 0);

    card.querySelectorAll('.order-review-item').forEach((itemNode, itemIndex) => {
      const item = (order.items || [])[itemIndex];
      if (!item) return;

      const titleNode = itemNode.querySelector('strong');
      if (titleNode) titleNode.textContent = localizeOrderValue(item.name);

      const metaParagraphs = itemNode.querySelectorAll('p');
      if (metaParagraphs[0]) {
        metaParagraphs[0].textContent = `${item.quantity} x ${formatOrderCurrency(item.price)} / ${item.unit}`;
      }
      if (metaParagraphs[1] && item.existingReview) {
        const stars = '★'.repeat(item.existingReview.rating) + '☆'.repeat(5 - item.existingReview.rating);
        metaParagraphs[1].textContent = `உங்கள் மதிப்புரை: ${stars}${item.existingReview.comment ? ` - ${item.existingReview.comment}` : ''}`;
      }

      const reviewButton = itemNode.querySelector('[data-review-order]');
      if (reviewButton) {
        reviewButton.textContent = item.reviewSubmitted ? 'மதிப்புரையை திருத்து' : 'மதிப்புரை சேர்';
      }
    });

    const cancelButton = card.querySelector('[data-cancel-order]');
    if (cancelButton) cancelButton.textContent = 'ஆர்டரை ரத்து செய்';
  });
}
const localizeOrderStatus = (status) => {
  const normalized = String(status || '').toLowerCase();
  const labels = {
    pending: localizeOrder('Pending', 'நிலுவையில்'),
    confirmed: localizeOrder('Confirmed', 'உறுதிப்படுத்தப்பட்டது'),
    packed: localizeOrder('Packed', 'பேக் செய்யப்பட்டது'),
    shipped: localizeOrder('Shipped', 'அனுப்பப்பட்டது'),
    delivered: localizeOrder('Delivered', 'வழங்கப்பட்டது'),
    cancelled: localizeOrder('Cancelled', 'ரத்து செய்யப்பட்டது'),
  };
  return labels[normalized] || status || '-';
};
let farmerOrdersRefreshTimer = null;
let lastFarmerOrdersSnapshot = '';
let reviewModalMounted = false;

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;

  const path = window.location.pathname;
  if (path.endsWith('/checkout.html')) {
    if (!requireAuth('consumer')) return;
    await renderCheckout();
    return;
  }

  if (path.endsWith('/consumer-orders.html')) {
    if (!requireAuth('consumer')) return;
    ensureReviewModal();
    await renderOrders('consumer');
    return;
  }

  if (path.endsWith('/farmer-orders.html')) {
    if (!requireAuth('farmer')) return;
    await renderOrders('farmer');
    startFarmerOrdersAutoRefresh();
  }
});

async function renderCheckout() {
  const content = document.getElementById('contentArea');
  const pageTitle = document.getElementById('checkoutPageTitle');
  if (pageTitle) pageTitle.textContent = localizeOrder('Checkout', 'செக்அவுட்');
  try {
    const apiCartItems = await api.get('/cart');
    const cartItems = Array.isArray(apiCartItems) && apiCartItems.length ? apiCartItems : cartCache.get();
    if (!Array.isArray(cartItems) || !cartItems.length) {
      content.innerHTML = `<p class="text-muted">${localizeOrder('Your cart is empty. Add products before checkout.', 'உங்கள் கூடை காலியாக உள்ளது. கட்டணத்திற்கு முன் பொருட்களை சேர்க்கவும்.')}</p>`;
      return;
    }

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryCharge = subtotal > 500 ? 0 : 40;
    const user = session.getUser() || {};
    const defaultAddress = {
      address: '',
      city: localizeOrderValue(user.location?.city || ''),
      state: localizeOrderValue(user.location?.state || ''),
      pincode: user.location?.pincode || '',
    };
    content.innerHTML = `
      <div class="card mt-md">
        <div class="card-body">
          <h2>${localizeOrder('Checkout & Payment', 'செக்அவுட் மற்றும் கட்டணம்')}</h2>
          <div class="mt-md">
            ${cartItems.map((item) => `
              <div class="flex-between" style="padding:10px 0;border-bottom:1px solid var(--color-border);">
                <div>
                  <strong>${localizeOrderValue(item.name)}</strong><br>
                  <span class="text-muted">${item.quantity} x ${format.currency(item.price)} / ${localizeOrderValue(item.unit)}</span>
                </div>
                <div>${format.currency(item.quantity * item.price)}</div>
              </div>
            `).join('')}
          </div>
          <div class="mt-md">
            <p>${localizeOrder('Subtotal', 'இடைத் தொகை')}: <strong>${format.currency(subtotal)}</strong></p>
            <p>${localizeOrder('Delivery', 'டெலிவரி')}: <strong>${deliveryCharge === 0 ? localizeOrder('FREE', 'இலவசம்') : format.currency(deliveryCharge)}</strong></p>
            <p>${localizeOrder('Total', 'மொத்தம்')}: <strong>${format.currency(subtotal + deliveryCharge)}</strong></p>
          </div>
          <div class="mt-md">
            <label class="form-label">${localizeOrder('Delivery Address', 'டெலிவரி முகவரி')}</label>
            <textarea id="deliveryAddress" class="form-textarea" rows="3" placeholder="${localizeOrder('House / street / landmark', 'வீடு / தெரு / அடையாளம்')}">${defaultAddress.address}</textarea>
          </div>
          <div class="grid grid-3 mt-sm">
            <div>
              <label class="form-label">${localizeOrder('City', 'நகரம்')}</label>
              <input id="deliveryCity" class="form-input" value="${defaultAddress.city}">
            </div>
            <div>
              <label class="form-label">${localizeOrder('State', 'மாநிலம்')}</label>
              <input id="deliveryState" class="form-input" value="${defaultAddress.state}">
            </div>
            <div>
              <label class="form-label">${localizeOrder('Pincode', 'அஞ்சல் குறியீடு')}</label>
              <input id="deliveryPincode" class="form-input" value="${defaultAddress.pincode}">
            </div>
          </div>
          <div class="mt-md">
            <label class="form-label">${localizeOrder('Payment Method', 'கட்டண முறை')}</label>
            <select id="paymentMethod" class="form-select">
              <option value="upi">${localizeOrderValue('upi')}</option>
              <option value="card">${localizeOrder('Debit / Credit Card', 'டெபிட் / கிரெடிட் கார்டு')}</option>
              <option value="netbanking">${localizeOrder('Net Banking', 'நெட் பேங்கிங்')}</option>
              <option value="wallet">${localizeOrder('Wallet', 'வாலெட்')}</option>
              <option value="cod">${localizeOrder('Cash on Delivery', 'பணம் கொடுத்து பெறுதல்')}</option>
            </select>
          </div>
          <div class="mt-sm">
            <label class="form-label">${localizeOrder('Order Notes', 'ஆர்டர் குறிப்புகள்')}</label>
            <textarea id="checkoutNotes" class="form-textarea" rows="2" placeholder="${localizeOrder('Optional delivery or packing note', 'விருப்பமான டெலிவரி அல்லது பேக்கிங் குறிப்பு')}"></textarea>
          </div>
          <div class="flex gap-sm mt-md">
            <button type="button" class="btn btn-primary" id="placeOrderBtn">${localizeOrder('Pay & Place Order', 'கட்டணம் செலுத்தி ஆர்டர் செய்யவும்')}</button>
            <button type="button" class="btn btn-secondary" id="viewPaymentHistoryBtn">${localizeOrder('Payment History', 'கட்டண வரலாறு')}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('placeOrderBtn')?.addEventListener('click', placeOrder);
    document.getElementById('viewPaymentHistoryBtn')?.addEventListener('click', () => {
      window.location.href = '/frontend/modules/payment/pages/payment.html';
    });
  } catch (error) {
    const cartItems = cartCache.get();
    if (!cartItems.length) {
      content.innerHTML = '<p class="text-muted">Failed to load checkout details.</p>';
      return;
    }
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryCharge = subtotal > 500 ? 0 : 40;
    content.innerHTML = `
      <div class="card mt-md">
        <div class="card-body">
          <h2>${localizeOrder('Order Summary', 'ஆர்டர் சுருக்கம்')}</h2>
          <p class="text-muted">${localizeOrder('Checkout loaded from local cart.', 'உள்ளூர் கூடையிலிருந்து செக்அவுட் ஏற்றப்பட்டது.')}</p>
          <p class="mt-md">${localizeOrder('Total', 'மொத்தம்')}: <strong>${format.currency(subtotal + deliveryCharge)}</strong></p>
          <button type="button" class="btn btn-primary mt-md" id="placeOrderBtn">${localizeOrder('Place Order', 'ஆர்டர் செய்யவும்')}</button>
        </div>
      </div>
    `;
    document.getElementById('placeOrderBtn')?.addEventListener('click', placeOrder);
  }
}

async function placeOrder() {
  try {
    const payload = {
      paymentMethod: document.getElementById('paymentMethod')?.value || 'cod',
      deliveryAddress: {
        address: document.getElementById('deliveryAddress')?.value.trim() || '',
        city: document.getElementById('deliveryCity')?.value.trim() || '',
        state: document.getElementById('deliveryState')?.value.trim() || '',
        pincode: document.getElementById('deliveryPincode')?.value.trim() || '',
      },
      notes: document.getElementById('checkoutNotes')?.value.trim() || '',
    };
    const payment = await api.post('/payment', payload);
    cartCache.clear();
    toast.success(getCurrentLanguage() === 'ta'
      ? `${localizeOrderValue(payment.method || payload.paymentMethod)} மூலம் ஆர்டர் செய்யப்பட்டது`
      : `Order placed with ${String(payment.method || payload.paymentMethod).toUpperCase()}`);
    setTimeout(() => {
      window.location.href = '/frontend/modules/order/pages/consumer-orders.html';
    }, 1000);
  } catch (error) {
    toast.error(error.message || localizeOrder('Unable to complete payment checkout.', 'கட்டண செக்அவுட்டை முடிக்க முடியவில்லை.'));
  }
}

async function renderOrders(mode) {
  const content = document.getElementById('contentArea');
  try {
    const endpoint = mode === 'farmer' ? '/order/farmer/recent' : '/order';
    const orders = await api.get(endpoint);
    if (!Array.isArray(orders) || !orders.length) {
      content.innerHTML = `<p class="text-muted">${mode === 'farmer' ? localizeOrder('No farmer orders available yet.', 'இன்னும் விவசாயி ஆர்டர்கள் இல்லை.') : localizeOrder('No consumer orders available yet.', 'இன்னும் நுகர்வோர் ஆர்டர்கள் இல்லை.')}</p>`;
      return;
    }

    if (mode === 'farmer') {
      const nextSnapshot = JSON.stringify(
        orders.map((order) => ({
          id: order._id,
          status: order.status,
          amount: order.totalAmount,
          itemCount: order.itemCount,
          createdAt: order.createdAt,
        })),
      );

      if (lastFarmerOrdersSnapshot && lastFarmerOrdersSnapshot !== nextSnapshot) {
        toast.info(localizeOrder('New farmer order updates are now visible.', 'புதிய விவசாயி ஆர்டர் புதுப்பிப்புகள் இப்போது தெரிகின்றன.'));
      }
      lastFarmerOrdersSnapshot = nextSnapshot;
    }

    content.innerHTML = `
      <div class="card mt-md">
        <div class="card-body">
          ${mode === 'farmer' ? `<p class="text-muted" style="font-size:13px;margin-bottom:14px;">${localizeOrder('Orders refresh automatically every 10 seconds.', 'ஆர்டர்கள் ஒவ்வொரு 10 வினாடிக்கும் தானாகப் புதுப்பிக்கப்படும்.')}</p>` : ''}
          ${orders.map((order) => `
            <div class="${mode === 'farmer' ? 'farmer-order-card' : ''}" style="${mode === 'farmer' ? '' : 'padding:14px 0;border-bottom:1px solid var(--color-border);'}">
              <div class="flex-between">
                <strong>${mode === 'farmer' ? `Order ${order.orderId || order._id}` : `Order ${order._id}`}</strong>
                <span class="badge badge-info">${localizeOrderStatus(order.status)}</span>
              </div>
              <p class="text-muted" style="font-size:13px;">
                ${mode === 'farmer'
                  ? `${localizeOrder('Item', 'பொருள்')}: ${order.itemName} | ${localizeOrder('No. of items', 'பொருட்களின் எண்ணிக்கை')}: ${order.itemCount || order.itemsCount || 0} | ${localizeOrder('Consumer', 'நுகர்வோர்')}: ${order.consumerName}`
                  : `${localizeOrder('Items', 'பொருட்கள்')}: ${(order.items || []).length}`}
              </p>
              ${mode === 'farmer' ? `<p class="text-muted" style="font-size:13px;">${localizeOrder('Placed on', 'ஆர்டர் செய்த தேதி')}: ${format.date(order.createdAt)} ${format.time(order.createdAt)}</p>` : ''}
              ${mode === 'consumer' ? `<p class="text-muted" style="font-size:13px;">${localizeOrder('Placed on', 'ஆர்டர் செய்த தேதி')}: ${format.date(order.createdAt)} ${format.time(order.createdAt)}</p>` : ''}
              <p>${format.currency(order.totalAmount || 0)}</p>
              ${mode === 'farmer' ? `
                <div class="farmer-order-grid mt-sm">
                  <div class="farmer-order-panel">
                    <h4>${localizeOrder('Consumer Details', 'நுகர்வோர் விவரங்கள்')}</h4>
                    <p><strong>${localizeOrder('Name', 'பெயர்')}:</strong> ${order.consumerName || localizeOrder('Consumer', 'நுகர்வோர்')}</p>
                    <p><strong>${localizeOrder('Phone', 'தொலைபேசி')}:</strong> ${order.consumerPhone || '-'}</p>
                    <p><strong>${localizeOrder('Email', 'மின்னஞ்சல்')}:</strong> ${order.consumerEmail || '-'}</p>
                    <p><strong>${localizeOrder('Location', 'இடம்')}:</strong> ${[order.consumerLocation?.city, order.consumerLocation?.state].filter(Boolean).join(', ') || '-'}</p>
                  </div>
                  <div class="farmer-order-panel">
                    <h4>${localizeOrder('Delivery Details', 'டெலிவரி விவரங்கள்')}</h4>
                    <p><strong>${localizeOrder('Address', 'முகவரி')}:</strong> ${order.deliveryAddress?.address || localizeOrder('AgroPoint default address', 'AgroPoint இயல்புநிலை முகவரி')}</p>
                    <p><strong>${localizeOrder('City', 'நகரம்')}:</strong> ${order.deliveryAddress?.city || '-'}</p>
                    <p><strong>${localizeOrder('State', 'மாநிலம்')}:</strong> ${order.deliveryAddress?.state || '-'}</p>
                    <p><strong>${localizeOrder('Pincode', 'அஞ்சல் குறியீடு')}:</strong> ${order.deliveryAddress?.pincode || '-'}</p>
                    <p><strong>${localizeOrder('ETA', 'எதிர்பார்க்கப்படும் தேதி')}:</strong> ${order.estimatedDelivery ? format.date(order.estimatedDelivery) : '-'}</p>
                  </div>
                </div>
                <div class="farmer-order-panel mt-sm">
                  <h4>${localizeOrder('Order Items', 'ஆர்டர் பொருட்கள்')}</h4>
                  <div class="farmer-order-items">
                    ${(order.items || []).map((item) => `
                      <div class="farmer-order-item">
                        <div>
                          <strong>${item.name}</strong>
                          <p class="text-muted">${item.quantity} x ${format.currency(item.price)} / ${item.unit}${item.isOrganic ? ' • Organic' : ''}</p>
                        </div>
                        <strong>${format.currency(item.subtotal || 0)}</strong>
                      </div>
                    `).join('')}
                  </div>
                </div>
                <div class="farmer-order-meta mt-sm">
                  <span class="farmer-order-chip">${localizeOrder('Payment', 'கட்டணம்')}: ${(order.paymentMethod || 'cod').toUpperCase()}</span>
                  <span class="farmer-order-chip">${localizeOrder('Payment Status', 'கட்டண நிலை')}: ${localizeOrderStatus(order.paymentStatus)}</span>
                  ${order.notes ? `<span class="farmer-order-chip">${localizeOrder('Note', 'குறிப்பு')}: ${order.notes}</span>` : ''}
                </div>
              ` : ''}
              ${mode === 'consumer' ? `
                <div class="order-review-list">
                  ${(order.items || []).map((item) => `
                    <div class="order-review-item">
                      <div>
                        <strong>${item.name}</strong>
                        <p class="text-muted">${item.quantity} x ${format.currency(item.price)} / ${item.unit}</p>
                        ${item.existingReview ? `<p class="text-muted">Your review: ${'★'.repeat(item.existingReview.rating)}${'☆'.repeat(5 - item.existingReview.rating)} ${item.existingReview.comment ? `- ${item.existingReview.comment}` : ''}</p>` : ''}
                      </div>
                      ${order.canReview ? `
                        <button type="button" class="btn ${item.reviewSubmitted ? 'btn-secondary' : 'btn-primary'} btn-sm" data-review-order="${order._id}" data-review-product="${item.productId}">
                          ${item.reviewSubmitted ? 'Edit Review' : 'Add Review'}
                        </button>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : ''}
              ${mode === 'farmer' ? renderFarmerOrderActions(order) : ''}
              ${mode === 'consumer' && order.status === 'pending' ? `
                <div class="flex gap-sm mt-sm">
                  <button type="button" class="btn btn-danger btn-sm" data-cancel-order="${order._id}">Cancel Order</button>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    if (mode === 'farmer') {
      localizeFarmerOrderCardValues(content, orders);
      content.querySelectorAll('[data-update-farmer-order]').forEach((button) => {
        button.addEventListener('click', async () => {
          await updateFarmerOrderStatus(button.dataset.updateFarmerOrder, button.dataset.nextStatus);
        });
      });
    } else {
      localizeConsumerOrderCardValues(content, orders);
      content.querySelectorAll('[data-cancel-order]').forEach((button) => {
        button.addEventListener('click', async () => {
          await cancelConsumerOrder(button.dataset.cancelOrder);
        });
      });

      content.querySelectorAll('[data-review-order]').forEach((button) => {
        button.addEventListener('click', () => {
          const order = orders.find((entry) => String(entry._id) === String(button.dataset.reviewOrder));
          const item = order?.items?.find((entry) => String(entry.productId) === String(button.dataset.reviewProduct));
          if (order && item) openReviewModal(order, item);
        });
      });
    }
  } catch (error) {
    content.innerHTML = `<p class="text-muted">${localizeOrder('Failed to load orders.', 'ஆர்டர்களை ஏற்ற முடியவில்லை.')}</p>`;
  }
}

function renderFarmerOrderActions(order) {
  const actionsByStatus = {
    pending: [
      { label: localizeOrder('Accept Order', 'ஆர்டரை ஏற்கவும்'), status: 'confirmed', className: 'btn-primary' },
      { label: localizeOrder('Reject Order', 'ஆர்டரை நிராகரிக்கவும்'), status: 'cancelled', className: 'btn-danger' },
    ],
    confirmed: [
      { label: localizeOrder('Mark as Packed', 'பேக் செய்ததாக குறிக்கவும்'), status: 'packed', className: 'btn-primary' },
      { label: localizeOrder('Reject Order', 'ஆர்டரை நிராகரிக்கவும்'), status: 'cancelled', className: 'btn-danger' },
    ],
    packed: [
      { label: localizeOrder('Mark as Shipped', 'அனுப்பியதாக குறிக்கவும்'), status: 'shipped', className: 'btn-primary' },
    ],
    shipped: [
      { label: localizeOrder('Mark as Delivered', 'வழங்கியதாக குறிக்கவும்'), status: 'delivered', className: 'btn-primary' },
    ],
  };

  const actions = actionsByStatus[order.status] || [];
  if (!actions.length) return '';

  return `
    <div class="flex gap-sm mt-sm">
      ${actions.map((action) => `
        <button
          type="button"
          class="btn ${action.className} btn-sm"
          data-update-farmer-order="${order._id}"
          data-next-status="${action.status}"
        >${action.label}</button>
      `).join('')}
    </div>
  `;
}

function ensureReviewModal() {
  if (reviewModalMounted) return;
  reviewModalMounted = true;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="review-modal" id="reviewModal" hidden>
      <div class="review-modal__backdrop" data-close-review></div>
      <div class="review-modal__dialog card">
        <div class="card-body">
          <div class="flex-between">
            <div>
              <h2 id="reviewModalTitle">Add Review</h2>
              <p class="text-muted" id="reviewModalSubtitle">Share your experience after delivery.</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-close-review>${localizeOrder('Close', 'மூடு')}</button>
          </div>
          <form id="reviewForm" class="mt-md">
            <input type="hidden" id="reviewId">
            <input type="hidden" id="reviewOrderId">
            <input type="hidden" id="reviewProductId">
            <div>
              <label class="form-label">${localizeOrder('Rating', 'மதிப்பீடு')}</label>
              <select id="reviewRating" class="form-select">
                <option value="5">${localizeOrder('5 - Excellent', '5 - சிறந்தது')}</option>
                <option value="4">${localizeOrder('4 - Good', '4 - நல்லது')}</option>
                <option value="3">${localizeOrder('3 - Average', '3 - சராசரி')}</option>
                <option value="2">${localizeOrder('2 - Poor', '2 - குறைவு')}</option>
                <option value="1">${localizeOrder('1 - Very Poor', '1 - மிகவும் குறைவு')}</option>
              </select>
            </div>
            <div class="mt-sm">
              <label class="form-label">${localizeOrder('Review', 'மதிப்புரை')}</label>
              <textarea id="reviewComment" class="form-textarea" rows="4" placeholder="${localizeOrder('How was the product quality, freshness, and delivery?', 'பொருளின் தரம், புதுமை, டெலிவரி எப்படி இருந்தது?')}"></textarea>
            </div>
            <button type="submit" class="btn btn-primary mt-md">${localizeOrder('Submit Review', 'மதிப்புரையை சமர்ப்பி')}</button>
          </form>
        </div>
      </div>
    </div>
  `);

  document.querySelectorAll('[data-close-review]').forEach((button) => {
    button.addEventListener('click', closeReviewModal);
  });

  document.getElementById('reviewForm').addEventListener('submit', submitReview);
}

function openReviewModal(order, item) {
  ensureReviewModal();
  document.getElementById('reviewId').value = item.existingReview?._id || '';
  document.getElementById('reviewOrderId').value = order._id;
  document.getElementById('reviewProductId').value = item.productId;
  document.getElementById('reviewModalTitle').textContent = item.reviewSubmitted
    ? localizeOrder('Update Review', 'மதிப்புரையை திருத்து')
    : localizeOrder('Add Review', 'மதிப்புரை சேர்');
  document.getElementById('reviewModalSubtitle').textContent = getCurrentLanguage() === 'ta'
    ? `${localizeOrderValue(item.name)} - ஆர்டர் ${order._id}`
    : `${item.name} from order ${order._id}`;
  document.getElementById('reviewRating').value = item.existingReview?.rating || '5';
  document.getElementById('reviewComment').value = item.existingReview?.comment || '';
  document.getElementById('reviewModal').hidden = false;
}

function closeReviewModal() {
  const modal = document.getElementById('reviewModal');
  if (modal) modal.hidden = true;
}

async function submitReview(event) {
  event.preventDefault();
  try {
    const payload = {
      orderId: document.getElementById('reviewOrderId').value,
      productId: document.getElementById('reviewProductId').value,
      rating: Number(document.getElementById('reviewRating').value),
      comment: document.getElementById('reviewComment').value.trim(),
    };
    const reviewId = document.getElementById('reviewId').value;
    if (reviewId) {
      await api.put(`/review/${reviewId}`, payload);
    } else {
      await api.post('/review', payload);
    }
    toast.success(reviewId ? localizeOrder('Review updated successfully.', 'மதிப்புரை வெற்றிகரமாக புதுப்பிக்கப்பட்டது.') : localizeOrder('Review submitted successfully.', 'மதிப்புரை வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது.'));
    closeReviewModal();
    await renderOrders('consumer');
  } catch (error) {
    toast.error(error.message || localizeOrder('Unable to submit review.', 'மதிப்புரையை சமர்ப்பிக்க முடியவில்லை.'));
  }
}

async function updateFarmerOrderStatus(orderId, status) {
  try {
    await api.put(`/order/${orderId}`, { status });
    const messages = {
      confirmed: 'Order accepted successfully.',
      packed: 'Order marked as packed.',
      shipped: 'Order marked as shipped.',
      delivered: 'Order marked as delivered.',
      cancelled: 'Order rejected successfully.',
    };
    const localizedMessages = {
      confirmed: localizeOrder('Order accepted successfully.', 'ஆர்டர் வெற்றிகரமாக ஏற்கப்பட்டது.'),
      packed: localizeOrder('Order marked as packed.', 'ஆர்டர் பேக் செய்யப்பட்டதாக குறிக்கப்பட்டது.'),
      shipped: localizeOrder('Order marked as shipped.', 'ஆர்டர் அனுப்பப்பட்டதாக குறிக்கப்பட்டது.'),
      delivered: localizeOrder('Order marked as delivered.', 'ஆர்டர் வழங்கப்பட்டதாக குறிக்கப்பட்டது.'),
      cancelled: localizeOrder('Order rejected successfully.', 'ஆர்டர் வெற்றிகரமாக நிராகரிக்கப்பட்டது.'),
    };
    toast.success(localizedMessages[status] || localizeOrder('Order updated successfully.', 'ஆர்டர் வெற்றிகரமாக புதுப்பிக்கப்பட்டது.'));
    await renderOrders('farmer');
  } catch (error) {
    toast.error(error.message || localizeOrder('Unable to update order status.', 'ஆர்டர் நிலையை புதுப்பிக்க முடியவில்லை.'));
  }
}

async function cancelConsumerOrder(orderId) {
  try {
    await api.delete(`/order/${orderId}`);
    toast.success(localizeOrder('Order cancelled successfully.', 'ஆர்டர் வெற்றிகரமாக ரத்து செய்யப்பட்டது.'));
    await renderOrders('consumer');
  } catch (error) {
    toast.error(error.message || localizeOrder('Unable to cancel order.', 'ஆர்டரை ரத்து செய்ய முடியவில்லை.'));
  }
}

function startFarmerOrdersAutoRefresh() {
  if (farmerOrdersRefreshTimer) clearInterval(farmerOrdersRefreshTimer);

  farmerOrdersRefreshTimer = setInterval(async () => {
    if (document.visibilityState !== 'visible') return;
    await renderOrders('farmer');
  }, 10000);
}

window.addEventListener('beforeunload', () => {
  if (farmerOrdersRefreshTimer) clearInterval(farmerOrdersRefreshTimer);
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, async () => {
  const path = window.location.pathname;
  if (path.endsWith('/farmer-orders.html')) {
    await renderOrders('farmer');
    return;
  }
  if (path.endsWith('/consumer-orders.html')) {
    await renderOrders('consumer');
    return;
  }
  if (path.endsWith('/checkout.html')) {
    await renderCheckout();
  }
});
