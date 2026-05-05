/**
 * AgroPoint - Equipment Module JS
 */

const equipmentPage = window.location.pathname.toLowerCase();
const equipmentContent = document.getElementById('contentArea');
const localizeEquipment = (en, ta) => getCurrentLanguage() === 'ta' ? ta : en;
const localizeEquipmentCategory = (category) => {
  const normalized = String(category || '').toLowerCase();
  const labels = {
    machine: localizeEquipment('Machine', 'இயந்திரம்'),
    tool: localizeEquipment('Tool', 'கருவி'),
    irrigation: localizeEquipment('Irrigation', 'நீர்ப்பாசனம்'),
    storage: localizeEquipment('Storage', 'சேமிப்பு'),
    transport: localizeEquipment('Transport', 'போக்குவரத்து'),
    others: localizeEquipment('Other', 'மற்றவை'),
  };
  return labels[normalized] || category || '-';
};
const localizeEquipmentAvailabilityStatus = (status) => {
  const normalized = String(status || '').toLowerCase();
  const labels = {
    available: localizeEquipment('Available', 'கிடைக்கிறது'),
    maintenance: localizeEquipment('Maintenance', 'பராமரிப்பில்'),
    rented: localizeEquipment('Rented', 'வாடகைக்கு விடப்பட்டது'),
  };
  return labels[normalized] || status || '-';
};
const localizeRentalStatus = (status) => {
  const normalized = String(status || '').toLowerCase();
  const labels = {
    requested: localizeEquipment('Requested', 'கோரப்பட்டது'),
    approved: localizeEquipment('Approved', 'அங்கீகரிக்கப்பட்டது'),
    rejected: localizeEquipment('Rejected', 'நிராகரிக்கப்பட்டது'),
    in_use: localizeEquipment('In Use', 'பயன்பாட்டில் உள்ளது'),
    completed: localizeEquipment('Completed', 'முடிந்தது'),
    cancelled: localizeEquipment('Cancelled', 'ரத்து செய்யப்பட்டது'),
  };
  return labels[normalized] || status || '-';
};
const localizePaymentStatus = (status) => {
  const normalized = String(status || '').toLowerCase();
  const labels = {
    pending: localizeEquipment('Pending', 'நிலுவையில்'),
    paid: localizeEquipment('Paid', 'செலுத்தப்பட்டது'),
    failed: localizeEquipment('Failed', 'தோல்வியடைந்தது'),
    refunded: localizeEquipment('Refunded', 'பணம்செலுத்தப்பட்டது'),
  };
  return labels[normalized] || status || '-';
};

const equipmentCategories = [
  ['machine', 'Machine'],
  ['tool', 'Tool'],
  ['irrigation', 'Irrigation'],
  ['storage', 'Storage'],
  ['transport', 'Transport'],
  ['others', 'Other'],
];

const equipmentStatusOptions = [
  ['available', 'Available'],
  ['maintenance', 'Maintenance'],
  ['rented', 'Rented'],
];

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const formatDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 16);
};

const formatDateTime = (value) => value ? format.date(value) + ' ' + format.time(value) : '-';
let selectedEquipmentImageData = [];
const equipmentQuery = new URLSearchParams(window.location.search);
const editingEquipmentId = equipmentQuery.get('id');

function setEquipmentFormHeading(text) {
  const heading = document.querySelector('.container h1');
  if (heading) heading.textContent = text;
}

function renderEquipmentImagePreview(images = []) {
  const preview = document.getElementById('equipmentImagePreview');
  if (!preview) return;
  if (!images.length) {
    preview.innerHTML = `<p class="text-muted">${localizeEquipment('No image selected yet.', 'இன்னும் படம் தேர்ந்தெடுக்கப்படவில்லை.')}</p>`;
    return;
  }
  preview.innerHTML = images.map((src) => `
    <img src="${src}" style="width:120px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--color-border);margin-right:8px;margin-bottom:8px;">
  `).join('');
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });
}

async function handleEquipmentImageSelection(event) {
  const files = [...(event.target.files || [])];
  const preview = document.getElementById('equipmentImagePreview');
  selectedEquipmentImageData = [];

  if (!files.length) {
    if (preview) preview.innerHTML = `<p class="text-muted">${localizeEquipment('No image selected yet.', 'இன்னும் படம் தேர்ந்தெடுக்கப்படவில்லை.')}</p>`;
    return;
  }

  const invalidFile = files.find((file) => !/^image\/(jpeg|jpg|png|webp)$/i.test(file.type));
  if (invalidFile) {
    toast.error(localizeEquipment('Please upload only JPG, JPEG, PNG, or WEBP images.', 'JPG, JPEG, PNG அல்லது WEBP படங்களை மட்டும் பதிவேற்றவும்.'));
    event.target.value = '';
    if (preview) preview.innerHTML = `<p class="text-muted">${localizeEquipment('No image selected yet.', 'இன்னும் படம் தேர்ந்தெடுக்கப்படவில்லை.')}</p>`;
    return;
  }

  try {
    selectedEquipmentImageData = await Promise.all(files.map(readFileAsDataUrl));
    if (preview) renderEquipmentImagePreview(selectedEquipmentImageData);
  } catch (err) {
    toast.error(err.message || localizeEquipment('Unable to load selected image.', 'தேர்ந்தெடுத்த படத்தை ஏற்ற முடியவில்லை.'));
  }
}

