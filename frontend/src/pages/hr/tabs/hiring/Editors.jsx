// Hiring forms: reject reason, job editor, candidate editor.
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { ErrorNote, Form, FormRow, NativeSelect, Textarea } from '@/components/ui';
import { api, addDays, ymd } from '../../../../services/suite.api';
import { EmployeePicker, Field, FieldBox, Panel } from '../../suite';
import { Input, PopButton, QUICK, QuickButton, ROW3, ROW4, Spacer } from '../parts/suiteUi';
import { JOB_STATUS, SOURCES } from './hiringKit';

export function RejectDialog({ c, onClose, onConfirm }) {
    const [reason, setReason] = useState('');
    const quick = ['Not enough experience', 'Expected CTC above the band', 'Did not clear the interview', 'Notice period too long', 'Candidate withdrew', 'Not reachable'];
    return (
        <Panel variant="center" onClose={onClose} title={`Reject ${c.name}?`} sub="The reason is kept with the candidate."
            footer={<><Spacer /><PopButton onClick={onClose}>Cancel</PopButton><PopButton variant="danger" disabled={!reason.trim()} onClick={() => onConfirm(reason.trim())}>Reject</PopButton></>}>
            <Form>
                <div className={QUICK}>{quick.map((q) => <QuickButton key={q} on={reason === q} onClick={() => setReason(q)}>{q}</QuickButton>)}</div>
                <Field label="Reason"><Input className="su-free" type="text" value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} autoFocus /></Field>
            </Form>
        </Panel>
    );
}

