// Candidate panel: contact line, facts, interviews (schedule, feedback), offer, hire, notes and history.
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarPlus, ExternalLink, Gift, Mail, MapPin, Pencil, Phone, Star, Trash2, UserCheck, UserPlus } from 'lucide-react';
import { Chip, ErrorNote, Form, FormRow, NativeSelect, Skeleton, Textarea } from '@/components/ui';
import { cn } from '@/lib/utils';
import { api, addDays, fmtDayYear, ymd } from '../../../../services/suite.api';
import { Avatar } from '../../shared';
import { useHRModule } from '../../context';
import { EmployeePicker, Field, FieldBox, Panel, Who, useEmployeeIndex } from '../../suite';
import { FONT_INHERIT, Input, POP_FOCUS, PopButton, PopIconButton, QUICK, QuickButton, ROW4, STARS, Sec, Spacer, Sub, starClass } from '../parts/suiteUi';
import { REC, STAGE, STAGES, StageDot, StarText, lakh, when } from './hiringKit';
import { CandidateEditor } from './Editors';

const LINK = 'tw:inline-flex tw:items-center tw:gap-[5px] tw:text-[13px] tw:text-ink2 tw:no-underline';
const FACT = 'tw:flex tw:flex-col tw:py-[10px] tw:px-[12px] tw:border tw:border-solid tw:border-line tw:rounded-[12px] tw:bg-[#fcfcfd]';
const Fact = ({ label, value, note }) => (
    <div className={FACT}>
        <span className="tw:text-[12px] tw:text-mute">{label}</span><b className="tw:text-[14px] tw:font-semibold tw:text-ink">{value}</b>{note ? <small className="tw:text-[11.5px] tw:text-mute">{note}</small> : null}
    </div>
);

