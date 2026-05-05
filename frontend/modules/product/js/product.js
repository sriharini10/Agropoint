/**
 * AgroPoint - Product Module JS
 */

const productPagePath = window.location.pathname.toLowerCase();
const productQuery = new URLSearchParams(window.location.search);
const editingProductId = productQuery.get('id');
const decodeTamilText = (value = '') => {
  try {
    return decodeURIComponent(escape(String(value)));
  } catch {
    return String(value);
  }
};
const localizeProduct = (en, ta) => getCurrentLanguage() === 'ta' ? decodeTamilText(ta) : en;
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
  rice: '\u0B85\u0BB0\u0BBF\u0B9A\u0BBF',
  grapes: '\u0BA4\u0BBF\u0BB0\u0BBE\u0B9F\u0BCD\u0B9A\u0BC8',
  turmeric: '\u0BAE\u0B9E\u0BCD\u0B9A\u0BB3\u0BCD',
  chilli: '\u0BAE\u0BBF\u0BB3\u0B95\u0BBE\u0BAF\u0BCD',
  orange: '\u0B86\u0BB0\u0B9E\u0BCD\u0B9A\u0BC1',
  greens: '\u0B95\u0BC0\u0BB0\u0BC8',
};

function escapeProductHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function requestWithTimeout(requestFn, timeoutMs = 8000) {
  return Promise.race([
    requestFn(),
    new Promise((_, reject) => setTimeout(() => reject(new Error('Request timed out')), timeoutMs)),
  ]);
}

function getLocalizedProductName(product = {}) {
  if (getCurrentLanguage() !== 'ta') return product.name || '';
  if (product.nameTa) return decodeTamilText(product.nameTa);

  const normalizedName = String(product.name || '').trim().toLowerCase();
  return decodeTamilText(tamilCropNameMap[normalizedName] || product.name || '');
}

