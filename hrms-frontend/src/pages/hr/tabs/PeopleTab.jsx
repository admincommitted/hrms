// "people" tab of HRModule — People directory and org chart.
// Directory: photo cards with department filter and search; click opens a quick-view panel
// (contact, work details, manager, direct reports). Org chart: reporting tree built from
// emp_master.reporting_to, with expand/collapse, zoom and "find a person".
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Search, X, Mail, Phone, MapPin, Hash, CalendarDays, Users, Network, LayoutGrid,
    ChevronDown, ChevronUp, Minus, Plus, Maximize2, ExternalLink, Building2, UserRound,
} from 'lucide-react';
import { Avatar } from '../shared';
import { useHRModule } from '../context';
import '../people.css';

// Department colour (stable per name) — used for the card band and pills
const HUES = ['purple', 'blue', 'teal', 'orange', 'pink', 'green'];
const hueOf = (name) => {
    let h = 0; for (const ch of String(name || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return HUES[h % HUES.length];
};
const tenure = (doj) => {
    if (!doj) return '';
    const d = new Date(doj); if (isNaN(d)) return '';
    const t = new Date();
    let m = (t.getFullYear() - d.getFullYear()) * 12 + (t.getMonth() - d.getMonth()) - (t.getDate() < d.getDate() ? 1 : 0);
    if (m < 0) return '';
    const y = Math.floor(m / 12); m %= 12;
    return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo`].filter(Boolean).join(' ') || 'New joiner';
};
const keyOf = (e) => String(e.emp_id ?? e.empId ?? e.id);

export default function PeopleTab() {
    const { employees, setActiveTab, setEditingEmployee } = useHRModule();

    const [view, setView] = useState('directory');
    const [q, setQ] = useState('');
    const [dept, setDept] = useState('All');
    const [selected, setSelected] = useState(null);

    // Lookups for the reporting tree
    const { byId, reportsOf, roots } = useMemo(() => {
        const map = new Map(employees.map((e) => [keyOf(e), e]));
        const kids = new Map();
        const top = [];
        employees.forEach((e) => {
            const m = e.reporting_to != null && e.reporting_to !== '' ? String(e.reporting_to) : null;
            if (m && m !== keyOf(e) && map.has(m)) {
                if (!kids.has(m)) kids.set(m, []);
                kids.get(m).push(e);
            } else top.push(e);
        });
        kids.forEach((list) => list.sort((a, b) => a.name.localeCompare(b.name)));
        return { byId: map, reportsOf: (e) => kids.get(keyOf(e)) || [], roots: top };
    }, [employees]);
    const managerOf = (e) => (e?.reporting_to != null ? byId.get(String(e.reporting_to)) : null);

    const depts = useMemo(() => {
        const c = new Map();
        employees.forEach((e) => { const d = e.dept && e.dept !== '-' ? e.dept : 'No department'; c.set(d, (c.get(d) || 0) + 1); });
        return [...c.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    }, [employees]);

    const shown = useMemo(() => {
        const s = q.trim().toLowerCase();
        return employees
            .filter((e) => dept === 'All' || (e.dept && e.dept !== '-' ? e.dept : 'No department') === dept)
            .filter((e) => !s || [e.name, e.id, e.role, e.dept, e.email, e.phone, e.location].some((v) => v && String(v).toLowerCase().includes(s)))
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [employees, q, dept]);

    const openProfile = (e) => { setSelected(null); setEditingEmployee(e); setActiveTab('employees'); };
    const [focusId, setFocusId] = useState(null);
    const showInChart = (e) => { setSelected(null); setView('chart'); setFocusId(keyOf(e)); };

    return (
        <div className="pp">
            <div className="pp-bar">
                <div className="pp-seg" role="tablist" aria-label="View">
                    <button type="button" role="tab" aria-selected={view === 'directory'} className={view === 'directory' ? 'is-on' : ''} onClick={() => setView('directory')}><LayoutGrid size={15} /> Directory</button>
                    <button type="button" role="tab" aria-selected={view === 'chart'} className={view === 'chart' ? 'is-on' : ''} onClick={() => setView('chart')}><Network size={15} /> Org chart</button>
                </div>
                {view === 'directory' && (
                    <label className="pp-search">
                        <Search size={15} aria-hidden="true" />
                        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people by name, role, phone…" aria-label="Search people" />
                        {q && <button type="button" onClick={() => setQ('')} aria-label="Clear search"><X size={14} /></button>}
                    </label>
                )}
                <span className="pp-total"><Users size={14} /> {employees.length} people · {depts.length} departments</span>
            </div>

            {view === 'directory' ? (
                <>
                    <div className="pp-chips" role="tablist" aria-label="Department">
                        <button type="button" className={dept === 'All' ? 'is-on' : ''} onClick={() => setDept('All')}>All <b>{employees.length}</b></button>
                        {depts.map(([d, n]) => (
                            <button type="button" key={d} className={dept === d ? 'is-on' : ''} onClick={() => setDept(d)}>
                                <i className={`pp-dot ${hueOf(d)}`} />{d} <b>{n}</b>
                            </button>
                        ))}
                    </div>

                    <div className="pp-grid">
                        {shown.map((e) => {
                            const mgr = managerOf(e); const team = reportsOf(e).length;
                            return (
                                <article key={keyOf(e)} className="pp-card" tabIndex={0}
                                    onClick={() => setSelected(e)} onKeyDown={(ev) => { if (ev.key === 'Enter') setSelected(e); }}>
                                    <div className={`pp-band ${hueOf(e.dept)}`} />
                                    <div className="pp-ava"><Avatar name={e.name} src={e.photo_url || e.profile_pic} size={64} /></div>
                                    <h3>{e.name}</h3>
                                    <div className="pp-role">{e.role && e.role !== '-' ? e.role : 'No designation'}</div>
                                    <span className={`pp-pill ${hueOf(e.dept)}`}>{e.dept && e.dept !== '-' ? e.dept : 'No department'}</span>
                                    <div className="pp-meta">
                                        {mgr ? <span title="Reports to"><UserRound size={13} /> {mgr.name}</span> : <span><Building2 size={13} /> Top level</span>}
                                        {team > 0 && <span><Users size={13} /> {team} report{team > 1 ? 's' : ''}</span>}
                                    </div>
                                    <div className="pp-actions">
                                        {e.email ? <a href={`mailto:${e.email}`} onClick={(ev) => ev.stopPropagation()} title={e.email} aria-label={`Email ${e.name}`}><Mail size={15} /></a> : <span className="off"><Mail size={15} /></span>}
                                        {e.phone ? <a href={`tel:${e.phone}`} onClick={(ev) => ev.stopPropagation()} title={e.phone} aria-label={`Call ${e.name}`}><Phone size={15} /></a> : <span className="off"><Phone size={15} /></span>}
                                        <button type="button" onClick={(ev) => { ev.stopPropagation(); showInChart(e); }} title="Show in org chart" aria-label={`Show ${e.name} in org chart`}><Network size={15} /></button>
                                    </div>
                                </article>
                            );
                        })}
                        {shown.length === 0 && <div className="pp-empty">No one matches “{q}”{dept !== 'All' ? ` in ${dept}` : ''}.</div>}
                    </div>
                </>
            ) : (
                <OrgChart roots={roots} reportsOf={reportsOf} byId={byId} onPick={setSelected} focusId={focusId} setFocusId={setFocusId} />
            )}

            {selected && (
                <QuickView
                    emp={selected}
                    manager={managerOf(selected)}
                    reports={reportsOf(selected)}
                    onPick={setSelected}
                    onClose={() => setSelected(null)}
                    onProfile={() => openProfile(selected)}
                    onChart={() => showInChart(selected)}
                />
            )}
        </div>
    );
}

/* ── Quick-view side panel ───────────────────────────────────────────────── */
function QuickView({ emp, manager, reports, onPick, onClose, onProfile, onChart }) {
    useEffect(() => {
        const esc = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', esc);
        return () => document.removeEventListener('keydown', esc);
    }, [onClose]);
    const t = tenure(emp.doj);
    return (
        <div className="pq-wrap" role="dialog" aria-modal="true" aria-label={`${emp.name} — quick view`}>
            <div className="pq-backdrop" onClick={onClose} />
            <aside className="pq">
                <div className={`pq-head ${hueOf(emp.dept)}`}>
                    <button type="button" className="pq-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
                    <Avatar name={emp.name} src={emp.photo_url || emp.profile_pic} size={72} />
                    <h2>{emp.name}</h2>
                    <div className="pq-role">{[emp.role !== '-' && emp.role, emp.dept !== '-' && emp.dept].filter(Boolean).join(' · ')}</div>
                    <div className="pq-btns">
                        {emp.email && <a className="pq-btn" href={`mailto:${emp.email}`}><Mail size={15} /> Email</a>}
                        {emp.phone && <a className="pq-btn" href={`tel:${emp.phone}`}><Phone size={15} /> Call</a>}
                        <button type="button" className="pq-btn" onClick={onChart}><Network size={15} /> Org chart</button>
                    </div>
                </div>

                <div className="pq-body">
                    <section>
                        <h4>Contact</h4>
                        <dl>
                            <dt><Mail size={14} /> Email</dt><dd>{emp.email || '—'}</dd>
                            <dt><Phone size={14} /> Phone</dt><dd>{emp.phone || '—'}</dd>
                            <dt><MapPin size={14} /> Location</dt><dd>{emp.location && emp.location !== '-' ? emp.location : '—'}</dd>
                        </dl>
                    </section>
                    <section>
                        <h4>Work</h4>
                        <dl>
                            <dt><Hash size={14} /> Employee ID</dt><dd>{emp.id}</dd>
                            <dt><CalendarDays size={14} /> Joined</dt><dd>{emp.joinDate || '—'}{t && <small> · {t}</small>}</dd>
                            <dt><Users size={14} /> Status</dt><dd>{emp.status}</dd>
                        </dl>
                    </section>
                    <section>
                        <h4>Reports to</h4>
                        {manager ? (
                            <button type="button" className="pq-person" onClick={() => onPick(manager)}>
                                <Avatar name={manager.name} src={manager.photo_url} size={36} />
                                <span><b>{manager.name}</b><small>{manager.role}</small></span>
                            </button>
                        ) : <p className="pq-none">No reporting manager set. Set it in the profile under Personal info.</p>}
                    </section>
                    <section>
                        <h4>Direct reports {reports.length > 0 && <em>{reports.length}</em>}</h4>
                        {reports.length ? reports.map((r) => (
                            <button type="button" key={keyOf(r)} className="pq-person" onClick={() => onPick(r)}>
                                <Avatar name={r.name} src={r.photo_url} size={36} />
                                <span><b>{r.name}</b><small>{r.role}</small></span>
                            </button>
                        )) : <p className="pq-none">No one reports to {emp.name.split(' ')[0]}.</p>}
                    </section>
                </div>

                <div className="pq-foot">
                    <button type="button" className="pq-main" onClick={onProfile}><ExternalLink size={15} /> Open full profile</button>
                </div>
            </aside>
        </div>
    );
}

/* ── Org chart ───────────────────────────────────────────────────────────── */
function OrgChart({ roots, reportsOf, byId, onPick, focusId, setFocusId }) {
    const hasTeam = (e) => reportsOf(e).length > 0;
    // Top-level people who lead nobody are listed apart instead of floating as lone boxes
    const treeRoots = roots.filter(hasTeam);
    const loose = roots.filter((e) => !hasTeam(e));
    const chartRoots = treeRoots.length ? treeRoots : roots;

    const [collapsed, setCollapsed] = useState(() => new Set());
    const [zoom, setZoom] = useState(1);
    const [find, setFind] = useState('');
    const scroller = useRef(null);

    const toggle = (id) => setCollapsed((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
    const allWithTeams = useMemo(() => [...byId.values()].filter(hasTeam).map(keyOf), [byId]); // eslint-disable-line react-hooks/exhaustive-deps

    // Focus: open the chain above the person, highlight and scroll to them
    useEffect(() => {
        if (!focusId) return undefined;
        setCollapsed((s) => {
            const n = new Set(s); let cur = byId.get(focusId); const seen = new Set();
            while (cur && cur.reporting_to != null && !seen.has(keyOf(cur))) { seen.add(keyOf(cur)); n.delete(String(cur.reporting_to)); cur = byId.get(String(cur.reporting_to)); }
            return n;
        });
        const t = setTimeout(() => {
            document.querySelector(`[data-oc="${CSS.escape(focusId)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        }, 60);
        const clear = setTimeout(() => setFocusId(null), 2600);
        return () => { clearTimeout(t); clearTimeout(clear); };
    }, [focusId, byId, setFocusId]);

    const matches = useMemo(() => {
        const s = find.trim().toLowerCase(); if (!s) return [];
        return [...byId.values()].filter((e) => [e.name, e.role, e.id].some((v) => v && String(v).toLowerCase().includes(s))).slice(0, 6);
    }, [find, byId]);

    // A plain render function (not a component) so nodes are not remounted on every render
    const renderNode = (e) => {
        const id = keyOf(e); const kids = reportsOf(e); const open = !collapsed.has(id);
        return (
            <li key={id}>
                <div className={`oc-node${focusId === id ? ' is-focus' : ''}`} data-oc={id}>
                    <button type="button" className="oc-card" onClick={() => onPick(e)}>
                        <span className={`oc-top ${hueOf(e.dept)}`} />
                        <Avatar name={e.name} src={e.photo_url || e.profile_pic} size={40} />
                        <b>{e.name}</b>
                        <small>{e.role && e.role !== '-' ? e.role : '—'}</small>
                        <span className={`pp-pill sm ${hueOf(e.dept)}`}>{e.dept && e.dept !== '-' ? e.dept : 'No department'}</span>
                    </button>
                    {kids.length > 0 && (
                        <button type="button" className="oc-toggle" onClick={() => toggle(id)} aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} ${kids.length} reports of ${e.name}`}>
                            {kids.length} {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                    )}
                </div>
                {kids.length > 0 && open && <ul>{kids.map(renderNode)}</ul>}
            </li>
        );
    };

    return (
        <div className="oc">
            <div className="oc-tools">
                <div className="oc-find">
                    <label className="pp-search sm">
                        <Search size={15} aria-hidden="true" />
                        <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a person in the chart" aria-label="Find a person in the chart" />
                    </label>
                    {matches.length > 0 && (
                        <div className="oc-results" role="listbox">
                            {matches.map((m) => (
                                <button type="button" key={keyOf(m)} onClick={() => { setFind(''); setFocusId(keyOf(m)); }}>
                                    <Avatar name={m.name} size={26} /> <span><b>{m.name}</b><small>{m.role}</small></span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <button type="button" className="oc-btn" onClick={() => setCollapsed(new Set())}>Expand all</button>
                <button type="button" className="oc-btn" onClick={() => setCollapsed(new Set(allWithTeams))}>Collapse all</button>
                <div className="oc-zoom">
                    <button type="button" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))} aria-label="Zoom out"><Minus size={14} /></button>
                    <span>{Math.round(zoom * 100)}%</span>
                    <button type="button" onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))} aria-label="Zoom in"><Plus size={14} /></button>
                    <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom" title="Reset zoom"><Maximize2 size={13} /></button>
                </div>
            </div>

            <div className="oc-canvas" ref={scroller}>
                {chartRoots.length ? (
                    <div className="oc-tree" style={{ zoom }}>
                        <ul>{chartRoots.map(renderNode)}</ul>
                    </div>
                ) : <div className="pp-empty">No employees yet.</div>}
            </div>

            {treeRoots.length > 0 && loose.length > 0 && (
                <div className="oc-loose">
                    <div className="oc-loose-head"><b>Not in any team yet · {loose.length}</b><span>No reporting manager set and no one reports to them. Set the manager in each profile (Personal info → Reporting manager).</span></div>
                    <div className="oc-loose-list">
                        {loose.map((e) => (
                            <button type="button" key={keyOf(e)} className="pq-person" onClick={() => onPick(e)}>
                                <Avatar name={e.name} size={32} /><span><b>{e.name}</b><small>{e.role}</small></span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
