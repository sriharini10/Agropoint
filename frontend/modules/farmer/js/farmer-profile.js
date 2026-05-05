const farmerProfileState = {
  farmer: null,
};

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

const tamilFarmTypeMap = {
  organic: '\u0B87\u0BAF\u0BB1\u0BCD\u0B95\u0BC8',
  'mixed farming': '\u0B95\u0BB2\u0BB5\u0BC8 \u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BAE\u0BCD',
};

const tamilLocationMap = {
  mayiladuthurai: '\u0BAE\u0BAF\u0BBF\u0BB2\u0BBE\u0B9F\u0BC1\u0BA4\u0BC1\u0BB1\u0BC8',
  'tamil nadu': '\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD\u0BA8\u0BBE\u0B9F\u0BC1',
};

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const localizeFarmerProfile = (en, ta) => (getCurrentLanguage() === 'ta' ? ta : en);

function getLocalizedProductName(product = {}) {
  if (getCurrentLanguage() !== 'ta') return product.name || '';
  if (product.nameTa) return product.nameTa;
  const normalizedName = String(product.name || '').trim().toLowerCase();
  return tamilCropNameMap[normalizedName] || product.name || '';
}

function getLocalizedFarmType(farmType = '') {
  const rawValue = String(farmType || 'Mixed farming').trim();
  if (getCurrentLanguage() !== 'ta') return rawValue;
  return tamilFarmTypeMap[rawValue.toLowerCase()] || rawValue;
}

function getLocalizedLocation(location = '') {
  const rawLocation = String(location || '').trim();
  if (!rawLocation) {
    return localizeFarmerProfile('Location not available', '\u0B87\u0B9F\u0BAE\u0BCD \u0B95\u0BBF\u0B9F\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8');
  }
  if (getCurrentLanguage() !== 'ta') return rawLocation;
  return rawLocation
    .split(',')
    .map((part) => {
      const normalizedPart = part.trim().toLowerCase();
      return tamilLocationMap[normalizedPart] || part.trim();
    })
    .join(', ');
}

function getLocalizedOrganicStatus(status = '') {
  const rawStatus = String(status || '').trim();
  if (getCurrentLanguage() !== 'ta') {
    return rawStatus || 'Standard produce available';
  }
  if (!rawStatus) {
    return '\u0BB5\u0B95\u0BC8\u0BAE\u0BBE\u0BA9 \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0B95\u0BBF\u0B9F\u0BC8\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD';
  }
  if (rawStatus.toLowerCase().includes('organic')) {
    return '\u0B87\u0BAF\u0BB1\u0BCD\u0B95\u0BC8 \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0B95\u0BBF\u0B9F\u0BC8\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD';
  }
  return '\u0BB5\u0B95\u0BC8\u0BAE\u0BBE\u0BA9 \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0B95\u0BBF\u0B9F\u0BC8\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD';
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;
  const farmerId = new URLSearchParams(window.location.search).get('id');
  const content = document.getElementById('contentArea');

  if (!farmerId) {
    content.innerHTML = `<p class="text-muted">${localizeFarmerProfile('Farmer profile not found.', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF \u0B9A\u0BC1\u0BAF\u0BB5\u0BBF\u0BB5\u0BB0\u0BAE\u0BCD \u0B95\u0BBF\u0B9F\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.')}</p>`;
    return;
  }

  try {
    farmerProfileState.farmer = await api.get(`/farmer/${encodeURIComponent(farmerId)}`);
    renderFarmerProfile(farmerProfileState.farmer);
  } catch (error) {
    content.innerHTML = `<p class="text-muted">${escapeHtml(error.message || localizeFarmerProfile('Unable to load farmer profile.', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF \u0B9A\u0BC1\u0BAF\u0BB5\u0BBF\u0BB5\u0BB0\u0BA4\u0BCD\u0BA4\u0BC8 \u0B8F\u0BB1\u0BCD\u0BB1 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.'))}</p>`;
  }
});

