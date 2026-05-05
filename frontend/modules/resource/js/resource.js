/**
 * AgroPoint - Resource Module JS
 */
const localizeResource = (en, ta) => getCurrentLanguage() === 'ta' ? ta : en;
const localizeResourceCategory = (category) => {
  const normalized = String(category || '').toLowerCase();
  const labels = {
    seeds: localizeResource('Seeds', 'விதைகள்'),
    fertilizer: localizeResource('Fertilizer', 'உரம்'),
    tool: localizeResource('Tool', 'கருவி'),
    pesticide: localizeResource('Pesticide', 'பூச்சிக்கொல்லி'),
    manure: localizeResource('Organic Manure', 'இயற்கை உரம்'),
    others: localizeResource('Other', 'மற்றவை'),
  };
  return labels[normalized] || category || '-';
};
const localizeResourceShareType = (shareType) => {
  const normalized = String(shareType || '').toLowerCase();
  const labels = {
    free: localizeResource('Free Sharing', 'இலவச பகிர்வு'),
    paid: localizeResource('Paid Sharing', 'பணத்துடன் பகிர்வு'),
    exchange: localizeResource('Exchange-based Sharing', 'பரிமாற்ற பகிர்வு'),
  };
  return labels[normalized] || shareType || '-';
};
const localizeResourceName = (name) => {
  const normalized = String(name || '').trim().toLowerCase();
  const labels = {
    paddy: localizeResource('Paddy', 'நெல்'),
    seeds: localizeResource('Seeds', 'விதைகள்'),
    fertilizer: localizeResource('Fertilizer', 'உரம்'),
    manure: localizeResource('Manure', 'உரம்'),
    sprayer: localizeResource('Sprayer', 'தூவிப்பான்'),
  };
  return labels[normalized] || name || '-';
};
const localizeResourceUnit = (unit) => {
  const normalized = String(unit || '').trim().toLowerCase();
  const labels = {
    kg: localizeResource('kg', 'கிலோ'),
    bag: localizeResource('bag', 'மூட்டை'),
    bags: localizeResource('bags', 'மூட்டைகள்'),
    piece: localizeResource('piece', 'துண்டு'),
    pieces: localizeResource('pieces', 'துண்டுகள்'),
    litre: localizeResource('litre', 'லிட்டர்'),
    litres: localizeResource('litres', 'லிட்டர்கள்'),
  };
  return labels[normalized] || unit || '';
};

const localizeResourceLocationPart = (value) => {
  const normalized = String(value || '').trim().toLowerCase();
  const labels = {
    trichy: localizeResource('Trichy', '\u0ba4\u0bbf\u0bb0\u0bc1\u0b9a\u0bcd\u0b9a\u0bbf'),
    tiruchirappalli: localizeResource('Tiruchirappalli', '\u0ba4\u0bbf\u0bb0\u0bc1\u0b9a\u0bcd\u0b9a\u0bbf\u0bb0\u0bbe\u0baa\u0bcd\u0baa\u0bb3\u0bcd\u0bb3\u0bbf'),
    'tamil nadu': localizeResource('Tamil Nadu', '\u0ba4\u0bae\u0bbf\u0bb4\u0bcd\u0ba8\u0bbe\u0b9f\u0bc1'),
    tamilnadu: localizeResource('Tamil Nadu', '\u0ba4\u0bae\u0bbf\u0bb4\u0bcd\u0ba8\u0bbe\u0b9f\u0bc1'),
    chennai: localizeResource('Chennai', '\u0b9a\u0bc6\u0ba9\u0bcd\u0ba9\u0bc8'),
    madurai: localizeResource('Madurai', '\u0bae\u0ba4\u0bc1\u0bb0\u0bc8'),
    coimbatore: localizeResource('Coimbatore', '\u0b95\u0bcb\u0baf\u0bae\u0bcd\u0baa\u0bc1\u0ba4\u0bcd\u0ba4\u0bc2\u0bb0\u0bcd'),
    salem: localizeResource('Salem', '\u0b9a\u0bc7\u0bb2\u0bae\u0bcd'),
    erode: localizeResource('Erode', '\u0b88\u0bb0\u0bcb\u0b9f\u0bc1'),
    thanjavur: localizeResource('Thanjavur', '\u0ba4\u0b9e\u0bcd\u0b9a\u0bbe\u0bb5\u0bc2\u0bb0\u0bcd'),
    vellore: localizeResource('Vellore', '\u0bb5\u0bc7\u0bb2\u0bc2\u0bb0\u0bcd'),
  };
  return labels[normalized] || value || '';
};
const localizeResourceLocation = (location = {}) => {
  const parts = [location.city, location.state].filter(Boolean).map((part) => localizeResourceLocationPart(part));
  return parts.join(', ') || localizeResource('Location not set', 'இடம் அமைக்கப்படவில்லை');
};
const resourcePage = window.location.pathname.toLowerCase();
const resourceContent = document.getElementById('contentArea');

