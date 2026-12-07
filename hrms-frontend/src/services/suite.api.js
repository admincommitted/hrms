// Small fetch helper for the newer HR modules (onboarding, engage, performance, …).
// api('/api/hr/journeys')                  → data
// api('/api/hr/journeys', { method: 'POST', body: {...} })
// Throws an Error with the server's message, so callers can toast it.
export async function api(path, { method = 'GET', body, query } = {}) {
    const qs = query ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString() : '';
    const res = await fetch(path + qs, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    let j = null;
    try { j = await res.json(); } catch { /* empty body */ }
    if (!res.ok || (j && j.success === false)) throw new Error(j?.message || `Request failed (${res.status})`);
    return j && 'data' in j ? j.data : j;
}

// ── Dates ────────────────────────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseYmd = (s) => { if (!s) return null; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
export const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
export const fmtDay = (s, opts = { day: 'numeric', month: 'short' }) => { const d = parseYmd(s); return d ? d.toLocaleDateString('en-IN', opts) : '—'; };
export const fmtDayYear = (s) => fmtDay(s, { day: 'numeric', month: 'short', year: 'numeric' });

/** "Today", "Tomorrow", "in 5 days", "3 days ago" */
export function relDay(s) {
    if (!s) return '';
    const n = daysBetween(ymd(), s);
    if (n === 0) return 'Today';
    if (n === 1) return 'Tomorrow';
    if (n === -1) return 'Yesterday';
    return n > 0 ? `in ${n} days` : `${-n} days ago`;
}

/** "just now", "5 min ago", "3 h ago", "2 Oct" */
export function ago(iso) {
    if (!iso) return '';
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
