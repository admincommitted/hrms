// Employee photo directory.
// HRModule fills it once from the employee list; any Avatar can then find a
// photo by emp id / code or by name — so screens that only know a name
// (approvals, birthdays, attendance rows) still show the picture.
import { useSyncExternalStore } from 'react';

let byKey = new Map();
let version = 0;
const subs = new Set();
const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const emit = () => { version += 1; subs.forEach((f) => f()); };

export const photoUrlOk = (u) => !!u && /^(https?:|\/|data:image\/)/.test(String(u));

export function setPhotoDirectory(list = []) {
    const m = new Map();
    list.forEach((e) => {
        const url = e.photo || e.profile_pic || e.photo_url;
        if (!photoUrlOk(url)) return;
        [e.empId, e.emp_id, e.id, e.emp_code].forEach((k) => { if (k != null && k !== '') m.set('#' + k, url); });
        if (e.name || e.full_name) m.set(norm(e.name || e.full_name), url);
    });
    byKey = m;
    emit();
}

/** After an upload / removal: update one person everywhere at once. */
export function setPhotoFor({ empId, code, name }, url) {
    const m = new Map(byKey);
    const keys = [empId != null && '#' + empId, code && '#' + code, name && norm(name)].filter(Boolean);
    keys.forEach((k) => (url ? m.set(k, url) : m.delete(k)));
    byKey = m;
    emit();
}

const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const snap = () => version;

/** Photo URL for a person, or null. `src` wins when it is a real URL. */
export function usePhoto(name, src, key) {
    useSyncExternalStore(subscribe, snap, snap);
    if (photoUrlOk(src)) return src;
    return (key != null && byKey.get('#' + key)) || byKey.get(norm(name)) || null;
}
