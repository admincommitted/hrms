// Shift roster — who works which shift on which day. A day with no entry means "usual shift" (emp_master.shift_id)
// and Sunday off. Shift options come from mst_shifts (a fixed list in demo mode); entries are a repo.js table.
import { query } from '../../config/db.js';
import { repo } from '../../utils/index.js';

const { defineTable, badRequest, toYmd, DEMO_MODE } = repo;

const DEMO_SHIFTS = [
  { shift_id: 1, shift_code: 'GEN', shift_name: 'General', in_time: '09:30', out_time: '18:30', is_night_shift: false },
  { shift_id: 2, shift_code: 'MOR', shift_name: 'Morning', in_time: '07:00', out_time: '15:00', is_night_shift: false },
  { shift_id: 3, shift_code: 'EVE', shift_name: 'Evening', in_time: '14:00', out_time: '22:00', is_night_shift: false },
  { shift_id: 4, shift_code: 'NGT', shift_name: 'Night', in_time: '22:00', out_time: '06:00', is_night_shift: true },
];

const roster = defineTable({
  table: 'hr_roster', pk: 'roster_id', label: 'Roster entry', orderBy: 'roster_date ASC', indexes: [['roster_date'], ['emp_id']],
  columns: {
    emp_id: { type: 'int', required: true },
    roster_date: { type: 'date', required: true },
    shift_id: { type: 'int' },
    is_off: { type: 'bit', default: false },
    note: { type: 'str', len: 200 },
  },
  seed: () => {
    // This week and next: two people on the evening shift, one on nights, a weekday off
    const out = [];
    const monday = new Date();
    monday.setHours(0, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const d = (n) => {
      const x = new Date(monday);
      x.setDate(x.getDate() + n);
      return toYmd(x);
    };
    for (let i = 0; i < 12; i++) {
      if (i % 7 === 6) continue;
      out.push({ emp_id: 4, roster_date: d(i), shift_id: 3 });
      out.push({ emp_id: 6, roster_date: d(i), shift_id: i < 7 ? 3 : 2 });
      out.push({ emp_id: 7, roster_date: d(i), shift_id: i % 7 < 3 ? 4 : 2 });
    }
    out.push({ emp_id: 2, roster_date: d(2), is_off: true, note: 'Comp-off for Sunday work' });
    return out;
  },
});

/** 'YYYY-MM-DD' + n days, in local time (no UTC shift). */
const plus = (ymd, n) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return toYmd(new Date(y, m - 1, d + n));
};
const daysApart = (a, b) => {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 864e5);
};

let shiftCache = null;
/** Active shifts (cached for a minute). */
export async function shifts() {
  if (DEMO_MODE) return DEMO_SHIFTS;
  if (shiftCache && Date.now() - shiftCache.at < 60e3) return shiftCache.rows;
  const r = await query(`SELECT shift_id, shift_code, shift_name, CONVERT(varchar(5), in_time, 108) AS in_time, CONVERT(varchar(5), out_time, 108) AS out_time, is_night_shift
                           FROM mst_shifts WHERE ISNULL(is_active, 1) = 1 ORDER BY in_time`);
  const rows = r.recordset.map((s) => ({ ...s, is_night_shift: !!s.is_night_shift }));
  shiftCache = { at: Date.now(), rows };
  return rows;
}

/** Roster entries in a date range (max 62 days). */
export async function list(rawFrom, rawTo) {
  const from = toYmd(rawFrom, 'From');
  const to = toYmd(rawTo, 'To');
  if (!from || !to) throw badRequest('from and to are required.');
  if (to < from) throw badRequest('“to” is before “from”.');
  if (daysApart(from, to) > 62) throw badRequest('Ask for at most two months at a time.');
  const all = await roster.list(); // small table; filter here so demo and live behave the same
  return all.filter((r) => r.roster_date >= from && r.roster_date <= to);
}

/** Save cells [{ emp_id, date, shift_id | null, off, note }]; shift_id null and off false → back to the usual shift. */
async function upsert(entries, userId) {
  const valid = new Set((await shifts()).map((s) => s.shift_id));
  let saved = 0;
  let cleared = 0;
  for (const e of entries) {
    const empId = Number(e.emp_id);
    const date = toYmd(e.date, 'Date');
    if (!Number.isInteger(empId) || empId <= 0 || !date) throw badRequest('Each entry needs emp_id and date.');
    const off = !!e.off;
    const sid = e.shift_id == null || e.shift_id === '' ? null : Number(e.shift_id);
    if (sid != null && !valid.has(sid)) throw badRequest('Unknown shift.');
    const have = (await roster.list({ emp_id: empId, roster_date: date }))[0];
    if (!off && sid == null) {
      if (have) {
        await roster.remove(have.roster_id);
        cleared++;
      }
      continue;
    }
    const row = { shift_id: off ? null : sid, is_off: off, note: e.note ? String(e.note).slice(0, 200) : (have?.note || null) };
    if (have) await roster.update(have.roster_id, row);
    else await roster.insert({ emp_id: empId, roster_date: date, ...row }, userId);
    saved++;
  }
  return { saved, cleared };
}

export function save(rawEntries, userId) {
  const entries = Array.isArray(rawEntries) ? rawEntries : [];
  if (!entries.length) throw badRequest('Nothing to save.');
  if (entries.length > 2000) throw badRequest('Save at most 2000 cells at a time.');
  return upsert(entries, userId);
}

/** Copy one week onto another { from, to, emp_ids? } (both week starts). */
export async function copyWeek(b, userId) {
  const from = toYmd(b?.from, 'From week');
  const to = toYmd(b?.to, 'To week');
  if (!from || !to) throw badRequest('Choose both weeks.');
  if (from === to) throw badRequest('Pick a different week to copy to.');
  const shift = daysApart(from, to);
  const end = plus(from, 6);
  const only = Array.isArray(b?.emp_ids) && b.emp_ids.length ? new Set(b.emp_ids.map(Number)) : null;
  const src = (await roster.list()).filter((r) => r.roster_date >= from && r.roster_date <= end && (!only || only.has(r.emp_id)));
  // Clear the target week for these people first, so the copy is exact
  const tEnd = plus(to, 6);
  const target = (await roster.list()).filter((r) => r.roster_date >= to && r.roster_date <= tEnd && (!only || only.has(r.emp_id)));
  for (const t of target) await roster.remove(t.roster_id);
  const entries = src.map((r) => ({ emp_id: r.emp_id, date: plus(r.roster_date, shift), shift_id: r.shift_id, off: r.is_off, note: r.note }));
  const out = entries.length ? await upsert(entries, userId) : { saved: 0 };
  return { ...out, copied: entries.length };
}
