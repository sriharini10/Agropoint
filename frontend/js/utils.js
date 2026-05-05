/**
 * AgroPoint - Utility Functions
 */

/* Storage helpers */
const store = {
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  remove: (k) => localStorage.removeItem(k),
  clear: () => localStorage.clear(),
};

/* Session helpers */
const session = {
  getUser: () => store.get('agro_user'),
  getRole: () => store.get('agro_active_role'),
  getToken: () => localStorage.getItem('agro_token'),
  setUser: (u) => store.set('agro_user', u),
  setRole: (r) => store.set('agro_active_role', r),
  setToken: (t) => localStorage.setItem('agro_token', t),
  clearSession: () => { store.remove('agro_user'); store.remove('agro_active_role'); store.remove('agro_token'); },
  isLoggedIn: () => !!localStorage.getItem('agro_token'),
};

const LANGUAGE_KEY = 'agro_lang';
const LANGUAGE_CHOSEN_KEY = 'agro_lang_chosen';
const DEFAULT_LANGUAGE = 'en';
const SUPPORTED_LANGUAGES = ['en', 'ta'];
const LANGUAGE_CHANGED_EVENT = 'agro:language-changed';

const sanitizeLanguage = (lang) => SUPPORTED_LANGUAGES.includes(String(lang || '').trim()) ? String(lang).trim() : DEFAULT_LANGUAGE;
const hasExplicitLanguageChoice = () => localStorage.getItem(LANGUAGE_CHOSEN_KEY) === '1';
const markLanguageChosen = () => localStorage.setItem(LANGUAGE_CHOSEN_KEY, '1');

const cartCache = {
  key: 'agro_cart_cache',
  get: () => store.get('agro_cart_cache') || [],
  set: (items) => store.set('agro_cart_cache', items),
  clear: () => store.remove('agro_cart_cache'),
  addItem: (item) => {
    const items = cartCache.get();
    const existing = items.find((entry) => entry.productId === item.productId);
    if (existing) {
      existing.quantity += item.quantity || 1;
      existing.maxStock = item.maxStock ?? existing.maxStock;
    } else {
      items.push({ ...item });
    }
    cartCache.set(items);
  },
  updateQty: (productId, quantity) => {
    const items = cartCache.get().map((item) =>
      item.productId === productId ? { ...item, quantity } : item
    );
    cartCache.set(items);
  },
  removeItem: (productId) => {
    cartCache.set(cartCache.get().filter((item) => item.productId !== productId));
  },
  merge: (items = []) => {
    const merged = [...cartCache.get()];
    items.forEach((item) => {
      const existing = merged.find((entry) => entry.productId === item.productId);
      if (existing) Object.assign(existing, item);
      else merged.push(item);
    });
    cartCache.set(merged);
    return merged;
  },
};

const farmerProductCache = {
  key: 'agro_farmer_products',
  getScopedKey() {
    const user = session.getUser() || {};
    return `${farmerProductCache.key}_${user._id || user.id || 'anonymous'}`;
  },
  get() {
    const scopedItems = store.get(farmerProductCache.getScopedKey());
    if (Array.isArray(scopedItems)) return scopedItems;
    return [];
  },
  set(items) {
    store.set(farmerProductCache.getScopedKey(), items);
  },
  clear() {
    store.remove(farmerProductCache.getScopedKey());
  },
  add: (product) => {
    const items = farmerProductCache.get();
    const existingIndex = items.findIndex((item) => item._id === product._id);
    if (existingIndex >= 0) items[existingIndex] = { ...items[existingIndex], ...product };
    else items.unshift({ ...product });
    farmerProductCache.set(items);
  },
  remove: (id) => {
    farmerProductCache.set(farmerProductCache.get().filter((item) => item._id !== id));
  },
  merge: (items = []) => {
    const merged = [...farmerProductCache.get()];
    items.forEach((item) => {
      const existing = merged.find((entry) => entry._id === item._id);
      if (existing) Object.assign(existing, item);
      else merged.unshift(item);
    });
    farmerProductCache.set(merged);
    return merged;
  },
};

