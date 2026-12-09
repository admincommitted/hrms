// Hiring — jobs on the left, candidates on a stage board (drag & drop or the
// "Move to" menu), candidate panel with interviews, feedback and offer.
// Hired candidates can be added as employees and get an onboarding checklist.
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Briefcase, CalendarClock, Gift, Pencil, Plus, UserPlus, Users } from 'lucide-react';
import { Button, Card, CardHeader, Chip, Empty, Skeleton, Stat, StatStrip } from '@/components/ui';
import { cn } from '@/lib/utils';
import { api, fmtDay } from '../../../services/suite.api';
import { Avatar } from '../shared';
import { Check, FONT_INHERIT, PAGE_FOCUS_RING, Page, Spacer } from './parts/suiteUi';
import { JOB_STATUS, STAGE, STAGES, StageDot, StarText, lakh, when } from './hiring/hiringKit';
import { CandidateEditor, JobEditor, RejectDialog } from './hiring/Editors';
import CandidatePanel from './hiring/CandidatePanel';
// hiring.css: its last rules (.hi-quick, .hi-link, .su-pop .pf-sec h3) are still used by Learning and Performance
import '../hiring.css';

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
        { icon: <Briefcase size={17} />, tone: 'blue', label: 'Open jobs', value: open.length, sub: `${open.reduce((s, j) => s + j.openings, 0)} openings` },
        { icon: <Users size={17} />, tone: 'violet', label: 'Candidates in process', value: active.length },
        { icon: <CalendarClock size={17} />, tone: 'orange', label: 'Interviews coming up', value: upcoming.length },
        { icon: <Gift size={17} />, tone: 'green', label: 'Offers out', value: (cands || []).filter((c) => c.stage === 'OFFER').length, sub: `${(cands || []).filter((c) => c.offer_status === 'ACCEPTED').length} accepted` },
    ];

    return (
        <Page>
            <StatStrip>
                {stats.map((s) => <Stat key={s.label} icon={s.icon} tone={s.tone} label={s.label} value={s.value} unit={s.sub || undefined} />)}
            </StatStrip>
            <div className="tw:grid tw:grid-cols-[280px_minmax(0,1fr)] tw:gap-[14px] tw:items-start tw:max-[1000px]:grid-cols-1">
                <Card as="aside" className="tw:pb-[8px] tw:sticky tw:top-[12px]">
                    <CardHeader title="Jobs" actions={<Button size="sm" variant="primary" onClick={() => setEditJob({})}><Plus size={14} /> New job</Button>} />
                    <JobButton on={jobId === 'ALL'} onClick={() => setJobId('ALL')}>
                        <span className="tw:flex tw:flex-col tw:min-w-0"><b className={JOB_B}>All jobs</b><small className={JOB_SMALL}>{(cands || []).length} candidates</small></span>
                    </JobButton>
                    {(jobs || []).map((j) => (
                        <JobButton key={j.job_id} on={jobId === j.job_id} onClick={() => setJobId(j.job_id)}>
                            <span className="tw:flex tw:flex-col tw:min-w-0"><b className={JOB_B}>{j.title}</b><small className={JOB_SMALL}>{[j.department, j.location].filter(Boolean).join(' · ')}</small></span>
                            <span className="tw:flex tw:flex-col tw:min-w-0 tw:items-end tw:shrink-0 tw:gap-[3px]">
                                <Chip tone={JOB_STATUS[j.status][1]} className="tw:h-[20px] tw:text-[11px]">{JOB_STATUS[j.status][0]}</Chip>
                                <small className={JOB_SMALL}>{j.candidates} · {j.hired}/{j.openings} hired</small>
                            </span>
                        </JobButton>
                    ))}
                    {jobs && jobs.length === 0 && <Empty className="tw:p-[16px]">No jobs yet.</Empty>}
                    {upcoming.length > 0 && (
                        <div className="tw:mt-[10px] tw:mx-[8px] tw:mb-0 tw:pt-[10px] tw:[border-top:1px_solid_var(--fl-line2)]">
                            <h4 className="tw:mt-0 tw:mx-[4px] tw:mb-[6px] tw:text-[12px] tw:font-medium tw:text-mute">Upcoming interviews</h4>
                            {upcoming.slice(0, 5).map((i) => (
                                <button key={i.interview_id} type="button" onClick={() => setOpenCand(i.candidate_id)}
                                    className={cn('tw:flex tw:flex-col tw:w-full tw:py-[6px] tw:px-[8px] tw:[border:0] tw:bg-transparent tw:[box-shadow:none] tw:text-left tw:cursor-pointer tw:hover:bg-[#f9fafb]', FONT_INHERIT)}>
                                    <b className="tw:text-[12.5px] tw:font-medium tw:text-ink">{i.candidate_name}</b><small className={JOB_SMALL}>{i.round_name} · {when(i.scheduled_at)}</small>
                                </button>
                            ))}
                        </div>
                    )}
                </Card>

                <section className="tw:min-w-0 tw:flex tw:flex-col tw:gap-[12px]">
                    <div className="tw:flex tw:items-center tw:gap-[10px] tw:flex-wrap">
                        <div>
                            <h2 className="tw:m-0 tw:text-[16px] tw:font-semibold tw:text-ink">{job ? job.title : 'All candidates'}</h2>
                            <p className="tw:mt-[2px] tw:mx-0 tw:mb-0 tw:text-[12.5px] tw:text-mute">{job ? [job.department, job.location, job.employment_type, job.exp_min != null ? `${job.exp_min}–${job.exp_max ?? '+'} yrs` : null, job.ctc_min ? `${lakh(job.ctc_min)}–${lakh(job.ctc_max)}` : null].filter(Boolean).join(' · ') : 'Drag a card to another column to move the candidate.'}</p>
                        </div>
                        <Spacer />
                        <Check label="Show rejected" checked={showRejected} onChange={(e) => setShowRejected(e.target.checked)} />
                        {job && <Button onClick={() => setEditJob(job)}><Pencil size={14} /> Edit job</Button>}
                        <Button variant="primary" onClick={() => setAddCand(true)} disabled={!(jobs || []).some((j) => j.status === 'OPEN' || j.status === 'ON_HOLD')}><UserPlus size={15} /> Add candidate</Button>
                    </div>
                    {cands === null ? <Skeleton /> : (
                        <div className="tw:grid tw:gap-[10px] tw:overflow-x-auto tw:pb-[6px] tw:items-start" style={{ gridTemplateColumns: `repeat(${showRejected ? 6 : 5}, minmax(180px, 1fr))` }}>
                            {STAGES.filter(([k]) => showRejected || k !== 'REJECTED').map(([k, label, tone]) => {
                                const list = shown.filter((c) => c.stage === k);
                                return (
                                    <div key={k}
                                        className={cn('tw:min-h-[420px] tw:p-[8px] tw:rounded-[14px] tw:bg-[#f2f4f7] tw:border-[1.5px] tw:border-dashed tw:border-transparent tw:[transition:background_.12s,border-color_.12s]',
                                            over === k && 'tw:bg-brand-bg tw:border-brand-line')}
                                        onDragOver={(e) => { if (drag) { e.preventDefault(); setOver(k); } }}
                                        onDragLeave={() => setOver((o) => (o === k ? null : o))}
                                        onDrop={(e) => { e.preventDefault(); setOver(null); if (drag) move(drag, k); setDrag(null); }}>
                                        <div className="tw:flex tw:items-center tw:gap-[7px] tw:pt-[4px] tw:px-[6px] tw:pb-[10px] tw:text-[12.5px] tw:font-medium tw:text-ink2">
                                            <StageDot tone={tone} />{label}
                                            <span className="tw:ml-auto tw:text-[11.5px] tw:py-0 tw:px-[7px] tw:rounded-[999px] tw:bg-white tw:text-mute tw:leading-[20px]">{list.length}</span>
                                        </div>
                                        <div className="tw:flex tw:flex-col tw:gap-[8px]">
                                            {list.map((c) => <CandidateCard key={c.candidate_id} c={c} showJob={jobId === 'ALL'} jobTitle={jobTitle(c.job_id)}
                                                onDragStart={() => setDrag(c)} onDragEnd={() => { setDrag(null); setOver(null); }}
                                                onOpen={() => setOpenCand(c.candidate_id)} onMove={(stage) => move(c, stage)} />)}
                                            {list.length === 0 && <div className="tw:py-[18px] tw:px-[8px] tw:text-center tw:text-[12px] tw:text-subtle">{drag ? 'Drop here' : 'No one yet'}</div>}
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
        </Page>
    );
}

const JOB_B = 'tw:text-[13px] tw:font-medium tw:text-ink tw:leading-[1.35]';
const JOB_SMALL = 'tw:text-[11.5px] tw:text-mute';

/** One line of the jobs list (.hi-job); on = the chosen job. */
function JobButton({ on, className, ...props }) {
    return (
        <button type="button" className={cn(
            'tw:flex tw:items-start tw:justify-between tw:gap-[8px] tw:w-[calc(100%-16px)] tw:my-[2px] tw:mx-[8px] tw:py-[9px] tw:px-[10px] tw:text-left tw:cursor-pointer',
            'tw:border tw:border-solid tw:border-transparent tw:bg-transparent tw:[box-shadow:none] tw:hover:bg-[#f9fafb]', FONT_INHERIT,
            on && 'tw:bg-brand-bg tw:border-brand-line tw:hover:bg-brand-bg',
            className,
        )} {...props} />
    );
}

/** A candidate card on the board: drag it, open it, or move it with the select at the bottom. */
function CandidateCard({ c, showJob, jobTitle, onDragStart, onDragEnd, onOpen, onMove }) {
    const ELLIPSIS = 'tw:overflow-hidden tw:text-ellipsis tw:whitespace-nowrap';
    const IV = 'tw:flex tw:items-center tw:gap-[5px] tw:py-[4px] tw:px-[7px] tw:rounded-[7px] tw:bg-[#f5f8ff] tw:text-[#3538cd] tw:text-[11.5px]';
    return (
        <article draggable tabIndex={0} onDragStart={onDragStart} onDragEnd={onDragEnd}
            onClick={onOpen} onKeyDown={(e) => { if (e.key === 'Enter') onOpen(); }}
            className={cn(
                'tw:p-[10px] tw:rounded-[12px] tw:bg-white tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow2)] tw:cursor-pointer',
                'tw:flex tw:flex-col tw:gap-[6px] tw:[transition:box-shadow_.12s,transform_.12s]',
                'tw:hover:[box-shadow:var(--fl-shadow4)] tw:hover:border-control-line tw:active:cursor-grabbing tw:focus-visible:outline-2 tw:focus-visible:outline-solid tw:focus-visible:outline-brand tw:focus-visible:outline-offset-1',
            )}>
            <div className="tw:flex tw:gap-[8px] tw:items-center tw:min-w-0">
                <Avatar name={c.name} size={30} />
                <span className="tw:flex tw:flex-col tw:min-w-0">
                    <b className={cn('tw:text-[13px] tw:font-medium tw:text-ink', ELLIPSIS)}>{c.name}</b>
                    <small className={cn('tw:text-[11.5px] tw:text-mute', ELLIPSIS)}>{c.current_company || (c.experience_years ? '' : 'Fresher')}{c.experience_years ? `${c.current_company ? ' · ' : ''}${c.experience_years} yrs` : ''}</small>
                </span>
            </div>
            {showJob && <div className="tw:text-[11.5px] tw:text-brand">{jobTitle}</div>}
            <div className="tw:flex tw:flex-wrap tw:gap-y-[4px] tw:gap-x-[10px] tw:text-[11.5px] tw:text-ink2">
                {c.rating ? <StarText n={c.rating} aria-label={`${c.rating} stars`} /> : null}
                {c.expected_ctc ? <span>{lakh(c.expected_ctc)}</span> : null}
                {c.notice_days != null ? <span>{c.notice_days ? `${c.notice_days}d notice` : 'Immediate'}</span> : null}
            </div>
            {c.next_interview && <div className={IV}><CalendarClock size={12} /> {c.next_interview.round_name} · {when(c.next_interview.scheduled_at)}</div>}
            {c.stage === 'OFFER' && c.offer_status && <div className={cn(IV, c.offer_status === 'ACCEPTED' && 'tw:bg-good-bg tw:text-[#027a48]')}><Gift size={12} /> Offer {c.offer_status.toLowerCase()}{c.joining_date ? ` · joins ${fmtDay(c.joining_date)}` : ''}</div>}
            {c.stage === 'REJECTED' && c.reject_reason && <div className={cn(IV, 'tw:bg-bad-bg tw:text-bad-ink')}>{c.reject_reason}</div>}
            <div className="tw:flex tw:items-center tw:justify-between tw:gap-[6px] tw:pt-[6px] tw:[border-top:1px_dashed_var(--fl-line)]">
                <small className={cn('tw:text-[11px] tw:text-mute', ELLIPSIS)}>{c.source}{c.days_in_stage ? ` · ${c.days_in_stage}d in stage` : ''}</small>
                <select value={c.stage} aria-label={`Move ${c.name}`} onClick={(e) => e.stopPropagation()} onChange={(e) => onMove(e.target.value)}
                    className={cn('tw:h-[24px] tw:py-0 tw:pr-[18px] tw:pl-[6px] tw:text-[11.5px] tw:rounded-[7px] tw:[box-shadow:none] tw:max-w-[110px]', PAGE_FOCUS_RING)}>
                    {STAGES.map(([sk, sl]) => <option key={sk} value={sk}>{sk === c.stage ? sl : `→ ${sl}`}</option>)}
                </select>
            </div>
        </article>
    );
}
