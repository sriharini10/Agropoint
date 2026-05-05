const networkContent = document.getElementById('contentArea');
const localizeNetwork = (en, ta) => getCurrentLanguage() === 'ta' ? ta : en;
const networkQuery = new URLSearchParams(window.location.search);
const NETWORK_STORAGE_KEY = 'agro_network_connections_v1';
const networkUiState = {
  search: '',
  focusFarmerId: networkQuery.get('farmerId') || '',
};
const networkDataCache = {
  currentFarmer: null,
  farmers: [],
  equipmentItems: [],
  resourceItems: [],
};

const escapeNetworkHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const networkStore = {
  get() {
    const saved = store.get(NETWORK_STORAGE_KEY);
    return Array.isArray(saved) ? saved : [];
  },
  set(connections) {
    store.set(NETWORK_STORAGE_KEY, connections);
  },
};

function normalizeConnection(raw) {
  return {
    _id: String(raw?._id || raw?.connectionId || ''),
    connectionId: String(raw?.connectionId || raw?._id || ''),
    senderFarmerId: String(raw?.senderFarmerId?._id || raw?.senderFarmerId || raw?.sender?._id || ''),
    receiverFarmerId: String(raw?.receiverFarmerId?._id || raw?.receiverFarmerId || raw?.receiver?._id || ''),
    status: raw?.status || 'pending',
    message: raw?.message || '',
    createdAt: raw?.createdAt || new Date().toISOString(),
    updatedAt: raw?.updatedAt || raw?.createdAt || new Date().toISOString(),
    sender: raw?.sender || null,
    receiver: raw?.receiver || null,
  };
}

async function loadConnections() {
  try {
    const connections = await requestWithTimeout(() => api.get('/network'));
    if (Array.isArray(connections)) {
      const normalized = connections.map(normalizeConnection);
      networkStore.set(normalized);
      return normalized;
    }
  } catch (_) {
    // Keep using local fallback when backend data is unavailable.
  }
  return networkStore.get();
}

function getCurrentFarmer() {
  const user = session.getUser() || {};
  return {
    _id: user._id || user.id || 'farmer-self',
    name: user.name || localizeNetwork('Farmer', 'விவசாயி'),
    location: user.location || {},
    farmType: user.farmType || localizeNetwork('Mixed Farming', 'கலப்பு விவசாயம்'),
    yearsOfExperience: Number(user.yearsOfExperience || 0),
  };
}

function buildLocationText(location = {}) {
  return [location.city, location.state].filter(Boolean).join(', ') || localizeNetwork('Location not set', 'இடம் அமைக்கப்படவில்லை');
}

function formatDistance(distance) {
  return `${Number(distance || 0)} ${localizeNetwork('km away', 'கிமீ தூரம்')}`;
}

function localizeFarmType(farmType) {
  const normalized = String(farmType || '').trim().toLowerCase();
  const labels = {
    mixed: localizeNetwork('Mixed', 'கலப்பு'),
    'mixed farming': localizeNetwork('Mixed Farming', 'கலப்பு விவசாயம்'),
    vegetables: localizeNetwork('Vegetables', 'காய்கறிகள்'),
    'organic paddy': localizeNetwork('Organic Paddy', 'இயற்கை நெல்'),
    millets: localizeNetwork('Millets', 'சிறுதானியங்கள்'),
    paddy: localizeNetwork('Paddy', 'நெல்'),
  };
  return labels[normalized] || farmType || '-';
}

function formatYearsExperience(years) {
  return `${Number(years || 0)} ${localizeNetwork('years', 'ஆண்டுகள்')}`;
}

function requestWithTimeout(requestFn, timeoutMs = 5000) {
  return Promise.race([
    requestFn(),
    new Promise((_, reject) => setTimeout(() => reject(new Error('Request timed out')), timeoutMs)),
  ]);
}

function defaultNearbyFarmers(currentFarmer) {
  const city = currentFarmer.location?.city || 'Salem';
  const state = currentFarmer.location?.state || 'Tamil Nadu';
  return [
    {
      _id: 'demo-farmer-1',
      name: 'Ravi Kumar',
      location: { city, state },
      farmType: 'Vegetables',
      yearsOfExperience: 8,
      distance: 6,
      rating: 4.6,
    },
    {
      _id: 'demo-farmer-2',
      name: 'Meena Lakshmi',
      location: { city, state },
      farmType: 'Organic Paddy',
      yearsOfExperience: 12,
      distance: 9,
      rating: 4.8,
    },
    {
      _id: 'demo-farmer-3',
      name: 'Suresh Babu',
      location: { city: city || 'Erode', state },
      farmType: 'Millets',
      yearsOfExperience: 5,
      distance: 14,
      rating: 4.2,
    },
    {
      _id: 'demo-farmer-4',
      name: 'Anitha Devi',
      location: { city: city || 'Namakkal', state },
      farmType: 'Mixed Farming',
      yearsOfExperience: 10,
      distance: 18,
      rating: 4.7,
    },
  ];
}

