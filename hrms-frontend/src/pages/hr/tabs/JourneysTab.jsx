// Onboarding & exit checklists.
// Onboarding / Exit lists each person's checklist with progress and the next task;
// clicking a row opens the checklist (grouped by phase) to tick tasks, add tasks,
// change the date or buddy. Templates holds the reusable task lists.
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
    AlarmClock, CalendarClock, Check, CheckCircle2, ClipboardList, DoorOpen, LayoutTemplate, ListChecks,
    Pencil, Plus, Trash2, UserPlus,
} from 'lucide-react';
import { api, addDays, daysBetween, fmtDay, fmtDayYear, relDay, ymd } from '../../../services/suite.api';
import { Empty, EmployeePicker, Field, FieldBox, Panel, Progress, Who, useEmployeeIndex } from '../suite';
import '../journeys.css';

const OWNERS = ['HR', 'IT', 'ADMIN', 'MANAGER', 'EMPLOYEE', 'FINANCE'];
const OWNER_LABEL = { HR: 'HR', IT: 'IT', ADMIN: 'Admin', MANAGER: 'Manager', EMPLOYEE: 'Employee', FINANCE: 'Finance' };
const OWNER_TONE = { HR: 't-blue', IT: 't-violet', ADMIN: 't-teal', MANAGER: 't-orange', EMPLOYEE: 't-green', FINANCE: 't-pink' };
const KIND_WORD = { ONBOARDING: 'onboarding', EXIT: 'exit' };

/** Which phase a task falls in, from its due date relative to the joining / last day. */
function phaseOf(kind, start, due) {
    const n = due ? daysBetween(start, due) : 0;
    if (kind === 'EXIT') {
        if (n < -7) return [0, 'Notice period'];
        if (n < 0) return [1, 'Last week'];
        if (n === 0) return [2, 'Last day'];
        return [3, 'After exit'];
    }
    if (n < 0) return [0, 'Before day 1'];
    if (n === 0) return [1, 'Day 1'];
    if (n <= 7) return [2, 'First week'];
    if (n <= 30) return [3, 'First month'];
    return [4, 'Later'];
}

const empYmd = (e) => {
    const d = e?.doj ? new Date(e.doj) : null;
    return d && !isNaN(d) ? ymd(d) : '';
};