function getDurationSummary(startValue, endValue, hourlyRate, dailyRate, deposit) {
  const start = new Date(startValue);
  const end = new Date(endValue);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) return null;

  const totalHours = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60)));
  const totalDays = Math.max(1, Math.ceil(totalHours / 24));
  const useHourlyRate = Number(hourlyRate) > 0 && totalHours < 24;
  const rentalAmount = useHourlyRate ? totalHours * Number(hourlyRate || 0) : totalDays * Number(dailyRate || 0);
  return {
    totalHours,
    totalDays,
    rentalAmount,
    deposit: Number(deposit || 0),
    total: rentalAmount + Number(deposit || 0),
    label: useHourlyRate ? `${totalHours} hour(s)` : `${totalDays} day(s)`,
  };
}

function populateEquipmentForm(item) {
  document.getElementById('equipmentName').value = item.equipmentName || item.name || '';
  document.getElementById('equipmentCategory').value = item.category || 'machine';
  document.getElementById('rentalPricePerHour').value = item.rentalPricePerHour || 0;
  document.getElementById('rentalPricePerDay').value = item.rentalPricePerDay || 0;
  document.getElementById('availabilityStatus').value = item.availabilityStatus || 'available';
  document.getElementById('securityDeposit').value = item.securityDeposit || 0;
  document.getElementById('availableFrom').value = formatDateInput(item.availableFrom);
  document.getElementById('availableTo').value = formatDateInput(item.availableTo);
  document.getElementById('equipmentLocation').value = item.location?.city || '';
  document.getElementById('equipmentDescription').value = item.description || '';
  selectedEquipmentImageData = Array.isArray(item.images) ? [...item.images] : [];
  renderEquipmentImagePreview(selectedEquipmentImageData);
}

async function renderEquipmentForm() {
  if (!equipmentContent) return;
  setEquipmentFormHeading(editingEquipmentId ? localizeEquipment('Edit Equipment', 'உபகரணத்தை திருத்து') : localizeEquipment('Add Equipment', 'உபகரணத்தை சேர்க்கவும்'));
  equipmentContent.innerHTML = `
    <form id="equipmentForm" class="card mt-md">
      <div class="card-body">
        <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
          <div>
            <label class="form-label">Equipment Name</label>
            <input id="equipmentName" class="form-input" placeholder="Harvester, Tractor, Sprayer" required>
          </div>
          <div>
            <label class="form-label">Category</label>
            <select id="equipmentCategory" class="form-input">
              ${equipmentCategories.map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">Rental Price Per Hour</label>
            <input id="rentalPricePerHour" type="number" min="0" step="0.01" class="form-input" placeholder="0">
          </div>
          <div>
            <label class="form-label">Rental Price Per Day</label>
            <input id="rentalPricePerDay" type="number" min="0" step="0.01" class="form-input" placeholder="0" required>
          </div>
          <div>
            <label class="form-label">Availability Status</label>
            <select id="availabilityStatus" class="form-input">
              ${equipmentStatusOptions.map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">Security Deposit</label>
            <input id="securityDeposit" type="number" min="0" step="0.01" class="form-input" placeholder="Optional">
          </div>
          <div>
            <label class="form-label">Available From</label>
            <input id="availableFrom" type="datetime-local" class="form-input">
          </div>
          <div>
            <label class="form-label">Available To</label>
            <input id="availableTo" type="datetime-local" class="form-input">
          </div>
          <div>
            <label class="form-label">Location</label>
            <input id="equipmentLocation" class="form-input" placeholder="City or area">
          </div>
          <div>
            <label class="form-label">Equipment Images</label>
            <input id="equipmentImages" type="file" class="form-input" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple>
          </div>
        </div>
        <div id="equipmentImagePreview" class="mt-sm">
          <p class="text-muted">${localizeEquipment('No image selected yet.', 'இன்னும் படம் தேர்ந்தெடுக்கப்படவில்லை.')}</p>
        </div>
        <div class="mt-md">
          <label class="form-label">Description</label>
          <textarea id="equipmentDescription" class="form-input" rows="4" placeholder="Condition, owner notes, usage instructions"></textarea>
        </div>
        <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary">${editingEquipmentId ? 'Save Changes' : 'Post Equipment'}</button>
          <a href="my-equipment.html" class="btn btn-outline">View My Equipment</a>
        </div>
      </div>
    </form>
  `;

  document.getElementById('equipmentImages')?.addEventListener('change', handleEquipmentImageSelection);
  if (editingEquipmentId) {
    try {
      const item = await api.get(`/equipment/${editingEquipmentId}`);
      populateEquipmentForm(item);
    } catch (err) {
      toast.error(err.message || localizeEquipment('Unable to load equipment for editing.', 'திருத்த உபகரணத்தை ஏற்ற முடியவில்லை.'));
      setTimeout(() => { window.location.href = 'my-equipment.html'; }, 700);
      return;
    }
  }

  document.getElementById('equipmentForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      equipmentName: document.getElementById('equipmentName').value.trim(),
      category: document.getElementById('equipmentCategory').value,
      rentalPricePerHour: Number(document.getElementById('rentalPricePerHour').value || 0),
      rentalPricePerDay: Number(document.getElementById('rentalPricePerDay').value || 0),
      availabilityStatus: document.getElementById('availabilityStatus').value,
      securityDeposit: Number(document.getElementById('securityDeposit').value || 0),
      availableFrom: document.getElementById('availableFrom').value || null,
      availableTo: document.getElementById('availableTo').value || null,
      location: document.getElementById('equipmentLocation').value.trim(),
      description: document.getElementById('equipmentDescription').value.trim(),
      equipmentImages: selectedEquipmentImageData,
    };

    if (!payload.equipmentName) return toast.error(localizeEquipment('Equipment name is required.', 'உபகரணத்தின் பெயர் அவசியம்.'));
    if (payload.rentalPricePerHour <= 0 && payload.rentalPricePerDay <= 0) {
      return toast.error(localizeEquipment('Enter a rental price per hour or per day.', 'மணிநேரம் அல்லது நாளுக்கு ஒரு வாடகை விலையை உள்ளிடவும்.'));
    }

    try {
      if (editingEquipmentId) {
        await api.put(`/equipment/${editingEquipmentId}`, payload);
        toast.success(localizeEquipment('Equipment updated successfully.', 'உபகரணம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது.'));
      } else {
        await api.post('/equipment', payload);
        toast.success(localizeEquipment('Equipment posted successfully.', 'உபகரணம் வெற்றிகரமாக பதிவிடப்பட்டது.'));
      }
      setTimeout(() => { window.location.href = 'my-equipment.html'; }, 600);
    } catch (err) {
      toast.error(err.message || localizeEquipment('Unable to save equipment.', 'உபகரணத்தை சேமிக்க முடியவில்லை.'));
    }
  });
}