export default function CandidatePanel({ id, onClose, onChanged, onMove }) {
    const idx = useEmployeeIndex();
    const hr = useHRModule();
    const [c, setC] = useState(null);
    const [editing, setEditing] = useState(false);
    const [schedule, setSchedule] = useState(null);
    const [fbFor, setFbFor] = useState(null);
    const [offer, setOffer] = useState(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        try { const x = await api(`/api/hr/hiring/candidates/${id}`); setC(x); setOffer({ offer_ctc: x.offer_ctc ?? x.expected_ctc ?? '', joining_date: x.joining_date || addDays(ymd(), Math.max(15, Number(x.notice_days) || 30)), offer_status: x.offer_status || 'DRAFT' }); }
        catch (e) { toast.error(e.message); onClose(); }
    }, [id, onClose]);
    useEffect(() => { load(); }, [load]);
    const refresh = () => { load(); onChanged(); };

    if (!c) return <Panel wide title="Loading…" onClose={onClose}><Skeleton /></Panel>;
    if (editing) return <CandidateEditor jobs={c.job ? [c.job] : []} cand={c} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); refresh(); }} />;

    const saveOffer = async () => {
        setBusy(true);
        try { await api(`/api/hr/hiring/candidates/${c.candidate_id}/offer`, { method: 'PUT', body: offer }); toast.success('Offer saved'); refresh(); } catch (e) { toast.error(e.message); } finally { setBusy(false); }
    };
    const remove = async () => {
        if (!window.confirm(`Delete ${c.name} and all interview notes?`)) return;
        try { await api(`/api/hr/hiring/candidates/${c.candidate_id}`, { method: 'DELETE' }); toast.success('Candidate deleted'); onChanged(); onClose(); } catch (e) { toast.error(e.message); }
    };
    const delInterview = async (iv) => {
        if (!window.confirm(`Remove the ${iv.round_name}?`)) return;
        try { await api(`/api/hr/hiring/interviews/${iv.interview_id}`, { method: 'DELETE' }); refresh(); } catch (e) { toast.error(e.message); }
    };
    const setIvStatus = async (iv, status) => {
        try { await api(`/api/hr/hiring/interviews/${iv.interview_id}`, { method: 'PUT', body: { status } }); refresh(); } catch (e) { toast.error(e.message); }
    };
    // Open the employee form filled from the candidate; HR saves it there.
    const addAsEmployee = () => {
        const parts = c.name.trim().split(/\s+/);
        hr?.setEditingEmployee?.({ isNew: true, prefill: { full_name: c.name, name: c.name, first_name: parts[0], last_name: parts.slice(1).join(' '), personal_email: c.email, email: c.email, personal_mobile: c.phone, phone: c.phone, doj: c.joining_date, dept: c.job?.department } });
        hr?.setActiveTab?.('employees');
        toast('Fill the rest and save. Then start onboarding from “Onboarding”.', { icon: '👋' });
        onClose();
    };

    const s = STAGE[c.stage];
    return (
        <Panel wide onClose={onClose} icon={<Avatar name={c.name} size={42} />} title={c.name}
            sub={`${c.job?.title || ''}${c.current_company ? ` · now at ${c.current_company}` : ''}`}
            footer={<>
                <PopButton variant="danger" onClick={remove}><Trash2 size={14} /> Delete</PopButton>
                <Spacer />
                <select value={c.stage} aria-label="Stage" onChange={(e) => { onMove(c, e.target.value); setTimeout(load, 400); }}
                    className={cn('tw:h-[38px] tw:py-0 tw:pr-[30px] tw:pl-[12px] tw:border tw:border-solid tw:border-control-line tw:rounded-[10px] tw:text-[13px] tw:bg-white', FONT_INHERIT, POP_FOCUS)}>
                    {STAGES.map(([k, l]) => <option key={k} value={k}>{k === c.stage ? `Stage: ${l}` : `Move to ${l}`}</option>)}
                </select>
                <PopButton onClick={onClose}>Close</PopButton>
            </>}>
            <div className="tw:flex tw:items-center tw:gap-[12px] tw:flex-wrap tw:mb-[14px]">
                <Chip tone={s.tone} dot>{s.label}</Chip>
                {c.email && <a href={`mailto:${c.email}`} className={cn(LINK, 'tw:hover:text-brand')}><Mail size={13} /> {c.email}</a>}
                {c.phone && <a href={`tel:${c.phone}`} className={cn(LINK, 'tw:hover:text-brand')}><Phone size={13} /> {c.phone}</a>}
                {c.location && <span className={LINK}><MapPin size={13} /> {c.location}</span>}
                {c.resume_link && <a href={c.resume_link} target="_blank" rel="noreferrer noopener" className={cn(LINK, 'tw:hover:text-brand')}><ExternalLink size={13} /> Resume</a>}
                <Spacer />
                <PopButton size="sm" onClick={() => setEditing(true)}><Pencil size={13} /> Edit</PopButton>
            </div>

            <div className="tw:grid tw:grid-cols-5 tw:gap-[10px] tw:mb-[18px] tw:max-[700px]:grid-cols-2">
                <Fact label="Experience" value={c.experience_years != null ? `${c.experience_years} yrs` : '—'} />
                <Fact label="Current CTC" value={lakh(c.current_ctc)} />
                <Fact label="Expected CTC" value={lakh(c.expected_ctc)} note={c.current_ctc && c.expected_ctc ? `+${Math.round(((c.expected_ctc - c.current_ctc) / c.current_ctc) * 100)}%` : null} />
                <Fact label="Notice" value={c.notice_days != null ? (c.notice_days ? `${c.notice_days} days` : 'Immediate') : '—'} />
                <Fact label="Source" value={c.source} note={c.referred_by_emp_id ? `by ${idx.name(c.referred_by_emp_id)}` : null} />
            </div>
            {c.job && (c.job.ctc_max && c.expected_ctc > c.job.ctc_max) && <ErrorNote className="tw:mb-[14px]">Expected CTC is above the job band ({lakh(c.job.ctc_min)}–{lakh(c.job.ctc_max)}).</ErrorNote>}
            {c.stage === 'REJECTED' && c.reject_reason && <ErrorNote className="tw:mb-[14px]">Rejected: {c.reject_reason}</ErrorNote>}

            <Sec title={<>Interviews <Spacer />{!['REJECTED', 'HIRED'].includes(c.stage) && <PopButton size="sm" onClick={() => setSchedule({})}><CalendarPlus size={13} /> Schedule</PopButton>}</>}>
                {c.interviews.length === 0 ? <Sub as="p">No interviews yet.</Sub> : (
                    <ul className="tw:list-none tw:m-0 tw:p-0 tw:flex tw:flex-col tw:gap-[8px]">
                        {c.interviews.map((iv) => (
                            <li key={iv.interview_id} className={cn('tw:py-[10px] tw:px-[12px] tw:border tw:border-solid tw:border-line tw:rounded-[12px] tw:flex tw:flex-col tw:gap-[8px]',
                                iv.status === 'SCHEDULED' && 'tw:border-[#c7d7fe] tw:bg-[#f8faff]', (iv.status === 'CANCELLED' || iv.status === 'NO_SHOW') && 'tw:opacity-70')}>
                                <div className="tw:flex tw:items-center tw:gap-[8px] tw:flex-wrap">
                                    <b className="tw:text-[13.5px] tw:font-medium tw:text-ink">{iv.round_name}</b>
                                    <Sub>{when(iv.scheduled_at)} · {iv.duration_min} min · {iv.mode}{iv.location_or_link ? ` · ${iv.location_or_link}` : ''}</Sub>
                                    <Spacer />
                                    {iv.status === 'DONE' && iv.recommendation && <Chip tone={REC[iv.recommendation][1]}>{REC[iv.recommendation][0]}</Chip>}
                                    {iv.status !== 'DONE' && <Chip tone={iv.status === 'SCHEDULED' ? 'blue' : 'gray'}>{iv.status === 'SCHEDULED' ? 'Scheduled' : iv.status === 'NO_SHOW' ? 'No show' : 'Cancelled'}</Chip>}
                                </div>
                                <div><Who empId={iv.interviewer_emp_id} sub="Interviewer" size={24} /></div>
                                {iv.status === 'DONE' && (
                                    <div><StarText n={iv.rating || 0} /><p className="tw:mt-[4px] tw:mx-0 tw:mb-0 tw:text-[13px] tw:leading-[1.5] tw:text-ink2">{iv.feedback}</p></div>
                                )}
                                {iv.status === 'SCHEDULED' && (
                                    <div className="tw:flex tw:gap-[4px] tw:items-center">
                                        <PopButton size="sm" variant="primary" onClick={() => setFbFor(iv)}><Star size={13} /> Add feedback</PopButton>
                                        <PopButton size="sm" variant="ghost" onClick={() => setIvStatus(iv, 'NO_SHOW')}>No show</PopButton>
                                        <PopButton size="sm" variant="ghost" onClick={() => setIvStatus(iv, 'CANCELLED')}>Cancel</PopButton>
                                        <PopIconButton tone="danger" aria-label="Remove interview" onClick={() => delInterview(iv)}><Trash2 size={13} /></PopIconButton>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </Sec>

            {['INTERVIEW', 'OFFER', 'HIRED'].includes(c.stage) && offer && (
                <Sec title={<><Gift size={15} /> Offer</>} className="tw:py-[14px] tw:px-[16px] tw:rounded-[14px] tw:bg-[#fffcf5] tw:border tw:border-solid tw:border-[#fedf89]">
                    <div className={ROW4}>
                        <Field label="Offered CTC (₹/yr)"><Input type="number" min={0} step={10000} value={offer.offer_ctc} onChange={(e) => setOffer({ ...offer, offer_ctc: e.target.value })} disabled={c.stage === 'HIRED'} /></Field>
                        <Field label="Joining date"><Input type="date" value={offer.joining_date || ''} onChange={(e) => setOffer({ ...offer, joining_date: e.target.value })} disabled={c.stage === 'HIRED'} /></Field>
                        <Field label="Offer status"><NativeSelect value={offer.offer_status} onChange={(e) => setOffer({ ...offer, offer_status: e.target.value })} disabled={c.stage === 'HIRED'}>{['DRAFT', 'SENT', 'ACCEPTED', 'DECLINED'].map((x) => <option key={x} value={x}>{x[0] + x.slice(1).toLowerCase()}</option>)}</NativeSelect></Field>
                        {c.stage !== 'HIRED' && <FieldBox label={' '}><PopButton variant="primary" onClick={saveOffer} disabled={busy}>Save offer</PopButton></FieldBox>}
                    </div>
                    {c.expected_ctc && offer.offer_ctc ? <Sub as="p" className="tw:mt-[6px]">{Number(offer.offer_ctc) >= Number(c.expected_ctc) ? 'Meets' : 'Below'} the expected CTC ({lakh(c.expected_ctc)}). {c.current_ctc ? `Hike on current: ${Math.round(((offer.offer_ctc - c.current_ctc) / c.current_ctc) * 100)}%.` : ''}</Sub> : null}
                </Sec>
            )}

            {c.stage === 'HIRED' && (
                <Sec className="tw:flex tw:items-center tw:gap-[14px] tw:py-[14px] tw:px-[16px] tw:rounded-[14px] tw:bg-good-bg tw:border tw:border-solid tw:border-[#abefc6] tw:text-[#027a48]">
                    <UserCheck size={20} />
                    <div className="tw:flex-1"><b className="tw:text-[14px] tw:font-semibold tw:text-[#05603a]">Hired — joins {c.joining_date ? fmtDayYear(c.joining_date) : 'soon'}</b><p className="tw:mt-[2px] tw:mx-0 tw:mb-0 tw:text-[12.5px] tw:text-[#027a48]">Add them as an employee, then start their onboarding checklist.</p></div>
                    <PopButton variant="primary" onClick={addAsEmployee}><UserPlus size={15} /> Add as employee</PopButton>
                </Sec>
            )}

            {c.notes && <Sec title="Notes"><p className="tw:m-0 tw:text-[13.5px] tw:leading-[1.5] tw:text-ink2 tw:whitespace-pre-line">{c.notes}</p></Sec>}

            <Sec title="History">
                <ol className="tw:list-none tw:m-0 tw:p-0 tw:flex tw:flex-col tw:gap-[6px]">
                    {(c.history || []).slice().reverse().map((h, i) => (
                        <li key={i} className="tw:flex tw:items-center tw:gap-[8px] tw:text-[13px] tw:text-ink">
                            <StageDot tone={STAGE[h.stage]?.tone} /> <b className="tw:font-medium">{STAGE[h.stage]?.label || h.stage}</b> <small className="tw:text-mute tw:text-[12px]">{new Date(h.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}{h.by ? ` · ${h.by}` : ''}</small>
                        </li>
                    ))}
                </ol>
            </Sec>

            {schedule && <ScheduleDialog cand={c} onClose={() => setSchedule(null)} onSaved={() => { setSchedule(null); refresh(); }} />}
            {fbFor && <FeedbackDialog iv={fbFor} cand={c} onClose={() => setFbFor(null)} onSaved={() => { setFbFor(null); refresh(); }} />}
        </Panel>
    );
}

function ScheduleDialog({ cand, onClose, onSaved }) {
    const next = cand.interviews.length;
    const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(11, 0, 0, 0);
    const local = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}T${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`;
    const [f, setF] = useState({ round_name: ['Screening call', 'Technical round', 'HR round', 'Final round'][Math.min(next, 3)], when: local(d), duration_min: 45, mode: 'In person', location_or_link: '', interviewer_emp_id: cand.job?.hiring_manager_emp_id || '' });
    const [err, setErr] = useState('');
    const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = async () => {
        setErr('');
        try {
            await api(`/api/hr/hiring/candidates/${cand.candidate_id}/interviews`, { method: 'POST', body: { ...f, scheduled_at: f.when ? new Date(f.when).toISOString() : null } });
            toast.success('Interview scheduled'); onSaved();
        } catch (e) { setErr(e.message); }
    };
    return (
        <Panel variant="center" onClose={onClose} title={`Schedule interview — ${cand.name}`}
            footer={<><Spacer /><PopButton onClick={onClose}>Cancel</PopButton><PopButton variant="primary" onClick={save}>Schedule</PopButton></>}>
            <Form>
                {err && <ErrorNote>{err}</ErrorNote>}
                <FormRow>
                    <Field label="Round"><Input className="su-free" type="text" value={f.round_name} maxLength={80} onChange={(e) => set('round_name', e.target.value)} /></Field>
                    <Field label="Date and time"><Input type="datetime-local" value={f.when} onChange={(e) => set('when', e.target.value)} /></Field>
                </FormRow>
                <FormRow>
                    <Field label="Mode"><NativeSelect value={f.mode} onChange={(e) => set('mode', e.target.value)}>{['In person', 'Video', 'Phone'].map((m) => <option key={m}>{m}</option>)}</NativeSelect></Field>
                    <Field label="Duration (min)"><Input type="number" min={10} max={480} step={5} value={f.duration_min} onChange={(e) => set('duration_min', e.target.value)} /></Field>
                </FormRow>
                <Field label={f.mode === 'Video' ? 'Meeting link' : f.mode === 'Phone' ? 'Who calls whom' : 'Place'}><Input className="su-free" type="text" value={f.location_or_link} maxLength={300} onChange={(e) => set('location_or_link', e.target.value)} /></Field>
                <FieldBox label="Interviewer"><EmployeePicker value={f.interviewer_emp_id} onChange={(v) => set('interviewer_emp_id', v)} /></FieldBox>
            </Form>
        </Panel>
    );
}

function FeedbackDialog({ iv, cand, onClose, onSaved }) {
    const [rating, setRating] = useState(0);
    const [rec, setRec] = useState('');
    const [feedback, setFeedback] = useState('');
    const [err, setErr] = useState('');
    const save = async () => {
        setErr('');
        try { await api(`/api/hr/hiring/interviews/${iv.interview_id}`, { method: 'PUT', body: { rating, recommendation: rec, feedback } }); toast.success('Feedback saved'); onSaved(); }
        catch (e) { setErr(e.message); }
    };
    return (
        <Panel variant="center" onClose={onClose} title={`Feedback — ${cand.name}`} sub={iv.round_name}
            footer={<><Spacer /><PopButton onClick={onClose}>Cancel</PopButton><PopButton variant="primary" onClick={save}>Save feedback</PopButton></>}>
            <Form>
                {err && <ErrorNote>{err}</ErrorNote>}
                <FieldBox label="Overall rating">
                    <div className={STARS} role="radiogroup" aria-label="Overall rating">
                        {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={rating === n} className={starClass(rating >= n)} onClick={() => setRating(n)}><Star size={22} /></button>)}
                    </div>
                </FieldBox>
                <FieldBox label="Recommendation">
                    <div className={QUICK}>{Object.entries(REC).map(([k, [l]]) => <QuickButton key={k} on={rec === k} onClick={() => setRec(k)}>{l}</QuickButton>)}</div>
                </FieldBox>
                <Field label="Feedback"><Textarea className="su-free" rows={4} value={feedback} maxLength={4000} onChange={(e) => setFeedback(e.target.value)} placeholder="Strengths, gaps, anything the next interviewer should check" /></Field>
            </Form>
        </Panel>
    );
}
