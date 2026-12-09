// Timesheets — approvals queue, a weekly grid (HR can review or fill for anyone),
// and projects with hours against budget.
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, ChevronLeft, ChevronRight, Clock3, FolderKanban, Inbox, Pencil, Plus, Send, Trash2, X } from 'lucide-react';
import { api, addDays, ago, fmtDay, ymd } from '../../../services/suite.api';
import { EmployeePicker, useEmployeeIndex } from '../suite';
import { Empty, Field, Panel, Progress, Who } from './parts/legacySuite';
import '../timesheets.css';

const mondayOf = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return ymd(x); };
const W_STATUS = { DRAFT: ['Draft', 't-gray'], SUBMITTED: ['Waiting for approval', 't-orange'], APPROVED: ['Approved', 't-green'], REJECTED: ['Sent back', 't-red'] };
const h = (n) => `${Math.round(Number(n || 0) * 100) / 100}h`;

export default function TimesheetsTab() {
    const [view, setView] = useState('approvals');
    const [projects, setProjects] = useState([]);
    const [openWeek, setOpenWeek] = useState(null);   // { emp_id, week }
    const loadProjects = useCallback(() => api('/api/hr/timesheets/projects').then(setProjects).catch((e) => toast.error(e.message)), []);
    useEffect(() => { loadProjects(); }, [loadProjects]);
    return (
        <div className="su ts">
            <div className="su-head">
                <div className="su-seg" role="tablist" aria-label="Timesheets">
                    <button type="button" role="tab" aria-selected={view === 'approvals'} className={view === 'approvals' ? 'is-on' : ''} onClick={() => setView('approvals')}><Inbox size={15} /> Approvals</button>
                    <button type="button" role="tab" aria-selected={view === 'week'} className={view === 'week' ? 'is-on' : ''} onClick={() => setView('week')}><Clock3 size={15} /> Weekly timesheet</button>
                    <button type="button" role="tab" aria-selected={view === 'projects'} className={view === 'projects' ? 'is-on' : ''} onClick={() => setView('projects')}><FolderKanban size={15} /> Projects &amp; hours</button>
                </div>
            </div>
            {view === 'approvals' && <Approvals projects={projects} onOpen={(w) => { setOpenWeek(w); setView('week'); }} />}
            {view === 'week' && <WeekView projects={projects} start={openWeek} />}
            {view === 'projects' && <ProjectsView projects={projects} reload={loadProjects} />}
        </div>
    );
}