const consumerWishlistCache = {
  key: 'agro_consumer_wishlist',
  getScopedKey() {
    const user = session.getUser() || {};
    return `${consumerWishlistCache.key}_${user._id || user.id || 'anonymous'}`;
  },
  get() {
    const items = store.get(consumerWishlistCache.getScopedKey());
    return Array.isArray(items) ? items : [];
  },
  set(items) {
    store.set(consumerWishlistCache.getScopedKey(), items);
  },
  clear() {
    store.remove(consumerWishlistCache.getScopedKey());
  },
  has(productId) {
    return consumerWishlistCache.get().some((item) => String(item._id) === String(productId));
  },
  add(product) {
    const items = consumerWishlistCache.get();
    const exists = items.some((item) => String(item._id) === String(product._id));
    if (!exists) {
      items.unshift({ ...product, savedAt: new Date().toISOString() });
      consumerWishlistCache.set(items);
    }
  },
  remove(productId) {
    consumerWishlistCache.set(
      consumerWishlistCache.get().filter((item) => String(item._id) !== String(productId)),
    );
  },
  toggle(product) {
    if (consumerWishlistCache.has(product._id)) {
      consumerWishlistCache.remove(product._id);
      return false;
    }
    consumerWishlistCache.add(product);
    return true;
  },
};

/* Toast notifications */
const toast = {
  show(msg, type = 'info', duration = 3500) {
    const el = document.createElement('div');
    el.className = `agro-toast agro-toast--${type}`;
    el.textContent = msg;
    el.style.cssText = `
      position:fixed;bottom:24px;right:24px;z-index:9999;
      padding:12px 20px;border-radius:10px;color:#fff;
      font-size:14px;font-weight:600;box-shadow:0 4px 16px rgba(0,0,0,.2);
      animation:slideIn .3s ease;
    `;
    const colors = { success:'#2E7D32', error:'#E53935', warning:'#FB8C00', info:'#039BE5' };
    el.style.background = colors[type] || colors.info;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), duration);
  },
  success: (m) => toast.show(m, 'success'),
  error: (m) => toast.show(m, 'error'),
  warning: (m) => toast.show(m, 'warning'),
  info: (m) => toast.show(m, 'info'),
};

/* Format helpers */
const format = {
  currency: (n) => `₹${Number(n).toLocaleString('en-IN')}`,
  date: (d) => new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }),
  time: (d) => new Date(d).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' }),
  stars: (n) => '?'.repeat(Math.round(n)) + '?'.repeat(5 - Math.round(n)),
  truncate: (s, len = 60) => s.length > len ? s.slice(0, len) + '…' : s,
};

/* Experience -> Stars */
const expToStars = (years) => {
  if (years <= 3) return 1;
  if (years <= 7) return 2;
  if (years <= 12) return 3;
  if (years <= 19) return 4;
  return 5;
};

/* Redirect guard */
const requireAuth = (expectedRole) => {
  const requestedRole = new URLSearchParams(window.location.search).get('role');
  const user = session.getUser();

  if (requestedRole === 'farmer' || requestedRole === 'consumer') {
    const userHasRequestedRole = !Array.isArray(user?.roles) || user.roles.includes(requestedRole);
    if (userHasRequestedRole) {
      if (user) {
        user.activeRole = requestedRole;
        session.setUser(user);
      }
      session.setRole(requestedRole);
    }
  }

  const activeRole = session.getRole() || session.getUser()?.activeRole;
  if (activeRole && !session.getRole()) session.setRole(activeRole);
  if (!session.isLoggedIn()) {
    window.location.href = '/frontend/modules/auth/pages/login.html';
    return false;
  }
  if (expectedRole && activeRole !== expectedRole) {
    window.location.href = '/frontend/modules/auth/pages/role-selection.html';
    return false;
  }
  return true;
};

