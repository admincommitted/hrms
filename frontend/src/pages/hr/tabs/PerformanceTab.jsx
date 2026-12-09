// Performance — goals / OKRs with check-ins, review cycles (self, manager, peer),
// final rating & increment, and the 9-box talent grid.
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
    Building2, CheckCircle2, ChevronDown, ChevronRight, Flag, Grid3x3, LineChart, MessageSquarePlus, Pencil, Play, Plus,
    RotateCcw, Square, Star, Target, Trash2, User, Users,
} from 'lucide-react';
import { api, addDays, ago, fmtDay, fmtDayYear, relDay, ymd } from '../../../services/suite.api';
import { EmployeePicker, useEmployeeIndex } from '../suite';
import { Empty, Field, FieldBox, Panel, Progress, Who } from './parts/legacySuite';
import { Avatar } from '../shared';
import '../performance.css';

const STATUS = { ON_TRACK: ['On track', 't-green'], AT_RISK: ['At risk', 't-orange'], BEHIND: ['Behind', 't-red'], DONE: ['Done', 't-blue'], DROPPED: ['Dropped', 't-gray'] };
const LEVEL = { COMPANY: ['Company', Building2, 't-violet'], TEAM: ['Team', Users, 't-teal'], INDIVIDUAL: ['Individual', User, 't-blue'] };
const R_STATUS = { NOT_STARTED: ['Not started', 't-gray'], SELF_DONE: ['Self review done', 't-orange'], MANAGER_DONE: ['Manager review done', 't-violet'], FINALISED: ['Finalised', 't-green'] };
const RATING = { 1: 'Needs improvement', 2: 'Below expectations', 3: 'Meets expectations', 4: 'Exceeds expectations', 5: 'Outstanding' };
const POT = { 1: 'Low', 2: 'Medium', 3: 'High' };

const fmtVal = (g, v) => {
    if (g.metric === 'DONE') return Number(v) >= 1 ? 'Done' : 'Not done';
    const n = Number(v || 0);
    if (g.metric === 'CURRENCY') return '₹' + (n >= 1e5 ? `${(n / 1e5).toLocaleString('en-IN', { maximumFractionDigits: 1 })} L` : n.toLocaleString('en-IN'));
    return `${n.toLocaleString('en-IN')}${g.unit && g.unit !== '₹' ? (g.unit === '%' ? '%' : ` ${g.unit}`) : ''}`;
};
const band = (r) => (r == null ? null : r < 2.6 ? 1 : r < 3.6 ? 2 : 3);

export default function PerformanceTab() {
    const [view, setView] = useState('goals');
    return (
        <div className="su perf">
            <div className="su-head">
                <div className="su-seg" role="tablist" aria-label="Performance">
                    <button type="button" role="tab" aria-selected={view === 'goals'} className={view === 'goals' ? 'is-on' : ''} onClick={() => setView('goals')}><Target size={15} /> Goals</button>
                    <button type="button" role="tab" aria-selected={view === 'reviews'} className={view === 'reviews' ? 'is-on' : ''} onClick={() => setView('reviews')}><Star size={15} /> Reviews</button>
                    <button type="button" role="tab" aria-selected={view === 'grid'} className={view === 'grid' ? 'is-on' : ''} onClick={() => setView('grid')}><Grid3x3 size={15} /> 9-box &amp; ratings</button>
                </div>
            </div>
            {view === 'goals' && <GoalsView />}
            {view === 'reviews' && <ReviewsView />}
            {view === 'grid' && <GridView />}
        </div>
    );
}