// ── Approvals ───────────────────────────────────────────────────────────────
function Approvals({ projects, onOpen }) {
    const [status, setStatus] = useState('SUBMITTED');
    const [rows, setRows] = useState(null);
    const [reject, setReject] = useState(null);
    const load = useCallback(async () => { try { setRows(await api('/api/hr/timesheets/approvals', { query: { status } })); } catch (e) { toast.error(e.message); setRows([]); } }, [status]);
    useEffect(() => { setRows(null); load(); }, [load]);
    const decide = async (w, decision, comment) => {
        try { await api(`/api/hr/timesheets/approvals/${w.week_id}`, { method: 'POST', body: { decision, comment } }); toast.success(decision === 'APPROVED' ? 'Approved' : 'Sent back'); setReject(null); load(); }
        catch (e) { toast.error(e.message); }
    };
    const pname = (id) => projects.find((p) => p.project_id === Number(id));
    return (
        <div className="su-card">
            <div className="pf-toolbar">
                <div className="su-seg">{[['SUBMITTED', 'Waiting'], ['APPROVED', 'Approved'], ['REJECTED', 'Sent back'], ['ALL', 'All']].map(([k, l]) => <button key={k} type="button" className={status === k ? 'is-on' : ''} onClick={() => setStatus(k)}>{l}</button>)}</div>
            </div>
            {rows === null ? <div className="su-card-body"><div className="su-skel" /></div> : rows.length === 0 ? <Empty icon={<Inbox size={28} />} title={status === 'SUBMITTED' ? 'Nothing waiting' : 'Nothing here'}>Submitted timesheets show up here for approval.</Empty> : (
                <div className="su-table-wrap">
                    <table className="su-table">
                        <thead><tr><th>Employee</th><th>Week</th><th className="num">Hours</th><th className="num">Billable</th><th>Split</th><th>Status</th><th /></tr></thead>
                        <tbody>
                            {rows.map((w) => {
                                const total = Number(w.total_hours || 0);
                                return (
                                    <tr key={w.week_id}>
                                        <td><Who empId={w.emp_id} /></td>
                                        <td className="nowrap">{fmtDay(w.week_start)} – {fmtDay(addDays(w.week_start, 6))}<div className="jr-sub">{w.submitted_at ? `submitted ${ago(w.submitted_at)}` : ''}</div></td>
                                        <td className={`num${total > 48 ? ' lr-bad' : ''}`}>{h(total)}</td>
                                        <td className="num">{total ? `${Math.round((w.billable_hours / total) * 100)}%` : '—'}</td>
                                        <td style={{ minWidth: 180 }}>
                                            <div className="ts-split" title={Object.entries(w.by_project).map(([pid, hrs]) => `${pname(pid)?.name || 'Project'}: ${h(hrs)}`).join('\n')}>
                                                {Object.entries(w.by_project).map(([pid, hrs]) => <i key={pid} style={{ flex: hrs, background: pname(pid)?.color || '#98a2b3' }} />)}
                                            </div>
                                        </td>
                                        <td><span className={`su-chip ${W_STATUS[w.status][1]}`}>{W_STATUS[w.status][0]}</span>{w.comment ? <div className="jr-sub" style={{ maxWidth: 220 }}>{w.comment}</div> : null}</td>
                                        <td className="nowrap" style={{ textAlign: 'right' }}>
                                            <button type="button" className="su-btn sm ghost" onClick={() => onOpen({ emp_id: w.emp_id, week: w.week_start })}>Open</button>
                                            {w.status === 'SUBMITTED' && <>
                                                <button type="button" className="su-btn sm" onClick={() => setReject(w)}><X size={13} /> Send back</button>
                                                <button type="button" className="su-btn sm primary" onClick={() => decide(w, 'APPROVED')}><Check size={13} /> Approve</button>
                                            </>}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
            {reject && <RejectBox w={reject} onClose={() => setReject(null)} onSend={(c) => decide(reject, 'REJECTED', c)} />}
        </div>
    );
}
function RejectBox({ w, onClose, onSend }) {
    const [c, setC] = useState('');
    return (
        <Panel variant="center" onClose={onClose} title="Send the timesheet back" sub={`Week of ${fmtDay(w.week_start)}`}
            footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn danger" disabled={c.trim().length < 5} onClick={() => onSend(c.trim())}>Send back</button></>}>
            <Field label="What needs fixing?"><textarea className="su-free" rows={3} value={c} maxLength={500} onChange={(e) => setC(e.target.value)} autoFocus /></Field>
        </Panel>
    );
}

// ── Weekly grid ─────────────────────────────────────────────────────────────
function WeekView({ projects, start }) {
    const { employees } = useEmployeeIndex();
    const [empId, setEmpId] = useState(start?.emp_id || Number(employees[0]?.empId) || '');
    const [week, setWeek] = useState(start?.week || mondayOf());
    const [data, setData] = useState(null);
    const [rows, setRows] = useState([]);
    const [dirty, setDirty] = useState(false);
    const [busy, setBusy] = useState(false);
    const active = projects.filter((p) => p.status === 'ACTIVE');

    const load = useCallback(async () => {
        if (!empId) return;
        try { const d = await api('/api/hr/timesheets/week', { query: { emp_id: empId, week } }); setData(d); setRows(d.rows.length ? d.rows : [{ project_id: '', task: '', billable: true, hours: [0, 0, 0, 0, 0, 0, 0] }]); setDirty(false); }
        catch (e) { toast.error(e.message); }
    }, [empId, week]);
    useEffect(() => { setData(null); load(); }, [load]);

    const go = (n) => { if (dirty && !window.confirm('Leave without saving?')) return; setWeek(addDays(week, n * 7)); };
    const setCell = (i, d, v) => { setRows((r) => r.map((x, j) => (j === i ? { ...x, hours: x.hours.map((y, k) => (k === d ? v : y)) } : x))); setDirty(true); };
    const setRow = (i, k, v) => { setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x))); setDirty(true); };
    const dayTotals = [0, 1, 2, 3, 4, 5, 6].map((d) => rows.reduce((s, r) => s + Number(r.hours[d] || 0), 0));
    const total = dayTotals.reduce((a, b) => a + b, 0);
    const locked = data && (data.status === 'APPROVED');

    const save = async (submit) => {
        if (rows.some((r) => !r.project_id && r.hours.some((x) => Number(x) > 0))) { toast.error('Choose a project for every row that has hours.'); return; }
        if (submit && total <= 0) { toast.error('Log some hours before submitting.'); return; }
        setBusy(true);
        try {
            await api('/api/hr/timesheets/week', { method: 'PUT', body: { emp_id: empId, week, rows: rows.filter((r) => r.project_id && r.hours.some((x) => Number(x) > 0)).map((r) => ({ ...r, hours: r.hours.map(Number) })) } });
            if (submit) await api('/api/hr/timesheets/week/submit', { method: 'POST', body: { emp_id: empId, week } });
            toast.success(submit ? 'Submitted for approval' : 'Saved'); load();
        } catch (e) { toast.error(e.message); } finally { setBusy(false); }
    };
    const days = data?.days || Array.from({ length: 7 }, (_, i) => addDays(week, i));

    return (
        <>
            <div className="su-card ts-bar">
                <div className="ts-who"><EmployeePicker value={empId} onChange={(v) => { if (dirty && !window.confirm('Leave without saving?')) return; setEmpId(v); }} /></div>
                <div className="att-datenav">
                    <button type="button" onClick={() => go(-1)} aria-label="Previous week"><ChevronLeft size={16} /></button>
                    <span>{fmtDay(days[0])} – {fmtDay(days[6], { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <button type="button" onClick={() => go(1)} aria-label="Next week"><ChevronRight size={16} /></button>
                </div>
                {data && <span className={`su-chip ${W_STATUS[data.status][1]}`}>{W_STATUS[data.status][0]}</span>}
                <span style={{ flex: 1 }} />
                <b className="ts-total">{h(total)}</b>
            </div>
            {data?.status === 'REJECTED' && data.comment && <div className="su-err">Sent back by {data.decided_by || 'HR'}: {data.comment}</div>}
            {!empId ? <div className="su-card"><Empty icon={<Clock3 size={28} />} title="Choose an employee">Pick someone to see or fill their week.</Empty></div> : !data ? <div className="su-skel" /> : (
                <div className="su-card">
                    <div className="su-table-wrap">
                        <table className="ts-grid">
                            <thead>
                                <tr>
                                    <th className="ts-proj">Project</th><th className="ts-task">Task</th>
                                    {days.map((d) => { const dt = new Date(d); return <th key={d} className={`ts-day${dt.getDay() === 0 || dt.getDay() === 6 ? ' we' : ''}${d === ymd() ? ' today' : ''}`}><span>{dt.toLocaleDateString('en-IN', { weekday: 'short' })}</span><b>{dt.getDate()}</b></th>; })}
                                    <th className="ts-sum">Total</th><th />
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r, i) => {
                                    const p = projects.find((x) => x.project_id === Number(r.project_id));
                                    return (
                                        <tr key={i}>
                                            <td className="ts-proj">
                                                <select value={r.project_id} onChange={(e) => setRow(i, 'project_id', Number(e.target.value))} disabled={locked} aria-label="Project" style={p ? { borderLeft: `3px solid ${p.color || '#98a2b3'}` } : undefined}>
                                                    <option value="">Choose project…</option>
                                                    {active.map((x) => <option key={x.project_id} value={x.project_id}>{x.code ? `${x.code} — ` : ''}{x.name}</option>)}
                                                </select>
                                                {p?.billable && <label className="ts-bill"><input type="checkbox" checked={r.billable !== false} disabled={locked} onChange={(e) => setRow(i, 'billable', e.target.checked)} /> Billable</label>}
                                            </td>
                                            <td className="ts-task"><input className="su-free" type="text" value={r.task || ''} maxLength={200} placeholder="What you worked on" disabled={locked} onChange={(e) => setRow(i, 'task', e.target.value)} aria-label="Task" /></td>
                                            {r.hours.map((v, d) => (
                                                <td key={d} className="ts-day">
                                                    <input type="number" min={0} max={24} step={0.25} value={v || ''} placeholder="0" disabled={locked} aria-label={`Hours on ${days[d]}`}
                                                        onChange={(e) => setCell(i, d, e.target.value === '' ? 0 : e.target.value)} />
                                                </td>
                                            ))}
                                            <td className="ts-sum">{h(r.hours.reduce((a, b) => a + Number(b || 0), 0))}</td>
                                            <td>{!locked && <button type="button" className="su-icon-btn danger" aria-label="Remove row" onClick={() => { setRows(rows.filter((_, j) => j !== i)); setDirty(true); }}><Trash2 size={14} /></button>}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td className="ts-proj">{!locked && <button type="button" className="su-btn sm ghost jr-tpl-add" onClick={() => setRows([...rows, { project_id: '', task: '', billable: true, hours: [0, 0, 0, 0, 0, 0, 0] }])}><Plus size={14} /> Add row</button>}</td>
                                    <td className="ts-task jr-sub">Day total</td>
                                    {dayTotals.map((t, d) => <td key={d} className={`ts-day ts-dt${t > 12 ? ' hi' : ''}`}>{t ? h(t) : '—'}</td>)}
                                    <td className="ts-sum"><b>{h(total)}</b></td><td />
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                    {!locked && (
                        <div className="ts-foot">
                            <span className="jr-sub">{dirty ? 'Unsaved changes' : 'All changes saved'}{total > 48 ? ' · more than 48 hours this week — check overtime rules' : ''}</span>
                            <span style={{ flex: 1 }} />
                            <button type="button" className="su-btn" onClick={() => save(false)} disabled={busy}>Save draft</button>
                            <button type="button" className="su-btn primary" onClick={() => save(true)} disabled={busy || data.status === 'SUBMITTED'}><Send size={14} /> {data.status === 'SUBMITTED' ? 'Submitted' : 'Submit week'}</button>
                        </div>
                    )}
                </div>
            )}
        </>
    );
}

// ── Projects ────────────────────────────────────────────────────────────────
function ProjectsView({ projects, reload }) {
    const [edit, setEdit] = useState(null);
    const [sum, setSum] = useState(null);
    const now = new Date();
    const [month, setMonth] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
    useEffect(() => {
        const [y, m] = month.split('-').map(Number);
        const last = new Date(y, m, 0).getDate();
        api('/api/hr/timesheets/summary', { query: { from: `${month}-01`, to: `${month}-${String(last).padStart(2, '0')}` } }).then(setSum).catch((e) => toast.error(e.message));
    }, [month, projects]);
    const maxP = useMemo(() => Math.max(1, ...Object.values(sum?.by_project || {})), [sum]);
    return (
        <>
            <div className="su-stats">
                <div className="su-stat"><i className="t-blue"><Clock3 size={17} /></i><span>Hours logged this month</span><b>{h(sum?.total)}</b></div>
                <div className="su-stat"><i className="t-green"><Check size={17} /></i><span>Billable</span><b>{sum?.total ? `${Math.round((sum.billable / sum.total) * 100)}%` : '—'}<small>{h(sum?.billable)}</small></b></div>
                <div className="su-stat"><i className="t-violet"><FolderKanban size={17} /></i><span>Active projects</span><b>{projects.filter((p) => p.status === 'ACTIVE').length}</b></div>
                <div className="su-stat"><span>Month</span><input type="month" className="ts-month" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Month" /></div>
            </div>
            <div className="ts-two">
                <section className="su-card">
                    <div className="su-card-head"><h3>Projects</h3><span style={{ flex: 1 }} /><button type="button" className="su-btn sm primary" onClick={() => setEdit({})}><Plus size={14} /> Project</button></div>
                    <table className="su-table">
                        <thead><tr><th>Project</th><th className="num">This month</th><th>All time vs budget</th><th /></tr></thead>
                        <tbody>
                            {projects.map((p) => (
                                <tr key={p.project_id} style={p.status === 'CLOSED' ? { opacity: .55 } : undefined}>
                                    <td><div className="ts-pname"><i style={{ background: p.color || '#98a2b3' }} /><span><b>{p.name}</b><small>{[p.code, p.client, p.billable ? 'Billable' : 'Non-billable', p.status === 'CLOSED' ? 'Closed' : null].filter(Boolean).join(' · ')}</small></span></div></td>
                                    <td className="num">{h(sum?.by_project?.[p.project_id])}<div className="ts-mini"><i style={{ width: `${((sum?.by_project?.[p.project_id] || 0) / maxP) * 100}%`, background: p.color || '#98a2b3' }} /></div></td>
                                    <td style={{ minWidth: 160 }}>{p.budget_hours ? <><Progress value={p.hours_logged} total={p.budget_hours} tone={p.hours_logged > p.budget_hours ? 'warn' : ''} /><div className={`jr-sub${p.hours_logged > p.budget_hours ? ' bad' : ''}`}>{h(p.hours_logged)} of {h(p.budget_hours)}</div></> : <span className="jr-sub">{h(p.hours_logged)} · no budget</span>}</td>
                                    <td><button type="button" className="su-icon-btn" aria-label="Edit project" onClick={() => setEdit(p)}><Pencil size={14} /></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
                <section className="su-card">
                    <div className="su-card-head"><h3>People this month</h3></div>
                    {!sum?.by_person?.length ? <div className="su-empty">No hours logged this month.</div> : (
                        <ul className="ts-people">
                            {sum.by_person.map((p) => (
                                <li key={p.emp_id}><Who empId={p.emp_id} size={28} /><span className="ts-ph"><b>{h(p.hours)}</b><small>{p.hours ? `${Math.round((p.billable / p.hours) * 100)}% billable` : ''}</small></span></li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
            {edit && <ProjectEditor p={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
        </>
    );
}

function ProjectEditor({ p, onClose, onSaved }) {
    const isEdit = !!p.project_id;
    const [f, setF] = useState({ name: p.name || '', code: p.code || '', client: p.client || '', billable: p.billable !== false, budget_hours: p.budget_hours ?? '', status: p.status || 'ACTIVE', color: p.color || '#2563eb' });
    const [err, setErr] = useState('');
    const save = async () => { setErr(''); try { if (isEdit) await api(`/api/hr/timesheets/projects/${p.project_id}`, { method: 'PUT', body: f }); else await api('/api/hr/timesheets/projects', { method: 'POST', body: f }); toast.success('Project saved'); onSaved(); } catch (e) { setErr(e.message); } };
    return (
        <Panel variant="center" onClose={onClose} title={isEdit ? 'Edit project' : 'New project'}
            footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save}>Save</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <Field label="Name"><input className="su-free" type="text" value={f.name} maxLength={120} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus /></Field>
                <div className="pf-row3">
                    <Field label="Code"><input type="text" value={f.code} maxLength={20} onChange={(e) => setF({ ...f, code: e.target.value })} /></Field>
                    <Field label="Client"><input className="su-free" type="text" value={f.client} maxLength={120} onChange={(e) => setF({ ...f, client: e.target.value })} /></Field>
                    <Field label="Budget (hours)"><input type="number" min={0} value={f.budget_hours} onChange={(e) => setF({ ...f, budget_hours: e.target.value })} /></Field>
                </div>
                <div className="pf-row3">
                    <div className="su-field"><span>Billing</span><label className="su-check" style={{ minHeight: 38 }}><input type="checkbox" checked={f.billable} onChange={(e) => setF({ ...f, billable: e.target.checked })} /> Billable to the client</label></div>
                    <Field label="Colour"><input type="color" value={f.color} onChange={(e) => setF({ ...f, color: e.target.value })} style={{ padding: 2, height: 38 }} /></Field>
                    {isEdit && <Field label="Status"><select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="ACTIVE">Active</option><option value="CLOSED">Closed</option></select></Field>}
                </div>
            </div>
        </Panel>
    );
}