/* Distance (Haversine km) */
const calcDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return +(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

/* DOM helper */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const ROUTES = {
  landing: '/',
  login: '/frontend/modules/auth/pages/login.html',
  register: '/frontend/modules/auth/pages/register.html',
  roleSelection: '/frontend/modules/auth/pages/role-selection.html',
  farmerDashboard: '/frontend/modules/farmer/pages/dashboard.html',
  consumerDashboard: '/frontend/modules/consumer/pages/dashboard.html',
  browseProducts: '/frontend/modules/search/pages/search.html',
  cart: '/frontend/modules/cart/pages/cart.html',
  farmerOrders: '/frontend/modules/order/pages/farmer-orders.html',
  consumerOrders: '/frontend/modules/order/pages/consumer-orders.html',
  addProduct: '/frontend/modules/product/pages/add-product.html',
  myProducts: '/frontend/modules/product/pages/my-products.html',
  equipment: '/frontend/modules/equipment/pages/my-equipment.html',
  resources: '/frontend/modules/resource/pages/resources.html',
  network: '/frontend/modules/network/pages/network.html',
  analytics: '/frontend/modules/analytics/pages/analytics.html',
  chat: '/frontend/modules/chat/pages/chat.html',
  notifications: '/frontend/modules/notification/pages/notifications.html',
  chatbot: '/frontend/modules/chatbot/pages/chatbot.html',
  profile: '/frontend/modules/user/pages/profile.html',
  settings: '/frontend/modules/user/pages/settings.html',
};

let i18nMessages = {};
let i18nFallbackMessages = {};

const getDashboardRoute = (role = session.getRole()) => role === 'farmer' ? ROUTES.farmerDashboard : ROUTES.consumerDashboard;
const interpolate = (text, params = {}) => String(text).replace(/\{\{(\w+)\}\}/g, (_, key) => params[key] ?? '');
const getNestedTranslation = (messages, key) => key.split('.').reduce((acc, part) => acc && acc[part], messages);
const getTranslation = (key) => getNestedTranslation(i18nMessages, key) ?? getNestedTranslation(i18nFallbackMessages, key);
const getCurrentLanguage = () => sanitizeLanguage(localStorage.getItem(LANGUAGE_KEY) || session.getUser()?.preferredLanguage || DEFAULT_LANGUAGE);
const t = (key, fallback = key, params = {}) => {
  const translated = getTranslation(key);
  if (typeof translated === 'string') return interpolate(translated, params);
  return interpolate(fallback, params);
};

async function loadTranslations(lang = getCurrentLanguage()) {
  try {
    const normalized = sanitizeLanguage(lang);
    const [fallbackResponse, activeResponse] = await Promise.all([
      fetch(`/i18n/${DEFAULT_LANGUAGE}.json`),
      fetch(`/i18n/${normalized}.json`),
    ]);
    i18nFallbackMessages = await fallbackResponse.json();
    i18nMessages = await activeResponse.json();
  } catch {
    i18nFallbackMessages = {};
    i18nMessages = {};
  }
}

function applyTranslations() {
  document.documentElement.lang = getCurrentLanguage();
  document.body.dataset.language = getCurrentLanguage();

  $$('[data-i18n]').forEach((el) => {
    const text = t(el.dataset.i18n, el.textContent || '');
    if (typeof text === 'string') el.textContent = text;
  });

  $$('[data-i18n-placeholder]').forEach((el) => {
    const text = t(el.dataset.i18nPlaceholder, el.getAttribute('placeholder') || '');
    if (typeof text === 'string') el.setAttribute('placeholder', text);
  });

  $$('[data-i18n-title]').forEach((el) => {
    const text = t(el.dataset.i18nTitle, el.getAttribute('title') || '');
    if (typeof text === 'string') el.setAttribute('title', text);
  });

  $$('[data-i18n-aria-label]').forEach((el) => {
    const text = t(el.dataset.i18nAriaLabel, el.getAttribute('aria-label') || '');
    if (typeof text === 'string') el.setAttribute('aria-label', text);
  });

  const langLabel = document.getElementById('langLabel');
  if (langLabel) langLabel.textContent = getCurrentLanguage().toUpperCase();
}

async function persistLanguagePreference(lang) {
  if (!session.isLoggedIn()) return;
  try {
    const updatedUser = await api.patch('/user/me/preferences', { preferredLanguage: lang, region: session.getUser()?.region || 'IN' });
    session.setUser({ ...(session.getUser() || {}), ...updatedUser });
  } catch (_) {
    // Keep local language even if server persistence fails.
  }
}

async function setLanguage(lang, options = {}) {
  const normalized = sanitizeLanguage(lang);
  localStorage.setItem(LANGUAGE_KEY, normalized);
  markLanguageChosen();
  await loadTranslations(normalized);
  applyTranslations();

  const user = session.getUser();
  if (user) {
    session.setUser({ ...user, preferredLanguage: normalized });
  }

  if (options.persist !== false) {
    await persistLanguagePreference(normalized);
  }

  document.dispatchEvent(new CustomEvent(LANGUAGE_CHANGED_EVENT, {
    detail: { language: normalized },
  }));
}

async function toggleLanguage() {
  await setLanguage(getCurrentLanguage() === 'en' ? 'ta' : 'en');
}

function renderLanguageChooser() {
  const placeholder = document.getElementById('languageChooser');
  if (!placeholder) return;

  placeholder.innerHTML = `
    <div class="card" style="margin:16px 0;">
      <div class="card-body" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
        <div>
          <strong>${t('language.choose', 'Choose Language')}</strong>
          <p class="text-muted" style="margin-top:6px;">${t('language.default_hint', 'English is the default. Tamil will appear only after you select Tamil.')}</p>
        </div>
        <div class="flex gap-sm">
          <button type="button" class="btn btn-outline btn-sm" onclick="setLanguage('en')">${t('language.english', 'English')}</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="setLanguage('ta')">${t('language.tamil', 'Tamil')}</button>
        </div>
      </div>
    </div>
  `;
}

function renderInlineLanguageSwitcher(target, options = {}) {
  if (!target) return;
  const current = getCurrentLanguage();
  const sizeClass = options.sizeClass || 'btn-sm';
  target.innerHTML = `
    <div class="flex gap-sm" style="align-items:center;flex-wrap:wrap;">
      ${options.showLabel === false ? '' : `<span class="text-muted">${t('common.language', 'Language')}</span>`}
      <button type="button" class="btn ${current === 'en' ? 'btn-primary' : 'btn-outline'} ${sizeClass}" data-language-option="en">${t('language.english', 'English')}</button>
      <button type="button" class="btn ${current === 'ta' ? 'btn-primary' : 'btn-outline'} ${sizeClass}" data-language-option="ta">${t('language.tamil', 'Tamil')}</button>
    </div>
  `;
  target.querySelectorAll('[data-language-option]').forEach((button) => {
    button.addEventListener('click', () => setLanguage(button.dataset.languageOption));
  });
}

async function loadComponent(placeholderId, source) {
  const target = document.getElementById(placeholderId);
  if (!target) return;
  try {
    const response = await fetch(source);
    target.innerHTML = await response.text();
  } catch {
    target.innerHTML = '';
  }
}

function configureNavbar() {
  const brand = document.querySelector('.navbar-brand');
  if (brand) brand.href = session.isLoggedIn() ? getDashboardRoute() : ROUTES.landing;

  const navLinks = document.querySelectorAll('#navMenu a');
  const role = session.getRole();
  const destinations = role === 'farmer'
    ? [ROUTES.myProducts, ROUTES.equipment, ROUTES.network, ROUTES.chat]
    : [ROUTES.browseProducts, ROUTES.equipment, ROUTES.network, ROUTES.chat];
  navLinks.forEach((link, index) => {
    if (destinations[index]) link.href = destinations[index];
  });

  const profileLink = document.querySelector('#avatarDropdown a[data-i18n="common.profile"]');
  const settingsLink = document.querySelector('#avatarDropdown a[data-i18n="common.settings"]');
  const switchRoleLink = document.querySelector('#avatarDropdown a[data-i18n="common.switch_role"]');
  const logoutLink = document.querySelector('#avatarDropdown a[data-i18n="nav.logout"]');
  if (profileLink) profileLink.href = ROUTES.profile;
  if (settingsLink) settingsLink.href = ROUTES.settings;
  if (switchRoleLink) {
    switchRoleLink.href = '#';
    switchRoleLink.onclick = async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await switchRole();
      return false;
    };
  }
  if (logoutLink) {
    logoutLink.href = '#';
    logoutLink.onclick = async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await logout();
      return false;
    };
  }

  const badge = document.getElementById('roleBadge');
  if (badge && session.getRole()) {
    const activeRole = session.getRole();
    badge.textContent = activeRole === 'farmer'
      ? t('auth.farmer', 'Farmer')
      : t('auth.consumer', 'Consumer');
  }

  const notifBtn = document.getElementById('notifBtn');
  if (notifBtn) {
    notifBtn.onclick = () => {
      window.location.href = ROUTES.notifications;
      return false;
    };
  }

  const langToggleBtn = document.getElementById('langToggleBtn');
  if (langToggleBtn) {
    langToggleBtn.onclick = async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await toggleLanguage();
      return false;
    };
  }

  const user = session.getUser();
  const initials = document.getElementById('avatarInitials');
  if (user && initials) initials.textContent = user.name?.slice(0, 1)?.toUpperCase() || 'A';

  const avatar = document.getElementById('navAvatar');
  const dropdown = document.getElementById('avatarDropdown');
  if (avatar && dropdown) {
    avatar.addEventListener('click', (event) => {
      event.stopPropagation();
      dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    });
    document.addEventListener('click', () => {
      dropdown.style.display = 'none';
    });
  }
}

