// Checklist panel of one onboarding / exit: summary, tasks grouped by phase, add a task.
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { Chip, Skeleton } from '@/components/ui';
import { cn } from '@/lib/utils';
import { api, fmtDay, fmtDayYear, relDay, ymd } from '../../../../services/suite.api';
import { EmployeePicker, Panel, Progress, useEmployeeIndex } from '../../suite';
import { FONT_INHERIT, POP_FOCUS, PopButton, PopIconButton, Spacer } from '../parts/suiteUi';
import { KIND_WORD, KindIcon, OWNERS, OWNER_LABEL, OWNER_TONE, boxClass, phaseOf } from './journeyKit';

/** One box of the summary strip at the top of the panel. */
const SumItem = ({ label, className, children }) => (
    <div className={cn('tw:flex tw:flex-col tw:gap-[6px] tw:py-[10px] tw:px-[12px] tw:border tw:border-solid tw:border-line tw:rounded-[12px] tw:bg-[#fcfcfd] tw:min-w-0', className)}>
        <span className="tw:text-[12px] tw:text-mute">{label}</span>
        {children}
    </div>
);

export default function JourneyPanel({ id, onClose, onChanged }) {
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

    if (!j) return <Panel title="Loading…" onClose={onClose} wide><div className="tw:grid tw:gap-[12px]">{[1, 2, 3, 4].map((i) => <Skeleton key={i} />)}</div></Panel>;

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
    const addBox = boxClass('tw:h-[38px]', 'tw:rounded-[10px]', 'tw:px-[10px]');

    return (
        <Panel wide onClose={onClose}
            icon={<KindIcon kind={j.kind} />}
            title={`${j.kind === 'EXIT' ? 'Exit' : 'Onboarding'} — ${emp?.name || idx.name(j.emp_id)}`}
            sub={[emp?.role, emp?.dept].filter((x) => x && x !== '-').join(' · ')}
            footer={<>
                <PopButton variant="danger" onClick={remove}><Trash2 size={15} /> Delete checklist</PopButton>
                <Spacer />
                <PopButton onClick={onClose}>Close</PopButton>
            </>}>
            <div className="tw:grid tw:grid-cols-[minmax(150px,1fr)_minmax(150px,1fr)_minmax(220px,1.5fr)] tw:gap-[12px] tw:mb-[14px]">
                <SumItem label={dateLabel}>
                    {editDate ? (
                        <input type="date" defaultValue={j.start_date} autoFocus
                            className={cn('tw:h-[32px] tw:py-0 tw:px-[8px] tw:border tw:border-solid tw:border-[#93c5fd] tw:rounded-[8px] tw:text-[13px]', FONT_INHERIT, POP_FOCUS)}
                            onBlur={(e) => { setEditDate(false); if (e.target.value && e.target.value !== j.start_date) patch({ start_date: e.target.value }, 'Date changed — open tasks moved with it'); }}
                            onKeyDown={(e) => { if (e.key === 'Escape') setEditDate(false); if (e.key === 'Enter') e.currentTarget.blur(); }} />
                    ) : (
                        <button type="button" onClick={() => setEditDate(true)} title="Change date"
                            className={cn(
                                'tw:inline-flex tw:items-baseline tw:gap-[6px] tw:p-0 tw:[border:0] tw:bg-transparent tw:cursor-pointer tw:text-left tw:text-[14px] tw:font-medium tw:text-ink tw:whitespace-nowrap tw:flex-wrap',
                                'tw:leading-[inherit] tw:[font-style:inherit] tw:[&_svg]:text-subtle tw:[&_svg]:self-center tw:hover:[&_svg]:text-brand',
                            )}>
                            {fmtDayYear(j.start_date)} <small className="tw:text-[12px] tw:font-normal tw:text-mute">{relDay(j.start_date)}</small> <Pencil size={12} />
                        </button>
                    )}
                </SumItem>
                <SumItem label="Progress">
                    <div className="tw:flex tw:items-center tw:gap-[10px]">
                        <Progress value={j.done} total={j.total} className="tw:flex-1" />
                        <b className="tw:text-[14px] tw:font-semibold tw:text-ink">{pct}%</b>
                        <small className="tw:hidden">{j.done} of {j.total} tasks</small>
                    </div>
                </SumItem>
                {j.kind === 'ONBOARDING' && (
                    <SumItem label="Buddy">
                        <EmployeePicker compact value={j.buddy_emp_id || ''} exclude={[j.emp_id]} placeholder="Choose a buddy"
                            onChange={(v) => patch({ buddy_emp_id: v || null }, v ? 'Buddy assigned' : 'Buddy removed')} />
                    </SumItem>
                )}
            </div>
            {j.notes ? <p className="tw:mt-0 tw:mx-0 tw:mb-[14px] tw:py-[10px] tw:px-[12px] tw:rounded-[10px] tw:bg-warn-bg tw:text-[#93370d] tw:text-[13px]">{j.notes}</p> : null}

            {[...groups.entries()].sort((a, b) => a[0] - b[0]).map(([order, g]) => {
                const done = g.items.filter((t) => t.done).length;
                return (
                    <section key={order} className="tw:mb-[16px]">
                        <h3 className="tw:flex tw:items-baseline tw:gap-[8px] tw:mt-0 tw:mx-0 tw:mb-[6px] tw:text-[12px] tw:font-medium tw:tracking-[.04em] tw:text-subtle">
                            {g.label} <small className="tw:text-[12px] tw:tracking-[0] tw:text-subtle tw:font-normal">{done}/{g.items.length}</small>
                        </h3>
                        <ul className="tw:list-none tw:m-0 tw:p-0 tw:border tw:border-solid tw:border-line tw:rounded-[12px] tw:overflow-hidden">
                            {g.items.map((t) => (
                                <TaskRow key={t.task_id} t={t} today={today} busy={busy === t.task_id} noteOpen={noteFor === t.task_id}
                                    onToggle={() => toggle(t)} onRemove={() => removeTask(t)} onNote={() => setNoteFor(t.task_id)}
                                    onNoteCancel={() => setNoteFor(null)} onNoteSave={(v) => saveNote(t, v)} />
                            ))}
                        </ul>
                    </section>
                );
            })}

            <form className="tw:grid tw:grid-cols-[1fr_120px_150px_auto] tw:gap-[8px] tw:p-[10px] tw:border tw:border-dashed tw:border-control-line tw:rounded-[12px] tw:bg-[#fcfcfd] tw:max-[760px]:grid-cols-2" onSubmit={addTask}>
                <input className={cn('su-free', addBox)} type="text" value={adding.title} placeholder="Add a task…" aria-label="New task"
                    onChange={(e) => setAdding({ ...adding, title: e.target.value })} />
                <select className={addBox} value={adding.owner_role} onChange={(e) => setAdding({ ...adding, owner_role: e.target.value })} aria-label="Owner">
                    {OWNERS.map((o) => <option key={o} value={o}>{OWNER_LABEL[o]}</option>)}
                </select>
                <input className={addBox} type="date" value={adding.due_date || j.start_date} onChange={(e) => setAdding({ ...adding, due_date: e.target.value })} aria-label="Due date" />
                <PopButton type="submit" variant="primary"><Plus size={15} /> Add</PopButton>
            </form>
        </Panel>
    );
}