function defaultEquipment(farmers = []) {
  return farmers.flatMap((farmer, index) => ([
    {
      _id: `equipment-${farmer._id}-1`,
      equipmentName: index % 2 === 0 ? 'Tractor' : 'Power Sprayer',
      ownerFarmerId: { _id: farmer._id, name: farmer.name },
      category: index % 2 === 0 ? 'machine' : 'tool',
      availabilityStatus: 'available',
      rentalPricePerDay: 1200 + (index * 250),
      rentalPricePerHour: 250 + (index * 40),
      location: farmer.location,
      description: 'Well maintained and ready for sharing within trusted connections.',
    },
    {
      _id: `equipment-${farmer._id}-2`,
      equipmentName: index % 2 === 0 ? 'Seed Drill' : 'Water Pump',
      ownerFarmerId: { _id: farmer._id, name: farmer.name },
      category: index % 2 === 0 ? 'tool' : 'irrigation',
      availabilityStatus: 'available',
      rentalPricePerDay: 700 + (index * 180),
      rentalPricePerHour: 140 + (index * 30),
      location: farmer.location,
      description: 'Shared with nearby farmers based on mutual need and availability.',
    },
  ]));
}

function defaultResources(farmers = []) {
  return farmers.flatMap((farmer, index) => ([
    {
      _id: `resource-${farmer._id}-1`,
      resourceName: index % 2 === 0 ? 'Organic Compost' : 'Drip Pipe Set',
      ownerFarmerId: { _id: farmer._id, name: farmer.name },
      category: index % 2 === 0 ? 'manure' : 'tool',
      quantityAvailable: 20 + (index * 5),
      unit: index % 2 === 0 ? 'bags' : 'sets',
      shareType: index % 2 === 0 ? 'paid' : 'exchange',
      price: index % 2 === 0 ? 280 : 0,
      isAvailable: true,
      location: farmer.location,
      description: 'Shared inside the farmer network for seasonal support.',
    },
    {
      _id: `resource-${farmer._id}-2`,
      resourceName: index % 2 === 0 ? 'Seedlings' : 'Mulching Sheets',
      ownerFarmerId: { _id: farmer._id, name: farmer.name },
      category: 'others',
      quantityAvailable: 10 + (index * 2),
      unit: index % 2 === 0 ? 'trays' : 'rolls',
      shareType: 'free',
      price: 0,
      isAvailable: true,
      location: farmer.location,
      description: 'Available for connected farmers this week.',
    },
  ]));
}

async function loadNearbyFarmers(currentFarmer) {
  try {
    const farmers = await requestWithTimeout(() => api.get('/farmer/nearby'));
    if (Array.isArray(farmers) && farmers.length) return farmers;
  } catch (_) {
    // Fall back to demo data so the UI remains usable before backend support is complete.
  }
  return defaultNearbyFarmers(currentFarmer);
}

async function loadEquipmentData(farmers) {
  try {
    const items = await requestWithTimeout(() => api.get('/equipment'));
    if (Array.isArray(items) && items.length) return items;
  } catch (_) {
    // Ignore and use demo data.
  }
  return defaultEquipment(farmers);
}

async function loadResourceData(farmers) {
  try {
    const items = await requestWithTimeout(() => api.get('/resource?availableOnly=true'));
    if (Array.isArray(items) && items.length) return items;
  } catch (_) {
    // Ignore and use demo data.
  }
  return defaultResources(farmers);
}

function normalizeFarmer(raw) {
  return {
    _id: String(raw._id || raw.id || ''),
    name: raw.name || 'Farmer',
    location: raw.location || {},
    farmType: raw.farmType || 'Mixed Farming',
    yearsOfExperience: Number(raw.yearsOfExperience || 0),
    distance: Number(raw.distance || 0),
    rating: Number(raw.rating || 0),
  };
}

function getConnectionStatus(currentFarmerId, farmerId, connections) {
  const connection = connections.find((item) =>
    [String(item.senderFarmerId), String(item.receiverFarmerId)].includes(String(currentFarmerId))
    && [String(item.senderFarmerId), String(item.receiverFarmerId)].includes(String(farmerId))
  );

  if (!connection) {
    return { type: 'idle', label: localizeNetwork('Not Connected', 'இணைக்கப்படவில்லை'), connection: null };
  }

  const isIncoming = String(connection.receiverFarmerId) === String(currentFarmerId);
  if (connection.status === 'pending') {
    return {
      type: 'pending',
      label: isIncoming ? localizeNetwork('Pending Approval', 'அனுமதி நிலுவையில்') : localizeNetwork('Request Sent', 'கோரிக்கை அனுப்பப்பட்டது'),
      connection,
      isIncoming,
    };
  }

  if (connection.status === 'accepted') {
    return { type: 'accepted', label: localizeNetwork('Connected', 'இணைக்கப்பட்டது'), connection, isIncoming };
  }

  return { type: 'rejected', label: localizeNetwork('Rejected', 'நிராகரிக்கப்பட்டது'), connection, isIncoming };
}

function saveConnection(connections, nextConnection) {
  const filtered = connections.filter((item) => String(item.connectionId) !== String(nextConnection.connectionId));
  filtered.push(nextConnection);
  networkStore.set(filtered);
  return filtered;
}