function configureSidebar() {
  const farmerSidebar = document.getElementById('farmerSidebar');
  const consumerSidebar = document.getElementById('consumerSidebar');
  const role = session.getRole();
  if (farmerSidebar) farmerSidebar.style.display = role === 'farmer' ? 'block' : 'none';
  if (consumerSidebar) consumerSidebar.style.display = role === 'consumer' ? 'block' : 'none';

  const browseLink = document.querySelector('a[href="/frontend/modules/search/pages/search.html"]');
  if (browseLink) browseLink.href = ROUTES.browseProducts;
}

function configureFooter() {
  const footerLinks = document.querySelectorAll('.agro-footer a[href="#"]');
  const role = session.getRole();
  const productRoute = role === 'farmer' ? ROUTES.myProducts : ROUTES.browseProducts;
  const destinations = [productRoute, ROUTES.equipment, ROUTES.network, ROUTES.profile, ROUTES.landing, ROUTES.settings];
  footerLinks.forEach((link, index) => {
    if (destinations[index]) link.href = destinations[index];
  });
}

function configureLanguageSwitchers() {
  renderInlineLanguageSwitcher(document.getElementById('dashboardLanguageSwitcher'));
  renderInlineLanguageSwitcher(document.getElementById('authLanguageSwitcher') || document.querySelector('.lang-switcher'), { showLabel: false });
}

