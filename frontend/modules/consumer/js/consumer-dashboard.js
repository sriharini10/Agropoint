/**
 * AgroPoint - Consumer Dashboard JS
 */
let allProducts = [];
let savedFarmerIds = new Set();
const tamilCropNameMap = {
  tomato: '\u0BA4\u0B95\u0BCD\u0B95\u0BBE\u0BB3\u0BBF',
  paddy: '\u0BA8\u0BC6\u0BB2\u0BCD',
  rice: '\u0B85\u0BB0\u0BBF\u0B9A\u0BBF',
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
  chilli: '\u0BAE\u0BBF\u0BB3\u0B95\u0BBE\u0BAF\u0BCD',
  orange: '\u0B86\u0BB0\u0B9E\u0BCD\u0B9A\u0BC1',
  greens: '\u0B95\u0BC0\u0BB0\u0BC8',
};

function getLocalizedProductName(product) {
  if (getCurrentLanguage() !== 'ta') return product?.name;
  if (product?.nameTa) return product.nameTa;
  const normalizedName = String(product?.name || '').trim().toLowerCase();
  return tamilCropNameMap[normalizedName] || product?.name;
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth('consumer')) return;
  hydrateSavedFarmers();
  bindDashboardSearch();
  await loadProducts();
  await loadNearbyFarmers();

  document.addEventListener(LANGUAGE_CHANGED_EVENT, async () => {
    await loadProducts();
    await loadNearbyFarmers();
  });
});

function hydrateSavedFarmers() {
  const user = session.getUser() || {};
  const savedFarmers = user.savedFarmers || user.consumerProfile?.savedFarmers || [];
  savedFarmerIds = new Set(savedFarmers.map((farmer) => String(farmer._id || farmer)));
}

function bindDashboardSearch() {
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('dashboardSearchBtn');

  if (searchInput) {
    searchInput.addEventListener('input', (event) => liveSearch(event.target.value));
    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        goSearch();
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', goSearch);
  }

  document.querySelectorAll('[data-filter-products]').forEach((button) => {
    button.addEventListener('click', (event) => {
      filterProducts(button.dataset.filterProducts, event.currentTarget);
    });
  });
}

async function loadProducts(filter = '') {
  const feed = document.getElementById('productFeed');
  try {
    const url = filter ? `/product/feed?category=${encodeURIComponent(filter)}` : '/product/feed';
    allProducts = await api.get(url);
    renderProducts(Array.isArray(allProducts) ? allProducts : []);
  } catch {
    feed.innerHTML = `<p class="text-muted">${t('product.failed_to_load', 'Failed to load products.')}</p>`;
  }
}

function renderProducts(products) {
  const feed = document.getElementById('productFeed');
  if (!products.length) {
    feed.innerHTML = `<p class="text-muted">${t('search.no_results', 'No products found.')}</p>`;
    return;
  }

  feed.innerHTML = products.map((product) => `
    <div class="card product-card" data-view-product="${product._id}">
      <div class="product-img-placeholder">${renderProductImage(product)}</div>
      <div class="product-card-body">
        <div class="product-badges">
          ${product.isOrganic ? `<span class="badge badge-organic">${t('product.organic', 'Organic')}</span>` : ''}
          ${product.stock === 0 ? `<span class="badge badge-error">${t('product.out_of_stock', 'Out of Stock')}</span>` : ''}
        </div>
        <h3 style="font-size:16px;">${getLocalizedProductName(product)}</h3>
        <div class="product-price">${format.currency(product.price)} / ${product.unit}</div>
        <div class="product-farmer">${t('user.farmer_label', 'Farmer')}: ${product.farmerName || product.farmerId?.name || t('user.farmer_label', 'Farmer')} - ${product.distance || '-'} ${t('common.km_away', 'km away')}</div>
        <div class="farmer-stars">${format.stars(product.farmerRating || 0)}</div>
        <div class="flex gap-sm mt-sm">
          <button type="button" class="btn btn-primary btn-sm btn-full" data-add-to-cart="${product._id}">
            ${t('consumer.add_to_cart', 'Add to Cart')}
          </button>
          <button type="button" class="btn btn-outline btn-sm" data-toggle-wishlist="${product._id}">
            ${consumerWishlistCache.has(product._id) ? t('user.saved', 'Saved') : t('consumer.wishlist', 'Wishlist')}
          </button>
        </div>
      </div>
    </div>
  `).join('');

  feed.querySelectorAll('[data-view-product]').forEach((card) => {
    card.addEventListener('click', () => viewProduct(card.dataset.viewProduct));
  });

  feed.querySelectorAll('[data-add-to-cart]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      addToCart(button.dataset.addToCart);
    });
  });

  feed.querySelectorAll('[data-toggle-wishlist]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleWishlist(button.dataset.toggleWishlist);
    });
  });
}

function renderProductImage(product) {
  const image = product.images && product.images[0];
  if (image) {
    return `<img src="${image}" alt="${getLocalizedProductName(product)}" style="width:100%;height:100%;object-fit:cover;">`;
  }
  return `<span class="text-muted">${t('product.no_image', 'No image')}</span>`;
}

function filterProducts(cat, targetButton) {
  document.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.remove('active'));
  if (targetButton) targetButton.classList.add('active');
  if (!cat) {
    renderProducts(allProducts);
    return;
  }
  if (cat === 'organic') {
    renderProducts(allProducts.filter((product) => product.isOrganic));
    return;
  }
  renderProducts(allProducts.filter((product) => product.category === cat));
}

function liveSearch(query) {
  if (!query.trim()) {
    renderProducts(allProducts);
    return;
  }
  const q = query.toLowerCase();
  renderProducts(allProducts.filter((product) =>
    getLocalizedProductName(product).toLowerCase().includes(q) || (product.nameTa && product.nameTa.toLowerCase().includes(q))
  ));
}