async function sendConnectionRequest(targetFarmerId) {
  const currentFarmer = getCurrentFarmer();
  const connections = networkStore.get();
  const existing = getConnectionStatus(currentFarmer._id, targetFarmerId, connections).connection;
  if (existing && ['pending', 'accepted'].includes(existing.status)) {
    toast.info(existing.status === 'accepted' ? localizeNetwork('You are already connected with this farmer.', 'நீங்கள் ஏற்கனவே இந்த விவசாயியுடன் இணைக்கப்பட்டுள்ளீர்கள்.') : localizeNetwork('A connection request is already active.', 'ஒரு இணைப்பு கோரிக்கை ஏற்கனவே செயலிலுள்ளது.'));
    return;
  }

  try {
    const saved = await api.post('/network', { receiverFarmerId: targetFarmerId });
    saveConnection(connections, normalizeConnection(saved));
  } catch (error) {
    const nextConnection = {
      connectionId: existing?.connectionId || `connection-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      senderFarmerId: currentFarmer._id,
      receiverFarmerId: targetFarmerId,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    saveConnection(connections, nextConnection);
    if (error?.message) {
      toast.warning(error.message);
      return;
    }
  }
  toast.success(localizeNetwork('Connection request sent successfully.', 'இணைப்பு கோரிக்கை வெற்றிகரமாக அனுப்பப்பட்டது.'));
}

async function updateConnectionStatus(connectionId, status) {
  const connections = networkStore.get();
  const connection = connections.find((item) => String(item.connectionId) === String(connectionId));
  if (!connection) {
    toast.error(localizeNetwork('Connection request not found.', 'இணைப்பு கோரிக்கை கிடைக்கவில்லை.'));
    return;
  }

  try {
    const updated = await api.put(`/network/${connectionId}`, { status });
    saveConnection(connections, normalizeConnection(updated));
  } catch (error) {
    saveConnection(connections, { ...connection, status });
    if (error?.message) {
      toast.warning(error.message);
    }
  }
  toast.success(status === 'accepted' ? localizeNetwork('Connection established successfully.', 'இணைப்பு வெற்றிகரமாக நிறுவப்பட்டது.') : localizeNetwork('Connection request updated.', 'இணைப்பு கோரிக்கை புதுப்பிக்கப்பட்டது.'));
}

function openChatWithFarmer(farmerId) {
  const params = new URLSearchParams({ partnerId: String(farmerId) });
  window.location.href = `${ROUTES.chat}?${params.toString()}`;
}

function sortFarmers(farmers = []) {
  const focusFarmerId = networkUiState.focusFarmerId;
  return [...farmers].sort((a, b) => {
    if (focusFarmerId) {
      if (String(a._id) === String(focusFarmerId)) return -1;
      if (String(b._id) === String(focusFarmerId)) return 1;
    }
    return Number(a.distance || 0) - Number(b.distance || 0);
  });
}

function filterFarmers(farmers = [], connections = []) {
  const query = networkUiState.search.trim().toLowerCase();
  const currentFarmer = getCurrentFarmer();

  return sortFarmers(farmers).filter((farmer) => {
    if (String(farmer._id) === String(currentFarmer._id)) return false;
    const haystack = [
      farmer.name,
      farmer.farmType,
      farmer.location?.city,
      farmer.location?.state,
      getConnectionStatus(currentFarmer._id, farmer._id, connections).label,
    ].filter(Boolean).join(' ').toLowerCase();
    return !query || haystack.includes(query);
  });
}

function getConnectedFarmers(farmers, connections, currentFarmerId) {
  return farmers.filter((farmer) => getConnectionStatus(currentFarmerId, farmer._id, connections).type === 'accepted');
}

function getIncomingRequests(farmers, connections, currentFarmerId) {
  return connections
    .filter((item) => String(item.receiverFarmerId) === String(currentFarmerId) && item.status === 'pending')
    .map((item) => ({
      ...item,
      sender: farmers.find((farmer) => String(farmer._id) === String(item.senderFarmerId)),
    }))
    .filter((item) => item.sender);
}

function getOutgoingRequests(farmers, connections, currentFarmerId) {
  return connections
    .filter((item) => String(item.senderFarmerId) === String(currentFarmerId) && item.status === 'pending')
    .map((item) => ({
      ...item,
      receiver: farmers.find((farmer) => String(farmer._id) === String(item.receiverFarmerId)),
    }))
    .filter((item) => item.receiver);
}

function farmerCard(farmer, connections, currentFarmerId) {
  const status = getConnectionStatus(currentFarmerId, farmer._id, connections);
  const highlightClass = String(farmer._id) === String(networkUiState.focusFarmerId) ? ' network-card--highlight' : '';
  const initials = escapeNetworkHtml((farmer.name || 'F').trim().charAt(0).toUpperCase());

  return `
    <article class="network-card${highlightClass}">
      <div class="network-card__topbar">
        <span class="network-card__distance">${escapeNetworkHtml(formatDistance(farmer.distance))}</span>
        <span class="network-status network-status--${status.type}">${escapeNetworkHtml(status.label)}</span>
      </div>
      <div class="network-card__body">
        <div class="network-card__header">
          <div style="display:flex;gap:14px;align-items:center;">
            <div class="network-avatar">${initials}</div>
            <div>
              <h3>${escapeNetworkHtml(farmer.name)}</h3>
              <p class="text-muted">${escapeNetworkHtml(buildLocationText(farmer.location))}</p>
            </div>
          </div>
        </div>

        <div class="network-meta">
          <div><strong>${localizeNetwork('Farm Type', 'பண்ணை வகை')}:</strong> ${escapeNetworkHtml(localizeFarmType(farmer.farmType))}</div>
          <div><strong>${localizeNetwork('Experience', 'அனுபவம்')}:</strong> ${formatYearsExperience(farmer.yearsOfExperience || 0)}</div>
          <div><strong>${localizeNetwork('Distance', 'தூரம்')}:</strong> ${escapeNetworkHtml(formatDistance(farmer.distance))}</div>
          <div><strong>${localizeNetwork('Rating', 'மதிப்பீடு')}:</strong> ${farmer.rating ? farmer.rating.toFixed(1) : '4.5'} / 5</div>
        </div>

        <div class="network-tags">
          <span class="network-tag">${localizeNetwork('Nearby Farmer', 'அருகிலுள்ள விவசாயி')}</span>
          <span class="network-tag">${localizeNetwork('Connection Ready', 'இணைக்க தயாராக உள்ளது')}</span>
          ${String(farmer._id) === String(networkUiState.focusFarmerId) ? `<span class="network-tag">${localizeNetwork('Selected from dashboard', 'டாஷ்போர்டில் இருந்து தேர்ந்தெடுக்கப்பட்டது')}</span>` : ''}
        </div>

        <div class="network-actions">
          ${status.type === 'idle' || status.type === 'rejected' ? `
            <button class="btn btn-primary" type="button" data-connect-farmer="${escapeNetworkHtml(farmer._id)}">${localizeNetwork('Connect', 'இணைக்கவும்')}</button>
          ` : ''}
          ${status.type === 'pending' && status.isIncoming ? `
            <button class="btn btn-primary" type="button" data-accept-connection="${escapeNetworkHtml(status.connection.connectionId)}">${localizeNetwork('Accept', 'ஏற்கவும்')}</button>
            <button class="btn btn-outline" type="button" data-reject-connection="${escapeNetworkHtml(status.connection.connectionId)}">${localizeNetwork('Reject', 'நிராகரிக்கவும்')}</button>
          ` : ''}
          ${status.type === 'pending' && !status.isIncoming ? `
            <button class="btn btn-outline" type="button" disabled>${localizeNetwork('Waiting for response', 'பதிலுக்காக காத்திருக்கிறது')}</button>
          ` : ''}
          ${status.type === 'accepted' ? `
            <button class="btn btn-outline" type="button" disabled>${localizeNetwork('Trusted Connection', 'நம்பகமான இணைப்பு')}</button>
          ` : ''}
        </div>
      </div>
    </article>
  `;
}

function requestCard(request) {
  return `
    <article class="network-request-card">
      <div class="network-request-card__top">
        <div>
          <h3>${escapeNetworkHtml(request.sender.name)}</h3>
          <p class="text-muted">${localizeNetwork('wants to join your farmer network', 'உங்கள் விவசாயி நெட்வொர்க்கில் சேர விரும்புகிறார்')}</p>
        </div>
        <span class="network-status network-status--pending">${localizeNetwork('Pending', 'நிலுவையில்')}</span>
      </div>
      <div class="network-request-card__meta">
        <span>${escapeNetworkHtml(buildLocationText(request.sender.location))}</span>
        <span>${localizeFarmType(request.sender.farmType || 'Mixed Farming')}</span>
        <span>${formatYearsExperience(request.sender.yearsOfExperience || 0)} ${localizeNetwork('experience', 'அனுபவம்')}</span>
        <span>${format.date(request.createdAt)}</span>
      </div>
      <div class="network-request-card__note">
        ${localizeNetwork("Accept to unlock this farmer's visible equipment and shared items inside your trusted network.", 'இந்த விவசாயியின் காணக்கூடிய உபகரணங்களையும் பகிரப்பட்ட பொருட்களையும் உங்கள் நம்பகமான நெட்வொர்க்கில் திறக்க ஏற்கவும்.')}
      </div>
      <div class="network-actions">
        <button class="btn btn-primary" type="button" data-accept-connection="${escapeNetworkHtml(request.connectionId)}">${localizeNetwork('Accept', 'ஏற்கவும்')}</button>
        <button class="btn btn-outline" type="button" data-reject-connection="${escapeNetworkHtml(request.connectionId)}">${localizeNetwork('Reject', 'நிராகரிக்கவும்')}</button>
      </div>
    </article>
  `;
}

function outgoingRequestCard(request) {
  return `
    <article class="network-request-card">
      <div class="network-request-card__top">
        <div>
          <h3>${escapeNetworkHtml(request.receiver.name)}</h3>
          <p class="text-muted">${localizeNetwork('Your connection request is waiting for approval', 'உங்கள் இணைப்பு கோரிக்கை அனுமதிக்காக காத்திருக்கிறது')}</p>
        </div>
        <span class="network-status network-status--pending">${localizeNetwork('Sent', 'அனுப்பப்பட்டது')}</span>
      </div>
      <div class="network-request-card__meta">
        <span>${escapeNetworkHtml(buildLocationText(request.receiver.location))}</span>
        <span>${localizeFarmType(request.receiver.farmType || 'Mixed Farming')}</span>
        <span>${formatYearsExperience(request.receiver.yearsOfExperience || 0)} ${localizeNetwork('experience', 'அனுபவம்')}</span>
        <span>${format.date(request.createdAt)}</span>
      </div>
      <div class="network-request-card__note">
        ${localizeNetwork('This request stays pending until the receiving farmer reviews it.', 'பெறும் விவசாயி இதை பரிசீலிக்கும் வரை இந்த கோரிக்கை நிலுவையில் இருக்கும்.')}
      </div>
    </article>
  `;
}

function equipmentItemCard(item) {
  return `
    <div class="connection-item">
      <div class="connection-item__title">
        <strong>${escapeNetworkHtml(item.equipmentName || item.name || 'Equipment')}</strong>
        <span class="badge ${item.availabilityStatus === 'available' ? 'badge-success' : 'badge-warning'}">${escapeNetworkHtml(item.availabilityStatus || 'available')}</span>
      </div>
      <p>${escapeNetworkHtml(item.category || 'General')} · ${format.currency(item.rentalPricePerDay || 0)} / day</p>
    </div>
  `;
}

function resourceItemCard(item) {
  return `
    <div class="connection-item">
      <div class="connection-item__title">
        <strong>${escapeNetworkHtml(item.resourceName || item.name || 'Shared item')}</strong>
        <span class="badge ${item.isAvailable === false ? 'badge-warning' : 'badge-success'}">${item.isAvailable === false ? 'unavailable' : 'available'}</span>
      </div>
      <p>${escapeNetworkHtml(item.category || 'General')} · ${escapeNetworkHtml(String(item.quantityAvailable || item.quantity || 0))} ${escapeNetworkHtml(item.unit || '')}</p>
      <p>${Number(item.price || 0) > 0 ? format.currency(item.price) : 'Free sharing'} · ${escapeNetworkHtml(item.shareType || 'shared')}</p>
    </div>
  `;
}

function connectedFarmerCard(farmer, connections, currentFarmerId, equipmentItems, resourceItems) {
  const status = getConnectionStatus(currentFarmerId, farmer._id, connections);
  const farmerEquipment = equipmentItems.filter((item) => String(item.ownerFarmerId?._id || item.ownerFarmerId) === String(farmer._id));
  const farmerResources = resourceItems.filter((item) => String(item.ownerFarmerId?._id || item.ownerFarmerId) === String(farmer._id));

  return `
    <article class="network-card">
      <div class="network-card__topbar network-card__topbar--connected">
        <span class="network-card__distance">${escapeNetworkHtml(formatDistance(farmer.distance))}</span>
        <span class="network-status network-status--${status.type}">${escapeNetworkHtml(status.label)}</span>
      </div>
      <div class="network-card__body">
        <div class="network-card__header">
          <div style="display:flex;gap:14px;align-items:center;">
            <div class="network-avatar">${escapeNetworkHtml((farmer.name || 'F').trim().charAt(0).toUpperCase())}</div>
            <div>
              <h3>${escapeNetworkHtml(farmer.name)}</h3>
              <p class="text-muted">${escapeNetworkHtml(buildLocationText(farmer.location))}</p>
            </div>
          </div>
        </div>

        <div class="network-access-strip">
          <div class="network-access-strip__item">
            <strong>${farmerEquipment.length}</strong>
            <span>Equipment item(s)</span>
          </div>
          <div class="network-access-strip__item">
            <strong>${farmerResources.length}</strong>
            <span>Shared item(s)</span>
          </div>
          <div class="network-access-strip__item">
            <strong>${escapeNetworkHtml(localizeFarmType(farmer.farmType))}</strong>
            <span>${localizeNetwork('Primary farm type', 'முதன்மை பண்ணை வகை')}</span>
          </div>
        </div>

        <div class="network-actions" style="margin-top:18px;">
          <button class="btn btn-primary" type="button" data-open-chat="${escapeNetworkHtml(farmer._id)}">${localizeNetwork('Open Chat', 'அரட்டையைத் திறக்கவும்')}</button>
        </div>

        <div class="connection-profile" style="margin-top:18px;">
          <section class="connection-panel">
            <h4>${localizeNetwork('Farmer Profile', 'விவசாயி சுயவிவரம்')}</h4>
            <div class="network-meta">
              <div><strong>${localizeNetwork('Farm Type', 'பண்ணை வகை')}:</strong> ${escapeNetworkHtml(localizeFarmType(farmer.farmType))}</div>
              <div><strong>${localizeNetwork('Experience', 'அனுபவம்')}:</strong> ${formatYearsExperience(farmer.yearsOfExperience || 0)}</div>
              <div><strong>${localizeNetwork('Distance', 'தூரம்')}:</strong> ${escapeNetworkHtml(formatDistance(farmer.distance))}</div>
            </div>
          </section>

          <section class="connection-panel">
            <h4>${localizeNetwork('Network Access', 'நெட்வொர்க் அணுகல்')}</h4>
            <div class="network-tags" style="margin-top:0;">
              <span class="network-tag">${farmerEquipment.length} ${localizeNetwork('equipment item(s)', 'உபகரண பொருள்(கள்)')}</span>
              <span class="network-tag">${farmerResources.length} ${localizeNetwork('shared item(s)', 'பகிரப்பட்ட பொருள்(கள்)')}</span>
            </div>
            <p class="network-section-note" style="margin-top:12px;">${localizeNetwork('Accepted connections can view available equipment and shared resources from this farmer.', 'ஏற்கப்பட்ட இணைப்புகள் இந்த விவசாயியிடமிருந்து கிடைக்கும் உபகரணங்களையும் பகிரப்பட்ட வளங்களையும் பார்க்கலாம்.')}</p>
          </section>
        </div>

        <div class="connection-profile" style="margin-top:18px;">
          <section class="connection-panel">
            <h4>Equipment</h4>
            <div class="connection-list">
              ${farmerEquipment.length ? farmerEquipment.slice(0, 4).map(equipmentItemCard).join('') : '<p class="connection-item__empty">No equipment shared right now.</p>'}
            </div>
          </section>

          <section class="connection-panel">
            <h4>Shared Items</h4>
            <div class="connection-list">
              ${farmerResources.length ? farmerResources.slice(0, 4).map(resourceItemCard).join('') : '<p class="connection-item__empty">No shared items available right now.</p>'}
            </div>
          </section>
        </div>
      </div>
    </article>
  `;
}

function renderNetworkPage({ currentFarmer, farmers, connections, equipmentItems, resourceItems }) {
  if (!networkContent) return;

  const visibleFarmers = filterFarmers(farmers, connections);
  const incomingRequests = getIncomingRequests(farmers, connections, currentFarmer._id);
  const outgoingRequests = getOutgoingRequests(farmers, connections, currentFarmer._id);
  const connectedFarmers = getConnectedFarmers(farmers, connections, currentFarmer._id);
  const nearbyFarmersCount = farmers.filter((farmer) => String(farmer._id) !== String(currentFarmer._id)).length;

  networkContent.innerHTML = `
    <div class="network-stack">
      <section class="network-overview">
        <div class="network-overview__intro">
          <span class="network-overview__eyebrow">${localizeNetwork('Network Dashboard', 'நெட்வொர்க் டாஷ்போர்டு')}</span>
          <h2>${escapeNetworkHtml(currentFarmer.name)}, ${localizeNetwork('grow a stronger local network', 'வலுவான உள்ளூர் நெட்வொர்க்கை உருவாக்குங்கள்')}</h2>
          <p class="text-muted">${localizeNetwork('Your farmer connections now move through a clear flow: discover nearby farmers, review approvals, then browse the equipment and shared items available to trusted connections.', 'உங்கள் விவசாயி இணைப்புகள் இப்போது தெளிவான ஓட்டத்தில் செல்கின்றன: அருகிலுள்ள விவசாயிகளை கண்டறியுங்கள், அனுமதிகளை பரிசீலியுங்கள், பின்னர் நம்பகமான இணைப்புகளுக்கு கிடைக்கும் உபகரணங்களையும் பகிரப்பட்ட பொருட்களையும் பாருங்கள்.')}</p>
        </div>
        <div class="network-overview__steps">
          <article class="network-flow-card">
            <span class="network-flow-card__step">${localizeNetwork('Step 1', 'படி 1')}</span>
            <h3>${localizeNetwork('Discover nearby farmers', 'அருகிலுள்ள விவசாயிகளை கண்டறியுங்கள்')}</h3>
            <p>${localizeNetwork('Search by location, farm type, or status and send connection requests from one place.', 'இடம், பண்ணை வகை அல்லது நிலை அடிப்படையில் தேடிச் ஒரே இடத்தில் இருந்து இணைப்பு கோரிக்கைகளை அனுப்புங்கள்.')}</p>
          </article>
          <article class="network-flow-card">
            <span class="network-flow-card__step">${localizeNetwork('Step 2', 'படி 2')}</span>
            <h3>${localizeNetwork('Review approvals', 'அனுமதிகளை பரிசீலியுங்கள்')}</h3>
            <p>${localizeNetwork('Incoming requests surface separately so you can accept or reject them quickly.', 'வருகை கோரிக்கைகள் தனியாக காட்டப்படும்; நீங்கள் அவற்றை விரைவாக ஏற்கவும் நிராகரிக்கவும் முடியும்.')}</p>
          </article>
          <article class="network-flow-card">
            <span class="network-flow-card__step">${localizeNetwork('Step 3', 'படி 3')}</span>
            <h3>${localizeNetwork('Access shared resources', 'பகிரப்பட்ட வளங்களை அணுகுங்கள்')}</h3>
            <p>${localizeNetwork('Accepted connections unlock visibility into equipment and items shared by the farmer.', 'ஏற்கப்பட்ட இணைப்புகள் விவசாயி பகிர்ந்த உபகரணங்களையும் பொருட்களையும் பார்க்க அனுமதிக்கும்.')}</p>
          </article>
        </div>
      </section>

      <section class="network-summary">
        <article class="network-stat">
          <span class="network-stat__label">${localizeNetwork('Nearby Farmers', 'அருகிலுள்ள விவசாயிகள்')}</span>
          <span class="network-stat__value">${nearbyFarmersCount}</span>
          <p class="network-stat__hint">${localizeNetwork('Search and connect with farmers around', 'சுற்றியுள்ள விவசாயிகளைத் தேடி இணைக')} ${escapeNetworkHtml(currentFarmer.location?.city || localizeNetwork('your area', 'உங்கள் பகுதி'))}.</p>
        </article>
        <article class="network-stat">
          <span class="network-stat__label">${localizeNetwork('Pending Requests', 'நிலுவை கோரிக்கைகள்')}</span>
          <span class="network-stat__value">${incomingRequests.length}</span>
          <p class="network-stat__hint">${localizeNetwork('Review requests and decide who enters your trusted network.', 'கோரிக்கைகளை பரிசீலித்து யார் உங்கள் நம்பக நெட்வொர்க்கில் சேர வேண்டும் என்பதைத் தீர்மானியுங்கள்.')}</p>
        </article>
        <article class="network-stat">
          <span class="network-stat__label">${localizeNetwork('Connected Farmers', 'இணைக்கப்பட்ட விவசாயிகள்')}</span>
          <span class="network-stat__value">${connectedFarmers.length}</span>
          <p class="network-stat__hint">${localizeNetwork('Accepted connections unlock equipment and shared item visibility.', 'ஏற்கப்பட்ட இணைப்புகள் உபகரணங்களையும் பகிரப்பட்ட பொருட்களையும் பார்க்க அனுமதிக்கும்.')}</p>
        </article>
        <article class="network-stat">
          <span class="network-stat__label">${localizeNetwork('Shared Access', 'பகிரப்பட்ட அணுகல்')}</span>
          <span class="network-stat__value">${equipmentItems.length + resourceItems.length}</span>
          <p class="network-stat__hint">${localizeNetwork('Network-ready equipment and shared resources visible in this page.', 'இந்த பக்கத்தில் நெட்வொர்க்குக்கு தயாரான உபகரணங்களும் பகிரப்பட்ட வளங்களும் காணப்படும்.')}</p>
        </article>
      </section>

      <section class="network-section">
        <div class="network-section__header">
          <div>
            <h2>${localizeNetwork('1. Send Connection Request', '1. இணைப்பு கோரிக்கையை அனுப்புங்கள்')}</h2>
            <p class="text-muted">${localizeNetwork('Search nearby farmers, review their farming details, and click Connect to send a request.', 'அருகிலுள்ள விவசாயிகளை தேடி, அவர்களின் விவசாய விவரங்களைப் பார்த்து, கோரிக்கையை அனுப்ப இணை என்பதை அழுத்துங்கள்.')}</p>
          </div>
          <div class="network-section__badges">
            ${networkUiState.focusFarmerId ? `<span class="network-toolbar__hint">${localizeNetwork('Selected farmer is highlighted below', 'தேர்ந்தெடுக்கப்பட்ட விவசாயி கீழே சுட்டிக்காட்டப்பட்டுள்ளது')}</span>` : ''}
            <span class="network-toolbar__hint">${visibleFarmers.length} ${localizeNetwork('result(s)', 'முடிவு(கள்)')}</span>
          </div>
        </div>
        <div class="network-section__body">
          <div class="network-toolbar">
            <div class="network-search">
              <input id="networkSearchInput" class="form-input" type="search" placeholder="${localizeNetwork('Search nearby farmers by name, location, farm type, or connection status', 'பெயர், இடம், பண்ணை வகை அல்லது இணைப்பு நிலை மூலம் அருகிலுள்ள விவசாயிகளை தேடுங்கள்')}" value="${escapeNetworkHtml(networkUiState.search)}">
            </div>
            <div class="network-toolbar__legend">
              <span class="network-toolbar__legend-item"><span class="network-toolbar__dot network-toolbar__dot--idle"></span>${localizeNetwork('Ready to connect', 'இணைக்க தயாராக உள்ளது')}</span>
              <span class="network-toolbar__legend-item"><span class="network-toolbar__dot network-toolbar__dot--pending"></span>${localizeNetwork('Pending request', 'நிலுவை கோரிக்கை')}</span>
              <span class="network-toolbar__legend-item"><span class="network-toolbar__dot network-toolbar__dot--accepted"></span>${localizeNetwork('Connected', 'இணைக்கப்பட்டது')}</span>
            </div>
          </div>
          <div class="network-grid">
            ${visibleFarmers.length ? visibleFarmers.map((farmer) => farmerCard(farmer, connections, currentFarmer._id)).join('') : `<div class="network-empty">${localizeNetwork('No farmers matched your search. Try another location, name, or farm type.', 'உங்கள் தேடலுக்கு பொருந்தும் விவசாயிகள் இல்லை. வேறு இடம், பெயர் அல்லது பண்ணை வகையை முயற்சிக்கவும்.')}</div>`}
          </div>
        </div>
      </section>

      <section class="network-section">
        <div class="network-section__header">
          <div>
            <h2>${localizeNetwork('2. Accept / Reject Request', '2. ஏற்க / நிராகரிக்க')}</h2>
            <p class="text-muted">${localizeNetwork('If you accept, the connection is established. If you reject, the farmer does not get network access.', 'நீங்கள் ஏற்றால் இணைப்பு உருவாகும். நிராகரித்தால் விவசாயிக்கு நெட்வொர்க் அணுகல் கிடைக்காது.')}</p>
          </div>
          <div class="network-section__badges">
            <span class="network-toolbar__hint">${incomingRequests.length} ${localizeNetwork('incoming', 'வருகை')}</span>
            <span class="network-toolbar__hint">${outgoingRequests.length} ${localizeNetwork('outgoing', 'புறப்படும்')}</span>
          </div>
        </div>
        <div class="network-section__body">
          <div class="network-request-list">
            ${incomingRequests.length ? incomingRequests.map(requestCard).join('') : `<div class="network-empty">${localizeNetwork('No incoming connection requests right now.', 'தற்போது வருகை இணைப்பு கோரிக்கைகள் இல்லை.')}</div>`}
          </div>
          <div class="network-request-list" style="margin-top:18px;">
            <h3 style="font-size:18px;color:#17381b;">${localizeNetwork('Outgoing Requests', 'வெளியேறும் கோரிக்கைகள்')}</h3>
            ${outgoingRequests.length ? outgoingRequests.map(outgoingRequestCard).join('') : `<div class="network-empty">${localizeNetwork('You have not sent any pending connection requests.', 'நீங்கள் இன்னும் எந்த நிலுவை இணைப்பு கோரிக்கையும் அனுப்பவில்லை.')}</div>`}
          </div>
        </div>
      </section>

      <section class="network-section">
        <div class="network-section__header">
          <div>
            <h2>${localizeNetwork('3. Connected Farmers List', '3. இணைக்கப்பட்ட விவசாயிகள் பட்டியல்')}</h2>
            <p class="text-muted">${localizeNetwork('View your accepted connections and explore the equipment and shared items they have made visible to their network.', 'நீங்கள் ஏற்றுக்கொண்ட இணைப்புகளைப் பார்த்து, அவர்கள் தங்கள் நெட்வொர்க்கிற்கு காட்சிப்படுத்திய உபகரணங்களையும் பகிரப்பட்ட பொருட்களையும் ஆய்வு செய்யுங்கள்.')}</p>
          </div>
          <div class="network-section__badges">
            <span class="network-toolbar__hint">${connectedFarmers.length} ${localizeNetwork('trusted connection(s)', 'நம்பகமான இணைப்பு(கள்)')}</span>
          </div>
        </div>
        <div class="network-section__body">
          <div class="network-connections">
            ${connectedFarmers.length ? connectedFarmers.map((farmer) => connectedFarmerCard(farmer, connections, currentFarmer._id, equipmentItems, resourceItems)).join('') : `<div class="network-empty">${localizeNetwork('No accepted connections yet. Accept a request or send one to start building your farmer network.', 'இன்னும் ஏற்கப்பட்ட இணைப்புகள் இல்லை. உங்கள் விவசாய நெட்வொர்க்கை உருவாக்க ஒரு கோரிக்கையை ஏற்கவும் அல்லது அனுப்பவும்.')}</div>`}
          </div>
        </div>
      </section>
    </div>
  `;

  bindNetworkActions();
}

function renderNetworkFromCache() {
  if (!networkDataCache.currentFarmer) return;
  renderNetworkPage({
    currentFarmer: networkDataCache.currentFarmer,
    farmers: networkDataCache.farmers,
    connections: networkStore.get(),
    equipmentItems: networkDataCache.equipmentItems,
    resourceItems: networkDataCache.resourceItems,
  });
}

function bindNetworkActions() {
  const searchInput = document.getElementById('networkSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      networkUiState.search = searchInput.value;
      renderNetworkFromCache();
    });
  }

  document.querySelectorAll('[data-connect-farmer]').forEach((button) => {
    button.addEventListener('click', async () => {
      await sendConnectionRequest(button.dataset.connectFarmer);
      renderNetworkFromCache();
    });
  });

  document.querySelectorAll('[data-accept-connection]').forEach((button) => {
    button.addEventListener('click', async () => {
      await updateConnectionStatus(button.dataset.acceptConnection, 'accepted');
      renderNetworkFromCache();
    });
  });

  document.querySelectorAll('[data-reject-connection]').forEach((button) => {
    button.addEventListener('click', async () => {
      await updateConnectionStatus(button.dataset.rejectConnection, 'rejected');
      renderNetworkFromCache();
    });
  });

  document.querySelectorAll('[data-open-chat]').forEach((button) => {
    button.addEventListener('click', () => {
      openChatWithFarmer(button.dataset.openChat);
    });
  });
}

async function initializeNetworkPage(showLoading = true) {
  if (!networkContent) return;
  if (showLoading) networkContent.innerHTML = '<div class="spinner"></div>';

  const currentFarmer = getCurrentFarmer();

  try {
    const nearbyFarmers = (await loadNearbyFarmers(currentFarmer)).map(normalizeFarmer);
    const farmers = sortFarmers(nearbyFarmers);
    await loadConnections();
    const [equipmentItems, resourceItems] = await Promise.all([
      loadEquipmentData(farmers),
      loadResourceData(farmers),
    ]);

    networkDataCache.currentFarmer = currentFarmer;
    networkDataCache.farmers = farmers;
    networkDataCache.equipmentItems = Array.isArray(equipmentItems) ? equipmentItems : [];
    networkDataCache.resourceItems = Array.isArray(resourceItems) ? resourceItems : [];
    renderNetworkFromCache();
  } catch (error) {
    networkContent.innerHTML = `<div class="network-empty">${escapeNetworkHtml(error.message || 'Unable to load the farmer network page.')}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!networkContent) return;
  if (!requireAuth('farmer')) return;
  const eyebrow = document.getElementById('networkHeroEyebrow');
  const title = document.getElementById('networkHeroTitle');
  const copy = document.getElementById('networkHeroCopy');
  if (eyebrow) eyebrow.textContent = localizeNetwork('Farmer Network & Connection Module', 'விவசாயி நெட்வொர்க் மற்றும் இணைப்பு பகுதி');
  if (title) title.textContent = localizeNetwork('Build your trusted farming circle', 'நம்பகமான உங்கள் விவசாய வட்டத்தை உருவாக்குங்கள்');
  if (copy) copy.textContent = localizeNetwork('Search nearby farmers, send connection requests, manage approvals, and explore the equipment and shared items available inside your network.', 'அருகிலுள்ள விவசாயிகளை தேடுங்கள், இணைப்பு கோரிக்கைகளை அனுப்புங்கள், அனுமதிகளை நிர்வகியுங்கள், மற்றும் உங்கள் நெட்வொர்க்கில் கிடைக்கும் உபகரணங்களையும் பகிரப்பட்ட பொருட்களையும் பாருங்கள்.');
  await initializeNetworkPage();
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, async () => {
  const eyebrow = document.getElementById('networkHeroEyebrow');
  const title = document.getElementById('networkHeroTitle');
  const copy = document.getElementById('networkHeroCopy');
  if (eyebrow) eyebrow.textContent = localizeNetwork('Farmer Network & Connection Module', 'விவசாயி நெட்வொர்க் மற்றும் இணைப்பு பகுதி');
  if (title) title.textContent = localizeNetwork('Build your trusted farming circle', 'நம்பகமான உங்கள் விவசாய வட்டத்தை உருவாக்குங்கள்');
  if (copy) copy.textContent = localizeNetwork('Search nearby farmers, send connection requests, manage approvals, and explore the equipment and shared items available inside your network.', 'அருகிலுள்ள விவசாயிகளை தேடுங்கள், இணைப்பு கோரிக்கைகளை அனுப்புங்கள், அனுமதிகளை நிர்வகியுங்கள், மற்றும் உங்கள் நெட்வொர்க்கில் கிடைக்கும் உபகரணங்களையும் பகிரப்பட்ட பொருட்களையும் பாருங்கள்.');
  await initializeNetworkPage(false);
});