const resourceCategories = [
  ['seeds', 'Seeds'],
  ['fertilizer', 'Fertilizer'],
  ['tool', 'Tool'],
  ['pesticide', 'Pesticide'],
  ['manure', 'Organic Manure'],
  ['others', 'Other'],
];

const sharingTypes = [
  ['free', 'Free Sharing'],
  ['paid', 'Paid Sharing'],
  ['exchange', 'Exchange-based Sharing'],
];

const escapeResourceHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function renderResourceForm() {
  if (!resourceContent) return;
  resourceContent.innerHTML = `
    <form id="resourceForm" class="card mt-md">
      <div class="card-body">
        <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
          <div>
            <label class="form-label">Resource Name</label>
            <input id="resourceName" class="form-input" placeholder="Seeds, fertilizer, sprayer, manure" required>
          </div>
          <div>
            <label class="form-label">Category</label>
            <select id="resourceCategory" class="form-input">
              ${resourceCategories.map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">Quantity Available</label>
            <input id="resourceQuantity" type="number" min="1" step="0.01" class="form-input" placeholder="10" required>
          </div>
          <div>
            <label class="form-label">Unit</label>
            <input id="resourceUnit" class="form-input" placeholder="kg / bags / pieces / litres" value="kg">
          </div>
          <div>
            <label class="form-label">Sharing Type</label>
            <select id="resourceShareType" class="form-input">
              ${sharingTypes.map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">Price</label>
            <input id="resourcePrice" type="number" min="0" step="0.01" class="form-input" placeholder="0 for free sharing">
          </div>
          <div>
            <label class="form-label">Location</label>
            <input id="resourceLocation" class="form-input" placeholder="City or area">
          </div>
          <div>
            <label class="form-label">Availability</label>
            <select id="resourceAvailable" class="form-input">
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>
        </div>
        <div class="mt-md">
          <label class="form-label">Description</label>
          <textarea id="resourceDescription" class="form-input" rows="4" placeholder="Quality, pickup details, exchange expectation"></textarea>
        </div>
        <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary">Share Resource</button>
          <a href="resources.html" class="btn btn-outline">View Shared Resources</a>
        </div>
      </div>
    </form>
  `;

  const shareType = document.getElementById('resourceShareType');
  const priceInput = document.getElementById('resourcePrice');
  const syncPriceField = () => {
    if (shareType.value === 'free') {
      priceInput.value = '0';
      priceInput.disabled = true;
    } else {
      priceInput.disabled = false;
    }
  };
  shareType.addEventListener('change', syncPriceField);
  syncPriceField();

  document.getElementById('resourceForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      resourceName: document.getElementById('resourceName').value.trim(),
      category: document.getElementById('resourceCategory').value,
      quantityAvailable: Number(document.getElementById('resourceQuantity').value || 0),
      unit: document.getElementById('resourceUnit').value.trim() || 'kg',
      shareType: document.getElementById('resourceShareType').value,
      price: Number(document.getElementById('resourcePrice').value || 0),
      description: document.getElementById('resourceDescription').value.trim(),
      location: document.getElementById('resourceLocation').value.trim(),
      isAvailable: document.getElementById('resourceAvailable').value === 'true',
    };

    if (!payload.resourceName) return toast.error(localizeResource('Resource name is required.', 'வளத்தின் பெயர் அவசியம்.'));
    if (payload.quantityAvailable <= 0) return toast.error(localizeResource('Quantity available must be greater than zero.', 'கிடைக்கும் அளவு பூஜ்யத்தை விட அதிகமாக இருக்க வேண்டும்.'));

    try {
      await api.post('/resource', payload);
      toast.success(localizeResource('Resource shared successfully.', 'வளம் வெற்றிகரமாக பகிரப்பட்டது.'));
      setTimeout(() => { window.location.href = 'resources.html'; }, 600);
    } catch (err) {
      toast.error(err.message || localizeResource('Unable to share resource.', 'வளத்தை பகிர முடியவில்லை.'));
    }
  });
}