function renderFarmerProfile(farmer) {
  const content = document.getElementById('contentArea');
  const trust = farmer.trustSummary || {};
  const products = Array.isArray(farmer.products) ? farmer.products : [];
  const reviews = Array.isArray(farmer.reviews) ? farmer.reviews : [];
  const initials = (farmer.name || 'F').trim().charAt(0).toUpperCase();
  const stars = '\u2605'.repeat(trust.experienceStars || 1) + '\u2606'.repeat(5 - (trust.experienceStars || 1));
  const farmType = getLocalizedFarmType(farmer.profile?.farmType || 'Mixed farming');
  const organicStatus = getLocalizedOrganicStatus(trust.organicStatus || '');
  const locationLabel = getLocalizedLocation(trust.locationLabel || '');

  content.innerHTML = `
    <section class="farmer-trust-hero mt-md">
      <div class="farmer-trust-hero__identity">
        <div class="farmer-trust-avatar">${escapeHtml(initials)}</div>
        <div>
          <p class="farmer-trust-kicker">${localizeFarmerProfile('Farmer Trust Profile', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF \u0BA8\u0BAE\u0BCD\u0BAA\u0B95\u0BA4\u0BCD\u0BA4\u0BA9\u0BCD\u0BAE\u0BC8 \u0B9A\u0BC1\u0BAF\u0BB5\u0BBF\u0BB5\u0BB0\u0BAE\u0BCD')}</p>
          <h1>${escapeHtml(farmer.name || localizeFarmerProfile('Farmer', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF'))}</h1>
          <p class="text-muted">${escapeHtml(locationLabel)}</p>
          <div class="farmer-trust-tags">
            <span class="farmer-trust-tag">${escapeHtml(farmType)}</span>
            <span class="farmer-trust-tag">${escapeHtml(organicStatus)}</span>
            ${trust.verified ? `<span class="farmer-trust-tag">${localizeFarmerProfile('Verified Farmer', '\u0B9A\u0BB0\u0BBF\u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF')}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="farmer-trust-score">
        <strong>${Number(trust.customerRating || 0).toFixed(1)}</strong>
        <span>${localizeFarmerProfile('Customer Rating', '\u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC0\u0B9F\u0BC1')}</span>
        <p>${trust.totalReviews || 0} ${localizeFarmerProfile('review(s)', '\u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0BB0\u0BC8\u0B95\u0BB3\u0BCD')}</p>
      </div>
    </section>

    <section class="farmer-trust-grid mt-lg">
      <article class="card">
        <div class="card-body">
          <h2>${localizeFarmerProfile('Trust Summary', '\u0BA8\u0BAE\u0BCD\u0BAA\u0B95\u0BA4\u0BCD\u0BA4\u0BA9\u0BCD\u0BAE\u0BC8 \u0B9A\u0BC1\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BAE\u0BCD')}</h2>
          <div class="farmer-trust-stats mt-md">
            <div><strong>${trust.yearsOfExperience || 0}</strong><span>${localizeFarmerProfile('Years of experience', '\u0B85\u0BA9\u0BC1\u0BAA\u0BB5 \u0B86\u0BA3\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD')}</span></div>
            <div><strong>${escapeHtml(stars)}</strong><span>${localizeFarmerProfile('Experience stars', '\u0B85\u0BA9\u0BC1\u0BAA\u0BB5 \u0BA8\u0B9F\u0BCD\u0B9A\u0BA4\u0BCD\u0BA4\u0BBF\u0BB0\u0B99\u0BCD\u0B95\u0BB3\u0BCD')}</span></div>
            <div><strong>${trust.organicProductCount || 0}</strong><span>${localizeFarmerProfile('Organic products', '\u0B87\u0BAF\u0BB1\u0BCD\u0B95\u0BC8 \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD')}</span></div>
            <div><strong>${trust.totalProducts || 0}</strong><span>${localizeFarmerProfile('Active products', '\u0B9A\u0BC6\u0BAF\u0BB2\u0BCD\u0BAA\u0BBE\u0B9F\u0BCD\u0B9F\u0BBF\u0BB2\u0BC1\u0BB3\u0BCD\u0BB3 \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD')}</span></div>
          </div>
        </div>
      </article>

      <article class="card">
        <div class="card-body">
          <h2>${localizeFarmerProfile('Farmer Details', '\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF \u0BB5\u0BBF\u0BB5\u0BB0\u0B99\u0BCD\u0B95\u0BB3\u0BCD')}</h2>
          <div class="mt-md">
            <p><strong>${localizeFarmerProfile('Farm Type:', '\u0BAA\u0BA3\u0BCD\u0BA3\u0BC8 \u0BB5\u0B95\u0BC8:')}</strong> ${escapeHtml(farmType)}</p>
            <p><strong>${localizeFarmerProfile('Experience:', '\u0B85\u0BA9\u0BC1\u0BAA\u0BB5\u0BAE\u0BCD:')}</strong> ${trust.yearsOfExperience || 0} ${localizeFarmerProfile('years', '\u0B86\u0BA3\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD')}</p>
            <p><strong>${localizeFarmerProfile('Experience Stars:', '\u0B85\u0BA9\u0BC1\u0BAA\u0BB5 \u0BA8\u0B9F\u0BCD\u0B9A\u0BA4\u0BCD\u0BA4\u0BBF\u0BB0\u0B99\u0BCD\u0B95\u0BB3\u0BCD:')}</strong> ${escapeHtml(stars)}</p>
            <p><strong>${localizeFarmerProfile('Customer Rating:', '\u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC0\u0B9F\u0BC1:')}</strong> ${Number(trust.customerRating || 0).toFixed(1)} / 5</p>
            <p><strong>${localizeFarmerProfile('Organic Status:', '\u0B87\u0BAF\u0BB1\u0BCD\u0B95\u0BC8 \u0BA8\u0BBF\u0BB2\u0BC8:')}</strong> ${escapeHtml(organicStatus)}</p>
            <p><strong>${localizeFarmerProfile('Location:', '\u0B87\u0B9F\u0BAE\u0BCD:')}</strong> ${escapeHtml(locationLabel)}</p>
          </div>
        </div>
      </article>
    </section>

    <section class="card mt-lg">
      <div class="card-body">
        <div class="flex-between">
          <div>
            <h2>${localizeFarmerProfile('Products', '\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD')}</h2>
            <p class="text-muted">${localizeFarmerProfile('Visible products from this farmer.', '\u0B87\u0BA8\u0BCD\u0BA4 \u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF\u0BAF\u0BBF\u0B9F\u0BAE\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BA4\u0BC6\u0BB0\u0BBF\u0BAF\u0BC1\u0BAE\u0BCD \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD.')}</p>
          </div>
        </div>
        <div class="farmer-profile-products mt-md">
          ${products.length ? products.map((product) => `
            <article class="farmer-product-card">
              <div class="farmer-product-card__media">${renderFarmerProductImage(product)}</div>
              <div class="farmer-product-card__content">
                <div class="farmer-product-card__top">
                  <h3>${escapeHtml(getLocalizedProductName(product))}</h3>
                  <strong>${format.currency(product.price)} / ${escapeHtml(product.unit)}</strong>
                </div>
                <p class="text-muted">${escapeHtml(product.description || localizeFarmerProfile('Fresh produce from AgroPoint.', 'AgroPoint-\u0B87\u0BB2\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BB5\u0BBF\u0BB3\u0BC8\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD.'))}</p>
                <div class="farmer-trust-tags">
                  ${product.isOrganic ? `<span class="farmer-trust-tag">${localizeFarmerProfile('Organic', '\u0B87\u0BAF\u0BB1\u0BCD\u0B95\u0BC8')}</span>` : ''}
                  <span class="farmer-trust-tag">${Number(product.rating || 0).toFixed(1)} / 5</span>
                  <span class="farmer-trust-tag">${product.totalReviews || 0} ${localizeFarmerProfile('reviews', '\u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0BB0\u0BC8\u0B95\u0BB3\u0BCD')}</span>
                </div>
              </div>
            </article>
          `).join('') : `<p class="text-muted">${localizeFarmerProfile('No active products listed yet.', '\u0B87\u0BA9\u0BCD\u0BA9\u0BC1\u0BAE\u0BCD \u0B9A\u0BC6\u0BAF\u0BB2\u0BCD\u0BAA\u0BBE\u0B9F\u0BCD\u0B9F\u0BBF\u0BB2\u0BC1\u0BB3\u0BCD\u0BB3 \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BBF\u0B9F\u0BAA\u0BCD\u0BAA\u0B9F\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.')}</p>`}
        </div>
      </div>
    </section>

    <section class="card mt-lg">
      <div class="card-body">
        <h2>${localizeFarmerProfile('Customer Reviews', '\u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0BB0\u0BC8\u0B95\u0BB3\u0BCD')}</h2>
        <p class="text-muted">${localizeFarmerProfile('Reviews from completed purchases build transparency and trust.', '\u0BAE\u0BC1\u0B9F\u0BBF\u0BA8\u0BCD\u0BA4 \u0B95\u0BCA\u0BB3\u0BCD\u0BAE\u0BC1\u0BA4\u0BB2\u0BCD\u0B95\u0BB3\u0BBF\u0BB2\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4 \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0BB0\u0BC8\u0B95\u0BB3\u0BCD \u0BB5\u0BC6\u0BB3\u0BBA\u0BAA\u0BCD\u0BAA\u0B9F\u0BC8\u0BA4\u0BA9\u0BCD\u0BAE\u0BC8\u0BAF\u0BC8\u0BAF\u0BC1\u0BAE\u0BCD \u0BA8\u0BAE\u0BCD\u0BAA\u0B95\u0BA4\u0BCD\u0BA4\u0BA9\u0BCD\u0BAE\u0BC8\u0BAF\u0BC8\u0BAF\u0BC1\u0BAE\u0BCD \u0B89\u0BB0\u0BC1\u0BB5\u0BBE\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD.')}</p>
        <div class="farmer-profile-reviews mt-md">
          ${reviews.length ? reviews.map((review) => `
            <article class="farmer-review-card">
              <div class="farmer-review-card__top">
                <div>
                  <strong>${escapeHtml(review.consumerName)}</strong>
                  <p class="text-muted">${escapeHtml(review.productName)}</p>
                </div>
                <div class="farmer-review-card__rating">${'\u2605'.repeat(review.rating)}${'\u2606'.repeat(5 - review.rating)}</div>
              </div>
              <p>${escapeHtml(review.comment || localizeFarmerProfile('No written review provided.', '\u0B8E\u0BB4\u0BC1\u0BA4\u0BCD\u0BA4\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0BB0\u0BC8 \u0B8F\u0BA4\u0BC1\u0BAE\u0BCD \u0BB5\u0BB4\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.'))}</p>
              <p class="text-muted">${format.date(review.createdAt)}</p>
            </article>
          `).join('') : `<p class="text-muted">${localizeFarmerProfile('No customer reviews yet.', '\u0B87\u0BA9\u0BCD\u0BA9\u0BC1\u0BAE\u0BCD \u0BB5\u0BBE\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BBE\u0BB3\u0BB0\u0BCD \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1\u0BB0\u0BC8\u0B95\u0BB3\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8.')}</p>`}
        </div>
      </div>
    </section>
  `;
}

function renderFarmerProductImage(product) {
  const image = product.images && product.images[0];
  if (image) {
    return `<img src="${image}" alt="${escapeHtml(getLocalizedProductName(product))}" style="width:100%;height:100%;object-fit:cover;">`;
  }
  return `<span class="text-muted">${localizeFarmerProfile('No image', '\u0BAA\u0B9F\u0BAE\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8')}</span>`;
}

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  if (farmerProfileState.farmer) {
    renderFarmerProfile(farmerProfileState.farmer);
  }
});