// ═════════════════════════════════════════════════════════════════════════════
// Goals
// ═════════════════════════════════════════════════════════════════════════════
function GoalsView() {
    const idx = useEmployeeIndex();
    const [goals, setGoals] = useState(null);
    const [q, setQ] = useState('');
    const [status, setStatus] = useState('ALL');
    const [edit, setEdit] = useState(null);
    const [checkin, setCheckin] = useState(null);
    const [open, setOpen] = useState({});

    const load = useCallback(async () => {
        try { setGoals(await api('/api/hr/performance/goals')); } catch (e) { toast.error(e.message); setGoals([]); }
    }, []);
    useEffect(() => { load(); }, [load]);

    const all = goals || [];
    const matches = (g) => {
        if (status !== 'ALL' && g.status !== status) return false;
        if (!q.trim()) return true;
        const s = q.trim().toLowerCase();
        return [g.title, g.team, g.emp_id && idx.name(g.emp_id)].some((x) => String(x || '').toLowerCase().includes(s));
    };
    const kids = (id) => all.filter((g) => g.parent_goal_id === id);
    const visible = (g) => matches(g) || kids(g.goal_id).some(visible);
    const roots = all.filter((g) => !g.parent_goal_id || !all.some((p) => p.goal_id === g.parent_goal_id));
    const company = roots.filter((g) => g.level === 'COMPANY' && visible(g));
    const loose = roots.filter((g) => g.level !== 'COMPANY' && visible(g));

    const ind = all.filter((g) => g.level === 'INDIVIDUAL' && g.status !== 'DROPPED');
    const stats = [
        { icon: <Building2 size={17} />, tone: 't-violet', label: 'Company objectives', value: all.filter((g) => g.level === 'COMPANY').length },
        { icon: <LineChart size={17} />, tone: 't-blue', label: 'Average progress (personal goals)', value: `${ind.length ? Math.round(ind.reduce((s, g) => s + g.progress, 0) / ind.length) : 0}%` },
        { icon: <Flag size={17} />, tone: 't-red', label: 'At risk or behind', value: all.filter((g) => g.status === 'AT_RISK' || g.status === 'BEHIND').length },
        { icon: <CheckCircle2 size={17} />, tone: 't-green', label: 'Done', value: all.filter((g) => g.status === 'DONE').length },
    ];

    const remove = async (g) => {
        if (!window.confirm(`Delete the goal “${g.title}”?${kids(g.goal_id).length ? ' Goals linked under it stay, but are unlinked.' : ''}`)) return;
        try { await api(`/api/hr/performance/goals/${g.goal_id}`, { method: 'DELETE' }); toast.success('Goal deleted'); load(); } catch (e) { toast.error(e.message); }
    };

    const row = (g, depth) => {
        const [lvl, Icon, tone] = LEVEL[g.level];
        const children = kids(g.goal_id).filter(visible);
        const isOpen = open[g.goal_id] !== false;
        return (
            <div key={g.goal_id} className="pf-goal-wrap">
                <div className={`pf-goal d${depth}`} style={{ '--d': depth }}>
                    <button type="button" className="pf-caret" onClick={() => setOpen({ ...open, [g.goal_id]: !isOpen })} aria-label={isOpen ? 'Collapse' : 'Expand'} style={{ visibility: children.length ? 'visible' : 'hidden' }}>
                        {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </button>
                    <i className={`pf-lvl ${tone}`} title={lvl}><Icon size={15} /></i>
                    <div className="pf-goal-main">
                        <div className="pf-goal-title">{g.title}</div>
                        <div className="pf-goal-sub">
                            {g.level === 'INDIVIDUAL' ? idx.name(g.emp_id) : g.level === 'TEAM' ? g.team : 'Company'}
                            {g.weight ? ` · weight ${g.weight}%` : ''}
                            {g.due_date ? ` · due ${fmtDay(g.due_date)}` : ''}
                        </div>
                    </div>
                    <div className="pf-goal-prog">
                        <Progress value={g.progress} total={100} tone={g.status === 'BEHIND' ? 'warn' : g.progress >= 100 ? 'good' : ''} />
                        <span>{fmtVal(g, g.current_value)}{g.metric !== 'DONE' && <small> / {fmtVal(g, g.target_value)}</small>}</span>
                    </div>
                    <span className={`su-chip su-dot ${STATUS[g.status]?.[1]}`}>{STATUS[g.status]?.[0]}</span>
                    <div className="pf-goal-acts">
                        <button type="button" className="su-btn sm" onClick={() => setCheckin(g)}>Update</button>
                        <button type="button" className="su-icon-btn" title="Edit" aria-label="Edit goal" onClick={() => setEdit(g)}><Pencil size={14} /></button>
                        <button type="button" className="su-icon-btn danger" title="Delete" aria-label="Delete goal" onClick={() => remove(g)}><Trash2 size={14} /></button>
                    </div>
                </div>
                {isOpen && children.map((c) => row(c, depth + 1))}
            </div>
        );
    };

    return (
        <>
            <div className="su-stats">{stats.map((s) => <div key={s.label} className="su-stat"><i className={s.tone}>{s.icon}</i><span>{s.label}</span><b>{s.value}</b></div>)}</div>
            <div className="su-card">
                <div className="pf-toolbar">
                    <input type="search" className="pf-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search goal, team or person" aria-label="Search goals" />
                    <div className="su-seg">
                        {[['ALL', 'All'], ['ON_TRACK', 'On track'], ['AT_RISK', 'At risk'], ['BEHIND', 'Behind'], ['DONE', 'Done']].map(([k, l]) => (
                            <button key={k} type="button" className={status === k ? 'is-on' : ''} onClick={() => setStatus(k)}>{l}</button>
                        ))}
                    </div>
                    <span style={{ flex: 1 }} />
                    <button type="button" className="su-btn primary" onClick={() => setEdit({})}><Plus size={15} /> Add goal</button>
                </div>
                {goals === null ? <div className="su-card-body"><div className="su-skel" /></div> : company.length + loose.length === 0 ? (
                    <Empty icon={<Target size={28} />} title={all.length ? 'No goal matches' : 'No goals yet'}>{all.length ? 'Try another search or status.' : 'Start with 2–3 company objectives, then link team and personal goals to them.'}</Empty>
                ) : (
                    <div className="pf-tree">
                        {company.map((g) => row(g, 0))}
                        {loose.length > 0 && <div className="pf-tree-sep">Not linked to a company objective</div>}
                        {loose.map((g) => row(g, 0))}
                    </div>
                )}
            </div>
            {edit && <GoalEditor goal={edit} goals={all} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
            {checkin && <CheckinPanel goal={checkin} onClose={() => setCheckin(null)} onSaved={() => { setCheckin(null); load(); }} />}
        </>
    );
}

function GoalEditor({ goal, goals, onClose, onSaved }) {
    const isEdit = !!goal.goal_id;
    const [f, setF] = useState(() => ({
        level: goal.level || 'INDIVIDUAL', emp_id: goal.emp_id || '', team: goal.team || '', parent_goal_id: goal.parent_goal_id || '',
        title: goal.title || '', description: goal.description || '', metric: goal.metric || 'PERCENT',
        start_value: goal.start_value ?? 0, target_value: goal.target_value ?? 100, current_value: goal.current_value ?? 0,
        unit: goal.unit || '', weight: goal.weight ?? 20, due_date: goal.due_date || addDays(ymd(), 90), status: goal.status || 'ON_TRACK',
    }));
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const parents = goals.filter((g) => g.goal_id !== goal.goal_id && (f.level === 'TEAM' ? g.level === 'COMPANY' : g.level !== 'INDIVIDUAL'));
    const save = async () => {
        setErr(''); setBusy(true);
        const body = { ...f, emp_id: f.emp_id || null, parent_goal_id: f.parent_goal_id || null, weight: Number(f.weight) || 0 };
        if (f.metric === 'DONE') { body.start_value = 0; body.target_value = 1; }
        try {
            if (isEdit) await api(`/api/hr/performance/goals/${goal.goal_id}`, { method: 'PUT', body });
            else await api('/api/hr/performance/goals', { method: 'POST', body });
            toast.success('Goal saved'); onSaved();
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    };
    return (
        <Panel onClose={onClose} title={isEdit ? 'Edit goal' : 'Add goal'} sub="Measurable goals work best: a start, a target and a date."
            footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save goal'}</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                {!isEdit && (
                    <div className="su-field"><span>Goal for</span>
                        <div className="su-seg" style={{ alignSelf: 'flex-start' }}>
                            {Object.entries(LEVEL).map(([k, [l]]) => <button key={k} type="button" className={f.level === k ? 'is-on' : ''} onClick={() => set('level', k)}>{l}</button>)}
                        </div>
                    </div>
                )}
                {f.level === 'INDIVIDUAL' && !isEdit && <FieldBox label="Employee"><EmployeePicker value={f.emp_id} onChange={(v) => set('emp_id', v)} /></FieldBox>}
                {f.level === 'TEAM' && <Field label="Team"><input className="su-free" type="text" value={f.team} maxLength={100} onChange={(e) => set('team', e.target.value)} placeholder="e.g. Air Export" /></Field>}
                <Field label="Goal"><input className="su-free" type="text" value={f.title} maxLength={200} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Cut average clearance time to 18 hours" /></Field>
                {f.level !== 'COMPANY' && (
                    <Field label="Supports" hint="Link it to a bigger goal so everyone sees how work adds up.">
                        <select value={f.parent_goal_id} onChange={(e) => set('parent_goal_id', e.target.value)}>
                            <option value="">— Not linked —</option>
                            {parents.map((g) => <option key={g.goal_id} value={g.goal_id}>{LEVEL[g.level][0]}: {g.title}</option>)}
                        </select>
                    </Field>
                )}
                <div className="su-row">
                    <Field label="Measured as">
                        <select value={f.metric} onChange={(e) => set('metric', e.target.value)}>
                            <option value="PERCENT">Percentage</option><option value="NUMBER">Number</option><option value="CURRENCY">Amount (₹)</option><option value="DONE">Done / not done</option>
                        </select>
                    </Field>
                    {f.metric === 'NUMBER' && <Field label="Unit"><input className="su-free" type="text" value={f.unit} maxLength={20} onChange={(e) => set('unit', e.target.value)} placeholder="e.g. clients, h" /></Field>}
                </div>
                {f.metric !== 'DONE' && (
                    <div className="pf-row3">
                        <Field label="Start"><input type="number" value={f.start_value} onChange={(e) => set('start_value', e.target.value)} /></Field>
                        <Field label="Target"><input type="number" value={f.target_value} onChange={(e) => set('target_value', e.target.value)} /></Field>
                        <Field label="Now"><input type="number" value={f.current_value} onChange={(e) => set('current_value', e.target.value)} /></Field>
                    </div>
                )}
                <div className="su-row">
                    <Field label="Due date"><input type="date" value={f.due_date || ''} onChange={(e) => set('due_date', e.target.value)} /></Field>
                    {f.level === 'INDIVIDUAL' && <Field label="Weight (%)" hint="All of one person's goals add up to 100% or less."><input type="number" min={0} max={100} value={f.weight} onChange={(e) => set('weight', e.target.value)} /></Field>}
                </div>
                {isEdit && (
                    <Field label="Status">
                        <select value={f.status} onChange={(e) => set('status', e.target.value)}>{Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
                    </Field>
                )}
                <Field label="Notes"><textarea className="su-free" rows={2} value={f.description} maxLength={1000} onChange={(e) => set('description', e.target.value)} placeholder="How it will be measured, data source, etc." /></Field>
            </div>
        </Panel>
    );
}

function CheckinPanel({ goal, onClose, onSaved }) {
    const [value, setValue] = useState(goal.metric === 'DONE' ? Number(goal.current_value) >= 1 : goal.current_value);
    const [status, setStatus] = useState(goal.status === 'DROPPED' ? 'ON_TRACK' : goal.status);
    const [note, setNote] = useState('');
    const [hist, setHist] = useState(null);
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');
    useEffect(() => { api(`/api/hr/performance/goals/${goal.goal_id}/checkins`).then(setHist).catch(() => setHist([])); }, [goal.goal_id]);
    const save = async () => {
        setErr(''); setBusy(true);
        try { await api(`/api/hr/performance/goals/${goal.goal_id}/checkins`, { method: 'POST', body: { value: goal.metric === 'DONE' ? (value ? 1 : 0) : value, status, note } }); toast.success('Progress updated'); onSaved(); }
        catch (e) { setErr(e.message); } finally { setBusy(false); }
    };
    return (
        <Panel onClose={onClose} title="Update progress" sub={goal.title}
            footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save} disabled={busy}>Save update</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <div className="pf-ci-now">
                    <span>Now</span><b>{fmtVal(goal, goal.current_value)}</b>
                    {goal.metric !== 'DONE' && <><span>Target</span><b>{fmtVal(goal, goal.target_value)}</b></>}
                    <span>Progress</span><b>{goal.progress}%</b>
                </div>
                {goal.metric === 'DONE'
                    ? <label className="su-check"><input type="checkbox" checked={!!value} onChange={(e) => setValue(e.target.checked)} /> This goal is done</label>
                    : <Field label="New value"><input type="number" value={value} onChange={(e) => setValue(e.target.value)} autoFocus /></Field>}
                <div className="su-field"><span>How is it going?</span>
                    <div className="su-seg" style={{ alignSelf: 'flex-start', flexWrap: 'wrap' }}>
                        {['ON_TRACK', 'AT_RISK', 'BEHIND', 'DONE'].map((k) => <button key={k} type="button" className={status === k ? 'is-on' : ''} onClick={() => setStatus(k)}>{STATUS[k][0]}</button>)}
                    </div>
                </div>
                <Field label="Note"><textarea className="su-free" rows={3} value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} placeholder="What changed? Anything blocking?" /></Field>
                <div className="pf-hist">
                    <h4>Earlier updates</h4>
                    {hist === null ? <div className="su-skel" /> : hist.length === 0 ? <p className="jr-sub">No updates yet.</p> : (
                        <ul>{hist.map((h) => (
                            <li key={h.checkin_id}>
                                <div><b>{fmtVal(goal, h.value)}</b> <span className={`su-chip ${STATUS[h.status]?.[1] || 't-gray'}`}>{STATUS[h.status]?.[0] || h.status}</span> <small>{ago(h.created_at)}{h.by_name ? ` · ${h.by_name}` : ''}</small></div>
                                {h.note && <p>{h.note}</p>}
                            </li>
                        ))}</ul>
                    )}
                </div>
            </div>
        </Panel>
    );
}