function renderMyProductsList(products = []) {
  const grid = document.getElementById('myProductsGrid');
  if (!grid) return;

  if (!Array.isArray(products) || !products.length) {
    grid.innerHTML = `<p class="text-muted">${localizeProduct('No products yet.', '\u0B87\u0BA9\u0BCD\u0BA9\u0BC1\u0BAE\u0BCD \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8.')} <a href="add-product.html">${localizeProduct('Add your first crop', '\u0B89\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0BAE\u0BC1\u0BA4\u0BB2\u0BCD \u0BAA\u0BAF\u0BBF\u0BB0\u0BC8 \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD')}</a></p>`;
    return;
  }

  grid.innerHTML = products.map((product) => `
    <div class="card product-card" style="position:relative;">
      <div class="product-img-placeholder">
        ${product.images && product.images[0]
          ? `<img src="${product.images[0]}" alt="${escapeProductHtml(getLocalizedProductName(product))}" style="width:100%;height:100%;object-fit:cover;">`
          : (product.isOrganic ? localizeProduct('Organic', '\u0B87\u0BAF\u0BB1\u0BCD\u0B95\u0BC8') : localizeProduct('Crop', '\u0BAA\u0BAF\u0BBF\u0BB0\u0BCD'))}
      </div>
      <div class="product-card-body">
        <div class="product-badges">
          ${product.isOrganic ? `<span class="badge badge-organic">${localizeProduct('Organic', '\u0B87\u0BAF\u0BB1\u0BCD\u0B95\u0BC8')}</span>` : ''}
          ${product.stock === 0 ? `<span class="badge badge-error">${localizeProduct('Out of Stock', '\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0B87\u0BB2\u0BCD\u0BB2\u0BC8')}</span>` : `<span class="badge badge-success">${localizeProduct('In Stock', '\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1')}</span>`}
        </div>
        <h3>${escapeProductHtml(getLocalizedProductName(product))}</h3>
        <div class="product-price">&#8377;${product.price} / ${escapeProductHtml(product.unit)}</div>
        <p class="text-muted" style="font-size:13px;">${localizeProduct('Stock', '\u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1')}: ${product.stock} ${escapeProductHtml(product.unit)}</p>
        <div class="flex gap-sm mt-sm">
          <button class="btn btn-outline btn-sm" data-edit-product="${product._id}">${localizeProduct('Edit', '\u0BA4\u0BBF\u0BB0\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1')}</button>
          <button class="btn btn-danger btn-sm" data-delete-product="${product._id}">${localizeProduct('Delete', '\u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BC1')}</button>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-edit-product]').forEach((button) => {
    button.addEventListener('click', () => editProduct(button.dataset.editProduct));
  });

  grid.querySelectorAll('[data-delete-product]').forEach((button) => {
    button.addEventListener('click', () => deleteProduct(button.dataset.deleteProduct));
  });
}

async function loadMyProductsPage() {
  const grid = document.getElementById('myProductsGrid');
  if (!grid) return;
  if (!requireAuth('farmer')) return;

  const cachedProducts = farmerProductCache.get();
  if (cachedProducts.length) {
    renderMyProductsList(cachedProducts);
  }

  try {
    const products = await requestWithTimeout(() => api.get('/product/my'));
    const safeProducts = Array.isArray(products) ? products : [];
    farmerProductCache.set(safeProducts);
    renderMyProductsList(safeProducts);
  } catch (error) {
    if (cachedProducts.length) {
      renderMyProductsList(cachedProducts);
      toast.warning(localizeProduct('Showing saved products while the server refresh is unavailable.', '\u0B9A\u0BC7\u0BAE\u0BBF\u0BA4\u0BCD\u0BA4 \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0B95\u0BBF\u0BA9\u0BCD\u0BB1\u0BA9. \u0B9A\u0BC7\u0BB5\u0BC8\u0BAF\u0B95 \u0BAA\u0BC1\u0BA4\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1 \u0BA4\u0BB1\u0BCD\u0BAA\u0BCB\u0BA4\u0BC1 \u0B95\u0BBF\u0B9F\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.'));
      return;
    }
    renderMyProductsList([]);
    toast.error(error.message || localizeProduct('Unable to load products.', '\u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BC8 \u0B8F\u0BB1\u0BCD\u0BB1 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.'));
  }
}

async function deleteProduct(id) {
  if (!confirm(localizeProduct('Delete this product?', '\u0B87\u0BA8\u0BCD\u0BA4 \u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BC8 \u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BB5\u0BBE?'))) return;
  farmerProductCache.remove(id);
  try {
    await api.delete(`/product/${id}`);
    location.reload();
  } catch (error) {
    toast.error(error.message || localizeProduct('Unable to delete product.', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BC8 \u0BA8\u0BC0\u0B95\u0BCD\u0B95 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.'));
    location.reload();
  }
}

function editProduct(id) {
  window.location.href = `add-product.html?id=${id}`;
}

function setProductFormHeading() {
  const heading = document.querySelector('.container h1');
  if (!heading) return;
  heading.textContent = editingProductId
    ? localizeProduct('Edit Product', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BC8 \u0BA4\u0BBF\u0BB0\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1')
    : localizeProduct('Add New Crop', '\u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BAA\u0BAF\u0BBF\u0BB0\u0BC8 \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD');
}

function setProductPreview(imageSrc = '') {
  const preview = document.getElementById('imagePreview');
  if (!preview) return;
  preview.innerHTML = imageSrc
    ? `<img src="${imageSrc}" style="width:120px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--color-border);">`
    : '';
}

async function loadProductForEditing() {
  if (!editingProductId) return;
  try {
    const product = await api.get(`/product/${editingProductId}`);
    document.getElementById('cropName').value = product.name || '';
    document.getElementById('category').value = product.category || 'vegetables';
    document.getElementById('price').value = product.price ?? '';
    document.getElementById('unit').value = product.unit || 'kg';
    document.getElementById('stock').value = product.stock ?? '';
    document.getElementById('description').value = product.description || '';
    document.getElementById('isOrganic').checked = !!product.isOrganic;
    handleOrganicToggle(document.getElementById('isOrganic'));
    setProductPreview(product.images?.[0] || '');
  } catch (error) {
    toast.error(error.message || localizeProduct('Unable to load product for editing.', '\u0BA4\u0BBF\u0BB0\u0BC1\u0BA4\u0BCD\u0BA4 \u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BC8 \u0B8F\u0BB1\u0BCD\u0BB1 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.'));
    setTimeout(() => { window.location.href = 'my-products.html'; }, 800);
  }
}

function getSelectedImageData() {
  const previewImg = document.querySelector('#imagePreview img');
  return previewImg?.getAttribute('src') || '';
}

document.getElementById('productImage')?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    document.getElementById('imagePreview').innerHTML =
      `<img src="${ev.target.result}" style="width:120px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--color-border);">`;
  };
  reader.readAsDataURL(file);
});

function handleOrganicToggle(cb) {
  document.getElementById('organicBadgePreview').style.display = cb.checked ? 'inline-flex' : 'none';
  document.getElementById('organicNote').style.display = cb.checked ? 'inline' : 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('addProductForm') && !requireAuth('farmer')) return;
  if (productPagePath.endsWith('/my-products.html')) {
    loadMyProductsPage();
  }
  if (document.getElementById('addProductForm')) {
    setProductFormHeading();
    loadProductForEditing();
  }
});

document.getElementById('addProductForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  Validator.clearErrors();

  const cropName = document.getElementById('cropName').value.trim();
  const price = document.getElementById('price').value;
  const stock = document.getElementById('stock').value;

  if (!Validator.required(cropName)) return Validator.showError('cropName', localizeProduct('Crop name is required', '\u0BAA\u0BAF\u0BBF\u0BB0\u0BCD \u0BAA\u0BC6\u0BAF\u0BB0\u0BCD \u0B85\u0BB5\u0B9A\u0BBF\u0BAF\u0BAE\u0BCD'));
  if (!Validator.min(price, 0)) return Validator.showError('price', localizeProduct('Valid price required', '\u0B9A\u0BB0\u0BBF\u0BAF\u0BBE\u0BA9 \u0BB5\u0BBF\u0BB2\u0BC8 \u0B85\u0BB5\u0B9A\u0BBF\u0BAF\u0BAE\u0BCD'));
  if (!Validator.min(stock, 0)) return Validator.showError('stock', localizeProduct('Valid stock required', '\u0B9A\u0BB0\u0BBF\u0BAF\u0BBE\u0BA9 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 \u0B85\u0BB3\u0BB5\u0BC1 \u0B85\u0BB5\u0B9A\u0BBF\u0BAF\u0BAE\u0BCD'));

  const imageData = getSelectedImageData();
  const payload = {
    name: cropName,
    nameTa: tamilCropNameMap[cropName.toLowerCase()] || '',
    category: document.getElementById('category').value,
    price: Number(price),
    unit: document.getElementById('unit').value,
    stock: Number(stock),
    description: document.getElementById('description').value.trim(),
    isOrganic: document.getElementById('isOrganic').checked,
    images: imageData ? [imageData] : [],
  };

  const localProduct = {
    _id: `local-${Date.now()}`,
    ...payload,
  };

  farmerProductCache.add(localProduct);

  try {
    if (editingProductId) {
      const updated = await api.put(`/product/${editingProductId}`, payload);
      farmerProductCache.remove(localProduct._id);
      farmerProductCache.remove(editingProductId);
      farmerProductCache.add(updated);
      toast.success(localizeProduct('Product updated successfully!', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0BB5\u0BC6\u0BB1\u0BCD\u0BB1\u0BBF\u0B95\u0BB0\u0BAE\u0BBE\u0B95 \u0BAA\u0BC1\u0BA4\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1!'));
    } else {
      const created = await api.post('/product', payload);
      farmerProductCache.remove(localProduct._id);
      farmerProductCache.add(created);
      toast.success(localizeProduct('Product added successfully!', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BCD \u0BB5\u0BC6\u0BB1\u0BCD\u0BB1\u0BBF\u0B95\u0BB0\u0BAE\u0BBE\u0B95 \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1!'));
    }
    setTimeout(() => window.location.href = 'my-products.html', 800);
  } catch (err) {
    if (editingProductId) {
      toast.error(err.message || localizeProduct('Unable to update product.', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BB3\u0BC8 \u0BAA\u0BC1\u0BA4\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0B95\u0BCD\u0B95 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8.'));
      farmerProductCache.remove(localProduct._id);
    } else {
      toast.warning(localizeProduct('Saved locally. It will still appear in My Products.', '\u0B89\u0BB3\u0BCD\u0BB3\u0BC2\u0BB0\u0BBF\u0BB2\u0BCD \u0B9A\u0BC7\u0BAE\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1. \u0B87\u0BA4\u0BC1 \u0B8E\u0BA9\u0BA4\u0BC1 \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCD\u0B95\u0BB3\u0BBF\u0BB2\u0BCD \u0BA4\u0BCA\u0B9F\u0BB0\u0BC1\u0BAE\u0BCD.'));
      setTimeout(() => window.location.href = 'my-products.html', 800);
    }
  }
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  if (productPagePath.endsWith('/my-products.html')) {
    renderMyProductsList(farmerProductCache.get());
  }
  setProductFormHeading();
});