function resourceCard(item, isOwnerView = false) {
  const ownerName = item.ownerFarmerId?.name || localizeResource('Farmer', 'விவசாயி');
  const locationText = localizeResourceLocation(item.location || {});
  return `
    <div class="card mt-md">
      <div class="card-body">
        <div class="flex-between" style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap;">
          <div>
            <h3>${escapeResourceHtml(item.resourceName || item.name)}</h3>
            <p class="text-muted">${escapeResourceHtml(ownerName)} • ${escapeResourceHtml(locationText)}</p>
          </div>
          <span class="badge" style="padding:6px 10px;border-radius:999px;background:#eef7ea;color:#2e7d32;text-transform:capitalize;">
            ${item.isAvailable ? localizeResource('available', 'கிடைக்கும்') : localizeResource('unavailable', 'கிடைக்காது')}
          </span>
        </div>
        <p class="mt-sm"><strong>Category:</strong> ${escapeResourceHtml(item.category || '-')}</p>
        <p><strong>Quantity:</strong> ${item.quantityAvailable || item.quantity} ${escapeResourceHtml(item.unit || '')}</p>
        <p><strong>Sharing Type:</strong> ${escapeResourceHtml(item.shareType || '-')}</p>
        <p><strong>Price:</strong> ${Number(item.price || 0) > 0 ? format.currency(item.price) : localizeResource('Free', 'இலவசம்')}</p>
        <p class="mt-sm">${escapeResourceHtml(item.description || localizeResource('No description added yet.', 'இன்னும் விளக்கம் சேர்க்கப்படவில்லை.'))}</p>
        <p class="text-muted mt-sm">${localizeResource('Posted on', 'பதிவிட்ட தேதி')} ${format.date(item.createdAt)}</p>
        ${isOwnerView ? `
          <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
            <button class="btn btn-outline" data-toggle-resource="${item._id}" data-available="${item.isAvailable ? 'true' : 'false'}">
              ${localizeResource('Mark as', 'இவ்வாறு குறிக்கவும்')} ${item.isAvailable ? localizeResource('Unavailable', 'கிடைக்காது') : localizeResource('Available', 'கிடைக்கும்')}
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

async function renderResourcesPage() {
  if (!resourceContent) return;
  resourceContent.innerHTML = '<div class="spinner"></div>';

  try {
    const [allResources, myResources] = await Promise.all([
      api.get('/resource?availableOnly=true'),
      api.get('/resource?mine=true'),
    ]);
    const ownUserId = session.getUser()?._id;
    const sharedByOthers = allResources.filter((item) => String(item.ownerFarmerId?._id || item.ownerFarmerId) !== String(ownUserId));

    resourceContent.innerHTML = `
      <div class="flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
        <a class="btn btn-primary" href="add-resource.html">${localizeResource('Share Resource', 'வளத்தை பகிரவும்')}</a>
      </div>

      <section class="mt-lg">
        <h2>${localizeResource('Your Shared Resources', 'நீங்கள் பகிர்ந்த வளங்கள்')}</h2>
        ${myResources.length ? myResources.map((item) => resourceCard(item, true)).join('') : `<p class="text-muted mt-md">${localizeResource('You have not shared any resources yet.', 'நீங்கள் இன்னும் எந்த வளத்தையும் பகிரவில்லை.')}</p>`}
      </section>

      <section class="mt-xl">
        <h2>${localizeResource('Resources From Other Farmers', 'மற்ற விவசாயிகளின் வளங்கள்')}</h2>
        ${sharedByOthers.length ? sharedByOthers.map((item) => resourceCard(item, false)).join('') : `<p class="text-muted mt-md">${localizeResource('No shared resources are available right now.', 'தற்போது பகிரப்பட்ட வளங்கள் எதுவும் கிடைக்கவில்லை.')}</p>`}
      </section>
    `;

    document.querySelectorAll('[data-toggle-resource]').forEach((button) => {
      button.addEventListener('click', async () => {
        try {
          await api.put(`/resource/${button.dataset.toggleResource}`, {
            isAvailable: button.dataset.available !== 'true',
          });
          toast.success(localizeResource('Resource availability updated.', 'வளத்தின் கிடைப்புநிலை புதுப்பிக்கப்பட்டது.'));
          await renderResourcesPage();
        } catch (err) {
          toast.error(err.message || localizeResource('Unable to update resource availability.', 'வளத்தின் கிடைப்புநிலையை புதுப்பிக்க முடியவில்லை.'));
        }
      });
    });
  } catch (err) {
    resourceContent.innerHTML = `<p class="text-muted mt-md">${escapeResourceHtml(err.message || localizeResource('Unable to load resources.', 'வளங்களை ஏற்ற முடியவில்லை.'))}</p>`;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!resourceContent) return;
  if (!requireAuth('farmer')) return;

  if (resourcePage.endsWith('/add-resource.html')) {
    renderResourceForm();
    return;
  }

  await renderResourcesPage();
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  if (!resourceContent) return;
  if (resourcePage.endsWith('/add-resource.html')) {
    renderResourceForm();
    return;
  }
  renderResourcesPage();
});