export function JobEditor({ job, onClose, onSaved }) {
    const isEdit = !!job.job_id;
    const [f, setF] = useState({
        title: job.title || '', department: job.department || '', location: job.location || 'Mumbai', employment_type: job.employment_type || 'Full-time',
        openings: job.openings || 1, exp_min: job.exp_min ?? '', exp_max: job.exp_max ?? '', ctc_min: job.ctc_min ?? '', ctc_max: job.ctc_max ?? '',
        hiring_manager_emp_id: job.hiring_manager_emp_id || '', target_date: job.target_date || addDays(ymd(), 30), description: job.description || '', status: job.status || 'OPEN',
    });
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = async () => {
        setErr(''); setBusy(true);
        try {
            const j = isEdit ? await api(`/api/hr/hiring/jobs/${job.job_id}`, { method: 'PUT', body: f }) : await api('/api/hr/hiring/jobs', { method: 'POST', body: f });
            toast.success(isEdit ? 'Job updated' : 'Job created'); onSaved(j);
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    };
    const remove = async () => {
        if (!window.confirm(`Delete the job “${job.title}”?`)) return;
        try { await api(`/api/hr/hiring/jobs/${job.job_id}`, { method: 'DELETE' }); toast.success('Job deleted'); onSaved(null); } catch (e) { setErr(e.message); }
    };
    return (
        <Panel wide onClose={onClose} title={isEdit ? 'Edit job' : 'New job'}
            footer={<>{isEdit && <PopButton variant="danger" onClick={remove}><Trash2 size={14} /> Delete</PopButton>}<Spacer /><PopButton onClick={onClose}>Cancel</PopButton><PopButton variant="primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save job'}</PopButton></>}>
            <Form>
                {err && <ErrorNote>{err}</ErrorNote>}
                <Field label="Job title"><Input className="su-free" type="text" value={f.title} maxLength={150} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Senior Operations Executive" autoFocus /></Field>
                <div className={ROW4}>
                    <Field label="Department"><Input className="su-free" type="text" value={f.department} maxLength={100} onChange={(e) => set('department', e.target.value)} /></Field>
                    <Field label="Location"><Input className="su-free" type="text" value={f.location} maxLength={100} onChange={(e) => set('location', e.target.value)} /></Field>
                    <Field label="Type"><NativeSelect value={f.employment_type} onChange={(e) => set('employment_type', e.target.value)}>{['Full-time', 'Part-time', 'Contract', 'Intern'].map((t) => <option key={t}>{t}</option>)}</NativeSelect></Field>
                    <Field label="Openings"><Input type="number" min={1} value={f.openings} onChange={(e) => set('openings', e.target.value)} /></Field>
                </div>
                <div className={ROW4}>
                    <Field label="Experience from (yrs)"><Input type="number" min={0} step={0.5} value={f.exp_min} onChange={(e) => set('exp_min', e.target.value)} /></Field>
                    <Field label="to (yrs)"><Input type="number" min={0} step={0.5} value={f.exp_max} onChange={(e) => set('exp_max', e.target.value)} /></Field>
                    <Field label="CTC from (₹/yr)"><Input type="number" min={0} step={10000} value={f.ctc_min} onChange={(e) => set('ctc_min', e.target.value)} /></Field>
                    <Field label="to (₹/yr)"><Input type="number" min={0} step={10000} value={f.ctc_max} onChange={(e) => set('ctc_max', e.target.value)} /></Field>
                </div>
                <FormRow>
                    <FieldBox label="Hiring manager"><EmployeePicker value={f.hiring_manager_emp_id} onChange={(v) => set('hiring_manager_emp_id', v)} placeholder="Who decides" /></FieldBox>
                    <Field label="Fill by"><Input type="date" value={f.target_date || ''} onChange={(e) => set('target_date', e.target.value)} /></Field>
                </FormRow>
                {isEdit && <Field label="Status"><NativeSelect value={f.status} onChange={(e) => set('status', e.target.value)}>{Object.entries(JOB_STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</NativeSelect></Field>}
                <Field label="Job description"><Textarea className="su-free" rows={6} value={f.description} maxLength={8000} onChange={(e) => set('description', e.target.value)} placeholder="Responsibilities, must-have skills, nice-to-haves" /></Field>
            </Form>
        </Panel>
    );
}

export function CandidateEditor({ jobs, defaultJob, cand, onClose, onSaved }) {
    const isEdit = !!cand?.candidate_id;
    const [f, setF] = useState({
        job_id: cand?.job_id || defaultJob || jobs[0]?.job_id || '', name: cand?.name || '', email: cand?.email || '', phone: cand?.phone || '',
        source: cand?.source || 'Naukri', referred_by_emp_id: cand?.referred_by_emp_id || '', current_company: cand?.current_company || '',
        experience_years: cand?.experience_years ?? '', current_ctc: cand?.current_ctc ?? '', expected_ctc: cand?.expected_ctc ?? '',
        notice_days: cand?.notice_days ?? '', location: cand?.location || '', resume_link: cand?.resume_link || '', notes: cand?.notes || '',
    });
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = async () => {
        setErr(''); setBusy(true);
        try {
            const body = { ...f, job_id: Number(f.job_id), referred_by_emp_id: f.source === 'Referral' ? f.referred_by_emp_id || null : null };
            const c = isEdit ? await api(`/api/hr/hiring/candidates/${cand.candidate_id}`, { method: 'PUT', body }) : await api('/api/hr/hiring/candidates', { method: 'POST', body });
            toast.success(isEdit ? 'Candidate updated' : 'Candidate added'); onSaved(c);
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    };
    return (
        <Panel wide onClose={onClose} title={isEdit ? 'Edit candidate' : 'Add candidate'}
            footer={<><Spacer /><PopButton onClick={onClose}>Cancel</PopButton><PopButton variant="primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</PopButton></>}>
            <Form>
                {err && <ErrorNote>{err}</ErrorNote>}
                <FormRow>
                    <Field label="Job">{isEdit ? <Input type="text" value={jobs.find((j) => j.job_id === f.job_id)?.title || ''} disabled /> : (
                        <NativeSelect value={f.job_id} onChange={(e) => set('job_id', e.target.value)}>{jobs.map((j) => <option key={j.job_id} value={j.job_id}>{j.title}</option>)}</NativeSelect>)}</Field>
                    <Field label="Full name"><Input className="su-free" type="text" value={f.name} maxLength={120} onChange={(e) => set('name', e.target.value)} autoFocus /></Field>
                </FormRow>
                <div className={ROW3}>
                    <Field label="Email"><Input className="su-free" type="email" value={f.email} maxLength={150} onChange={(e) => set('email', e.target.value)} /></Field>
                    <Field label="Phone"><Input type="tel" value={f.phone} maxLength={20} onChange={(e) => set('phone', e.target.value.replace(/[^0-9+ -]/g, ''))} /></Field>
                    <Field label="Location"><Input className="su-free" type="text" value={f.location} maxLength={100} onChange={(e) => set('location', e.target.value)} /></Field>
                </div>
                <FormRow>
                    <Field label="Source"><NativeSelect value={f.source} onChange={(e) => set('source', e.target.value)}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</NativeSelect></Field>
                    {f.source === 'Referral' ? <FieldBox label="Referred by"><EmployeePicker value={f.referred_by_emp_id} onChange={(v) => set('referred_by_emp_id', v)} /></FieldBox>
                        : <Field label="Current company"><Input className="su-free" type="text" value={f.current_company} maxLength={150} onChange={(e) => set('current_company', e.target.value)} /></Field>}
                </FormRow>
                {f.source === 'Referral' && <Field label="Current company"><Input className="su-free" type="text" value={f.current_company} maxLength={150} onChange={(e) => set('current_company', e.target.value)} /></Field>}
                <div className={ROW4}>
                    <Field label="Experience (yrs)"><Input type="number" min={0} step={0.5} value={f.experience_years} onChange={(e) => set('experience_years', e.target.value)} /></Field>
                    <Field label="Current CTC (₹/yr)"><Input type="number" min={0} step={10000} value={f.current_ctc} onChange={(e) => set('current_ctc', e.target.value)} /></Field>
                    <Field label="Expected CTC (₹/yr)"><Input type="number" min={0} step={10000} value={f.expected_ctc} onChange={(e) => set('expected_ctc', e.target.value)} /></Field>
                    <Field label="Notice (days)"><Input type="number" min={0} value={f.notice_days} onChange={(e) => set('notice_days', e.target.value)} /></Field>
                </div>
                <Field label="Resume link" hint="Google Drive / OneDrive / Naukri link"><Input className="su-free" type="url" value={f.resume_link} maxLength={500} onChange={(e) => set('resume_link', e.target.value)} placeholder="https://" /></Field>
                <Field label="Notes"><Textarea className="su-free" rows={3} value={f.notes} maxLength={4000} onChange={(e) => set('notes', e.target.value)} /></Field>
            </Form>
        </Panel>
    );
}