function equipmentCard(item, includeActions = false) {
  const ownerName = item.ownerFarmerId?.name || 'Farmer';
  const locationText = [item.location?.city, item.location?.state].filter(Boolean).join(', ') || 'Location not set';
  const images = Array.isArray(item.images) ? item.images : [];

  return `
    <div class="card mt-md">
      <div class="card-body">
        <div class="flex-between" style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap;">
          <div>
            <h3>${escapeHtml(item.equipmentName || item.name)}</h3>
            <p class="text-muted">${escapeHtml(ownerName)} • ${escapeHtml(locationText)}</p>
          </div>
          <span class="badge" style="padding:6px 10px;border-radius:999px;background:#eef7ea;color:#2e7d32;text-transform:capitalize;">
            ${escapeHtml(item.availabilityStatus || 'available')}
          </span>
        </div>
        <p class="mt-sm"><strong>Category:</strong> ${escapeHtml(item.category || '-')}</p>
        <p><strong>Hourly:</strong> ${format.currency(item.rentalPricePerHour || 0)} | <strong>Daily:</strong> ${format.currency(item.rentalPricePerDay || 0)}</p>
        <p><strong>Deposit:</strong> ${format.currency(item.securityDeposit || 0)}</p>
        <p><strong>Available:</strong> ${formatDateTime(item.availableFrom)} to ${formatDateTime(item.availableTo)}</p>
        <p class="mt-sm">${escapeHtml(item.description || 'No description added yet.')}</p>
        ${images.length ? `
          <div class="mt-md">
            <strong>Images:</strong>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
              ${images.map((src, index) => `
                <img
                  src="${src}"
                  alt="${escapeHtml(item.equipmentName || item.name)} image ${index + 1}"
                  style="width:140px;height:100px;object-fit:cover;border-radius:10px;border:1px solid var(--color-border);background:#f5f5f5;"
                >
              `).join('')}
            </div>
          </div>
        ` : ''}
        ${includeActions ? `
          <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
            <a class="btn btn-outline" href="add-equipment.html?id=${item._id}">Edit</a>
            <button type="button" class="btn btn-outline" data-remove-equipment="${item._id}">Remove</button>
            <a class="btn btn-outline" href="add-equipment.html">Add More Equipment</a>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function rentalRequestCard(request, mode) {
  const equipmentName = request.equipmentId?.name || 'Equipment';
  const person = mode === 'owner' ? request.renterFarmerId?.name : request.ownerFarmerId?.name;
  return `
    <div class="card mt-md">
      <div class="card-body">
        <div class="flex-between" style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap;">
          <div>
            <h3>${escapeHtml(equipmentName)}</h3>
            <p class="text-muted">${mode === 'owner' ? 'Requested by' : 'Owner'}: ${escapeHtml(person || 'Farmer')}</p>
          </div>
          <div style="text-transform:capitalize;">
            <strong>${escapeHtml(request.status)}</strong> • ${escapeHtml(request.paymentStatus)}
          </div>
        </div>
        <p><strong>Duration:</strong> ${formatDateTime(request.startDate)} to ${formatDateTime(request.endDate)}</p>
        <p><strong>Total:</strong> ${format.currency(request.totalAmount || 0)} (${request.totalDays || 1} day(s))</p>
        ${request.notes ? `<p><strong>Notes:</strong> ${escapeHtml(request.notes)}</p>` : ''}
        <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
          ${mode === 'owner' && request.status === 'requested' ? `
            <button class="btn btn-primary" data-rental-action="approved" data-request-id="${request._id}">Accept</button>
            <button class="btn btn-outline" data-rental-action="rejected" data-request-id="${request._id}">Reject</button>
          ` : ''}
          ${mode === 'owner' && request.status === 'approved' ? `
            <button class="btn btn-secondary" data-rental-action="in_use" data-request-id="${request._id}">Mark In Use</button>
          ` : ''}
          ${mode === 'owner' && request.status === 'in_use' ? `
            <button class="btn btn-secondary" data-rental-action="completed" data-request-id="${request._id}">Mark Completed</button>
          ` : ''}
          ${mode === 'renter' && request.status === 'approved' && request.paymentStatus !== 'paid' ? `
            <button class="btn btn-primary" data-payment-action="paid" data-request-id="${request._id}">Confirm Payment</button>
          ` : ''}
          ${mode === 'renter' && ['requested', 'approved'].includes(request.status) ? `
            <button class="btn btn-outline" data-rental-action="cancelled" data-request-id="${request._id}">Cancel Request</button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

async function renderMyEquipmentPage() {
  if (!equipmentContent) return;
  equipmentContent.innerHTML = '<div class="spinner"></div>';

  try {
    const [items, ownerRequests, renterRequests] = await Promise.all([
      api.get('/equipment?mine=true'),
      api.get('/equipment/rental-requests?mode=owner'),
      api.get('/equipment/rental-requests?mode=renter'),
    ]);

    equipmentContent.innerHTML = `
      <div class="flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
        <a class="btn btn-primary" href="add-equipment.html">Add Equipment</a>
        <a class="btn btn-outline" href="browse-equipment.html">Browse Equipment</a>
      </div>

      <section class="mt-lg">
        <h2>Your Equipment Listings</h2>
        ${items.length ? items.map((item) => equipmentCard(item, true)).join('') : `<p class="text-muted mt-md">${localizeEquipment('No equipment posted yet.', 'இன்னும் உபகரணங்கள் பதிவிடப்படவில்லை.')}</p>`}
      </section>

      <section class="mt-xl">
        <h2>Incoming Rental Requests</h2>
        ${ownerRequests.length ? ownerRequests.map((request) => rentalRequestCard(request, 'owner')).join('') : `<p class="text-muted mt-md">${localizeEquipment('No incoming rental requests yet.', 'இன்னும் வருகை வாடகை கோரிக்கைகள் இல்லை.')}</p>`}
      </section>

      <section class="mt-xl">
        <h2>Your Rental Requests</h2>
        ${renterRequests.length ? renterRequests.map((request) => rentalRequestCard(request, 'renter')).join('') : `<p class="text-muted mt-md">${localizeEquipment('You have not requested any equipment yet.', 'நீங்கள் இன்னும் எந்த உபகரணத்தையும் கோரவில்லை.')}</p>`}
      </section>
    `;

    bindRentalRequestActions();
    bindEquipmentOwnerActions();
  } catch (err) {
    equipmentContent.innerHTML = `<p class="text-muted mt-md">${escapeHtml(err.message || localizeEquipment('Unable to load equipment.', 'உபகரணங்களை ஏற்ற முடியவில்லை.'))}</p>`;
  }
}

function browseEquipmentCard(item) {
  const requestId = `request-${item._id}`;
  return `
    <div class="card mt-md">
      <div class="card-body">
        ${equipmentCard(item)}
        <form id="${requestId}" class="mt-md" data-equipment-id="${item._id}">
          <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
            <div>
              <label class="form-label">Rental Start</label>
              <input type="datetime-local" name="startDate" class="form-input" required>
            </div>
            <div>
              <label class="form-label">Rental End</label>
              <input type="datetime-local" name="endDate" class="form-input" required>
            </div>
          </div>
          <div class="mt-sm">
            <label class="form-label">Notes</label>
            <textarea name="notes" class="form-input" rows="3" placeholder="How you plan to use it, pickup timing, contact note"></textarea>
          </div>
          <p class="text-muted mt-sm" data-total-for="${item._id}">Choose duration to see estimated total.</p>
          <div class="mt-sm">
            <button type="submit" class="btn btn-primary">Send Rental Request</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function bindBrowseForms(items) {
  items.forEach((item) => {
    const form = document.querySelector(`form[data-equipment-id="${item._id}"]`);
    if (!form) return;

    const totalLabel = document.querySelector(`[data-total-for="${item._id}"]`);
    const updateEstimate = () => {
      const summary = getDurationSummary(
        form.startDate.value,
        form.endDate.value,
        item.rentalPricePerHour,
        item.rentalPricePerDay,
        item.securityDeposit
      );
      totalLabel.textContent = summary
        ? `Estimated total: ${format.currency(summary.total)} (${summary.label}) including deposit ${format.currency(summary.deposit)}`
        : 'Choose duration to see estimated total.';
    };

    form.startDate.addEventListener('input', updateEstimate);
    form.endDate.addEventListener('input', updateEstimate);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        await api.post(`/equipment/${item._id}/request`, {
          startDate: form.startDate.value,
          endDate: form.endDate.value,
          notes: form.notes.value.trim(),
        });
        toast.success('Rental request sent to the owner.');
        await renderBrowseEquipmentPage();
      } catch (err) {
        toast.error(err.message || 'Unable to send rental request.');
      }
    });
  });
}

async function renderBrowseEquipmentPage() {
  if (!equipmentContent) return;
  equipmentContent.innerHTML = '<div class="spinner"></div>';

  try {
    const items = await api.get('/equipment?availabilityStatus=available');
    const ownUserId = session.getUser()?._id;
    const rentableItems = items.filter((item) => String(item.ownerFarmerId?._id || item.ownerFarmerId) !== String(ownUserId));

    equipmentContent.innerHTML = `
      <div class="flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
        <a class="btn btn-primary" href="my-equipment.html">My Equipment</a>
        <a class="btn btn-outline" href="add-equipment.html">Post Equipment</a>
      </div>
      <section class="mt-lg">
        <h2>Available Equipment Nearby</h2>
        ${rentableItems.length ? rentableItems.map((item) => browseEquipmentCard(item)).join('') : `<p class="text-muted mt-md">${localizeEquipment('No equipment from other farmers is available right now.', 'மற்ற விவசாயிகளின் உபகரணங்கள் தற்போது கிடைக்கவில்லை.')}</p>`}
      </section>
    `;

    bindBrowseForms(rentableItems);
  } catch (err) {
    equipmentContent.innerHTML = `<p class="text-muted mt-md">${escapeHtml(err.message || localizeEquipment('Unable to load equipment listings.', 'உபகரண பட்டியலை ஏற்ற முடியவில்லை.'))}</p>`;
  }
}

async function renderEquipmentForm() {
  if (!equipmentContent) return;
  setEquipmentFormHeading(editingEquipmentId ? localizeEquipment('Edit Equipment', 'உபகரணத்தை திருத்து') : localizeEquipment('Add Equipment', 'உபகரணத்தை சேர்க்கவும்'));
  equipmentContent.innerHTML = `
    <form id="equipmentForm" class="card mt-md">
      <div class="card-body">
        <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
          <div>
            <label class="form-label">${localizeEquipment('Equipment Name', 'உபகரணத்தின் பெயர்')}</label>
            <input id="equipmentName" class="form-input" placeholder="${localizeEquipment('Harvester, Tractor, Sprayer', 'ஹார்வெஸ்டர், டிராக்டர், ஸ்ப்ரேயர்')}" required>
          </div>
          <div>
            <label class="form-label">${localizeEquipment('Category', 'வகை')}</label>
            <select id="equipmentCategory" class="form-input">
              ${equipmentCategories.map(([value, label]) => `<option value="${value}">${localizeEquipmentCategory(value) || label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">${localizeEquipment('Rental Price Per Hour', 'மணிநேர வாடகை')}</label>
            <input id="rentalPricePerHour" type="number" min="0" step="0.01" class="form-input" placeholder="0">
          </div>
          <div>
            <label class="form-label">${localizeEquipment('Rental Price Per Day', 'நாள் வாடகை')}</label>
            <input id="rentalPricePerDay" type="number" min="0" step="0.01" class="form-input" placeholder="0" required>
          </div>
          <div>
            <label class="form-label">${localizeEquipment('Availability Status', 'கிடைக்கும் நிலை')}</label>
            <select id="availabilityStatus" class="form-input">
              ${equipmentStatusOptions.map(([value]) => `<option value="${value}">${localizeEquipmentAvailabilityStatus(value)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">${localizeEquipment('Security Deposit', 'பாதுகாப்பு முன்பணம்')}</label>
            <input id="securityDeposit" type="number" min="0" step="0.01" class="form-input" placeholder="${localizeEquipment('Optional', 'விருப்பம்')}">
          </div>
          <div>
            <label class="form-label">${localizeEquipment('Available From', 'கிடைக்கும் தொடக்கம்')}</label>
            <input id="availableFrom" type="datetime-local" class="form-input">
          </div>
          <div>
            <label class="form-label">${localizeEquipment('Available To', 'கிடைக்கும் முடிவு')}</label>
            <input id="availableTo" type="datetime-local" class="form-input">
          </div>
          <div>
            <label class="form-label">${localizeEquipment('Location', 'இடம்')}</label>
            <input id="equipmentLocation" class="form-input" placeholder="${localizeEquipment('City or area', 'நகரம் அல்லது பகுதி')}">
          </div>
          <div>
            <label class="form-label">${localizeEquipment('Equipment Images', 'உபகரணப் படங்கள்')}</label>
            <input id="equipmentImages" type="file" class="form-input" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple>
          </div>
        </div>
        <div id="equipmentImagePreview" class="mt-sm">
          <p class="text-muted">${localizeEquipment('No image selected yet.', 'இன்னும் படம் தேர்ந்தெடுக்கப்படவில்லை.')}</p>
        </div>
        <div class="mt-md">
          <label class="form-label">${localizeEquipment('Description', 'விளக்கம்')}</label>
          <textarea id="equipmentDescription" class="form-input" rows="4" placeholder="${localizeEquipment('Condition, owner notes, usage instructions', 'நிலை, உரிமையாளர் குறிப்பு, பயன்பாட்டு வழிமுறைகள்')}"></textarea>
        </div>
        <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary">${editingEquipmentId ? localizeEquipment('Save Changes', 'மாற்றங்களை சேமிக்கவும்') : localizeEquipment('Post Equipment', 'உபகரணத்தை பதிவிடவும்')}</button>
          <a href="my-equipment.html" class="btn btn-outline">${localizeEquipment('View My Equipment', 'என் உபகரணங்களை பார்க்கவும்')}</a>
        </div>
      </div>
    </form>
  `;

  document.getElementById('equipmentImages')?.addEventListener('change', handleEquipmentImageSelection);
  if (editingEquipmentId) {
    try {
      const item = await api.get(`/equipment/${editingEquipmentId}`);
      populateEquipmentForm(item);
    } catch (err) {
      toast.error(err.message || localizeEquipment('Unable to load equipment for editing.', 'திருத்த உபகரணத்தை ஏற்ற முடியவில்லை.'));
      setTimeout(() => { window.location.href = 'my-equipment.html'; }, 700);
      return;
    }
  }

  document.getElementById('equipmentForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      equipmentName: document.getElementById('equipmentName').value.trim(),
      category: document.getElementById('equipmentCategory').value,
      rentalPricePerHour: Number(document.getElementById('rentalPricePerHour').value || 0),
      rentalPricePerDay: Number(document.getElementById('rentalPricePerDay').value || 0),
      availabilityStatus: document.getElementById('availabilityStatus').value,
      securityDeposit: Number(document.getElementById('securityDeposit').value || 0),
      availableFrom: document.getElementById('availableFrom').value || null,
      availableTo: document.getElementById('availableTo').value || null,
      location: document.getElementById('equipmentLocation').value.trim(),
      description: document.getElementById('equipmentDescription').value.trim(),
      equipmentImages: selectedEquipmentImageData,
    };

    if (!payload.equipmentName) return toast.error(localizeEquipment('Equipment name is required.', 'உபகரணத்தின் பெயர் அவசியம்.'));
    if (payload.rentalPricePerHour <= 0 && payload.rentalPricePerDay <= 0) {
      return toast.error(localizeEquipment('Enter a rental price per hour or per day.', 'மணிநேரம் அல்லது நாளுக்கு ஒரு வாடகை விலையை உள்ளிடவும்.'));
    }

    try {
      if (editingEquipmentId) {
        await api.put(`/equipment/${editingEquipmentId}`, payload);
        toast.success(localizeEquipment('Equipment updated successfully.', 'உபகரணம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது.'));
      } else {
        await api.post('/equipment', payload);
        toast.success(localizeEquipment('Equipment posted successfully.', 'உபகரணம் வெற்றிகரமாக பதிவிடப்பட்டது.'));
      }
      setTimeout(() => { window.location.href = 'my-equipment.html'; }, 600);
    } catch (err) {
      toast.error(err.message || localizeEquipment('Unable to save equipment.', 'உபகரணத்தை சேமிக்க முடியவில்லை.'));
    }
  });
}

function bindRentalRequestActions() {
  document.querySelectorAll('[data-rental-action]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await api.patch(`/equipment/rental-requests/${button.dataset.requestId}`, {
          status: button.dataset.rentalAction,
        });
        toast.success(localizeEquipment('Rental request updated.', 'வாடகை கோரிக்கை புதுப்பிக்கப்பட்டது.'));
        await renderMyEquipmentPage();
      } catch (err) {
        toast.error(err.message || localizeEquipment('Unable to update rental request.', 'வாடகை கோரிக்கையை புதுப்பிக்க முடியவில்லை.'));
      }
    });
  });

  document.querySelectorAll('[data-payment-action]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await api.patch(`/equipment/rental-requests/${button.dataset.requestId}`, {
          paymentStatus: button.dataset.paymentAction,
        });
        toast.success(localizeEquipment('Payment confirmed.', 'கட்டணம் உறுதிப்படுத்தப்பட்டது.'));
        await renderMyEquipmentPage();
      } catch (err) {
        toast.error(err.message || localizeEquipment('Unable to confirm payment.', 'கட்டணத்தை உறுதிப்படுத்த முடியவில்லை.'));
      }
    });
  });
}

function bindEquipmentOwnerActions() {
  document.querySelectorAll('[data-remove-equipment]').forEach((button) => {
    button.addEventListener('click', async () => {
      const confirmed = window.confirm(localizeEquipment('Remove this equipment listing?', 'இந்த உபகரண பட்டியலை நீக்கவா?'));
      if (!confirmed) return;

      try {
        await api.delete(`/equipment/${button.dataset.removeEquipment}`);
        toast.success(localizeEquipment('Equipment removed successfully.', 'உபகரணம் வெற்றிகரமாக நீக்கப்பட்டது.'));
        await renderMyEquipmentPage();
      } catch (err) {
        toast.error(err.message || localizeEquipment('Unable to remove equipment.', 'உபகரணத்தை நீக்க முடியவில்லை.'));
      }
    });
  });
}

function equipmentCard(item, includeActions = false) {
  const ownerName = item.ownerFarmerId?.name || localizeEquipment('Farmer', 'விவசாயி');
  const locationText = [item.location?.city, item.location?.state].filter(Boolean).join(', ') || localizeEquipment('Location not set', 'இடம் சேர்க்கப்படவில்லை');
  const images = Array.isArray(item.images) ? item.images : [];

  return `
    <div class="card mt-md">
      <div class="card-body">
        <div class="flex-between" style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap;">
          <div>
            <h3>${escapeHtml(item.equipmentName || item.name)}</h3>
            <p class="text-muted">${escapeHtml(ownerName)} • ${escapeHtml(locationText)}</p>
          </div>
          <span class="badge" style="padding:6px 10px;border-radius:999px;background:#eef7ea;color:#2e7d32;text-transform:capitalize;">
            ${escapeHtml(localizeEquipmentAvailabilityStatus(item.availabilityStatus || 'available'))}
          </span>
        </div>
        <p class="mt-sm"><strong>${localizeEquipment('Category', 'வகை')}:</strong> ${escapeHtml(localizeEquipmentCategory(item.category || '-'))}</p>
        <p><strong>${localizeEquipment('Hourly', 'மணிநேரம்')}:</strong> ${format.currency(item.rentalPricePerHour || 0)} | <strong>${localizeEquipment('Daily', 'நாள்')}:</strong> ${format.currency(item.rentalPricePerDay || 0)}</p>
        <p><strong>${localizeEquipment('Deposit', 'முன்பணம்')}:</strong> ${format.currency(item.securityDeposit || 0)}</p>
        <p><strong>${localizeEquipment('Available', 'கிடைக்கும் காலம்')}:</strong> ${formatDateTime(item.availableFrom)} ${localizeEquipment('to', 'முதல்')} ${formatDateTime(item.availableTo)}</p>
        <p class="mt-sm">${escapeHtml(item.description || localizeEquipment('No description added yet.', 'இன்னும் விளக்கம் சேர்க்கப்படவில்லை.'))}</p>
        ${images.length ? `
          <div class="mt-md">
            <strong>${localizeEquipment('Images', 'படங்கள்')}:</strong>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
              ${images.map((src, index) => `
                <img
                  src="${src}"
                  alt="${escapeHtml(item.equipmentName || item.name)} ${localizeEquipment('image', 'படம்')} ${index + 1}"
                  style="width:140px;height:100px;object-fit:cover;border-radius:10px;border:1px solid var(--color-border);background:#f5f5f5;"
                >
              `).join('')}
            </div>
          </div>
        ` : ''}
        ${includeActions ? `
          <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
            <a class="btn btn-outline" href="add-equipment.html?id=${item._id}">${localizeEquipment('Edit', 'திருத்து')}</a>
            <button type="button" class="btn btn-outline" data-remove-equipment="${item._id}">${localizeEquipment('Remove', 'நீக்கு')}</button>
            <a class="btn btn-outline" href="add-equipment.html">${localizeEquipment('Add More Equipment', 'மேலும் உபகரணங்களை சேர்க்கவும்')}</a>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function rentalRequestCard(request, mode) {
  const equipmentName = request.equipmentId?.name || localizeEquipment('Equipment', 'உபகரணம்');
  const person = mode === 'owner' ? request.renterFarmerId?.name : request.ownerFarmerId?.name;
  return `
    <div class="card mt-md">
      <div class="card-body">
        <div class="flex-between" style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap;">
          <div>
            <h3>${escapeHtml(equipmentName)}</h3>
            <p class="text-muted">${mode === 'owner' ? localizeEquipment('Requested by', 'கோரியவர்') : localizeEquipment('Owner', 'உரிமையாளர்')}: ${escapeHtml(person || localizeEquipment('Farmer', 'விவசாயி'))}</p>
          </div>
          <div style="text-transform:capitalize;">
            <strong>${escapeHtml(localizeRentalStatus(request.status))}</strong> • ${escapeHtml(localizePaymentStatus(request.paymentStatus))}
          </div>
        </div>
        <p><strong>${localizeEquipment('Duration', 'காலம்')}:</strong> ${formatDateTime(request.startDate)} ${localizeEquipment('to', 'முதல்')} ${formatDateTime(request.endDate)}</p>
        <p><strong>${localizeEquipment('Total', 'மொத்தம்')}:</strong> ${format.currency(request.totalAmount || 0)} (${request.totalDays || 1} ${localizeEquipment('day(s)', 'நாள்(கள்)')})</p>
        ${request.notes ? `<p><strong>${localizeEquipment('Notes', 'குறிப்புகள்')}:</strong> ${escapeHtml(request.notes)}</p>` : ''}
        <div class="mt-md flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;">
          ${mode === 'owner' && request.status === 'requested' ? `
            <button class="btn btn-primary" data-rental-action="approved" data-request-id="${request._id}">${localizeEquipment('Accept', 'ஏற்கவும்')}</button>
            <button class="btn btn-outline" data-rental-action="rejected" data-request-id="${request._id}">${localizeEquipment('Reject', 'நிராகரிக்கவும்')}</button>
          ` : ''}
          ${mode === 'owner' && request.status === 'approved' ? `
            <button class="btn btn-secondary" data-rental-action="in_use" data-request-id="${request._id}">${localizeEquipment('Mark In Use', 'பயன்பாட்டில் எனக் குறிக்கவும்')}</button>
          ` : ''}
          ${mode === 'owner' && request.status === 'in_use' ? `
            <button class="btn btn-secondary" data-rental-action="completed" data-request-id="${request._id}">${localizeEquipment('Mark Completed', 'முடிந்ததாக குறிக்கவும்')}</button>
          ` : ''}
          ${mode === 'renter' && request.status === 'approved' && request.paymentStatus !== 'paid' ? `
            <button class="btn btn-primary" data-payment-action="paid" data-request-id="${request._id}">${localizeEquipment('Confirm Payment', 'கட்டணத்தை உறுதிப்படுத்தவும்')}</button>
          ` : ''}
          ${mode === 'renter' && ['requested', 'approved'].includes(request.status) ? `
            <button class="btn btn-outline" data-rental-action="cancelled" data-request-id="${request._id}">${localizeEquipment('Cancel Request', 'கோரிக்கையை ரத்து செய்யவும்')}</button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

async function renderMyEquipmentPage() {
  if (!equipmentContent) return;
  equipmentContent.innerHTML = '<div class="spinner"></div>';
  const heading = document.querySelector('.container h1');
  if (heading) heading.textContent = localizeEquipment('My Equipment', 'என் உபகரணங்கள்');

  try {
    const [items, ownerRequests, renterRequests] = await Promise.all([
      api.get('/equipment?mine=true'),
      api.get('/equipment/rental-requests?mode=owner'),
      api.get('/equipment/rental-requests?mode=renter'),
    ]);

    equipmentContent.innerHTML = `
      <div class="flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
        <a class="btn btn-primary" href="add-equipment.html">${localizeEquipment('Add Equipment', 'உபகரணத்தை சேர்க்கவும்')}</a>
        <a class="btn btn-outline" href="browse-equipment.html">${localizeEquipment('Browse Equipment', 'உபகரணங்களை பார்வையிடவும்')}</a>
      </div>

      <section class="mt-lg">
        <h2>${localizeEquipment('Your Equipment Listings', 'உங்கள் உபகரண பட்டியல்கள்')}</h2>
        ${items.length ? items.map((item) => equipmentCard(item, true)).join('') : `<p class="text-muted mt-md">${localizeEquipment('No equipment posted yet.', 'இன்னும் உபகரணங்கள் பதிவிடப்படவில்லை.')}</p>`}
      </section>

      <section class="mt-xl">
        <h2>${localizeEquipment('Incoming Rental Requests', 'வரும் வாடகை கோரிக்கைகள்')}</h2>
        ${ownerRequests.length ? ownerRequests.map((request) => rentalRequestCard(request, 'owner')).join('') : `<p class="text-muted mt-md">${localizeEquipment('No incoming rental requests yet.', 'இன்னும் வரும் வாடகை கோரிக்கைகள் இல்லை.')}</p>`}
      </section>

      <section class="mt-xl">
        <h2>${localizeEquipment('Your Rental Requests', 'உங்கள் வாடகை கோரிக்கைகள்')}</h2>
        ${renterRequests.length ? renterRequests.map((request) => rentalRequestCard(request, 'renter')).join('') : `<p class="text-muted mt-md">${localizeEquipment('You have not requested any equipment yet.', 'நீங்கள் இன்னும் எந்த உபகரணத்தையும் கோரவில்லை.')}</p>`}
      </section>
    `;

    bindRentalRequestActions();
    bindEquipmentOwnerActions();
  } catch (err) {
    equipmentContent.innerHTML = `<p class="text-muted mt-md">${escapeHtml(err.message || localizeEquipment('Unable to load equipment.', 'உபகரணங்களை ஏற்ற முடியவில்லை.'))}</p>`;
  }
}

function browseEquipmentCard(item) {
  const requestId = `request-${item._id}`;
  return `
    <div class="card mt-md">
      <div class="card-body">
        ${equipmentCard(item)}
        <form id="${requestId}" class="mt-md" data-equipment-id="${item._id}">
          <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
            <div>
              <label class="form-label">${localizeEquipment('Rental Start', 'வாடகை தொடக்கம்')}</label>
              <input type="datetime-local" name="startDate" class="form-input" required>
            </div>
            <div>
              <label class="form-label">${localizeEquipment('Rental End', 'வாடகை முடிவு')}</label>
              <input type="datetime-local" name="endDate" class="form-input" required>
            </div>
          </div>
          <div class="mt-sm">
            <label class="form-label">${localizeEquipment('Notes', 'குறிப்புகள்')}</label>
            <textarea name="notes" class="form-input" rows="3" placeholder="${localizeEquipment('How you plan to use it, pickup timing, contact note', 'நீங்கள் இதைப் பயன்படுத்தும் விதம், எடுத்துச் செல்லும் நேரம், தொடர்பு குறிப்பு')}"></textarea>
          </div>
          <p class="text-muted mt-sm" data-total-for="${item._id}">${localizeEquipment('Choose duration to see estimated total.', 'மதிப்பிடப்பட்ட மொத்தத்தைக் காண காலத்தைத் தேர்வுசெய்க.')}</p>
          <div class="mt-sm">
            <button type="submit" class="btn btn-primary">${localizeEquipment('Send Rental Request', 'வாடகை கோரிக்கையை அனுப்பவும்')}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function bindBrowseForms(items) {
  items.forEach((item) => {
    const form = document.querySelector(`form[data-equipment-id="${item._id}"]`);
    if (!form) return;

    const totalLabel = document.querySelector(`[data-total-for="${item._id}"]`);
    const updateEstimate = () => {
      const summary = getDurationSummary(
        form.startDate.value,
        form.endDate.value,
        item.rentalPricePerHour,
        item.rentalPricePerDay,
        item.securityDeposit
      );
      totalLabel.textContent = summary
        ? `${localizeEquipment('Estimated total', 'மதிப்பிடப்பட்ட மொத்தம்')}: ${format.currency(summary.total)} (${summary.label}) ${localizeEquipment('including deposit', 'முன்பணம் உட்பட')} ${format.currency(summary.deposit)}`
        : localizeEquipment('Choose duration to see estimated total.', 'மதிப்பிடப்பட்ட மொத்தத்தைக் காண காலத்தைத் தேர்வுசெய்க.');
    };

    form.startDate.addEventListener('input', updateEstimate);
    form.endDate.addEventListener('input', updateEstimate);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        await api.post(`/equipment/${item._id}/request`, {
          startDate: form.startDate.value,
          endDate: form.endDate.value,
          notes: form.notes.value.trim(),
        });
        toast.success(localizeEquipment('Rental request sent to the owner.', 'வாடகை கோரிக்கை உரிமையாளருக்கு அனுப்பப்பட்டது.'));
        await renderBrowseEquipmentPage();
      } catch (err) {
        toast.error(err.message || localizeEquipment('Unable to send rental request.', 'வாடகை கோரிக்கையை அனுப்ப முடியவில்லை.'));
      }
    });
  });
}

async function renderBrowseEquipmentPage() {
  if (!equipmentContent) return;
  equipmentContent.innerHTML = '<div class="spinner"></div>';
  const heading = document.querySelector('.container h1');
  if (heading) heading.textContent = localizeEquipment('Browse Equipment', 'உபகரணங்களை பார்வையிடவும்');

  try {
    const items = await api.get('/equipment?availabilityStatus=available');
    const ownUserId = session.getUser()?._id;
    const rentableItems = items.filter((item) => String(item.ownerFarmerId?._id || item.ownerFarmerId) !== String(ownUserId));

    equipmentContent.innerHTML = `
      <div class="flex gap-sm" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
        <a class="btn btn-primary" href="my-equipment.html">${localizeEquipment('My Equipment', 'என் உபகரணங்கள்')}</a>
        <a class="btn btn-outline" href="add-equipment.html">${localizeEquipment('Post Equipment', 'உபகரணத்தை பதிவிடவும்')}</a>
      </div>
      <section class="mt-lg">
        <h2>${localizeEquipment('Available Equipment Nearby', 'அருகிலுள்ள கிடைக்கக்கூடிய உபகரணங்கள்')}</h2>
        ${rentableItems.length ? rentableItems.map((item) => browseEquipmentCard(item)).join('') : `<p class="text-muted mt-md">${localizeEquipment('No equipment from other farmers is available right now.', 'மற்ற விவசாயிகளின் உபகரணங்கள் தற்போது கிடைக்கவில்லை.')}</p>`}
      </section>
    `;

    bindBrowseForms(rentableItems);
  } catch (err) {
    equipmentContent.innerHTML = `<p class="text-muted mt-md">${escapeHtml(err.message || localizeEquipment('Unable to load equipment listings.', 'உபகரண பட்டியலை ஏற்ற முடியவில்லை.'))}</p>`;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!equipmentContent) return;
  if (!requireAuth('farmer')) return;

  if (equipmentPage.endsWith('/add-equipment.html')) {
    await renderEquipmentForm();
    return;
  }
  if (equipmentPage.endsWith('/browse-equipment.html')) {
    await renderBrowseEquipmentPage();
    return;
  }

  await renderMyEquipmentPage();
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, async () => {
  if (!equipmentContent) return;
  if (equipmentPage.endsWith('/add-equipment.html')) {
    await renderEquipmentForm();
    return;
  }
  if (equipmentPage.endsWith('/browse-equipment.html')) {
    await renderBrowseEquipmentPage();
    return;
  }
  await renderMyEquipmentPage();
});