function goSearch() {
  const q = document.getElementById('searchInput').value.trim();
  window.location.href = q
    ? `/frontend/modules/search/pages/search.html?q=${encodeURIComponent(q)}`
    : '/frontend/modules/search/pages/search.html';
}

function viewProduct(id) {
  window.location.href = `/frontend/modules/search/pages/search.html?productId=${encodeURIComponent(id)}`;
}

function viewFarmerProfile(id) {
  window.location.href = `/frontend/modules/farmer/pages/farmer-profile.html?id=${encodeURIComponent(id)}`;
}

function buildCartItem(product) {
  return {
    productId: product._id,
    farmerId: String(product.farmerId?._id || product.farmerId || ''),
    farmerName: product.farmerName || product.farmerId?.name || 'Farmer',
    name: getLocalizedProductName(product),
    price: product.price,
    unit: product.unit,
    quantity: 1,
    isOrganic: product.isOrganic,
    maxStock: product.stock,
  };
}

async function addToCart(productId) {
  const product = allProducts.find((item) => item._id === productId);
  if (!product) {
    toast.error(t('product.not_found', 'Product not found'));
    return;
  }

  cartCache.addItem(buildCartItem(product));
  toast.success(t('cart.product_added', 'Product added to cart!'));

  try {
    await api.post('/cart/add', { productId, quantity: 1 });
  } catch (_) {
    toast.warning(t('cart.saved_locally', 'Saved in cart locally. Sync will continue on refresh.'));
  }
}

async function trackWishlistDemand(productId) {
  try {
    await api.post('/notification/demand-signal', {
      signalType: 'wishlist',
      productId,
      source: 'consumer_dashboard',
    });
  } catch (_) {
    // Keep wishlist fast even if demand tracking is unavailable.
  }
}

async function toggleWishlist(productId) {
  const product = allProducts.find((item) => String(item._id) === String(productId));
  if (!product) {
    toast.error(t('product.not_found', 'Product not found'));
    return;
  }

  const added = consumerWishlistCache.toggle(product);
  if (added) {
    await trackWishlistDemand(productId);
  }
  toast.success(added ? t('consumer.added_to_wishlist', 'Added to wishlist.') : t('consumer.removed_from_wishlist', 'Removed from wishlist.'));
  renderProducts(allProducts);
}

async function loadNearbyFarmers() {
  const grid = document.getElementById('nearbyFarmers');
  try {
    const farmers = await api.get('/farmer/nearby');
    if (!Array.isArray(farmers) || !farmers.length) {
      grid.innerHTML = `<p class="text-muted">${t('consumer.no_farmers_nearby', 'No farmers found nearby.')}</p>`;
      return;
    }

    grid.innerHTML = farmers.map((farmer) => `
      <div class="card farmer-card" data-view-farmer-profile="${farmer._id}">
        <div class="card-body">
          <div class="farmer-avatar">${farmer.name[0].toUpperCase()}</div>
          <h3 style="font-size:15px;">${farmer.name}</h3>
          <div class="farmer-stars">${format.stars(farmer.rating || 0)}</div>
          <p class="farmer-distance">${farmer.distance || '-'} ${t('common.km_away', 'km away')} - ${farmer.farmType || t('user.mixed', 'Mixed')}</p>
          <p style="font-size:13px;margin-top:4px;">${'*'.repeat(expToStars(farmer.yearsOfExperience || 0))} ${t('user.experience_summary', '{{years}} yrs exp', { years: farmer.yearsOfExperience || 0 })}</p>
          <p style="font-size:13px;margin-top:4px;">${farmer.organicStatus || t('user.standard_farming', 'Standard farming')}</p>
          <div class="mt-sm">
            <button type="button" class="btn btn-outline btn-sm" data-toggle-saved-farmer="${farmer._id}">
              ${savedFarmerIds.has(String(farmer._id)) ? t('consumer.saved_farmer', 'Saved Farmer') : t('consumer.save_farmer', 'Save Farmer')}
            </button>
          </div>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-view-farmer-profile]').forEach((card) => {
      card.addEventListener('click', () => viewFarmerProfile(card.dataset.viewFarmerProfile));
    });

    grid.querySelectorAll('[data-toggle-saved-farmer]').forEach((button) => {
      button.addEventListener('click', async (event) => {
        event.stopPropagation();
        await toggleSavedFarmer(button.dataset.toggleSavedFarmer);
      });
    });
  } catch {
    grid.innerHTML = `<p class="text-muted">${t('consumer.unable_to_load_farmers', 'Unable to load farmers.')}</p>`;
  }
}

async function toggleSavedFarmer(farmerId) {
  const alreadySaved = savedFarmerIds.has(String(farmerId));

  try {
    const result = alreadySaved
      ? await api.delete(`/consumer/me/saved-farmers/${encodeURIComponent(farmerId)}`)
      : await api.post(`/consumer/me/saved-farmers/${encodeURIComponent(farmerId)}`, {});

    const savedFarmers = result.savedFarmers || [];
    savedFarmerIds = new Set(savedFarmers.map((farmer) => String(farmer._id)));

    const user = session.getUser() || {};
    session.setUser({
      ...user,
      savedFarmers,
      consumerProfile: {
        ...(user.consumerProfile || {}),
        savedFarmers,
      },
    });

    toast.success(alreadySaved ? t('consumer.removed_saved_farmer', 'Farmer removed from trusted list.') : t('consumer.saved_farmer_success', 'Farmer saved to trusted list.'));
    await loadNearbyFarmers();
  } catch (error) {
    toast.error(error.message || t('consumer.unable_to_update_saved_farmers', 'Unable to update saved farmers.'));
  }
}
