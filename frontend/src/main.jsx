import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import App from './App.jsx';
import { clearSession, loginPathFor } from './auth';
import './styles/tailwind.css';
import './index.css';

// Session lives in this app's own localStorage (HRMS runs on its own port/origin,
// so it never shares a login with EDI).
const logoutToLogin = () => {
  clearSession();
  const target = loginPathFor();
  if (window.location.pathname !== target) window.location.href = target;
};

// ── Axios: attach JWT to every request, go to login on 401 ───────────────────
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config && error.config.url ? String(error.config.url) : '';
    if (error.response && error.response.status === 401 && !url.includes('/api/auth/login')) logoutToLogin();
    return Promise.reject(error);
  }
);

// ── fetch: same behaviour for pages that use fetch() directly ────────────────
const originalFetch = window.fetch;
window.fetch = async function (url, opts = {}) {
  const token = localStorage.getItem('token');
  if (token && typeof url === 'string' && url.startsWith('/api')) {
    opts.headers = { ...(opts.headers || {}), Authorization: `Bearer ${token}` };
  }
  const response = await originalFetch(url, opts);
  if (response.status === 401 && typeof url === 'string' && url.startsWith('/api') && !url.includes('/api/auth/login')) {
    logoutToLogin();
  }
  return response;
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
