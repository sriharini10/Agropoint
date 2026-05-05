const wishlistContent = document.getElementById('wishlistContent');
const decodeTamilText = (value = '') => {
  try {
    return decodeURIComponent(escape(String(value)));
  } catch {
    return String(value);
  }
};
const localizeWishlist = (en, ta) => getCurrentLanguage() === 'ta' ? decodeTamilText(ta) : en;
const tamilWishlistCropMap = {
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
const tamilCategoryMap = {
  vegetables: '\u0B95\u0BBE\u0BAF\u0BCD\u0B95\u0BB1\u0BBF\u0B95\u0BB3\u0BCD',
  fruits: '\u0BAA\u0BB4\u0B99\u0BCD\u0B95\u0BB3\u0BCD',
  grains: '\u0BA4\u0BBE\u0BA9\u0BBF\u0BAF\u0B99\u0BCD\u0B95\u0BB3\u0BCD',
  pulses: '\u0BAA\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD',
  spices: '\u0BAE\u0B9A\u0BBE\u0BB2\u0BBE \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD',
  others: '\u0BAE\u0BB1\u0BCD\u0BB1\u0BB5\u0BC8',
};

function escapeWishlistHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLocalizedWishlistProductName(product = {}) {
  if (getCurrentLanguage() !== 'ta') return product.name || '';
  if (product.nameTa) return decodeTamilText(product.nameTa);
  const normalizedName = String(product.name || '').trim().toLowerCase();
  return decodeTamilText(tamilWishlistCropMap[normalizedName] || product.name || '');
}

function getLocalizedWishlistCategory(category = '') {
  const normalizedCategory = String(category || 'others').trim().toLowerCase();
  if (getCurrentLanguage() !== 'ta') return normalizedCategory;
  return tamilCategoryMap[normalizedCategory] || normalizedCategory;
}

function renderWishlistImage(product) {
  const image = product.images && product.images[0];
  if (image) {
    return `<img src="${image}" alt="${escapeWishlistHtml(getLocalizedWishlistProductName(product))}" class="wishlist-card__image">`;
  }
  return `<div class="wishlist-card__image wishlist-card__image--placeholder">${localizeWishlist('No image', '\u0BAA\u0B9F\u0BAE\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8')}</div>`;
}

function renderWishlistPage() {
  if (!wishlistContent) return;

  const wishlistItems = consumerWishlistCache.get();
  if (!wishlistItems.length) {
    wishlistContent.innerHTML = `
      <div class="wishlist-empty">
        <h2>${localizeWishlist('No products in wishlist yet', '\u0BB5\u0BBF\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BBF\u0BB2\u0BCD \u0B87\u0BA9\u0BCD\u0BA9\u0BC1\u0BAE\u0BCD \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8')}</h2>
        <a href="/frontend/modules/consumer/pages/dashboard.html" class="btn btn-primary mt-sm">${localizeWishlist('Browse Products', '\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BC8 \u0BAA\u0BBE\u0BB0\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD')}</a>
      </div>
    `;
    return;
  }

  wishlistContent.innerHTML = `
    <div class="wishlist-stack">
      ${wishlistItems.map((product) => `
        <article class="wishlist-card">
          <div class="wishlist-card__media">
            ${renderWishlistImage(product)}
          </div>
          <div class="wishlist-card__body">
            <div class="wishlist-card__header">
              <div>
                <div class="product-badges">
                  ${product.isOrganic ? `<span class="badge badge-organic">${localizeWishlist('Organic', '\u0B87\u0BAF\u0BB1\u0BCD\u0B95\u0BC8')}</span>` : ''}
                  ${product.stock === 0 ? `<span class="badge badge-error">${localizeWishlist('Out of Stock', '\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0B87\u0BB2\u0BCD\u0BB2\u0BC8')}</span>` : `<span class="badge badge-success">${localizeWishlist('In Stock', '\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1')}</span>`}
                </div>
                <h2>${escapeWishlistHtml(getLocalizedWishlistProductName(product) || localizeWishlist('Product', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD'))}</h2>
                <p class="text-muted">${escapeWishlistHtml(product.farmerName || product.farmerId?.name || localizeWishlist('Farmer', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF'))}</p>
              </div>
              <div class="wishlist-card__price">${format.currency(product.price || 0)} / ${escapeWishlistHtml(product.unit || 'unit')}</div>
            </div>

            <div class="wishlist-card__meta">
              <span>${localizeWishlist('Category', '\u0BB5\u0B95\u0BC8')}: ${escapeWishlistHtml(getLocalizedWishlistCategory(product.category))}</span>
              <span>${localizeWishlist('Stock', '\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1')}: ${escapeWishlistHtml(String(product.stock ?? 0))} ${escapeWishlistHtml(product.unit || '')}</span>
              <span>${localizeWishlist('Distance', '\u0BA4\u0BC2\u0BB0\u0BAE\u0BCD')}: ${escapeWishlistHtml(String(product.distance || '-'))} ${localizeWishlist('km', '\u0B95\u0BBF.\u0BAE\u0BC0')}</span>
            </div>

            <p class="wishlist-card__description">${escapeWishlistHtml(product.description || localizeWishlist('Fresh produce saved for quick access later.', '\u0BAA\u0BBF\u0BA9\u0BCD\u0BA9\u0BB0\u0BCD \u0BB5\u0BBF\u0BB0\u0BC8\u0BB5\u0BBE\u0B95 \u0B85\u0BA3\u0BC1\u0B95 \u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BB5\u0BBF\u0BB3\u0BC8\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0B9A\u0BC7\u0BAE\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BC1\u0BB3\u0BCD\u0BB3\u0BA9.'))}</p>

            <div class="wishlist-card__actions">
              <button type="button" class="btn btn-primary" data-add-wishlist-cart="${escapeWishlistHtml(product._id)}">${localizeWishlist('Add to Cart', '\u0B95\u0BC2\u0B9F\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B9A\u0BC7\u0BB0\u0BCD')}</button>
              <button type="button" class="btn btn-outline" data-view-wishlist-product="${escapeWishlistHtml(product._id)}">${localizeWishlist('View Product', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BC8 \u0BAA\u0BBE\u0BB0\u0BCD')}</button>
              <button type="button" class="btn btn-danger" data-remove-wishlist="${escapeWishlistHtml(product._id)}">${localizeWishlist('Remove', '\u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BC1')}</button>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  wishlistContent.querySelectorAll('[data-remove-wishlist]').forEach((button) => {
    button.addEventListener('click', () => {
      consumerWishlistCache.remove(button.dataset.removeWishlist);
      toast.success(localizeWishlist('Removed from wishlist.', '\u0BB5\u0BBF\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BBF\u0BB2\u0BCD \u0B87\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1.'));
      renderWishlistPage();
    });
  });

  wishlistContent.querySelectorAll('[data-view-wishlist-product]').forEach((button) => {
    button.addEventListener('click', () => {
      window.location.href = `/frontend/modules/search/pages/search.html?productId=${encodeURIComponent(button.dataset.viewWishlistProduct)}`;
    });
  });

  wishlistContent.querySelectorAll('[data-add-wishlist-cart]').forEach((button) => {
    button.addEventListener('click', async () => {
      const product = consumerWishlistCache.get().find((item) => String(item._id) === String(button.dataset.addWishlistCart));
      if (!product) {
        toast.error(localizeWishlist('Product not found in wishlist.', '\u0BB5\u0BBF\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BBF\u0BB2\u0BCD \u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0B95\u0BBF\u0B9F\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.'));
        return;
      }

      cartCache.addItem({
        productId: product._id,
        farmerId: String(product.farmerId?._id || product.farmerId || ''),
        farmerName: product.farmerName || product.farmerId?.name || localizeWishlist('Farmer', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF'),
        name: getLocalizedWishlistProductName(product),
        nameTa: product.nameTa || '',
        price: product.price,
        unit: product.unit,
        quantity: 1,
        isOrganic: product.isOrganic,
        maxStock: product.stock,
      });

      try {
        await api.post('/cart/add', { productId: product._id, quantity: 1 });
        toast.success(localizeWishlist('Product added to cart.', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0B95\u0BC2\u0B9F\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1.'));
      } catch (_) {
        toast.warning(localizeWishlist('Added to local cart. Server sync will continue later.', '\u0B89\u0BB3\u0BCD\u0BB3\u0BC2\u0BB0\u0BCD \u0B95\u0BC2\u0B9F\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1. \u0B9A\u0BC7\u0BB5\u0BC8\u0BAF\u0B95 \u0B92\u0BA4\u0BCD\u0BA4\u0BBF\u0B9A\u0BC8\u0BB5\u0BC1 \u0BAA\u0BBF\u0BA9\u0BCD\u0BA9\u0BB0\u0BCD \u0BA4\u0BCA\u0B9F\u0BB0\u0BC1\u0BAE\u0BCD.'));
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!wishlistContent) return;
  if (!requireAuth('consumer')) return;
  renderWishlistPage();
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  renderWishlistPage();
});


