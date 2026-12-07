// Hiring — jobs on the left, candidates on a stage board (drag & drop or the
// "Move to" menu), candidate panel with interviews, feedback and offer.
// Hired candidates can be added as employees and get an onboarding checklist.
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
    Briefcase, CalendarClock, CalendarPlus, ExternalLink, Gift, Mail, MapPin, Pencil, Phone, Plus, Star, Trash2, UserCheck,
    UserPlus, Users,
} from 'lucide-react';
import { api, addDays, fmtDay, fmtDayYear, ymd } from '../../../services/suite.api';
import { Empty, EmployeePicker, Field, FieldBox, Panel, Who, useEmployeeIndex } from '../suite';
import { Avatar } from '../shared';
import { useHRModule } from '../context';
import '../hiring.css';

const STAGES = [
    ['APPLIED', 'Applied', 't-gray'], ['SCREENING', 'Screening', 't-blue'], ['INTERVIEW', 'Interview', 't-violet'],
    ['OFFER', 'Offer', 't-orange'], ['HIRED', 'Hired', 't-green'], ['REJECTED', 'Rejected', 't-red'],
];
const STAGE = Object.fromEntries(STAGES.map(([k, l, t]) => [k, { label: l, tone: t }]));
const SOURCES = ['Referral', 'Naukri', 'LinkedIn', 'Company website', 'Walk-in', 'Agency', 'Other'];
const REC = { STRONG_YES: ['Strong yes', 't-green'], YES: ['Yes', 't-teal'], NO: ['No', 't-orange'], STRONG_NO: ['Strong no', 't-red'] };
const JOB_STATUS = { OPEN: ['Open', 't-green'], ON_HOLD: ['On hold', 't-orange'], CLOSED: ['Closed', 't-gray'], FILLED: ['Filled', 't-blue'] };
const lakh = (n) => (n == null || n === '' ? '—' : `₹${(Number(n) / 1e5).toLocaleString('en-IN', { maximumFractionDigits: 2 })} L`);
const when = (iso) => new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export default function HiringTab() {
    const [jobs, setJobs] = useState(null);
    const [jobId, setJobId] = useState('ALL');
    const [cands, setCands] = useState(null);
    const [upcoming, setUpcoming] = useState([]);
    const [openCand, setOpenCand] = useState(null);
    const [editJob, setEditJob] = useState(null);
    const [addCand, setAddCand] = useState(false);
    const [showRejected, setShowRejected] = useState(false);
    const [drag, setDrag] = useState(null);
    const [over, setOver] = useState(null);
    const [rejecting, setRejecting] = useState(null);

    const load = useCallback(async () => {
        try {
            const [j, c, u] = await Promise.all([api('/api/hr/hiring/jobs'), api('/api/hr/hiring/candidates'), api('/api/hr/hiring/interviews/upcoming')]);
            setJobs(j); setCands(c); setUpcoming(u);
        } catch (e) { toast.error(e.message); setJobs([]); setCands([]); }
    }, []);
    useEffect(() => { load(); }, [load]);

    const shown = useMemo(() => (cands || []).filter((c) => jobId === 'ALL' || c.job_id === jobId), [cands, jobId]);
    const job = (jobs || []).find((j) => j.job_id === jobId);
    const jobTitle = (id) => (jobs || []).find((j) => j.job_id === id)?.title || '';

    const move = async (c, stage, reason) => {
        if (stage === c.stage) return;
        if (stage === 'REJECTED' && !reason) { setRejecting({ c }); return; }
        const before = cands;
        setCands((l) => l.map((x) => (x.candidate_id === c.candidate_id ? { ...x, stage } : x)));
        try { await api(`/api/hr/hiring/candidates/${c.candidate_id}/move`, { method: 'POST', body: { stage, reason } }); toast.success(`${c.name} → ${STAGE[stage].label}`); load(); }
        catch (e) { setCands(before); toast.error(e.message); }
    };

    const open = (jobs || []).filter((j) => j.status === 'OPEN');
    const active = (cands || []).filter((c) => !['HIRED', 'REJECTED'].includes(c.stage));
    const stats = [
        { icon: <Briefcase size={17} />, tone: 't-blue', label: 'Open jobs', value: open.length, sub: `${open.reduce((s, j) => s + j.openings, 0)} openings` },
        { icon: <Users size={17} />, tone: 't-violet', label: 'Candidates in process', value: active.length },
        { icon: <CalendarClock size={17} />, tone: 't-orange', label: 'Interviews coming up', value: upcoming.length },
        { icon: <Gift size={17} />, tone: 't-green', label: 'Offers out', value: (cands || []).filter((c) => c.stage === 'OFFER').length, sub: `${(cands || []).filter((c) => c.offer_status === 'ACCEPTED').length} accepted` },
    ];

    return (
        <div className="su hr-hire">
            <div className="su-stats">
                {stats.map((s) => <div key={s.label} className="su-stat"><i className={s.tone}>{s.icon}</i><span>{s.label}</span><b>{s.value}{s.sub ? <small>{s.sub}</small> : null}</b></div>)}
            </div>
            <div className="hi-layout">
                <aside className="su-card hi-jobs">
                    <div className="su-card-head"><h3>Jobs</h3><span className="su-spacer" style={{ flex: 1 }} /><button type="button" className="su-btn sm primary" onClick={() => setEditJob({})}><Plus size={14} /> New job</button></div>
                    <button type="button" className={`hi-job${jobId === 'ALL' ? ' is-on' : ''}`} onClick={() => setJobId('ALL')}>
                        <span><b>All jobs</b><small>{(cands || []).length} candidates</small></span>
                    </button>
                    {(jobs || []).map((j) => (
                        <button key={j.job_id} type="button" className={`hi-job${jobId === j.job_id ? ' is-on' : ''}`} onClick={() => setJobId(j.job_id)}>
                            <span><b>{j.title}</b><small>{[j.department, j.location].filter(Boolean).join(' · ')}</small></span>
                            <span className="hi-job-r"><span className={`su-chip ${JOB_STATUS[j.status][1]}`}>{JOB_STATUS[j.status][0]}</span><small>{j.candidates} · {j.hired}/{j.openings} hired</small></span>
                        </button>
                    ))}
                    {jobs && jobs.length === 0 && <div className="su-empty" style={{ padding: 16 }}>No jobs yet.</div>}
                    {upcoming.length > 0 && (
                        <div className="hi-up">
                            <h4>Upcoming interviews</h4>
                            {upcoming.slice(0, 5).map((i) => (
                                <button key={i.interview_id} type="button" className="hi-up-item" onClick={() => setOpenCand(i.candidate_id)}>
                                    <b>{i.candidate_name}</b><small>{i.round_name} · {when(i.scheduled_at)}</small>
                                </button>
                            ))}
                        </div>
                    )}
                </aside>

                <section className="hi-main">
                    <div className="hi-bar">
                        <div>
                            <h2>{job ? job.title : 'All candidates'}</h2>
                            <p>{job ? [job.department, job.location, job.employment_type, job.exp_min != null ? `${job.exp_min}–${job.exp_max ?? '+'} yrs` : null, job.ctc_min ? `${lakh(job.ctc_min)}–${lakh(job.ctc_max)}` : null].filter(Boolean).join(' · ') : 'Drag a card to another column to move the candidate.'}</p>
                        </div>
                        <span style={{ flex: 1 }} />
                        <label className="su-check"><input type="checkbox" checked={showRejected} onChange={(e) => setShowRejected(e.target.checked)} /> Show rejected</label>
                        {job && <button type="button" className="su-btn" onClick={() => setEditJob(job)}><Pencil size={14} /> Edit job</button>}
                        <button type="button" className="su-btn primary" onClick={() => setAddCand(true)} disabled={!(jobs || []).some((j) => j.status === 'OPEN' || j.status === 'ON_HOLD')}><UserPlus size={15} /> Add candidate</button>
                    </div>
                    {cands === null ? <div className="su-skel" /> : (
                        <div className="hi-board" style={{ gridTemplateColumns: `repeat(${showRejected ? 6 : 5}, minmax(180px, 1fr))` }}>
                            {STAGES.filter(([k]) => showRejected || k !== 'REJECTED').map(([k, label, tone]) => {
                                const list = shown.filter((c) => c.stage === k);
                                return (
                                    <div key={k} className={`hi-col${over === k ? ' is-over' : ''}`}
                                        onDragOver={(e) => { if (drag) { e.preventDefault(); setOver(k); } }}
                                        onDragLeave={() => setOver((o) => (o === k ? null : o))}
                                        onDrop={(e) => { e.preventDefault(); setOver(null); if (drag) move(drag, k); setDrag(null); }}>
                                        <div className="hi-col-head"><span className={`hi-dot ${tone}`} />{label}<span className="hi-n">{list.length}</span></div>
                                        <div className="hi-cards">
                                            {list.map((c) => (
                                                <article key={c.candidate_id} className="hi-card" draggable tabIndex={0}
                                                    onDragStart={() => setDrag(c)} onDragEnd={() => { setDrag(null); setOver(null); }}
                                                    onClick={() => setOpenCand(c.candidate_id)} onKeyDown={(e) => { if (e.key === 'Enter') setOpenCand(c.candidate_id); }}>
                                                    <div className="hi-card-top">
                                                        <Avatar name={c.name} size={30} />
                                                        <span><b>{c.name}</b><small>{c.current_company || (c.experience_years ? '' : 'Fresher')}{c.experience_years ? `${c.current_company ? ' · ' : ''}${c.experience_years} yrs` : ''}</small></span>
                                                    </div>
                                                    {jobId === 'ALL' && <div className="hi-card-job">{jobTitle(c.job_id)}</div>}
                                                    <div className="hi-card-meta">
                                                        {c.rating ? <span className="hi-stars" aria-label={`${c.rating} stars`}>{'★'.repeat(c.rating)}<i>{'★'.repeat(5 - c.rating)}</i></span> : null}
                                                        {c.expected_ctc ? <span>{lakh(c.expected_ctc)}</span> : null}
                                                        {c.notice_days != null ? <span>{c.notice_days ? `${c.notice_days}d notice` : 'Immediate'}</span> : null}
                                                    </div>
                                                    {c.next_interview && <div className="hi-card-iv"><CalendarClock size={12} /> {c.next_interview.round_name} · {when(c.next_interview.scheduled_at)}</div>}
                                                    {c.stage === 'OFFER' && c.offer_status && <div className={`hi-card-iv ${c.offer_status === 'ACCEPTED' ? 'ok' : ''}`}><Gift size={12} /> Offer {c.offer_status.toLowerCase()}{c.joining_date ? ` · joins ${fmtDay(c.joining_date)}` : ''}</div>}
                                                    {c.stage === 'REJECTED' && c.reject_reason && <div className="hi-card-iv bad">{c.reject_reason}</div>}
                                                    <div className="hi-card-foot">
                                                        <small>{c.source}{c.days_in_stage ? ` · ${c.days_in_stage}d in stage` : ''}</small>
                                                        <select value={c.stage} aria-label={`Move ${c.name}`} onClick={(e) => e.stopPropagation()} onChange={(e) => move(c, e.target.value)}>
                                                            {STAGES.map(([sk, sl]) => <option key={sk} value={sk}>{sk === c.stage ? sl : `→ ${sl}`}</option>)}
                                                        </select>
                                                    </div>
                                                </article>
                                            ))}
                                            {list.length === 0 && <div className="hi-col-empty">{drag ? 'Drop here' : 'No one yet'}</div>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>

            {editJob && <JobEditor job={editJob} onClose={() => setEditJob(null)} onSaved={(j) => { setEditJob(null); load(); if (j?.job_id) setJobId(j.job_id); }} />}
            {addCand && <CandidateEditor jobs={(jobs || []).filter((j) => j.status === 'OPEN' || j.status === 'ON_HOLD')} defaultJob={job?.job_id} onClose={() => setAddCand(false)} onSaved={(c) => { setAddCand(false); load(); setOpenCand(c.candidate_id); }} />}
            {openCand && <CandidatePanel id={openCand} onClose={() => setOpenCand(null)} onChanged={load} onMove={move} />}
            {rejecting && <RejectDialog c={rejecting.c} onClose={() => setRejecting(null)} onConfirm={(reason) => { const c = rejecting.c; setRejecting(null); move(c, 'REJECTED', reason); }} />}
        </div>
    );
}

function RejectDialog({ c, onClose, onConfirm }) {
    const [reason, setReason] = useState('');
    const quick = ['Not enough experience', 'Expected CTC above the band', 'Did not clear the interview', 'Notice period too long', 'Candidate withdrew', 'Not reachable'];
    return (
        <Panel variant="center" onClose={onClose} title={`Reject ${c.name}?`} sub="The reason is kept with the candidate."
            footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn danger" disabled={!reason.trim()} onClick={() => onConfirm(reason.trim())}>Reject</button></>}>
            <div className="su-form">
                <div className="hi-quick">{quick.map((q) => <button key={q} type="button" className={reason === q ? 'is-on' : ''} onClick={() => setReason(q)}>{q}</button>)}</div>
                <Field label="Reason"><input className="su-free" type="text" value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} autoFocus /></Field>
            </div>
        </Panel>
    );
}

// ── Job editor ──────────────────────────────────────────────────────────────
function JobEditor({ job, onClose, onSaved }) {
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
            footer={<>{isEdit && <button type="button" className="su-btn danger" onClick={remove}><Trash2 size={14} /> Delete</button>}<span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save job'}</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <Field label="Job title"><input className="su-free" type="text" value={f.title} maxLength={150} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Senior Operations Executive" autoFocus /></Field>
                <div className="pf-row4">
                    <Field label="Department"><input className="su-free" type="text" value={f.department} maxLength={100} onChange={(e) => set('department', e.target.value)} /></Field>
                    <Field label="Location"><input className="su-free" type="text" value={f.location} maxLength={100} onChange={(e) => set('location', e.target.value)} /></Field>
                    <Field label="Type"><select value={f.employment_type} onChange={(e) => set('employment_type', e.target.value)}>{['Full-time', 'Part-time', 'Contract', 'Intern'].map((t) => <option key={t}>{t}</option>)}</select></Field>
                    <Field label="Openings"><input type="number" min={1} value={f.openings} onChange={(e) => set('openings', e.target.value)} /></Field>
                </div>
                <div className="pf-row4">
                    <Field label="Experience from (yrs)"><input type="number" min={0} step={0.5} value={f.exp_min} onChange={(e) => set('exp_min', e.target.value)} /></Field>
                    <Field label="to (yrs)"><input type="number" min={0} step={0.5} value={f.exp_max} onChange={(e) => set('exp_max', e.target.value)} /></Field>
                    <Field label="CTC from (₹/yr)"><input type="number" min={0} step={10000} value={f.ctc_min} onChange={(e) => set('ctc_min', e.target.value)} /></Field>
                    <Field label="to (₹/yr)"><input type="number" min={0} step={10000} value={f.ctc_max} onChange={(e) => set('ctc_max', e.target.value)} /></Field>
                </div>
                <div className="su-row">
                    <FieldBox label="Hiring manager"><EmployeePicker value={f.hiring_manager_emp_id} onChange={(v) => set('hiring_manager_emp_id', v)} placeholder="Who decides" /></FieldBox>
                    <Field label="Fill by"><input type="date" value={f.target_date || ''} onChange={(e) => set('target_date', e.target.value)} /></Field>
                </div>
                {isEdit && <Field label="Status"><select value={f.status} onChange={(e) => set('status', e.target.value)}>{Object.entries(JOB_STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></Field>}
                <Field label="Job description"><textarea className="su-free" rows={6} value={f.description} maxLength={8000} onChange={(e) => set('description', e.target.value)} placeholder="Responsibilities, must-have skills, nice-to-haves" /></Field>
            </div>
        </Panel>
    );
}

// ── Candidate editor ────────────────────────────────────────────────────────
function CandidateEditor({ jobs, defaultJob, cand, onClose, onSaved }) {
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
            footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <div className="su-row">
                    <Field label="Job">{isEdit ? <input type="text" value={jobs.find((j) => j.job_id === f.job_id)?.title || ''} disabled /> : (
                        <select value={f.job_id} onChange={(e) => set('job_id', e.target.value)}>{jobs.map((j) => <option key={j.job_id} value={j.job_id}>{j.title}</option>)}</select>)}</Field>
                    <Field label="Full name"><input className="su-free" type="text" value={f.name} maxLength={120} onChange={(e) => set('name', e.target.value)} autoFocus /></Field>
                </div>
                <div className="pf-row3">
                    <Field label="Email"><input className="su-free" type="email" value={f.email} maxLength={150} onChange={(e) => set('email', e.target.value)} /></Field>
                    <Field label="Phone"><input type="tel" value={f.phone} maxLength={20} onChange={(e) => set('phone', e.target.value.replace(/[^0-9+ -]/g, ''))} /></Field>
                    <Field label="Location"><input className="su-free" type="text" value={f.location} maxLength={100} onChange={(e) => set('location', e.target.value)} /></Field>
                </div>
                <div className="su-row">
                    <Field label="Source"><select value={f.source} onChange={(e) => set('source', e.target.value)}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></Field>
                    {f.source === 'Referral' ? <FieldBox label="Referred by"><EmployeePicker value={f.referred_by_emp_id} onChange={(v) => set('referred_by_emp_id', v)} /></FieldBox>
                        : <Field label="Current company"><input className="su-free" type="text" value={f.current_company} maxLength={150} onChange={(e) => set('current_company', e.target.value)} /></Field>}
                </div>
                {f.source === 'Referral' && <Field label="Current company"><input className="su-free" type="text" value={f.current_company} maxLength={150} onChange={(e) => set('current_company', e.target.value)} /></Field>}
                <div className="pf-row4">
                    <Field label="Experience (yrs)"><input type="number" min={0} step={0.5} value={f.experience_years} onChange={(e) => set('experience_years', e.target.value)} /></Field>
                    <Field label="Current CTC (₹/yr)"><input type="number" min={0} step={10000} value={f.current_ctc} onChange={(e) => set('current_ctc', e.target.value)} /></Field>
                    <Field label="Expected CTC (₹/yr)"><input type="number" min={0} step={10000} value={f.expected_ctc} onChange={(e) => set('expected_ctc', e.target.value)} /></Field>
                    <Field label="Notice (days)"><input type="number" min={0} value={f.notice_days} onChange={(e) => set('notice_days', e.target.value)} /></Field>
                </div>
                <Field label="Resume link" hint="Google Drive / OneDrive / Naukri link"><input className="su-free" type="url" value={f.resume_link} maxLength={500} onChange={(e) => set('resume_link', e.target.value)} placeholder="https://" /></Field>
                <Field label="Notes"><textarea className="su-free" rows={3} value={f.notes} maxLength={4000} onChange={(e) => set('notes', e.target.value)} /></Field>
            </div>
        </Panel>
    );
}

// ── Candidate panel ─────────────────────────────────────────────────────────
function CandidatePanel({ id, onClose, onChanged, onMove }) {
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

    if (!c) return <Panel wide title="Loading…" onClose={onClose}><div className="su-skel" /></Panel>;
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
                <button type="button" className="su-btn danger" onClick={remove}><Trash2 size={14} /> Delete</button>
                <span className="su-spacer" />
                <select className="hi-move" value={c.stage} aria-label="Stage" onChange={(e) => { onMove(c, e.target.value); setTimeout(load, 400); }}>
                    {STAGES.map(([k, l]) => <option key={k} value={k}>{k === c.stage ? `Stage: ${l}` : `Move to ${l}`}</option>)}
                </select>
                <button type="button" className="su-btn" onClick={onClose}>Close</button>
            </>}>
            <div className="hi-top">
                <span className={`su-chip su-dot ${s.tone}`}>{s.label}</span>
                {c.email && <a href={`mailto:${c.email}`} className="hi-link"><Mail size={13} /> {c.email}</a>}
                {c.phone && <a href={`tel:${c.phone}`} className="hi-link"><Phone size={13} /> {c.phone}</a>}
                {c.location && <span className="hi-link"><MapPin size={13} /> {c.location}</span>}
                {c.resume_link && <a href={c.resume_link} target="_blank" rel="noreferrer noopener" className="hi-link"><ExternalLink size={13} /> Resume</a>}
                <span style={{ flex: 1 }} />
                <button type="button" className="su-btn sm" onClick={() => setEditing(true)}><Pencil size={13} /> Edit</button>
            </div>

            <div className="hi-facts">
                <div><span>Experience</span><b>{c.experience_years != null ? `${c.experience_years} yrs` : '—'}</b></div>
                <div><span>Current CTC</span><b>{lakh(c.current_ctc)}</b></div>
                <div><span>Expected CTC</span><b>{lakh(c.expected_ctc)}</b>{c.current_ctc && c.expected_ctc ? <small>+{Math.round(((c.expected_ctc - c.current_ctc) / c.current_ctc) * 100)}%</small> : null}</div>
                <div><span>Notice</span><b>{c.notice_days != null ? (c.notice_days ? `${c.notice_days} days` : 'Immediate') : '—'}</b></div>
                <div><span>Source</span><b>{c.source}</b>{c.referred_by_emp_id ? <small>by {idx.name(c.referred_by_emp_id)}</small> : null}</div>
            </div>
            {c.job && (c.job.ctc_max && c.expected_ctc > c.job.ctc_max) && <div className="su-err" style={{ marginBottom: 14 }}>Expected CTC is above the job band ({lakh(c.job.ctc_min)}–{lakh(c.job.ctc_max)}).</div>}
            {c.stage === 'REJECTED' && c.reject_reason && <div className="su-err" style={{ marginBottom: 14 }}>Rejected: {c.reject_reason}</div>}

            <section className="pf-sec">
                <h3>Interviews <span style={{ flex: 1 }} />{!['REJECTED', 'HIRED'].includes(c.stage) && <button type="button" className="su-btn sm" onClick={() => setSchedule({})}><CalendarPlus size={13} /> Schedule</button>}</h3>
                {c.interviews.length === 0 ? <p className="jr-sub">No interviews yet.</p> : (
                    <ul className="hi-ivs">
                        {c.interviews.map((iv) => (
                            <li key={iv.interview_id} className={`hi-iv ${iv.status.toLowerCase()}`}>
                                <div className="hi-iv-top">
                                    <b>{iv.round_name}</b>
                                    <span className="jr-sub">{when(iv.scheduled_at)} · {iv.duration_min} min · {iv.mode}{iv.location_or_link ? ` · ${iv.location_or_link}` : ''}</span>
                                    <span style={{ flex: 1 }} />
                                    {iv.status === 'DONE' && iv.recommendation && <span className={`su-chip ${REC[iv.recommendation][1]}`}>{REC[iv.recommendation][0]}</span>}
                                    {iv.status !== 'DONE' && <span className={`su-chip ${iv.status === 'SCHEDULED' ? 't-blue' : 't-gray'}`}>{iv.status === 'SCHEDULED' ? 'Scheduled' : iv.status === 'NO_SHOW' ? 'No show' : 'Cancelled'}</span>}
                                </div>
                                <div className="hi-iv-who"><Who empId={iv.interviewer_emp_id} sub="Interviewer" size={24} /></div>
                                {iv.status === 'DONE' && (
                                    <div className="hi-iv-fb"><span className="hi-stars">{'★'.repeat(iv.rating || 0)}<i>{'★'.repeat(5 - (iv.rating || 0))}</i></span><p>{iv.feedback}</p></div>
                                )}
                                {iv.status === 'SCHEDULED' && (
                                    <div className="hi-iv-acts">
                                        <button type="button" className="su-btn sm primary" onClick={() => setFbFor(iv)}><Star size={13} /> Add feedback</button>
                                        <button type="button" className="su-btn sm ghost" onClick={() => setIvStatus(iv, 'NO_SHOW')}>No show</button>
                                        <button type="button" className="su-btn sm ghost" onClick={() => setIvStatus(iv, 'CANCELLED')}>Cancel</button>
                                        <button type="button" className="su-icon-btn danger" aria-label="Remove interview" onClick={() => delInterview(iv)}><Trash2 size={13} /></button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {['INTERVIEW', 'OFFER', 'HIRED'].includes(c.stage) && offer && (
                <section className="pf-sec hi-offer">
                    <h3><Gift size={15} /> Offer</h3>
                    <div className="pf-row4">
                        <Field label="Offered CTC (₹/yr)"><input type="number" min={0} step={10000} value={offer.offer_ctc} onChange={(e) => setOffer({ ...offer, offer_ctc: e.target.value })} disabled={c.stage === 'HIRED'} /></Field>
                        <Field label="Joining date"><input type="date" value={offer.joining_date || ''} onChange={(e) => setOffer({ ...offer, joining_date: e.target.value })} disabled={c.stage === 'HIRED'} /></Field>
                        <Field label="Offer status"><select value={offer.offer_status} onChange={(e) => setOffer({ ...offer, offer_status: e.target.value })} disabled={c.stage === 'HIRED'}>{['DRAFT', 'SENT', 'ACCEPTED', 'DECLINED'].map((x) => <option key={x} value={x}>{x[0] + x.slice(1).toLowerCase()}</option>)}</select></Field>
                        {c.stage !== 'HIRED' && <div className="su-field"><span>&nbsp;</span><button type="button" className="su-btn primary" onClick={saveOffer} disabled={busy}>Save offer</button></div>}
                    </div>
                    {c.expected_ctc && offer.offer_ctc ? <p className="jr-sub" style={{ marginTop: 6 }}>{Number(offer.offer_ctc) >= Number(c.expected_ctc) ? 'Meets' : 'Below'} the expected CTC ({lakh(c.expected_ctc)}). {c.current_ctc ? `Hike on current: ${Math.round(((offer.offer_ctc - c.current_ctc) / c.current_ctc) * 100)}%.` : ''}</p> : null}
                </section>
            )}

            {c.stage === 'HIRED' && (
                <section className="pf-sec hi-hired">
                    <UserCheck size={20} />
                    <div><b>Hired — joins {c.joining_date ? fmtDayYear(c.joining_date) : 'soon'}</b><p>Add them as an employee, then start their onboarding checklist.</p></div>
                    <button type="button" className="su-btn primary" onClick={addAsEmployee}><UserPlus size={15} /> Add as employee</button>
                </section>
            )}

            {c.notes && <section className="pf-sec"><h3>Notes</h3><p className="hi-notes">{c.notes}</p></section>}

            <section className="pf-sec">
                <h3>History</h3>
                <ol className="hi-hist">
                    {(c.history || []).slice().reverse().map((h, i) => (
                        <li key={i}><span className={`hi-dot ${STAGE[h.stage]?.tone}`} /> <b>{STAGE[h.stage]?.label || h.stage}</b> <small>{new Date(h.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}{h.by ? ` · ${h.by}` : ''}</small></li>
                    ))}
                </ol>
            </section>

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
            footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save}>Schedule</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <div className="su-row">
                    <Field label="Round"><input className="su-free" type="text" value={f.round_name} maxLength={80} onChange={(e) => set('round_name', e.target.value)} /></Field>
                    <Field label="Date and time"><input type="datetime-local" value={f.when} onChange={(e) => set('when', e.target.value)} /></Field>
                </div>
                <div className="su-row">
                    <Field label="Mode"><select value={f.mode} onChange={(e) => set('mode', e.target.value)}>{['In person', 'Video', 'Phone'].map((m) => <option key={m}>{m}</option>)}</select></Field>
                    <Field label="Duration (min)"><input type="number" min={10} max={480} step={5} value={f.duration_min} onChange={(e) => set('duration_min', e.target.value)} /></Field>
                </div>
                <Field label={f.mode === 'Video' ? 'Meeting link' : f.mode === 'Phone' ? 'Who calls whom' : 'Place'}><input className="su-free" type="text" value={f.location_or_link} maxLength={300} onChange={(e) => set('location_or_link', e.target.value)} /></Field>
                <FieldBox label="Interviewer"><EmployeePicker value={f.interviewer_emp_id} onChange={(v) => set('interviewer_emp_id', v)} /></FieldBox>
            </div>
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
            footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save}>Save feedback</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <div className="su-field"><span>Overall rating</span>
                    <div className="pf-stars" role="radiogroup" aria-label="Overall rating">
                        {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={rating === n} className={rating >= n ? 'on' : ''} onClick={() => setRating(n)}><Star size={22} /></button>)}
                    </div>
                </div>
                <div className="su-field"><span>Recommendation</span>
                    <div className="hi-quick">{Object.entries(REC).map(([k, [l]]) => <button key={k} type="button" className={rec === k ? 'is-on' : ''} onClick={() => setRec(k)}>{l}</button>)}</div>
                </div>
                <Field label="Feedback"><textarea className="su-free" rows={4} value={feedback} maxLength={4000} onChange={(e) => setFeedback(e.target.value)} placeholder="Strengths, gaps, anything the next interviewer should check" /></Field>
            </div>
        </Panel>
    );
}

