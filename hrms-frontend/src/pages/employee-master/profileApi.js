// Small fetch helper for the employee profile sections (family, KYC, job history).
// Throws an Error whose message is the server's message, with .details when the
// server returned a list of validation problems.
export async function profileApi(path, { method = 'GET', body } = {}) {
    const res = await fetch(`/api/employees${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
            ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    let json = {};
    try { json = await res.json(); } catch { /* empty body */ }
    if (!res.ok || json.success === false) {
        const err = new Error(json.message || `Request failed (${res.status})`);
        err.details = Array.isArray(json.details) ? json.details : null;
        err.status = res.status;
        throw err;
    }
    return json;
}

// ── Shared labels / helpers ─────────────────────────────────────────────────
export const RELATIONS = [
    ['SPOUSE', 'Spouse'], ['FATHER', 'Father'], ['MOTHER', 'Mother'], ['SON', 'Son'], ['DAUGHTER', 'Daughter'],
    ['BROTHER', 'Brother'], ['SISTER', 'Sister'], ['FATHER_IN_LAW', 'Father-in-law'], ['MOTHER_IN_LAW', 'Mother-in-law'], ['OTHER', 'Other'],
];
export const relationLabel = (r) => (RELATIONS.find(([k]) => k === r) || [null, r || '—'])[1];

export const ageOf = (dob) => {
    if (!dob) return null;
    const [y, m, d] = String(dob).slice(0, 10).split('-').map(Number);
    if (!y) return null;
    const t = new Date();
    let a = t.getFullYear() - y;
    if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) a--;
    return a;
};

export const fmtDate = (v) => {
    if (!v) return '—';
    const [y, m, d] = String(v).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Today as YYYY-MM-DD in local time (toISOString() is UTC: before 5:30 AM in India it gives yesterday)
export const todayYmd = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export const inr = (n) => (n == null || n === '' ? '—' : '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 }));