async function initializeSharedLayout() {
  await Promise.all([
    loadComponent('navbarPlaceholder', '/components/navbar.html'),
    loadComponent('sidebarPlaceholder', '/components/sidebar.html'),
    loadComponent('footerPlaceholder', '/components/footer.html'),
  ]);
  configureNavbar();
  configureSidebar();
  configureFooter();
  configureLanguageSwitchers();
  applyTranslations();
}

async function logout() {
  try {
    if (session.getToken()) {
      await api.post('/auth/logout', {});
    }
  } catch (_) {}
  session.clearSession();
  cartCache.clear();
  window.location.replace(ROUTES.login);
  return false;
}

async function switchRole() {
  const user = session.getUser();
  if (!user?.roles || user.roles.length < 2) {
    toast.info('Only one role is available for this account.');
    return false;
  }

  const currentRole = session.getRole() || user.activeRole || user.roles[0];
  const nextRole = user.roles.find((role) => role !== currentRole);

  if (!nextRole) {
    window.location.href = ROUTES.roleSelection;
    return false;
  }

  const previousRole = currentRole;
  session.setRole(nextRole);
  session.setUser({ ...user, activeRole: nextRole });

  try {
    const res = await api.post('/auth/switch-role', { role: nextRole });
    if (res?.token) session.setToken(res.token);
    if (res?.user) {
      session.setUser({ ...res.user, preferredLanguage: res.user.preferredLanguage || getCurrentLanguage() });
      if (res.user.preferredLanguage) await setLanguage(res.user.preferredLanguage, { persist: false });
    }
    toast.success(`Switched to ${nextRole}.`);
  } catch (error) {
    session.setRole(previousRole);
    session.setUser({ ...user, activeRole: previousRole });
    toast.error(error.message || 'Unable to switch role right now.');
    return false;
  }

  window.location.href = getDashboardRoute(nextRole);
  return false;
}

function toggleMobileMenu() {
  const sidebar = document.getElementById('agroSidebar');
  if (!sidebar) return false;
  sidebar.classList.toggle('open');
  return false;
}

window.setLanguage = setLanguage;
window.toggleLanguage = toggleLanguage;
window.switchRole = switchRole;
window.logout = logout;
window.toggleMobileMenu = toggleMobileMenu;

document.addEventListener('DOMContentLoaded', async () => {
  renderLanguageChooser();
  if (!hasExplicitLanguageChoice()) {
    localStorage.setItem(LANGUAGE_KEY, DEFAULT_LANGUAGE);
  }
  await loadTranslations(getCurrentLanguage());
  applyTranslations();
  await initializeSharedLayout();
});

document.addEventListener(LANGUAGE_CHANGED_EVENT, () => {
  renderLanguageChooser();
  configureLanguageSwitchers();
  configureNavbar();
});