// ═════════════════════════════════════════════════════════════════════════════
// Reviews
// ═════════════════════════════════════════════════════════════════════════════
function useCycles() {
    const [cycles, setCycles] = useState(null);
    const [cycleId, setCycleId] = useState(null);
    const load = useCallback(async () => {
        try { const c = await api('/api/hr/performance/cycles'); setCycles(c); setCycleId((id) => (id && c.some((x) => x.cycle_id === id) ? id : c[0]?.cycle_id || null)); }
        catch (e) { toast.error(e.message); setCycles([]); }
    }, []);
    useEffect(() => { load(); }, [load]);
    return { cycles, cycleId, setCycleId, reload: load, cycle: (cycles || []).find((c) => c.cycle_id === cycleId) };
}

function ReviewsView() {
    const idx = useEmployeeIndex();
    const { cycles, cycleId, setCycleId, reload, cycle } = useCycles();
    const [rows, setRows] = useState(null);
    const [openId, setOpenId] = useState(null);
    const [creating, setCreating] = useState(false);
    const [filter, setFilter] = useState('ALL');

    const loadRows = useCallback(async () => {
        if (!cycleId) { setRows([]); return; }
        try { setRows(await api(`/api/hr/performance/cycles/${cycleId}/reviews`)); } catch (e) { toast.error(e.message); setRows([]); }
    }, [cycleId]);
    useEffect(() => { setRows(null); loadRows(); }, [loadRows]);

    const setCycleStatus = async (status) => {
        if (status === 'CLOSED' && !window.confirm('Close this cycle? Nobody can submit reviews after that.')) return;
        try { await api(`/api/hr/performance/cycles/${cycleId}`, { method: 'PATCH', body: { status } }); toast.success(status === 'CLOSED' ? 'Cycle closed' : 'Cycle re-opened'); reload(); } catch (e) { toast.error(e.message); }
    };

    if (cycles === null) return <div className="su-card"><div className="su-card-body"><div className="su-skel" /></div></div>;

    const shown = (rows || []).filter((r) => filter === 'ALL' || r.status === filter);
    const steps = cycle ? [['NOT_STARTED', cycle.not_started], ['SELF_DONE', cycle.self_done], ['MANAGER_DONE', cycle.manager_done], ['FINALISED', cycle.finalised]] : [];

    return (
        <>
            <div className="pf-cycle-bar su-card">
                {cycles.length ? (
                    <>
                        <select value={cycleId || ''} onChange={(e) => setCycleId(Number(e.target.value))} aria-label="Review cycle" className="pf-cycle-select">
                            {cycles.map((c) => <option key={c.cycle_id} value={c.cycle_id}>{c.name}</option>)}
                        </select>
                        {cycle && (
                            <div className="pf-cycle-meta">
                                <span className={`su-chip su-dot ${cycle.status === 'ACTIVE' ? 't-green' : 't-gray'}`}>{cycle.status === 'ACTIVE' ? 'Active' : 'Closed'}</span>
                                <span>{fmtDayYear(cycle.period_start)} – {fmtDayYear(cycle.period_end)}</span>
                                {cycle.self_due && <span>Self reviews due <b>{fmtDay(cycle.self_due)}</b> ({relDay(cycle.self_due)})</span>}
                                {cycle.manager_due && <span>Manager reviews due <b>{fmtDay(cycle.manager_due)}</b></span>}
                            </div>
                        )}
                    </>
                ) : <span className="jr-sub">No review cycle yet.</span>}
                <span style={{ flex: 1 }} />
                {cycle && (cycle.status === 'ACTIVE'
                    ? <button type="button" className="su-btn" onClick={() => setCycleStatus('CLOSED')}><Square size={14} /> Close cycle</button>
                    : <button type="button" className="su-btn" onClick={() => setCycleStatus('ACTIVE')}><RotateCcw size={14} /> Re-open</button>)}
                <button type="button" className="su-btn primary" onClick={() => setCreating(true)}><Play size={14} /> New review cycle</button>
            </div>

            {cycle && (
                <div className="pf-steps">
                    {steps.map(([k, n]) => (
                        <button key={k} type="button" className={`pf-step${filter === k ? ' is-on' : ''}`} onClick={() => setFilter(filter === k ? 'ALL' : k)} aria-pressed={filter === k}>
                            <span>{R_STATUS[k][0]}</span><b>{n}</b>
                            <Progress value={n} total={cycle.total || 1} tone={k === 'FINALISED' ? 'good' : ''} />
                        </button>
                    ))}
                </div>
            )}

            {cycle && (
                <div className="su-card">
                    {rows === null ? <div className="su-card-body"><div className="su-skel" /></div> : shown.length === 0 ? <Empty icon={<Star size={28} />} title="No one here">Pick another step above.</Empty> : (
                        <div className="su-table-wrap">
                            <table className="su-table">
                                <thead><tr><th>Employee</th><th>Manager</th><th className="num">Self</th><th className="num">Manager</th><th className="num">Peers</th><th className="num">Goals</th><th className="num">Final</th><th className="num">Increment</th><th>Status</th></tr></thead>
                                <tbody>
                                    {shown.map((r) => (
                                        <tr key={r.review_id} className="click" tabIndex={0} onClick={() => setOpenId(r.review_id)} onKeyDown={(e) => { if (e.key === 'Enter') setOpenId(r.review_id); }}>
                                            <td><Who empId={r.emp_id} /></td>
                                            <td className="nowrap">{r.manager_emp_id ? idx.name(r.manager_emp_id) : <span className="jr-sub">—</span>}</td>
                                            <td className="num">{r.self_avg ?? <span className="jr-sub">—</span>}</td>
                                            <td className="num">{r.manager_avg ?? <span className="jr-sub">—</span>}</td>
                                            <td className="num">{r.peers_asked ? `${r.peers_done}/${r.peers_asked}` : <span className="jr-sub">—</span>}</td>
                                            <td className="num">{r.goal_score != null ? `${r.goal_score}%` : <span className="jr-sub">—</span>}</td>
                                            <td className="num">{r.final_rating != null ? <b className="pf-final">{r.final_rating}</b> : <span className="jr-sub">—</span>}</td>
                                            <td className="num">{r.increment_pct != null ? `${r.increment_pct}%` : <span className="jr-sub">—</span>}{r.promotion ? <span className="pf-promo" title="Promotion recommended">↑</span> : null}</td>
                                            <td><span className={`su-chip su-dot ${R_STATUS[r.status][1]}`}>{R_STATUS[r.status][0]}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {openId && <ReviewPanel id={openId} onClose={() => setOpenId(null)} onChanged={() => { loadRows(); reload(); }} />}
            {creating && <CycleCreator onClose={() => setCreating(false)} onCreated={(c) => { setCreating(false); reload().then(() => setCycleId(c.cycle_id)); }} />}
        </>
    );
}

function Stars({ value, onChange, label }) {
    return (
        <div className="pf-stars" role="radiogroup" aria-label={label}>
            {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={value === n} title={RATING[n]} className={value >= n ? 'on' : ''} onClick={() => onChange(n)} disabled={!onChange}>
                    <Star size={18} />
                </button>
            ))}
        </div>
    );
}

function ReviewPanel({ id, onClose, onChanged }) {
    const idx = useEmployeeIndex();
    const [r, setR] = useState(null);
    const [mgr, setMgr] = useState({ ratings: {}, comment: '' });
    const [fin, setFin] = useState(null);
    const [peer, setPeer] = useState('');
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');

    const take = (x) => {
        setR(x);
        setMgr({ ratings: x.manager_ratings || {}, comment: x.manager_comment || '' });
        setFin({ final_rating: x.final_rating ?? x.suggested_rating ?? '', potential: x.potential || 2, increment_pct: x.increment_pct ?? '', promotion: !!x.promotion, hr_note: x.hr_note || '' });
    };
    useEffect(() => { api(`/api/hr/performance/reviews/${id}`).then(take).catch((e) => { toast.error(e.message); onClose(); }); }, [id, onClose]);

    const act = async (fn, msg) => {
        setErr(''); setBusy(true);
        try { take(await fn()); if (msg) toast.success(msg); onChanged(); return true; } catch (e) { setErr(e.message); return false; } finally { setBusy(false); }
    };
    if (!r) return <Panel wide title="Loading…" onClose={onClose}><div className="su-skel" /></Panel>;

    const emp = idx.get(r.emp_id);
    const finalised = r.status === 'FINALISED';
    const open = r.cycle.status === 'ACTIVE' && !finalised;
    const peerDone = r.feedback.filter((f) => f.status === 'SUBMITTED');
    const peerAvgFor = (cid) => { const v = peerDone.map((f) => Number(f.ratings?.[cid])).filter(Boolean); return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null; };
    const shownRating = finalised ? r.final_rating : r.suggested_rating;

    return (
        <Panel wide onClose={onClose} title={`${emp?.name || idx.name(r.emp_id)} — ${r.cycle.name}`}
            sub={`${[emp?.role, emp?.dept].filter((x) => x && x !== '-').join(' · ')}${r.manager_emp_id ? ` · Manager: ${idx.name(r.manager_emp_id)}` : ''}`}
            icon={<Avatar name={emp?.name || ''} src={emp?.photo} empKey={r.emp_id} size={40} />}
            footer={<>
                <span className={`su-chip su-dot ${R_STATUS[r.status][1]}`}>{R_STATUS[r.status][0]}</span>
                <span className="su-spacer" />
                {finalised && <button type="button" className="su-btn" disabled={busy} onClick={() => act(() => api(`/api/hr/performance/reviews/${r.review_id}/reopen`, { method: 'PUT' }), 'Review re-opened')}><RotateCcw size={14} /> Re-open</button>}
                <button type="button" className="su-btn" onClick={onClose}>Close</button>
            </>}>
            {err && <div className="su-err" role="alert" style={{ marginBottom: 12 }}>{err}</div>}

            <div className="pf-scores">
                <div><span>Self</span><b>{r.self_avg ?? '—'}</b></div>
                <div><span>Manager</span><b>{r.manager_avg ?? '—'}</b></div>
                <div><span>Peers</span><b>{r.peer_avg ?? '—'}</b><small>{peerDone.length}/{r.feedback.length} answered</small></div>
                <div><span>Goals</span><b>{r.goal_score != null ? `${r.goal_score}%` : '—'}</b></div>
                <div className="pf-score-hl"><span>{finalised ? 'Final rating' : 'Suggested'}</span><b>{shownRating ?? '—'}</b><small>{RATING[Math.round(shownRating)] || ''}</small></div>
            </div>

            <section className="pf-sec">
                <h3>Competencies</h3>
                <table className="pf-comp">
                    <thead><tr><th>Competency</th><th>Self</th><th>Peers</th><th>Manager</th></tr></thead>
                    <tbody>
                        {r.competencies.map((c) => (
                            <tr key={c.id}>
                                <td><b>{c.name}</b>{c.description ? <small>{c.description}</small> : null}</td>
                                <td>{r.self_ratings?.[c.id] ? <span className="pf-pill">{r.self_ratings[c.id]}</span> : <span className="jr-sub">—</span>}</td>
                                <td>{peerAvgFor(c.id) ? <span className="pf-pill soft">{peerAvgFor(c.id)}</span> : <span className="jr-sub">—</span>}</td>
                                <td>{open ? <Stars label={`Manager rating for ${c.name}`} value={Number(mgr.ratings[c.id]) || 0} onChange={(n) => setMgr({ ...mgr, ratings: { ...mgr.ratings, [c.id]: n } })} />
                                    : r.manager_ratings?.[c.id] ? <span className="pf-pill">{r.manager_ratings[c.id]}</span> : <span className="jr-sub">—</span>}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            <section className="pf-sec pf-comments">
                <div><h4>Employee says</h4><p>{r.self_comment || <span className="jr-sub">{r.self_ratings ? 'No comment.' : 'Self review not done yet.'}</span>}</p></div>
                <div>
                    <h4>Manager says</h4>
                    {open ? (
                        <>
                            <textarea className="su-free pf-mgr-text" rows={3} maxLength={4000} value={mgr.comment} onChange={(e) => setMgr({ ...mgr, comment: e.target.value })} placeholder="Strengths, what to improve, support needed" aria-label="Manager comment" />
                            <button type="button" className="su-btn primary sm" disabled={busy} onClick={() => act(() => api(`/api/hr/performance/reviews/${r.review_id}/manager`, { method: 'PUT', body: mgr }), 'Manager review saved')}>Save manager review</button>
                        </>
                    ) : <p>{r.manager_comment || <span className="jr-sub">—</span>}</p>}
                </div>
            </section>

            <section className="pf-sec">
                <h3>Goals <small>{r.goals.length ? `weighted score ${r.goal_score}%` : ''}</small></h3>
                {r.goals.length === 0 ? <p className="jr-sub">No personal goals for this employee.</p> : (
                    <ul className="pf-rgoals">
                        {r.goals.map((g) => (
                            <li key={g.goal_id}><span>{g.title}{g.weight ? <small> · {g.weight}%</small> : null}</span><Progress value={g.progress} total={100} /><b>{g.progress}%</b></li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="pf-sec">
                <h3>360° feedback</h3>
                {r.feedback.length === 0 && <p className="jr-sub">No colleagues asked yet.</p>}
                <ul className="pf-fb">
                    {r.feedback.map((f) => {
                        const vals = Object.values(f.ratings || {});
                        return (
                            <li key={f.feedback_id}>
                                <Who empId={f.reviewer_emp_id} sub={f.status === 'SUBMITTED' ? `Average ${(vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length)).toFixed(1)}` : 'Waiting for an answer'} size={30} />
                                {f.status === 'SUBMITTED' && (
                                    <div className="pf-fb-text">
                                        {f.strengths && <p><b>Strengths:</b> {f.strengths}</p>}
                                        {f.improve && <p><b>Could improve:</b> {f.improve}</p>}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
                {open && (
                    <div className="pf-ask">
                        <EmployeePicker value={peer} onChange={setPeer} exclude={[r.emp_id, ...r.feedback.map((f) => f.reviewer_emp_id)]} placeholder="Ask a colleague for feedback" />
                        <button type="button" className="su-btn" disabled={!peer || busy}
                            onClick={async () => { if (await act(() => api(`/api/hr/performance/reviews/${r.review_id}/peers`, { method: 'POST', body: { emp_ids: [peer] } }), 'Feedback requested')) setPeer(''); }}>
                            <MessageSquarePlus size={14} /> Ask
                        </button>
                    </div>
                )}
            </section>

            <section className="pf-sec pf-final-sec">
                <h3>Final decision</h3>
                {finalised ? (
                    <div className="pf-final-view">
                        <div><span>Rating</span><b>{r.final_rating} · {RATING[Math.round(r.final_rating)]}</b></div>
                        <div><span>Potential</span><b>{POT[r.potential] || '—'}</b></div>
                        <div><span>Increment</span><b>{r.increment_pct != null ? `${r.increment_pct}%` : '—'}</b></div>
                        <div><span>Promotion</span><b>{r.promotion ? 'Recommended' : 'No'}</b></div>
                        {r.hr_note && <p>{r.hr_note}</p>}
                    </div>
                ) : r.cycle.status !== 'ACTIVE' ? <p className="jr-sub">The cycle is closed.</p> : (
                    <div className="su-form">
                        <div className="pf-row4">
                            <Field label="Final rating (1–5)" hint={r.suggested_rating ? `Suggested ${r.suggested_rating}` : ''}><input type="number" min={1} max={5} step={0.1} value={fin.final_rating} onChange={(e) => setFin({ ...fin, final_rating: e.target.value })} /></Field>
                            <Field label="Potential">
                                <select value={fin.potential} onChange={(e) => setFin({ ...fin, potential: Number(e.target.value) })}>{Object.entries(POT).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                            </Field>
                            <Field label="Increment (%)"><input type="number" min={0} max={100} step={0.5} value={fin.increment_pct} onChange={(e) => setFin({ ...fin, increment_pct: e.target.value })} /></Field>
                            <div className="su-field"><span>Promotion</span><label className="su-check" style={{ minHeight: 38 }}><input type="checkbox" checked={fin.promotion} onChange={(e) => setFin({ ...fin, promotion: e.target.checked })} /> Recommend</label></div>
                        </div>
                        <Field label="Note for the file"><input className="su-free" type="text" value={fin.hr_note} maxLength={2000} onChange={(e) => setFin({ ...fin, hr_note: e.target.value })} placeholder="Optional" /></Field>
                        <div><button type="button" className="su-btn primary" disabled={busy} onClick={() => act(() => api(`/api/hr/performance/reviews/${r.review_id}/finalise`, { method: 'PUT', body: fin }), 'Review finalised')}><CheckCircle2 size={15} /> Finalise review</button></div>
                    </div>
                )}
            </section>
        </Panel>
    );
}

function CycleCreator({ onClose, onCreated }) {
    const { employees } = useEmployeeIndex();
    const active = employees.filter((e) => e.status !== 'Inactive');
    const now = new Date();
    const fyStart = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    const [f, setF] = useState({
        name: `Annual review ${fyStart}-${String(fyStart + 1).slice(2)}`, period_start: `${fyStart}-04-01`, period_end: `${fyStart + 1}-03-31`,
        self_due: addDays(ymd(), 10), manager_due: addDays(ymd(), 21), goal_weight: 50,
    });
    const [comps, setComps] = useState(['Job knowledge', 'Quality of work', 'Ownership', 'Teamwork', 'Customer focus'].map((n) => ({ name: n, description: '' })));
    const [picked, setPicked] = useState(() => new Set(active.map((e) => Number(e.empId))));
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = async () => {
        setErr(''); setBusy(true);
        try {
            const c = await api('/api/hr/performance/cycles', { method: 'POST', body: {
                ...f, competencies: comps.filter((c) => c.name.trim()),
                employees: active.filter((e) => picked.has(Number(e.empId))).map((e) => ({ emp_id: e.empId, manager_emp_id: e.reporting_to || null })),
            } });
            toast.success(`Review cycle started for ${c.total} people`); onCreated(c);
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    };
    return (
        <Panel wide onClose={onClose} title="New review cycle" sub="Each person writes a self review, then their manager reviews; HR finalises."
            footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save} disabled={busy}><Play size={14} /> Start cycle</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <Field label="Name"><input className="su-free" type="text" value={f.name} maxLength={120} onChange={(e) => set('name', e.target.value)} /></Field>
                <div className="pf-row4">
                    <Field label="Period from"><input type="date" value={f.period_start} onChange={(e) => set('period_start', e.target.value)} /></Field>
                    <Field label="Period to"><input type="date" value={f.period_end} onChange={(e) => set('period_end', e.target.value)} /></Field>
                    <Field label="Self review due"><input type="date" value={f.self_due} onChange={(e) => set('self_due', e.target.value)} /></Field>
                    <Field label="Manager review due"><input type="date" value={f.manager_due} onChange={(e) => set('manager_due', e.target.value)} /></Field>
                </div>
                <Field label={`Goals count for ${f.goal_weight}% of the suggested rating`} hint="The rest comes from competency ratings.">
                    <input type="range" min={0} max={100} step={10} value={f.goal_weight} onChange={(e) => set('goal_weight', Number(e.target.value))} />
                </Field>
                <div className="su-field"><span>Competencies</span>
                    {comps.map((c, i) => (
                        <div key={i} className="eg-opt">
                            <input className="su-free" type="text" value={c.name} maxLength={80} aria-label={`Competency ${i + 1}`} onChange={(e) => setComps(comps.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                            <button type="button" className="su-icon-btn danger" aria-label="Remove" disabled={comps.length === 1} onClick={() => setComps(comps.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
                        </div>
                    ))}
                    {comps.length < 10 && <button type="button" className="su-btn sm ghost jr-tpl-add" onClick={() => setComps([...comps, { name: '', description: '' }])}><Plus size={14} /> Add competency</button>}
                </div>
                <div className="su-field">
                    <span>People in this cycle ({picked.size} of {active.length})</span>
                    <div className="pf-people">
                        <label className="su-check"><input type="checkbox" checked={picked.size === active.length} onChange={(e) => setPicked(new Set(e.target.checked ? active.map((x) => Number(x.empId)) : []))} /> Everyone</label>
                        {active.map((e) => (
                            <label key={e.empId} className="su-check pf-person">
                                <input type="checkbox" checked={picked.has(Number(e.empId))} onChange={(ev) => { const n = new Set(picked); if (ev.target.checked) n.add(Number(e.empId)); else n.delete(Number(e.empId)); setPicked(n); }} />
                                <Who emp={e} sub={e.reporting_to ? `Manager: ${employees.find((x) => Number(x.empId) === Number(e.reporting_to))?.name || '—'}` : 'No manager set'} size={26} />
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        </Panel>
    );
}

// ═════════════════════════════════════════════════════════════════════════════
// 9-box & rating distribution
// ═════════════════════════════════════════════════════════════════════════════
const BOX = {
    '3-3': ['Star', 'Promote, stretch roles'], '3-2': ['High performer', 'Reward, grow'], '3-1': ['Solid expert', 'Retain, recognise'],
    '2-3': ['High potential', 'Develop fast'], '2-2': ['Core player', 'Keep engaged'], '2-1': ['Effective', 'Maintain'],
    '1-3': ['Rough diamond', 'Coach closely'], '1-2': ['Inconsistent', 'Clear plan'], '1-1': ['Under-performer', 'Improve or move'],
};
function GridView() {
    const { cycles, cycleId, setCycleId } = useCycles();
    const [rows, setRows] = useState(null);
    const [openId, setOpenId] = useState(null);
    const loadRows = useCallback(() => {
        if (!cycleId) { setRows([]); return; }
        api(`/api/hr/performance/cycles/${cycleId}/reviews`).then(setRows).catch((e) => { toast.error(e.message); setRows([]); });
    }, [cycleId]);
    useEffect(() => { setRows(null); loadRows(); }, [loadRows]);
    const done = (rows || []).filter((r) => r.status === 'FINALISED' && r.final_rating != null);
    const dist = [1, 2, 3, 4, 5].map((n) => done.filter((r) => Math.min(5, Math.max(1, Math.round(r.final_rating))) === n).length);
    const ideal = [10, 20, 40, 20, 10];
    const maxPct = Math.max(40, ...dist.map((d) => (done.length ? (d / done.length) * 100 : 0)));

    if (cycles === null) return <div className="su-skel" />;
    if (!cycles.length) return <div className="su-card"><Empty icon={<Grid3x3 size={28} />} title="No review cycle yet">Start a review cycle under Reviews first.</Empty></div>;
    return (
        <>
            <div className="pf-cycle-bar su-card">
                <select value={cycleId || ''} onChange={(e) => setCycleId(Number(e.target.value))} aria-label="Review cycle" className="pf-cycle-select">
                    {cycles.map((c) => <option key={c.cycle_id} value={c.cycle_id}>{c.name}</option>)}
                </select>
                <span className="jr-sub">{done.length} finalised review{done.length === 1 ? '' : 's'} shown. Others appear once HR finalises them.</span>
            </div>
            <div className="pf-grid-wrap">
                <section className="su-card pf-9">
                    <div className="su-card-head"><h3>9-box talent grid</h3></div>
                    <div className="pf-9-body">
                        <div className="pf-9-y"><span>Potential →</span></div>
                        <div className="pf-9-grid">
                            {[3, 2, 1].map((pot) => [1, 2, 3].map((perf) => {
                                const k = `${perf}-${pot}`;
                                const people = done.filter((r) => band(r.final_rating) === perf && r.potential === pot);
                                return (
                                    <div key={k} className={`pf-box b${perf}${pot}`}>
                                        <div className="pf-box-head"><b>{BOX[k][0]}</b><small>{BOX[k][1]}</small></div>
                                        <div className="pf-box-people">
                                            {people.map((r) => <button key={r.review_id} type="button" className="pf-box-p" onClick={() => setOpenId(r.review_id)}><Who empId={r.emp_id} sub={`Rating ${r.final_rating}`} size={24} /></button>)}
                                        </div>
                                    </div>
                                );
                            }))}
                        </div>
                        <div />
                        <div className="pf-9-x"><span>Low</span><span>Performance →</span><span>High</span></div>
                    </div>
                </section>
                <section className="su-card pf-dist">
                    <div className="su-card-head"><h3>Rating distribution</h3><p className="su-spacer" /><p>vs. guideline</p></div>
                    <div className="su-card-body">
                        <div className="pf-bars">
                            {dist.map((d, i) => {
                                const pct = done.length ? Math.round((d / done.length) * 100) : 0;
                                return (
                                    <div key={i} className="pf-bar-col">
                                        <div className="pf-bar-area">
                                            <i className="ideal" style={{ bottom: `${(ideal[i] / maxPct) * 100}%` }} title={`Guideline ${ideal[i]}%`} />
                                            <i className="real" style={{ height: `${(pct / maxPct) * 100}%` }} />
                                        </div>
                                        <b>{pct}%</b>
                                        <small>{i + 1} · {RATING[i + 1].split(' ')[0]}</small>
                                    </div>
                                );
                            })}
                        </div>
                        <p className="jr-sub" style={{ marginTop: 10 }}>Bars: share of people at each final rating. Dashes: a common 10-20-40-20-10 guideline — a sense check, not a quota.</p>
                    </div>
                </section>
            </div>
            {openId && <ReviewPanel id={openId} onClose={() => setOpenId(null)} onChanged={loadRows} />}
        </>
    );
}