function TaskRow({ t, today, busy, noteOpen, onToggle, onRemove, onNote, onNoteCancel, onNoteSave }) {
    const overdue = !t.done && t.due_date && t.due_date < today;
    return (
        <li className={cn(
            'tw:group tw:flex tw:items-start tw:gap-[12px] tw:py-[10px] tw:px-[12px] tw:[border-bottom:1px_solid_var(--fl-line2)] tw:bg-white tw:last:border-b-0 tw:hover:bg-[#fcfcfd]',
            overdue && 'tw:[box-shadow:inset_3px_0_0_var(--fl-bad)]',
        )}>
            <button type="button" onClick={onToggle} disabled={busy}
                role="checkbox" aria-checked={t.done} aria-label={t.done ? `Mark “${t.title}” as not done` : `Mark “${t.title}” as done`}
                className={cn(
                    'tw:size-[20px] tw:mt-[1px] tw:p-0 tw:shrink-0 tw:grid tw:place-items-center tw:cursor-pointer',
                    'tw:border-[1.5px] tw:border-solid tw:border-control-line tw:rounded-[6px] tw:bg-white tw:text-white',
                    t.done && 'tw:bg-good tw:border-good',
                    'tw:hover:border-brand',
                )}>
                {t.done ? <Check size={13} strokeWidth={3} /> : null}
            </button>
            <div className="tw:flex-1 tw:min-w-0 tw:flex tw:flex-col tw:gap-[4px]">
                <span className={cn('tw:text-[13.5px] tw:text-ink tw:leading-[1.4]', t.done && 'tw:text-subtle tw:line-through')}>{t.title}</span>
                <span className="tw:flex tw:items-center tw:gap-[8px] tw:flex-wrap">
                    <Chip tone={OWNER_TONE[t.owner_role] || 'gray'} className="tw:h-[20px] tw:text-[11.5px]">{OWNER_LABEL[t.owner_role] || t.owner_role}</Chip>
                    {t.category ? <span className="tw:text-[12px] tw:text-mute">{t.category}</span> : null}
                    <span className={cn('tw:text-[12px] tw:text-mute', overdue && 'tw:text-bad tw:font-medium')}>
                        {t.done ? 'Done' : overdue ? `Overdue · ${fmtDay(t.due_date)}` : `Due ${fmtDay(t.due_date)}`}
                    </span>
                </span>
                {noteOpen ? (
                    <NoteEditor initial={t.note || ''} onCancel={onNoteCancel} onSave={onNoteSave} />
                ) : t.note ? (
                    <button type="button" onClick={onNote}
                        className={cn('tw:self-start tw:py-[4px] tw:px-[8px] tw:[border:0] tw:rounded-[8px] tw:bg-line2 tw:text-ink2 tw:text-[12.5px] tw:text-left tw:cursor-pointer', FONT_INHERIT)}>
                        {t.note}
                    </button>
                ) : null}
            </div>
            <div className="tw:flex tw:gap-[2px] tw:opacity-0 tw:[transition:opacity_.12s] tw:group-hover:opacity-100 tw:group-focus-within:opacity-100">
                {!noteOpen && !t.note && (
                    <PopIconButton title="Add a note" aria-label="Add a note" onClick={onNote}><Pencil size={14} /></PopIconButton>
                )}
                <PopIconButton tone="danger" title="Remove task" aria-label="Remove task" onClick={onRemove}><Trash2 size={14} /></PopIconButton>
            </div>
        </li>
    );
}

function NoteEditor({ initial, onSave, onCancel }) {
    const [v, setV] = useState(initial);
    return (
        <div className="tw:flex tw:gap-[6px] tw:items-center">
            <input className={cn('su-free tw:flex-1 tw:h-[30px] tw:py-0 tw:px-[9px] tw:border tw:border-solid tw:border-[#93c5fd] tw:rounded-[8px] tw:text-[13px] tw:outline-0', FONT_INHERIT, POP_FOCUS)}
                type="text" value={v} autoFocus maxLength={500} placeholder="Note (e.g. laptop serial, who handled it)"
                onChange={(e) => setV(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') onSave(v.trim()); if (e.key === 'Escape') onCancel(); }} />
            <PopButton size="sm" variant="primary" onClick={() => onSave(v.trim())}>Save</PopButton>
            <PopButton size="sm" variant="ghost" onClick={onCancel}>Cancel</PopButton>
        </div>
    );
}
