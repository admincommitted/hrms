// Attendance › Shift roster — one week at a time.
// Pick a shift in the palette and click cells to "paint" it, or click a cell for its menu.
// Changes stay local until "Save" (the bar shows how many). Empty cell = usual shift (Sunday off).
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { AlertTriangle, ChevronLeft, ChevronRight, Copy, Eraser, MousePointer2, Save, Undo2 } from 'lucide-react';
import { api } from '../../services/suite.api';
import { Who, useEmployeeIndex } from '../hr/suite';
import './roster.css';

const pad = (n) => String(n).padStart(2, '0');
const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const mondayOf = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const TONES = ['#2563eb', '#0e9384', '#dc6803', '#7a5af8', '#c11574', '#039855', '#475467'];
const mins = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + m; };

export default function RosterView({ deptFilter: initialDept = 'All', search: initialSearch = '' }) {
    const { employees } = useEmployeeIndex();
    const [deptFilter, setDeptFilter] = useState(initialDept);
    const [search, setSearch] = useState(initialSearch);
    const depts = [...new Set(employees.map((e) => e.dept).filter((x) => x && x !== '-'))];
    const [week, setWeek] = useState(() => mondayOf(new Date()));
    const [shifts, setShifts] = useState([]);
    const [entries, setEntries] = useState(null);
    const [draft, setDraft] = useState({});           // key "emp|date" → { shift_id, off } | null (= clear)
    const [brush, setBrush] = useState(null);          // { shift_id } | { off: true } | { clear: true }
    const [menu, setMenu] = useState(null);
    const [busy, setBusy] = useState(false);

    const days = useMemo(() => Array.from({ length: 7 }, (_, i) => plus(week, i)), [week]);
    const from = ymdOf(days[0]), to = ymdOf(days[6]);
    const load = useCallback(async () => {
        try { const [s, e] = await Promise.all([api('/api/hr/roster/shifts'), api('/api/hr/roster', { query: { from: ymdOf(plus(week, -1)), to } })]); setShifts(s); setEntries(e); }
        catch (err) { toast.error(err.message); setEntries([]); }
    }, [week, to]);
    useEffect(() => { setEntries(null); setDraft({}); load(); }, [load]);

    const tone = (sid) => TONES[Math.max(0, shifts.findIndex((s) => s.shift_id === sid)) % TONES.length];
    const shiftById = (sid) => shifts.find((s) => s.shift_id === sid);
    /** The person's usual shift: by id, else by name ("Morning Shift" → Morning), else the first shift. */
    const usualOf = (e) => {
        const byId = shifts.find((s) => s.shift_id === Number(e.shift_id));
        if (byId) return byId;
        const n = String(e.shift_name || '').toLowerCase().replace(/\s*shift$/, '').trim();
        return (n && shifts.find((s) => s.shift_name.toLowerCase() === n || s.shift_name.toLowerCase().startsWith(n))) || shifts[0];
    };
    const people = employees.filter((e) => e.status !== 'Inactive')
        .filter((e) => deptFilter === 'All' || e.dept === deptFilter)
        .filter((e) => !search.trim() || [e.name, e.id].some((x) => String(x || '').toLowerCase().includes(search.trim().toLowerCase())));

    /** Effective plan for a person on a day: draft → saved entry → usual shift / Sunday off. */
    const planFor = (e, d) => {
        const date = ymdOf(d); const k = `${e.empId}|${date}`;
        if (k in draft) {
            const x = draft[k];
            if (x) return { ...x, source: 'draft' };
        } else {
            const saved = (entries || []).find((r) => r.emp_id === Number(e.empId) && r.roster_date === date);
            if (saved) return { shift_id: saved.shift_id, off: saved.is_off, note: saved.note, source: 'saved' };
        }
        if (d.getDay() === 0) return { off: true, source: 'default' };
        return { shift_id: usualOf(e)?.shift_id, source: 'default' };
    };
    const put = (e, d, value) => setDraft((x) => ({ ...x, [`${e.empId}|${ymdOf(d)}`]: value }));
    const paint = (e, d) => {
        if (!brush) return false;
        put(e, d, brush.clear ? null : brush.off ? { off: true } : { shift_id: brush.shift_id });
        return true;
    };

    // Rest-gap warnings: less than 11 hours between yesterday's end and today's start
    const restWarn = (e, i) => {
        const prevDay = plus(days[i], -1);
        const a = planFor(e, prevDay), b = planFor(e, days[i]);
        if (a.off || b.off || !a.shift_id || !b.shift_id) return false;
        const sa = shiftById(a.shift_id), sb = shiftById(b.shift_id);
        if (!sa || !sb) return false;
        let endA = mins(sa.out_time); if (mins(sa.out_time) <= mins(sa.in_time)) endA += 1440;
        return (mins(sb.in_time) + 1440) - endA < 11 * 60;
    };

    const changes = Object.keys(draft).length;
    const save = async () => {
        setBusy(true);
        try {
            const body = Object.entries(draft).map(([k, v]) => { const [emp_id, date] = k.split('|'); return { emp_id: Number(emp_id), date, shift_id: v?.shift_id ?? null, off: !!v?.off }; });
            const r = await api('/api/hr/roster', { method: 'PUT', body: { entries: body } });
            toast.success(`Roster saved (${r.saved + r.cleared} change${r.saved + r.cleared === 1 ? '' : 's'})`); setDraft({}); load();
        } catch (e) { toast.error(e.message); } finally { setBusy(false); }
    };
    const copyLast = async () => {
        if (changes && !window.confirm('You have unsaved changes. Copy last week anyway? Unsaved changes will be lost.')) return;
        if (!window.confirm("Copy last week's roster onto this week? This week's saved entries are replaced.")) return;
        try { const r = await api('/api/hr/roster/copy', { method: 'POST', body: { from: ymdOf(plus(week, -7)), to: from } }); toast.success(`Copied ${r.copied} entries from last week`); setDraft({}); load(); } catch (e) { toast.error(e.message); }
    };
    const go = (n) => { if (changes && !window.confirm('Leave this week without saving your changes?')) return; setWeek(plus(week, n * 7)); };

    // Coverage per day and shift
    const coverage = days.map((d) => {
        const m = {}; let off = 0;
        people.forEach((e) => { const p = planFor(e, d); if (p.off) off++; else if (p.shift_id) m[p.shift_id] = (m[p.shift_id] || 0) + 1; });
        return { m, off };
    });
    const today = ymdOf(new Date());

    return (
        <div className="ro" onClick={() => setMenu(null)}>
            <div className="ro-bar">
                <div className="att-datenav">
                    <button type="button" onClick={() => go(-1)} aria-label="Previous week"><ChevronLeft size={16} /></button>
                    <span>{days[0].toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – {days[6].toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <button type="button" onClick={() => go(1)} aria-label="Next week"><ChevronRight size={16} /></button>
                </div>
                <label className="att-search"><input value={search} onChange={(e) => setSearch(e.target.value)} type="search" placeholder="Search employee" aria-label="Search employee" /></label>
                <select className="att-select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} aria-label="Department">
                    <option value="All">All departments</option>
                    {depts.map((d) => <option key={d}>{d}</option>)}
                </select>
                <button type="button" className="att-btn" onClick={() => { if (changes && !window.confirm('Leave this week without saving your changes?')) return; setWeek(mondayOf(new Date())); }}>This week</button>
                <div className="ro-palette" role="toolbar" aria-label="Paint a shift">
                    <button type="button" className={!brush ? 'is-on' : ''} onClick={() => setBrush(null)} title="Click cells to open a menu"><MousePointer2 size={14} /> Select</button>
                    {shifts.map((s) => (
                        <button key={s.shift_id} type="button" className={brush?.shift_id === s.shift_id ? 'is-on' : ''} onClick={() => setBrush({ shift_id: s.shift_id })} title={`${s.in_time}–${s.out_time}`}>
                            <i style={{ background: tone(s.shift_id) }} /> {s.shift_name}
                        </button>
                    ))}
                    <button type="button" className={brush?.off ? 'is-on' : ''} onClick={() => setBrush({ off: true })}><i className="ro-off-dot" /> Off</button>
                    <button type="button" className={brush?.clear ? 'is-on' : ''} onClick={() => setBrush({ clear: true })} title="Back to the usual shift"><Eraser size={14} /> Usual</button>
                </div>
                <span style={{ flex: 1 }} />
                <button type="button" className="att-btn" onClick={copyLast}><Copy size={15} /> Copy last week</button>
            </div>
            {brush && <div className="ro-hint">Painting <b>{brush.clear ? 'usual shift' : brush.off ? 'day off' : shiftById(brush.shift_id)?.shift_name}</b> — click cells to apply. Choose “Select” to stop.</div>}

            <div className="att-card ro-card">
                <div className="ro-wrap">
                    <table className="ro-table">
                        <thead>
                            <tr>
                                <th className="ro-who">Employee</th>
                                {days.map((d) => (
                                    <th key={ymdOf(d)} className={`${ymdOf(d) === today ? 'is-today' : ''}${d.getDay() === 0 ? ' is-sun' : ''}`}>
                                        <span>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span><b>{d.getDate()}</b>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {entries === null ? <tr><td colSpan={8}><div className="su-skel" style={{ margin: 16 }} /></td></tr> : people.map((e) => (
                                <tr key={e.empId}>
                                    <td className="ro-who"><Who emp={e} sub={`Usual: ${usualOf(e)?.shift_name || '—'}`} size={28} /></td>
                                    {days.map((d, i) => {
                                        const p = planFor(e, d);
                                        const s = p.shift_id ? shiftById(p.shift_id) : null;
                                        const key = `${e.empId}|${ymdOf(d)}`;
                                        const warn = restWarn(e, i);
                                        return (
                                            <td key={key} className="ro-cell">
                                                <button type="button"
                                                    className={`ro-chip${p.off ? ' off' : ''}${p.source === 'default' ? ' usual' : ''}${p.source === 'draft' ? ' draft' : ''}`}
                                                    style={!p.off && s ? { '--c': tone(s.shift_id) } : undefined}
                                                    onClick={(ev) => { ev.stopPropagation(); if (!paint(e, d)) setMenu(menu === key ? null : key); }}
                                                    onMouseEnter={(ev) => { if (brush && ev.buttons === 1) paint(e, d); }}
                                                    aria-label={`${e.name}, ${d.toDateString()}: ${p.off ? 'day off' : s?.shift_name || 'no shift'}`}>
                                                    {p.off ? 'Off' : <><b>{s?.shift_name || '—'}</b><small>{s ? `${s.in_time}–${s.out_time}` : ''}</small></>}
                                                    {warn && <AlertTriangle size={12} className="ro-warn" aria-label="Less than 11 hours rest" />}
                                                </button>
                                                {menu === key && (
                                                    <div className="ro-menu" role="menu" onClick={(ev) => ev.stopPropagation()}>
                                                        {shifts.map((x) => <button key={x.shift_id} type="button" role="menuitem" onClick={() => { put(e, d, { shift_id: x.shift_id }); setMenu(null); }}><i style={{ background: tone(x.shift_id) }} />{x.shift_name}<small>{x.in_time}–{x.out_time}</small></button>)}
                                                        <button type="button" role="menuitem" onClick={() => { put(e, d, { off: true }); setMenu(null); }}><i className="ro-off-dot" />Day off</button>
                                                        <button type="button" role="menuitem" onClick={() => { put(e, d, null); setMenu(null); }}><Eraser size={13} />Usual shift</button>
                                                        <hr />
                                                        <button type="button" role="menuitem" onClick={() => { days.forEach((dd) => put(e, dd, p.off ? { off: true } : { shift_id: p.shift_id })); setMenu(null); }}>Same for the whole week</button>
                                                    </div>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td className="ro-who"><span className="jr-sub">On shift</span></td>
                                {coverage.map((c, i) => (
                                    <td key={i} className="ro-cov">
                                        {shifts.filter((s) => c.m[s.shift_id]).map((s) => <span key={s.shift_id} title={s.shift_name}><i style={{ background: tone(s.shift_id) }} />{c.m[s.shift_id]}</span>)}
                                        {c.off ? <span className="muted">{c.off} off</span> : null}
                                    </td>
                                ))}
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {changes > 0 && (
                <div className="ro-save" role="status">
                    <span><b>{changes}</b> unsaved change{changes === 1 ? '' : 's'}</span>
                    <button type="button" className="att-btn subtle" onClick={() => setDraft({})}><Undo2 size={15} /> Discard</button>
                    <button type="button" className="att-btn primary" onClick={save} disabled={busy}><Save size={15} /> {busy ? 'Saving…' : 'Save roster'}</button>
                </div>
            )}
            <p className="ro-foot"><AlertTriangle size={12} /> marks a shift that starts less than 11 hours after the previous one ended. Lighter cells show the person’s usual shift.</p>
        </div>
    );
}
