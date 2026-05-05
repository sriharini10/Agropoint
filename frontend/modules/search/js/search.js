/**
 * AgroPoint - Search Module JS
 */
let currentResults = [];

const decodeTamilText = (value = '') => {
  try {
    return decodeURIComponent(escape(String(value)));
  } catch {
    return String(value);
  }
};
const localizeSearch = (en, ta) => getCurrentLanguage() === 'ta' ? decodeTamilText(ta) : en;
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
const getLocalizedSearchBrand = () => localizeSearch('AgroPoint', '\u0b85\u0b95\u0bcd\u0bb0\u0bcb\u0baa\u0bbe\u0baf\u0bbf\u0ba3\u0bcd\u0b9f\u0bcd');

function getLocalizedProductName(product = {}) {
  if (getCurrentLanguage() !== 'ta') return product.name || '';
  if (product.nameTa) return decodeTamilText(product.nameTa);
  const normalizedName = String(product.name || '').trim().toLowerCase();
  return decodeTamilText(tamilCropNameMap[normalizedName] || product.name || '');
}

function escapeSearchHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function updateSearchHeroCopy() {
  const appName = getLocalizedSearchBrand();
  const kicker = document.getElementById('searchHeroKicker');
  const title = document.getElementById('searchHeroTitle');
  const subtitle = document.getElementById('searchHeroSubtitle');
  const queryInput = document.getElementById('searchQuery');
  const submitBtn = document.getElementById('searchSubmitBtn');

  if (kicker) kicker.textContent = localizeSearch('Product Search', '\u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd \u0ba4\u0bc7\u0b9f\u0bb2\u0bcd');
  if (title) title.textContent = localizeSearch(`Search fresh products from ${appName} farmers`, `${appName} \u0bb5\u0bbf\u0bb5\u0b9a\u0bbe\u0baf\u0bbf\u0b95\u0bb3\u0bbf\u0ba9\u0bcd \u0baa\u0bc1\u0ba4\u0bbf\u0baf \u0baa\u0bca\u0bb0\u0bc1\u0b9f\u0bcd\u0b95\u0bb3\u0bc8 \u0ba4\u0bc7\u0b9f\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd`);
  if (subtitle) subtitle.textContent = localizeSearch('Search by crop name, Tamil name, organic term, or product category.', '\u0baa\u0baf\u0bbf\u0bb0\u0bcd \u0baa\u0bc6\u0baf\u0bb0\u0bcd, \u0ba4\u0bae\u0bbf\u0bb4\u0bcd \u0baa\u0bc6\u0baf\u0bb0\u0bcd, \u0b87\u0baf\u0bb1\u0bcd\u0b95\u0bc8 \u0b9a\u0bca\u0bb2\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0baa\u0bca\u0bb0\u0bc1\u0bb3\u0bcd \u0bb5\u0b95\u0bc8 \u0bae\u0bc2\u0bb2\u0bae\u0bcd \u0ba4\u0bc7\u0b9f\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd.');
  if (queryInput) queryInput.placeholder = localizeSearch('Search tomato, millets, organic onion...', '\u0ba4\u0b95\u0bcd\u0b95\u0bbe\u0bb3\u0bbf, \u0b95\u0bc7\u0bb4\u0bcd\u0bb5\u0bb0\u0b95\u0bc1, \u0b87\u0baf\u0bb1\u0bcd\u0b95\u0bc8 \u0bb5\u0bc6\u0b99\u0bcd\u0b95\u0bbe\u0baf\u0bae\u0bcd \u0b8e\u0ba9\u0bcd\u0bb1\u0bc1 \u0ba4\u0bc7\u0b9f\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd...');
  if (submitBtn) submitBtn.textContent = localizeSearch('Search', '\u0ba4\u0bc7\u0b9f\u0bc1');
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  updateSearchHeroCopy();
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q') || '';
  const productId = params.get('productId') || '';
  document.getElementById('searchQuery').value = q;
  document.getElementById('searchForm').addEventListener('submit', (event) => {
    event.preventDefault();
    submitSearch();
  });
  await loadResults({ q, productId });
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  updateSearchHeroCopy();
  renderResults(Array.isArray(currentResults) ? currentResults : []);
});

async function loadResults({ q, productId }) {
  const content = document.getElementById('contentArea');
  try {
    const query = productId
      ? `?productId=${encodeURIComponent(productId)}`
      : (q ? `?q=${encodeURIComponent(q)}` : '');
    currentResults = await api.get(`/search${query}`);
    renderResults(Array.isArray(currentResults) ? currentResults : []);
  } catch (error) {
    content.innerHTML = `<p class="text-muted">${localizeSearch('Failed to load search results.', '\u0BA4\u0BC7\u0B9F\u0BB2\u0BCD \u0BAE\u0BC1\u0B9F\u0BBF\u0BB5\u0BC1\u0B95\u0BB3\u0BC8 \u0B8F\u0BB1\u0BCD\u0BB1 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.')}</p>`;
  }
}

