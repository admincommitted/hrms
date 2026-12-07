import { useEffect, useState } from 'react';

// Company name + logo from the HRMS backend (/api/branding, public).
// Cached for the browser session so every page does not ask again.
const KEY = 'hrmsBranding';
const DEFAULT = { company_name: '', logo_url: null };

const readCache = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch { return null; }
};

export const initialsOf = (name) =>
  (name || 'HR')
    .replace(/\b(private|pvt|limited|ltd|llp|inc|co)\b\.?/gi, '')
    .split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'HR';

export function useBranding() {
  const [brand, setBrand] = useState(() => readCache() || DEFAULT);
  useEffect(() => {
    if (readCache()) return;
    fetch('/api/branding')
      .then((r) => r.json())
      .then((b) => {
        if (b && b.data && b.data.company_name) {
          try { sessionStorage.setItem(KEY, JSON.stringify(b.data)); } catch { /* ignore */ }
          setBrand(b.data);
        }
      })
      .catch(() => {});
  }, []);
  return brand;
}