function renderResourceForm() {
  if (!resourceContent) return;
  resourceContent.innerHTML = `
    <form id="resourceForm" class="card mt-md">
      <div class="card-body">
        <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
          <div>
            <label class="form-label">${localizeResource('Resource Name', 'வளத்தின் பெயர்')}</label>
            <input id="resourceName" class="form-input" placeholder="${localizeResource('Seeds, fertilizer, sprayer, manure', 'விதைகள், உரம், தூவிப்பான், இயற்கை உரம்')}" required>
          </div>
          <div>
            <label class="form-label">${localizeResource('Category', 'வகை')}</label>
            <select id="resourceCategory" class="form-input">
              ${resourceCategories.map(([value]) => `<option value="${value}">${localizeResourceCategory(value)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">${localizeResource('Quantity Available', 'கிடைக்கும் அளவு')}</label>
            <input id="resourceQuantity" type="number" min="1" step="0.01" class="form-input" placeholder="10" required>
          </div>
          <div>
            <label class="form-label">${localizeResource('Unit', 'அலகு')}</label>
            <input id="resourceUnit" class="form-input" placeholder="${localizeResource('kg / bags / pieces / litres', 'கிலோ / மூட்டைகள் / துண்டுகள் / லிட்டர்கள்')}" value="kg">
          </div>
          <div>
            <label class="form-label">${localizeResource('Sharing Type', 'பகிர்வு வகை')}</label>
            <select id="resourceShareType" class="form-input">
              ${sharingTypes.map(([value]) => `<option value="${value}">${localizeResourceShareType(value)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">${localizeResource('Price', 'விலை')}</label>
            <input id="resourcePrice" type="number" min="0" step="0.01" class="form-input" placeholder="${localizeResource('0 for free sharing', 'இலவச பகிர்வுக்கு 0')}">
          </div>
          <div>
            <label class="form-label">${localizeResource('Location', 'இடம்')}</label>
            <input id="resourceLocation" class="form-input" placeholder="${localizeResource('City or area', 'நகரம் அல்லது பகுதி')}">
          </div>
          <div>
            <label class="form-label">${localizeResource('Availability', 'கிடைக்கும் நிலை')}</label>
            <select id="resourceAvailable" class="form-input">
              <option value="true">${localizeResource('Available', 'கிடைக்கிறது')}</option>
              <option value="false">${localizeResource('Unavailable', 'கிடைக்காது')}</option>
            </select>
          </div>
        </div>
        <div class="mt-md">
          <label class="form-label">${localizeResource('Description', 'விளக்கம்')}</label>
          <textarea id="resourceDescription" class="form-input" rows="4" placeholder="${localizeResource('Quality, pickup details, exchange expectation', 'தரம், பெற்றுச் செல்லும் விவரங்கள், பரிமாற்ற எதிர்பார்ப்பு')}"></textarea>
        </div>
        <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary">${localizeResource('Share Resource', 'வளத்தை பகிரவும்')}</button>
          <a href="resources.html" class="btn btn-outline">${localizeResource('View Shared Resources', 'பகிரப்பட்ட வளங்களை பார்க்கவும்')}</a>
        </div>
      </div>
    </form>
  `;

  const shareType = document.getElementById('resourceShareType');
  const priceInput = document.getElementById('resourcePrice');
  const syncPriceField = () => {
    if (shareType.value === 'free') {
      priceInput.value = '0';
      priceInput.disabled = true;
    } else {
      priceInput.disabled = false;
    }
  };
  shareType.addEventListener('change', syncPriceField);
  syncPriceField();

  document.getElementById('resourceForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      resourceName: document.getElementById('resourceName').value.trim(),
      category: document.getElementById('resourceCategory').value,
      quantityAvailable: Number(document.getElementById('resourceQuantity').value || 0),
      unit: document.getElementById('resourceUnit').value.trim() || 'kg',
      shareType: document.getElementById('resourceShareType').value,
      price: Number(document.getElementById('resourcePrice').value || 0),
      description: document.getElementById('resourceDescription').value.trim(),
      location: document.getElementById('resourceLocation').value.trim(),
      isAvailable: document.getElementById('resourceAvailable').value === 'true',
    };

    if (!payload.resourceName) return toast.error(localizeResource('Resource name is required.', 'வளத்தின் பெயர் அவசியம்.'));
    if (payload.quantityAvailable <= 0) return toast.error(localizeResource('Quantity available must be greater than zero.', 'கிடைக்கும் அளவு பூஜ்யத்தை விட அதிகமாக இருக்க வேண்டும்.'));

    try {
      await api.post('/resource', payload);
      toast.success(localizeResource('Resource shared successfully.', 'வளம் வெற்றிகரமாக பகிரப்பட்டது.'));
      setTimeout(() => { window.location.href = 'resources.html'; }, 600);
    } catch (err) {
      toast.error(err.message || localizeResource('Unable to share resource.', 'வளத்தை பகிர முடியவில்லை.'));
    }
  });
}

function resourceCard(item, isOwnerView = false) {
  const ownerName = item.ownerFarmerId?.name || localizeResource('Farmer', 'விவசாயி');
  const locationText = localizeResourceLocation(item.location || {});
  return `
    <div class="card mt-md">
      <div class="card-body">
        <div class="flex-between" style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap;">
          <div>
            <h3>${escapeResourceHtml(localizeResourceName(item.resourceName || item.name))}</h3>
            <p class="text-muted">${escapeResourceHtml(ownerName)} • ${escapeResourceHtml(locationText)}</p>
          </div>
          <span class="badge" style="padding:6px 10px;border-radius:999px;background:#eef7ea;color:#2e7d32;text-transform:capitalize;">
            ${item.isAvailable ? localizeResource('Available', 'கிடைக்கிறது') : localizeResource('Unavailable', 'கிடைக்காது')}
          </span>
        </div>
        <p class="mt-sm"><strong>${localizeResource('Category', 'வகை')}:</strong> ${escapeResourceHtml(localizeResourceCategory(item.category || '-'))}</p>
        <p><strong>${localizeResource('Quantity', 'அளவு')}:</strong> ${item.quantityAvailable || item.quantity} ${escapeResourceHtml(localizeResourceUnit(item.unit || ''))}</p>
        <p><strong>${localizeResource('Sharing Type', 'பகிர்வு வகை')}:</strong> ${escapeResourceHtml(localizeResourceShareType(item.shareType || '-'))}</p>
        <p><strong>${localizeResource('Price', 'விலை')}:</strong> ${Number(item.price || 0) > 0 ? format.currency(item.price) : localizeResource('Free', 'இலவசம்')}</p>
        <p class="mt-sm">${escapeResourceHtml(item.description || localizeResource('No description added yet.', 'இன்னும் விளக்கம் சேர்க்கப்படவில்லை.'))}</p>
        <p class="text-muted mt-sm">${localizeResource('Posted on', 'பதிவிட்ட தேதி')} ${format.date(item.createdAt)}</p>
        ${isOwnerView ? `
          <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
            <button class="btn btn-outline" data-toggle-resource="${item._id}" data-available="${item.isAvailable ? 'true' : 'false'}">
              ${localizeResource('Mark as', 'இவ்வாறு குறிக்கவும்')} ${item.isAvailable ? localizeResource('Unavailable', 'கிடைக்காது') : localizeResource('Available', 'கிடைக்கிறது')}
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

async function renderResourcesPage() {
  if (!resourceContent) return;
  resourceContent.innerHTML = '<div class="spinner"></div>';

  try {
    const [allResources, myResources] = await Promise.all([
      api.get('/resource?availableOnly=true'),
      api.get('/resource?mine=true'),
    ]);
    const ownUserId = session.getUser()?._id;
    const sharedByOthers = allResources.filter((item) => String(item.ownerFarmerId?._id || item.ownerFarmerId) !== String(ownUserId));

    resourceContent.innerHTML = `
      <div class="flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
        <a class="btn btn-primary" href="add-resource.html">${localizeResource('Share Resource', 'வளத்தை பகிரவும்')}</a>
      </div>

      <section class="mt-lg">
        <h2>${localizeResource('Your Shared Resources', 'நீங்கள் பகிர்ந்த வளங்கள்')}</h2>
        ${myResources.length ? myResources.map((item) => resourceCard(item, true)).join('') : `<p class="text-muted mt-md">${localizeResource('You have not shared any resources yet.', 'நீங்கள் இன்னும் எந்த வளத்தையும் பகிரவில்லை.')}</p>`}
      </section>

      <section class="mt-xl">
        <h2>${localizeResource('Resources From Other Farmers', 'மற்ற விவசாயிகளின் வளங்கள்')}</h2>
        ${sharedByOthers.length ? sharedByOthers.map((item) => resourceCard(item, false)).join('') : `<p class="text-muted mt-md">${localizeResource('No shared resources are available right now.', 'தற்போது பகிரப்பட்ட வளங்கள் எதுவும் கிடைக்கவில்லை.')}</p>`}
      </section>
    `;

    document.querySelectorAll('[data-toggle-resource]').forEach((button) => {
      button.addEventListener('click', async () => {
        try {
          await api.put(`/resource/${button.dataset.toggleResource}`, {
            isAvailable: button.dataset.available !== 'true',
          });
          toast.success(localizeResource('Resource availability updated.', 'வளத்தின் கிடைப்புநிலை புதுப்பிக்கப்பட்டது.'));
          await renderResourcesPage();
        } catch (err) {
          toast.error(err.message || localizeResource('Unable to update resource availability.', 'வளத்தின் கிடைப்புநிலையை புதுப்பிக்க முடியவில்லை.'));
        }
      });
    });
  } catch (err) {
    resourceContent.innerHTML = `<p class="text-muted mt-md">${escapeResourceHtml(err.message || localizeResource('Unable to load resources.', 'வளங்களை ஏற்ற முடியவில்லை.'))}</p>`;
  }
}