function renderResults(results) {
  const content = document.getElementById('contentArea');
  if (!results.length) {
    content.innerHTML = `<p class="text-muted">${localizeSearch('No products found for this search.', '\u0B87\u0BA8\u0BCD\u0BA4 \u0BA4\u0BC7\u0B9F\u0BB2\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0B8E\u0BA4\u0BC1\u0BB5\u0BC1\u0BAE\u0BCD \u0B95\u0BBF\u0B9F\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.')}</p>`;
    return;
  }

  content.innerHTML = `
    <div class="search-results-list mt-md">
      ${results.map((product) => `
        <article class="card search-result-card">
          <div class="search-result-card__media">${renderProductImage(product)}</div>
          <div class="search-result-card__content">
            <div class="search-result-card__top">
              <div class="product-badges">
                ${product.isOrganic ? `<span class="badge badge-organic">${localizeSearch('Organic', '\u0B87\u0BAF\u0BB1\u0BCD\u0B95\u0BC8')}</span>` : ''}
              </div>
              <div class="search-result-card__price">${format.currency(product.price)} / ${escapeSearchHtml(product.unit || 'kg')}</div>
            </div>
            <h3 class="search-result-card__title">${escapeSearchHtml(getLocalizedProductName(product))}</h3>
            <p class="text-muted search-result-card__meta">${localizeSearch('Farmer', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF')}: <button type="button" class="search-result-card__farmer-link" data-view-farmer="${escapeSearchHtml(product.farmerId?._id || product.farmerId || '')}">${escapeSearchHtml(product.farmerId?.name || product.farmerName || localizeSearch('Farmer', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF'))}</button></p>
            <p class="text-muted search-result-card__meta">${localizeSearch('Rating', '\u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC0\u0B9F\u0BC1')}: ${Number(product.rating || 0).toFixed(1)} / 5${product.totalReviews ? ` \u2022 ${product.totalReviews} ${localizeSearch('review(s)', '\u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0BB0\u0BC8\u0B95\u0BB3\u0BCD')}` : ''}</p>
            <p class="text-muted search-result-card__description">${escapeSearchHtml(product.description || localizeSearch(`Fresh produce from ${getLocalizedSearchBrand()} farmers.`, `${getLocalizedSearchBrand()} \u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF\u0B95\u0BB3\u0BBF\u0B9F\u0BAE\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BB5\u0BBF\u0BB3\u0BC8\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD.`))}</p>
          </div>
          <div class="search-result-card__actions">
            <button type="button" class="btn btn-secondary" data-view-farmer="${escapeSearchHtml(product.farmerId?._id || product.farmerId || '')}">${localizeSearch('View Farmer', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF\u0BAF\u0BC8 \u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95')}</button>
            <button type="button" class="btn btn-primary" data-add-to-cart="${escapeSearchHtml(product._id)}">${localizeSearch('Add to Cart', '\u0B95\u0BC2\u0B9F\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B9A\u0BC7\u0BB0\u0BCD')}</button>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  content.querySelectorAll('[data-add-to-cart]').forEach((button) => {
    button.addEventListener('click', () => addSearchResultToCart(button.dataset.addToCart));
  });

  content.querySelectorAll('[data-view-farmer]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!button.dataset.viewFarmer) return;
      window.location.href = `/frontend/modules/farmer/pages/farmer-profile.html?id=${encodeURIComponent(button.dataset.viewFarmer)}`;
    });
  });
}

function submitSearch() {
  const q = document.getElementById('searchQuery').value.trim();
  const nextUrl = q
    ? `/frontend/modules/search/pages/search.html?q=${encodeURIComponent(q)}`
    : '/frontend/modules/search/pages/search.html';
  window.location.href = nextUrl;
}

function renderProductImage(product) {
  const image = product.images && product.images[0];
  if (image) {
    return `<img src="${image}" alt="${escapeSearchHtml(getLocalizedProductName(product))}" style="width:100%;height:100%;object-fit:cover;">`;
  }
  return `<span class="text-muted">${localizeSearch('No image', '\u0BAA\u0B9F\u0BAE\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8')}</span>`;
}

function buildCartItem(product) {
  return {
    productId: product._id,
    farmerId: String(product.farmerId?._id || product.farmerId || ''),
    farmerName: product.farmerName || product.farmerId?.name || localizeSearch('Farmer', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF'),
    name: getLocalizedProductName(product),
    price: product.price,
    unit: product.unit,
    quantity: 1,
    isOrganic: product.isOrganic,
    maxStock: product.stock,
  };
}

async function addSearchResultToCart(productId) {
  const product = currentResults.find((item) => item._id === productId);
  if (!product) {
    toast.error(localizeSearch('Product not found', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0B95\u0BBF\u0B9F\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8'));
    return;
  }

  cartCache.addItem(buildCartItem(product));
  toast.success(localizeSearch('Product added to cart', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0B95\u0BC2\u0B9F\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1'));

  try {
    await api.post('/cart/add', { productId, quantity: 1 });
  } catch (_) {
    toast.warning(localizeSearch('Saved in cart locally. Sync will continue on refresh.', '\u0B89\u0BB3\u0BCD\u0BB3\u0BC2\u0BB0\u0BBF\u0BB2\u0BCD \u0B95\u0BC2\u0B9F\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B9A\u0BC7\u0BAE\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1. \u0BAA\u0BC1\u0BA4\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0BA4\u0BCD\u0BA4 \u0BAA\u0BBF\u0BB1\u0B95\u0BC1\u0BAE\u0BCD \u0B92\u0BA4\u0BCD\u0BA4\u0BBF\u0B9A\u0BC8\u0BB5\u0BC1 \u0BA4\u0BCA\u0B9F\u0BB0\u0BC1\u0BAE\u0BCD.'));
  }
}

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  renderResults(currentResults);
});



