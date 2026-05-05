/**
 * AgroPoint – Centralized API Helper
 * All HTTP requests go through this file.
 */

const API_BASE = `${window.location.origin}/api`;

/** Get stored JWT token */
const getToken = () => localStorage.getItem('agro_token');
const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('agro_user') || 'null');
  } catch {
    return null;
  }
};

/** Build default headers */
const buildHeaders = (withAuth = true) => {
  const headers = { 'Content-Type': 'application/json' };
  const language = localStorage.getItem('agro_lang') || 'en';
  headers['Accept-Language'] = language;
  headers['X-Region'] = getStoredUser()?.region || 'IN';
  if (withAuth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

/**
 * Core fetch wrapper
 * @param {string} endpoint - relative path e.g. '/auth/login'
 * @param {object} options  - fetch options
 */
const request = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: buildHeaders(!options.public),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Request failed');
    if (data && typeof data === 'object' && 'data' in data) {
      const keys = Object.keys(data).filter((key) => key !== 'success' && key !== 'message');
      if (keys.length === 1 && keys[0] === 'data') return data.data;
    }
    return data;
  } catch (err) {
    console.error('[AgroPoint API Error]', err.message);
    throw err;
  }
};

/* Convenience methods */
const api = {
  get:    (url)           => request(url, { method: 'GET' }),
  post:   (url, body)     => request(url, { method: 'POST',   body: JSON.stringify(body) }),
  put:    (url, body)     => request(url, { method: 'PUT',    body: JSON.stringify(body) }),
  patch:  (url, body)     => request(url, { method: 'PATCH',  body: JSON.stringify(body) }),
  delete: (url)           => request(url, { method: 'DELETE' }),
  postPublic: (url, body) => request(url, { method: 'POST', body: JSON.stringify(body), public: true }),
};