export default function JourneysTab() {
    const [view, setView] = useState('ONBOARDING');           // ONBOARDING | EXIT | TEMPLATES
    const [status, setStatus] = useState('ACTIVE');
    const [rows, setRows] = useState(null);
    const [templates, setTemplates] = useState([]);
    const [openId, setOpenId] = useState(null);
    const [starting, setStarting] = useState(null);            // kind being started
    const [editTpl, setEditTpl] = useState(null);              // template or {} for new
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        try {
            const [j, t] = await Promise.all([api('/api/hr/journeys'), api('/api/hr/journeys/templates')]);
            setRows(j); setTemplates(t); setError('');
        } catch (e) { setError(e.message); setRows([]); }
    }, []);
    useEffect(() => { load(); }, [load]);

    const kindRows = useMemo(() => (rows || []).filter((r) => r.kind === view), [rows, view]);
    const shown = useMemo(() => kindRows.filter((r) => status === 'ALL' || r.status === status), [kindRows, status]);
    const count = (k) => (rows || []).filter((r) => r.kind === k && r.status === 'ACTIVE').length;

    const today = ymd();
    const active = kindRows.filter((r) => r.status === 'ACTIVE');
    const stats = view === 'EXIT'
        ? [
            { icon: <DoorOpen size={18} />, tone: 't-orange', label: 'Exits in progress', value: active.length },
            { icon: <CalendarClock size={18} />, tone: 't-blue', label: 'Leaving in 30 days', value: active.filter((r) => r.start_date >= today && daysBetween(today, r.start_date) <= 30).length },
            { icon: <AlarmClock size={18} />, tone: 't-red', label: 'Overdue tasks', value: active.reduce((s, r) => s + r.overdue, 0) },
            { icon: <CheckCircle2 size={18} />, tone: 't-green', label: 'Completed', value: kindRows.filter((r) => r.status === 'DONE').length },
        ]
        : [
            { icon: <UserPlus size={18} />, tone: 't-blue', label: 'Onboarding in progress', value: active.length },
            { icon: <CalendarClock size={18} />, tone: 't-violet', label: 'Joining in next 7 days', value: active.filter((r) => r.start_date >= today && daysBetween(today, r.start_date) <= 7).length },
            { icon: <AlarmClock size={18} />, tone: 't-red', label: 'Overdue tasks', value: active.reduce((s, r) => s + r.overdue, 0) },
            { icon: <CheckCircle2 size={18} />, tone: 't-green', label: 'Completed', value: kindRows.filter((r) => r.status === 'DONE').length },
        ];

    return (
        <div className="su jr">
            <div className="su-head">
                <div className="su-seg" role="tablist" aria-label="Checklists">
                    <button type="button" role="tab" aria-selected={view === 'ONBOARDING'} className={view === 'ONBOARDING' ? 'is-on' : ''} onClick={() => setView('ONBOARDING')}>
                        <UserPlus size={15} /> Onboarding <span className="su-n">{count('ONBOARDING')}</span>
                    </button>
                    <button type="button" role="tab" aria-selected={view === 'EXIT'} className={view === 'EXIT' ? 'is-on' : ''} onClick={() => setView('EXIT')}>
                        <DoorOpen size={15} /> Exit <span className="su-n">{count('EXIT')}</span>
                    </button>
                    <button type="button" role="tab" aria-selected={view === 'TEMPLATES'} className={view === 'TEMPLATES' ? 'is-on' : ''} onClick={() => setView('TEMPLATES')}>
                        <LayoutTemplate size={15} /> Templates
                    </button>
                </div>
                <span className="su-spacer" />
                {view !== 'TEMPLATES' ? (
                    <>
                        <div className="su-seg" aria-label="Status">
                            {[['ACTIVE', 'In progress'], ['DONE', 'Completed'], ['ALL', 'All']].map(([k, l]) => (
                                <button key={k} type="button" className={status === k ? 'is-on' : ''} onClick={() => setStatus(k)}>{l}</button>
                            ))}
                        </div>
                        <button type="button" className="su-btn primary" onClick={() => setStarting(view)}>
                            <Plus size={16} /> {view === 'EXIT' ? 'Start exit' : 'Start onboarding'}
                        </button>
                    </>
                ) : (
                    <button type="button" className="su-btn primary" onClick={() => setEditTpl({ kind: 'ONBOARDING', name: '', tasks: [], is_active: true })}>
                        <Plus size={16} /> New template
                    </button>
                )}
            </div>

            {error && <div className="su-err">{error}</div>}

            {view === 'TEMPLATES' ? (
                <TemplatesView templates={templates} onEdit={setEditTpl} onChanged={load} />
            ) : (
                <>
                    <div className="su-stats">
                        {stats.map((s) => (
                            <div key={s.label} className="su-stat"><i className={s.tone}>{s.icon}</i><span>{s.label}</span><b>{s.value}</b></div>
                        ))}
                    </div>
                    <div className="su-card">
                        {rows === null ? (
                            <div className="su-card-body" style={{ display: 'grid', gap: 12 }}>{[1, 2, 3].map((i) => <div key={i} className="su-skel" />)}</div>
                        ) : shown.length === 0 ? (
                            <Empty icon={<ClipboardList size={28} />} title={status === 'ACTIVE' ? `No ${KIND_WORD[view]} in progress` : 'Nothing here'}>
                                {view === 'EXIT' ? 'When someone resigns, start an exit checklist so nothing is missed.' : 'Start a checklist for a new joiner — IT, admin and HR tasks are created for you.'}
                            </Empty>
                        ) : (
                            <div className="su-table-wrap">
                                <table className="su-table">
                                    <thead>
                                        <tr>
                                            <th>Employee</th>
                                            <th>{view === 'EXIT' ? 'Last working day' : 'Joining date'}</th>
                                            <th style={{ width: 200 }}>Progress</th>
                                            <th>Next task</th>
                                            {view === 'ONBOARDING' && <th>Buddy</th>}
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {shown.map((r) => (
                                            <JourneyRow key={r.journey_id} r={r} onOpen={() => setOpenId(r.journey_id)} />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}

            {openId && <JourneyPanel id={openId} onClose={() => setOpenId(null)} onChanged={load} />}
            {starting && (
                <StartDialog kind={starting} templates={templates.filter((t) => t.kind === starting && t.is_active)} rows={rows || []}
                    onClose={() => setStarting(null)}
                    onStarted={(j) => { setStarting(null); load(); setOpenId(j.journey_id); }} />
            )}
            {editTpl && <TemplateEditor tpl={editTpl} onClose={() => setEditTpl(null)} onSaved={() => { setEditTpl(null); load(); }} />}
        </div>
    );
}

function JourneyRow({ r, onOpen }) {
    const idx = useEmployeeIndex();
    const today = ymd();
    const pct = r.total ? Math.round((r.done / r.total) * 100) : 0;
    const overdueNext = r.next_task?.due_date && r.next_task.due_date < today;
    return (
        <tr className="click" onClick={onOpen} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') onOpen(); }}>
            <td><Who empId={r.emp_id} /></td>
            <td className="nowrap">
                <div className="jr-date">{fmtDayYear(r.start_date)}</div>
                <div className="jr-sub">{relDay(r.start_date)}</div>
            </td>
            <td>
                <div className="jr-prog"><Progress value={r.done} total={r.total} /><span>{r.done}/{r.total}</span></div>
                <div className="jr-sub">{pct}% done</div>
            </td>
            <td>
                {r.next_task ? (
                    <div className="jr-next">
                        <span className="jr-next-title">{r.next_task.title}</span>
                        <span className={`jr-sub${overdueNext ? ' bad' : ''}`}>
                            {OWNER_LABEL[r.next_task.owner_role] || r.next_task.owner_role} · {overdueNext ? `overdue since ${fmtDay(r.next_task.due_date)}` : `due ${fmtDay(r.next_task.due_date)}`}
                        </span>
                    </div>
                ) : <span className="jr-sub">All tasks done</span>}
            </td>
            {r.kind === 'ONBOARDING' && <td>{r.buddy_emp_id ? <span className="jr-buddy">{idx.name(r.buddy_emp_id)}</span> : <span className="jr-sub">—</span>}</td>}
            <td className="nowrap">
                {r.status === 'DONE' ? <span className="su-chip su-dot t-green">Completed</span>
                    : r.overdue > 0 ? <span className="su-chip su-dot t-red">{r.overdue} overdue</span>
                        : <span className="su-chip su-dot t-blue">On track</span>}
            </td>
        </tr>
    );
}

// ── Checklist panel ─────────────────────────────────────────────────────────
function JourneyPanel({ id, onClose, onChanged }) {
    const idx = useEmployeeIndex();
    const [j, setJ] = useState(null);
    const [busy, setBusy] = useState(null);
    const [adding, setAdding] = useState({ title: '', owner_role: 'HR', due_date: '' });
    const [editDate, setEditDate] = useState(false);
    const [noteFor, setNoteFor] = useState(null);

    const load = useCallback(async () => {
        try { setJ(await api(`/api/hr/journeys/${id}`)); } catch (e) { toast.error(e.message); onClose(); }
    }, [id, onClose]);
    useEffect(() => { load(); }, [load]);

    if (!j) return <Panel title="Loading…" onClose={onClose} wide><div style={{ display: 'grid', gap: 12 }}>{[1, 2, 3, 4].map((i) => <div key={i} className="su-skel" />)}</div></Panel>;

    const emp = idx.get(j.emp_id);
    const today = ymd();
    const groups = new Map();
    [...j.tasks].sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)) || a.task_id - b.task_id).forEach((t) => {
        const [order, label] = phaseOf(j.kind, j.start_date, t.due_date);
        if (!groups.has(order)) groups.set(order, { label, items: [] });
        groups.get(order).items.push(t);
    });

    const toggle = async (t) => {
        setBusy(t.task_id);
        // optimistic tick
        setJ((x) => ({ ...x, tasks: x.tasks.map((y) => (y.task_id === t.task_id ? { ...y, done: !t.done } : y)) }));
        try {
            const out = await api(`/api/hr/journeys/tasks/${t.task_id}`, { method: 'PATCH', body: { done: !t.done } });
            if (out.journey_status === 'DONE' && j.status !== 'DONE') toast.success(`All tasks done — ${KIND_WORD[j.kind]} completed`);
            await load(); onChanged();
        } catch (e) { toast.error(e.message); load(); } finally { setBusy(null); }
    };
    const removeTask = async (t) => {
        if (!window.confirm(`Remove the task “${t.title}”?`)) return;
        try { await api(`/api/hr/journeys/tasks/${t.task_id}`, { method: 'DELETE' }); await load(); onChanged(); } catch (e) { toast.error(e.message); }
    };
    const saveNote = async (t, note) => {
        try { await api(`/api/hr/journeys/tasks/${t.task_id}`, { method: 'PATCH', body: { note } }); setNoteFor(null); await load(); } catch (e) { toast.error(e.message); }
    };
    const addTask = async (e) => {
        e.preventDefault();
        if (!adding.title.trim()) { toast.error('Write what needs to be done.'); return; }
        try {
            await api(`/api/hr/journeys/${j.journey_id}/tasks`, { method: 'POST', body: { ...adding, due_date: adding.due_date || j.start_date } });
            setAdding({ title: '', owner_role: adding.owner_role, due_date: '' });
            await load(); onChanged();
        } catch (err) { toast.error(err.message); }
    };
    const patch = async (body, msg) => {
        try { await api(`/api/hr/journeys/${j.journey_id}`, { method: 'PATCH', body }); if (msg) toast.success(msg); await load(); onChanged(); } catch (e) { toast.error(e.message); }
    };
    const remove = async () => {
        if (!window.confirm(`Delete this ${KIND_WORD[j.kind]} checklist and all its tasks?`)) return;
        try { await api(`/api/hr/journeys/${j.journey_id}`, { method: 'DELETE' }); toast.success('Checklist deleted'); onChanged(); onClose(); } catch (e) { toast.error(e.message); }
    };

    const pct = j.total ? Math.round((j.done / j.total) * 100) : 0;
    const dateLabel = j.kind === 'EXIT' ? 'Last working day' : 'Joining date';

    return (
        <Panel wide onClose={onClose}
            icon={<span className={`jr-kind ${j.kind === 'EXIT' ? 't-orange' : 't-blue'}`}>{j.kind === 'EXIT' ? <DoorOpen size={18} /> : <UserPlus size={18} />}</span>}
            title={`${j.kind === 'EXIT' ? 'Exit' : 'Onboarding'} — ${emp?.name || idx.name(j.emp_id)}`}
            sub={[emp?.role, emp?.dept].filter((x) => x && x !== '-').join(' · ')}
            footer={<>
                <button type="button" className="su-btn danger" onClick={remove}><Trash2 size={15} /> Delete checklist</button>
                <span className="su-spacer" />
                <button type="button" className="su-btn" onClick={onClose}>Close</button>
            </>}>
            <div className="jr-summary">
                <div className="jr-sum-item">
                    <span>{dateLabel}</span>
                    {editDate ? (
                        <input type="date" defaultValue={j.start_date} autoFocus className="jr-date-input"
                            onBlur={(e) => { setEditDate(false); if (e.target.value && e.target.value !== j.start_date) patch({ start_date: e.target.value }, 'Date changed — open tasks moved with it'); }}
                            onKeyDown={(e) => { if (e.key === 'Escape') setEditDate(false); if (e.key === 'Enter') e.currentTarget.blur(); }} />
                    ) : (
                        <button type="button" className="jr-sum-val" onClick={() => setEditDate(true)} title="Change date">
                            {fmtDayYear(j.start_date)} <small>{relDay(j.start_date)}</small> <Pencil size={12} />
                        </button>
                    )}
                </div>
                <div className="jr-sum-item">
                    <span>Progress</span>
                    <div className="jr-prog big"><Progress value={j.done} total={j.total} /><b>{pct}%</b><small>{j.done} of {j.total} tasks</small></div>
                </div>
                {j.kind === 'ONBOARDING' && (
                    <div className="jr-sum-item jr-sum-buddy">
                        <span>Buddy</span>
                        <EmployeePicker value={j.buddy_emp_id || ''} exclude={[j.emp_id]} placeholder="Choose a buddy"
                            onChange={(v) => patch({ buddy_emp_id: v || null }, v ? 'Buddy assigned' : 'Buddy removed')} />
                    </div>
                )}
            </div>
            {j.notes ? <p className="jr-notes">{j.notes}</p> : null}

            {[...groups.entries()].sort((a, b) => a[0] - b[0]).map(([order, g]) => {
                const done = g.items.filter((t) => t.done).length;
                return (
                    <section key={order} className="jr-phase">
                        <h3>{g.label} <small>{done}/{g.items.length}</small></h3>
                        <ul>
                            {g.items.map((t) => {
                                const overdue = !t.done && t.due_date && t.due_date < today;
                                return (
                                    <li key={t.task_id} className={`jr-task${t.done ? ' is-done' : ''}${overdue ? ' is-late' : ''}`}>
                                        <button type="button" className="jr-tick" onClick={() => toggle(t)} disabled={busy === t.task_id}
                                            role="checkbox" aria-checked={t.done} aria-label={t.done ? `Mark “${t.title}” as not done` : `Mark “${t.title}” as done`}>
                                            {t.done ? <Check size={13} strokeWidth={3} /> : null}
                                        </button>
                                        <div className="jr-task-main">
                                            <span className="jr-task-title">{t.title}</span>
                                            <span className="jr-task-meta">
                                                <span className={`su-chip ${OWNER_TONE[t.owner_role] || 't-gray'}`}>{OWNER_LABEL[t.owner_role] || t.owner_role}</span>
                                                {t.category ? <span className="jr-cat">{t.category}</span> : null}
                                                <span className={`jr-due${overdue ? ' bad' : ''}`}>
                                                    {t.done ? 'Done' : overdue ? `Overdue · ${fmtDay(t.due_date)}` : `Due ${fmtDay(t.due_date)}`}
                                                </span>
                                            </span>
                                            {noteFor === t.task_id ? (
                                                <NoteEditor initial={t.note || ''} onCancel={() => setNoteFor(null)} onSave={(v) => saveNote(t, v)} />
                                            ) : t.note ? <button type="button" className="jr-note" onClick={() => setNoteFor(t.task_id)}>{t.note}</button> : null}
                                        </div>
                                        <div className="jr-task-acts">
                                            {noteFor !== t.task_id && !t.note && (
                                                <button type="button" className="su-icon-btn" title="Add a note" aria-label="Add a note" onClick={() => setNoteFor(t.task_id)}><Pencil size={14} /></button>
                                            )}
                                            <button type="button" className="su-icon-btn danger" title="Remove task" aria-label="Remove task" onClick={() => removeTask(t)}><Trash2 size={14} /></button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                );
            })}

            <form className="jr-add" onSubmit={addTask}>
                <input className="su-free" type="text" value={adding.title} placeholder="Add a task…" aria-label="New task"
                    onChange={(e) => setAdding({ ...adding, title: e.target.value })} />
                <select value={adding.owner_role} onChange={(e) => setAdding({ ...adding, owner_role: e.target.value })} aria-label="Owner">
                    {OWNERS.map((o) => <option key={o} value={o}>{OWNER_LABEL[o]}</option>)}
                </select>
                <input type="date" value={adding.due_date || j.start_date} onChange={(e) => setAdding({ ...adding, due_date: e.target.value })} aria-label="Due date" />
                <button type="submit" className="su-btn primary"><Plus size={15} /> Add</button>
            </form>
        </Panel>
    );
}

function NoteEditor({ initial, onSave, onCancel }) {
    const [v, setV] = useState(initial);
    return (
        <div className="jr-note-edit">
            <input className="su-free" type="text" value={v} autoFocus maxLength={500} placeholder="Note (e.g. laptop serial, who handled it)"
                onChange={(e) => setV(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') onSave(v.trim()); if (e.key === 'Escape') onCancel(); }} />
            <button type="button" className="su-btn sm primary" onClick={() => onSave(v.trim())}>Save</button>
            <button type="button" className="su-btn sm ghost" onClick={onCancel}>Cancel</button>
        </div>
    );
}

// ── Start dialog ────────────────────────────────────────────────────────────
function StartDialog({ kind, templates, rows, onClose, onStarted }) {
    const idx = useEmployeeIndex();
    const [empId, setEmpId] = useState('');
    const [templateId, setTemplateId] = useState(templates[0]?.template_id || '');
    const [date, setDate] = useState(kind === 'EXIT' ? addDays(ymd(), 30) : '');
    const [buddy, setBuddy] = useState('');
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState('');

    const busyIds = rows.filter((r) => r.kind === kind && r.status === 'ACTIVE').map((r) => r.emp_id);
    const tpl = templates.find((t) => String(t.template_id) === String(templateId));
    const preview = tpl && date ? [...(tpl.tasks || [])].sort((a, b) => a.days - b.days) : [];

    const choose = (v) => {
        setEmpId(v);
        if (kind === 'ONBOARDING' && v) { const d = empYmd(idx.get(v)); if (d) setDate(d); }
    };
    const submit = async () => {
        setErr('');
        if (!empId) return setErr('Choose an employee.');
        if (!templateId) return setErr('Choose a template.');
        if (!date) return setErr(kind === 'EXIT' ? 'Enter the last working day.' : 'Enter the joining date.');
        setSaving(true);
        try {
            const j = await api('/api/hr/journeys', { method: 'POST', body: { kind, emp_id: empId, template_id: Number(templateId), start_date: date, buddy_emp_id: buddy || null, notes: notes.trim() || null } });
            toast.success(`${kind === 'EXIT' ? 'Exit' : 'Onboarding'} checklist started — ${j.total} tasks`);
            onStarted(j);
        } catch (e) { setErr(e.message); } finally { setSaving(false); }
    };

    return (
        <Panel variant="center" onClose={onClose}
            title={kind === 'EXIT' ? 'Start exit checklist' : 'Start onboarding'}
            sub={kind === 'EXIT' ? 'Hand-over, asset return, access removal and settlement — with owners and dates.' : 'IT, admin, HR and manager tasks for the new joiner — with owners and dates.'}
            footer={<>
                <button type="button" className="su-btn" onClick={onClose}>Cancel</button>
                <button type="button" className="su-btn primary" onClick={submit} disabled={saving}>{saving ? 'Starting…' : 'Start checklist'}</button>
            </>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <FieldBox label="Employee">
                    <EmployeePicker value={empId} onChange={choose} exclude={busyIds} autoFocus />
                </FieldBox>
                <div className="su-row">
                    <Field label="Template">
                        <select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                            {templates.length === 0 && <option value="">No active template</option>}
                            {templates.map((t) => <option key={t.template_id} value={t.template_id}>{t.name} ({(t.tasks || []).length} tasks)</option>)}
                        </select>
                    </Field>
                    <Field label={kind === 'EXIT' ? 'Last working day' : 'Joining date'}>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    </Field>
                </div>
                {kind === 'ONBOARDING' && (
                    <FieldBox label="Buddy" hint="A colleague who helps the new joiner settle in. Optional.">
                        <EmployeePicker value={buddy} onChange={setBuddy} exclude={empId ? [empId] : []} placeholder="Choose a buddy" />
                    </FieldBox>
                )}
                <Field label="Notes">
                    <textarea className="su-free" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000}
                        placeholder={kind === 'EXIT' ? 'Reason for leaving, notice period, anything to remember' : 'Anything the team should know'} />
                </Field>
                {preview.length > 0 && (
                    <div className="jr-preview">
                        <h4><ListChecks size={15} /> {preview.length} tasks will be created</h4>
                        <ul>
                            {preview.slice(0, 6).map((t, i) => (
                                <li key={i}><span>{t.title}</span><small>{OWNER_LABEL[t.owner] || t.owner} · {fmtDay(addDays(date, t.days))}</small></li>
                            ))}
                            {preview.length > 6 && <li className="more">+ {preview.length - 6} more</li>}
                        </ul>
                    </div>
                )}
            </div>
        </Panel>
    );
}

// ── Templates ───────────────────────────────────────────────────────────────
function TemplatesView({ templates, onEdit, onChanged }) {
    const toggle = async (t) => {
        try { await api(`/api/hr/journeys/templates/${t.template_id}`, { method: 'PUT', body: { is_active: !t.is_active } }); onChanged(); } catch (e) { toast.error(e.message); }
    };
    if (!templates.length) return <div className="su-card"><Empty icon={<LayoutTemplate size={28} />} title="No templates yet">Create a template with the tasks you repeat for every joiner or leaver.</Empty></div>;
    return (
        <div className="su-grid3">
            {templates.map((t) => {
                const owners = [...new Set((t.tasks || []).map((x) => x.owner))];
                return (
                    <div key={t.template_id} className={`su-card jr-tpl${t.is_active ? '' : ' is-off'}`}>
                        <div className="su-card-body">
                            <div className="jr-tpl-top">
                                <span className={`jr-kind ${t.kind === 'EXIT' ? 't-orange' : 't-blue'}`}>{t.kind === 'EXIT' ? <DoorOpen size={17} /> : <UserPlus size={17} />}</span>
                                <div>
                                    <h3>{t.name}</h3>
                                    <p>{t.kind === 'EXIT' ? 'Exit' : 'Onboarding'} · {(t.tasks || []).length} tasks</p>
                                </div>
                            </div>
                            <div className="jr-tpl-owners">
                                {owners.map((o) => <span key={o} className={`su-chip ${OWNER_TONE[o] || 't-gray'}`}>{OWNER_LABEL[o] || o}</span>)}
                            </div>
                            <div className="jr-tpl-acts">
                                <label className="su-check"><input type="checkbox" checked={!!t.is_active} onChange={() => toggle(t)} /> Active</label>
                                <span className="su-spacer" />
                                <button type="button" className="su-btn sm" onClick={() => onEdit(t)}><Pencil size={14} /> Edit tasks</button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function TemplateEditor({ tpl, onClose, onSaved }) {
    const isNew = !tpl.template_id;
    const [name, setName] = useState(tpl.name || '');
    const [kind, setKind] = useState(tpl.kind || 'ONBOARDING');
    const [tasks, setTasks] = useState(() => (tpl.tasks || []).map((t, i) => ({ ...t, key: i })));
    const [err, setErr] = useState('');
    const [saving, setSaving] = useState(false);
    const nextKey = () => Math.max(0, ...tasks.map((t) => t.key)) + 1;

    const set = (key, k, v) => setTasks((list) => list.map((t) => (t.key === key ? { ...t, [k]: v } : t)));
    const save = async () => {
        setErr('');
        if (!name.trim()) return setErr('Give the template a name.');
        const clean = tasks.filter((t) => String(t.title || '').trim()).map(({ key, ...t }) => ({ ...t, days: Number(t.days) || 0 }));
        if (!clean.length) return setErr('Add at least one task.');
        setSaving(true);
        try {
            if (isNew) await api('/api/hr/journeys/templates', { method: 'POST', body: { name: name.trim(), kind, tasks: clean } });
            else await api(`/api/hr/journeys/templates/${tpl.template_id}`, { method: 'PUT', body: { name: name.trim(), tasks: clean } });
            toast.success('Template saved'); onSaved();
        } catch (e) { setErr(e.message); } finally { setSaving(false); }
    };
    const remove = async () => {
        if (!window.confirm(`Delete the template “${tpl.name}”? Checklists already started are not affected.`)) return;
        try { await api(`/api/hr/journeys/templates/${tpl.template_id}`, { method: 'DELETE' }); toast.success('Template deleted'); onSaved(); } catch (e) { setErr(e.message); }
    };
    const dayWord = kind === 'EXIT' ? 'last day' : 'joining';

    return (
        <Panel wide onClose={onClose} title={isNew ? 'New checklist template' : 'Edit template'}
            sub={`Days are counted from the ${dayWord} date: −7 means a week before, 0 the same day, 30 a month after.`}
            footer={<>
                {!isNew && <button type="button" className="su-btn danger" onClick={remove}><Trash2 size={15} /> Delete</button>}
                <span className="su-spacer" />
                <button type="button" className="su-btn" onClick={onClose}>Cancel</button>
                <button type="button" className="su-btn primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save template'}</button>
            </>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <div className="su-row">
                    <Field label="Template name"><input className="su-free" type="text" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder="e.g. Field staff onboarding" /></Field>
                    <Field label="Type">
                        <select value={kind} onChange={(e) => setKind(e.target.value)} disabled={!isNew}>
                            <option value="ONBOARDING">Onboarding</option>
                            <option value="EXIT">Exit</option>
                        </select>
                    </Field>
                </div>
                <div className="jr-tpl-table">
                    <div className="jr-tpl-row head"><span>Task</span><span>Owner</span><span>Day</span><span>Group</span><span /></div>
                    {tasks.map((t) => (
                        <div key={t.key} className="jr-tpl-row">
                            <input className="su-free" type="text" value={t.title} maxLength={200} placeholder="What needs to be done" aria-label="Task" onChange={(e) => set(t.key, 'title', e.target.value)} />
                            <select value={t.owner || 'HR'} aria-label="Owner" onChange={(e) => set(t.key, 'owner', e.target.value)}>
                                {OWNERS.map((o) => <option key={o} value={o}>{OWNER_LABEL[o]}</option>)}
                            </select>
                            <input type="number" value={t.days ?? 0} min={-365} max={365} aria-label="Day" onChange={(e) => set(t.key, 'days', e.target.value)} />
                            <input className="su-free" type="text" value={t.category || ''} maxLength={40} placeholder="e.g. IT" aria-label="Group" onChange={(e) => set(t.key, 'category', e.target.value)} />
                            <button type="button" className="su-icon-btn danger" aria-label="Remove task" onClick={() => setTasks((l) => l.filter((x) => x.key !== t.key))}><Trash2 size={14} /></button>
                        </div>
                    ))}
                    <button type="button" className="su-btn sm ghost jr-tpl-add" onClick={() => setTasks((l) => [...l, { key: nextKey(), title: '', owner: 'HR', days: 0, category: '' }])}>
                        <Plus size={14} /> Add task
                    </button>
                </div>
            </div>
        </Panel>
    );
}

