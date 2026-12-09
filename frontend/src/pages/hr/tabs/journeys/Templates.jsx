// Checklist templates: the card grid and the task-list editor.
import { useState } from 'react';
import toast from 'react-hot-toast';
import { LayoutTemplate, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, Card, CardBody, Chip, Empty, ErrorNote, Form, FormRow, NativeSelect } from '@/components/ui';
import { cn } from '@/lib/utils';
import { api } from '../../../../services/suite.api';
import { Field, Panel } from '../../suite';
import { Check, GRID3, Input, PopButton, PopIconButton, Spacer } from '../parts/suiteUi';
import { KindIcon, OWNERS, OWNER_LABEL, OWNER_TONE, boxClass } from './journeyKit';

export function TemplatesView({ templates, onEdit, onChanged }) {
    const toggle = async (t) => {
        try { await api(`/api/hr/journeys/templates/${t.template_id}`, { method: 'PUT', body: { is_active: !t.is_active } }); onChanged(); } catch (e) { toast.error(e.message); }
    };
    if (!templates.length) return <Card><Empty icon={<LayoutTemplate size={28} />} title="No templates yet">Create a template with the tasks you repeat for every joiner or leaver.</Empty></Card>;
    return (
        <div className={GRID3}>
            {templates.map((t) => {
                const owners = [...new Set((t.tasks || []).map((x) => x.owner))];
                return (
                    <Card key={t.template_id} className={cn(!t.is_active && 'tw:opacity-65')}>
                        <CardBody className="tw:flex tw:flex-col tw:gap-[14px] tw:h-full tw:box-border">
                            <div className="tw:flex tw:gap-[12px] tw:items-center">
                                <KindIcon kind={t.kind} size={17} />
                                <div>
                                    <h3 className="tw:m-0 tw:text-[14px] tw:font-semibold tw:text-ink">{t.name}</h3>
                                    <p className="tw:mt-[2px] tw:mx-0 tw:mb-0 tw:text-[12.5px] tw:text-mute">{t.kind === 'EXIT' ? 'Exit' : 'Onboarding'} · {(t.tasks || []).length} tasks</p>
                                </div>
                            </div>
                            <div className="tw:flex tw:flex-wrap tw:gap-[6px]">
                                {owners.map((o) => <Chip key={o} tone={OWNER_TONE[o] || 'gray'}>{OWNER_LABEL[o] || o}</Chip>)}
                            </div>
                            <div className="tw:flex tw:items-center tw:gap-[8px] tw:mt-auto tw:pt-[12px] tw:[border-top:1px_solid_var(--fl-line2)]">
                                <Check label="Active" checked={!!t.is_active} onChange={() => toggle(t)} />
                                <Spacer />
                                <Button size="sm" onClick={() => onEdit(t)}><Pencil size={14} /> Edit tasks</Button>
                            </div>
                        </CardBody>
                    </Card>
                );
            })}
        </div>
    );
}

/** One line of the task table: task | owner | day | group | remove (the group column hides on a phone). */
const ROW = 'tw:grid tw:grid-cols-[1fr_120px_76px_120px_32px] tw:gap-[8px] tw:items-center tw:max-[760px]:grid-cols-[1fr_90px_60px_32px] tw:max-[760px]:[&>:nth-child(4)]:hidden';

export function TemplateEditor({ tpl, onClose, onSaved }) {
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
    const box = boxClass('tw:h-[36px]', 'tw:rounded-[9px]', 'tw:px-[9px]');

    return (
        <Panel wide onClose={onClose} title={isNew ? 'New checklist template' : 'Edit template'}
            sub={`Days are counted from the ${dayWord} date: −7 means a week before, 0 the same day, 30 a month after.`}
            footer={<>
                {!isNew && <PopButton variant="danger" onClick={remove}><Trash2 size={15} /> Delete</PopButton>}
                <Spacer />
                <PopButton onClick={onClose}>Cancel</PopButton>
                <PopButton variant="primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save template'}</PopButton>
            </>}>
            <Form>
                {err && <ErrorNote>{err}</ErrorNote>}
                <FormRow>
                    <Field label="Template name"><Input className="su-free" type="text" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder="e.g. Field staff onboarding" /></Field>
                    <Field label="Type">
                        <NativeSelect value={kind} onChange={(e) => setKind(e.target.value)} disabled={!isNew}>
                            <option value="ONBOARDING">Onboarding</option>
                            <option value="EXIT">Exit</option>
                        </NativeSelect>
                    </Field>
                </FormRow>
                <div className="tw:flex tw:flex-col tw:gap-[6px]">
                    <div className={cn(ROW, 'tw:[&>span]:text-[12px] tw:[&>span]:text-mute')}><span>Task</span><span>Owner</span><span>Day</span><span>Group</span><span /></div>
                    {tasks.map((t) => (
                        <div key={t.key} className={ROW}>
                            <input className={cn('su-free', box)} type="text" value={t.title} maxLength={200} placeholder="What needs to be done" aria-label="Task" onChange={(e) => set(t.key, 'title', e.target.value)} />
                            <select className={box} value={t.owner || 'HR'} aria-label="Owner" onChange={(e) => set(t.key, 'owner', e.target.value)}>
                                {OWNERS.map((o) => <option key={o} value={o}>{OWNER_LABEL[o]}</option>)}
                            </select>
                            <input className={box} type="number" value={t.days ?? 0} min={-365} max={365} aria-label="Day" onChange={(e) => set(t.key, 'days', e.target.value)} />
                            <input className={cn('su-free', box)} type="text" value={t.category || ''} maxLength={40} placeholder="e.g. IT" aria-label="Group" onChange={(e) => set(t.key, 'category', e.target.value)} />
                            <PopIconButton tone="danger" aria-label="Remove task" onClick={() => setTasks((l) => l.filter((x) => x.key !== t.key))}><Trash2 size={14} /></PopIconButton>
                        </div>
                    ))}
                    <PopButton size="sm" variant="ghost" className="tw:self-start tw:text-brand" onClick={() => setTasks((l) => [...l, { key: nextKey(), title: '', owner: 'HR', days: 0, category: '' }])}>
                        <Plus size={14} /> Add task
                    </PopButton>
                </div>
            </Form>
        </Panel>
    );
}
