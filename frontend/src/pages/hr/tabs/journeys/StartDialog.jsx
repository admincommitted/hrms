// Dialog that starts an onboarding or exit checklist from a template.
import { useState } from 'react';
import toast from 'react-hot-toast';
import { ListChecks } from 'lucide-react';
import { ErrorNote, Form, FormRow, NativeSelect, Textarea } from '@/components/ui';
import { api, addDays, fmtDay, ymd } from '../../../../services/suite.api';
import { EmployeePicker, Field, FieldBox, Panel, useEmployeeIndex } from '../../suite';
import { Input, PopButton } from '../parts/suiteUi';
import { OWNER_LABEL, empYmd } from './journeyKit';

export default function StartDialog({ kind, templates, rows, onClose, onStarted }) {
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
                <PopButton onClick={onClose}>Cancel</PopButton>
                <PopButton variant="primary" onClick={submit} disabled={saving}>{saving ? 'Starting…' : 'Start checklist'}</PopButton>
            </>}>
            <Form>
                {err && <ErrorNote>{err}</ErrorNote>}
                <FieldBox label="Employee">
                    <EmployeePicker value={empId} onChange={choose} exclude={busyIds} autoFocus />
                </FieldBox>
                <FormRow>
                    <Field label="Template">
                        <NativeSelect value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                            {templates.length === 0 && <option value="">No active template</option>}
                            {templates.map((t) => <option key={t.template_id} value={t.template_id}>{t.name} ({(t.tasks || []).length} tasks)</option>)}
                        </NativeSelect>
                    </Field>
                    <Field label={kind === 'EXIT' ? 'Last working day' : 'Joining date'}>
                        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    </Field>
                </FormRow>
                {kind === 'ONBOARDING' && (
                    <FieldBox label="Buddy" hint="A colleague who helps the new joiner settle in. Optional.">
                        <EmployeePicker value={buddy} onChange={setBuddy} exclude={empId ? [empId] : []} placeholder="Choose a buddy" />
                    </FieldBox>
                )}
                <Field label="Notes">
                    <Textarea className="su-free" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000}
                        placeholder={kind === 'EXIT' ? 'Reason for leaving, notice period, anything to remember' : 'Anything the team should know'} />
                </Field>
                {preview.length > 0 && (
                    <div className="tw:py-[12px] tw:px-[14px] tw:rounded-[12px] tw:bg-[#f9fafb] tw:border tw:border-solid tw:border-line2">
                        <h4 className="tw:flex tw:items-center tw:gap-[6px] tw:mt-0 tw:mx-0 tw:mb-[8px] tw:text-[13px] tw:font-medium tw:text-ink tw:[&_svg]:text-brand">
                            <ListChecks size={15} /> {preview.length} tasks will be created
                        </h4>
                        <ul className="tw:list-none tw:m-0 tw:p-0 tw:flex tw:flex-col tw:gap-[6px]">
                            {preview.slice(0, 6).map((t, i) => (
                                <li key={i} className="tw:flex tw:justify-between tw:gap-[12px] tw:text-[12.5px] tw:text-ink2">
                                    <span>{t.title}</span><small className="tw:text-mute tw:whitespace-nowrap">{OWNER_LABEL[t.owner] || t.owner} · {fmtDay(addDays(date, t.days))}</small>
                                </li>
                            ))}
                            {preview.length > 6 && <li className="tw:flex tw:justify-between tw:gap-[12px] tw:text-[12.5px] tw:text-mute">+ {preview.length - 6} more</li>}
                        </ul>
                    </div>
                )}
            </Form>
        </Panel>
    );
}
