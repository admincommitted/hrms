// Job › Job history
// Career timeline: joining, confirmation, promotions, transfers, increments.
import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import { profileApi, fmtDate, inr, todayYmd } from '../profileApi';
import { cn } from '@/lib/utils';
import { Card, CardBody, CardHeader, Input } from '@/components/ui';
import { EpActions, EpBadge, EpBody, EpButton, EpEmpty, EpField, EpForm, EpHint, EpIconButton, EpLink, EpMsg, EpSelect, EpTextarea } from '../parts/ui';

const EVENTS = {
    JOINING:       { label: 'Joined',              badge: 'brand' },
    CONFIRMATION:  { label: 'Confirmed',           badge: 'good' },
    PROMOTION:     { label: 'Promotion',           badge: 'good' },
    TRANSFER:      { label: 'Transfer',            badge: '' },
    INCREMENT:     { label: 'Increment',           badge: 'good' },
    REDESIGNATION: { label: 'Designation change',  badge: '' },
    OTHER:         { label: 'Other',               badge: '' },
};
// Which "from → to" fields each event needs
const SHOWS = {
    JOINING:       ['to_department', 'to_designation', 'to_location', 'new_ctc'],
    CONFIRMATION:  [],
    PROMOTION:     ['from_designation', 'to_designation', 'old_ctc', 'new_ctc'],
    TRANSFER:      ['from_department', 'to_department', 'from_location', 'to_location'],
    INCREMENT:     ['old_ctc', 'new_ctc'],
    REDESIGNATION: ['from_designation', 'to_designation'],
    OTHER:         ['from_department', 'to_department', 'from_designation', 'to_designation', 'from_location', 'to_location', 'old_ctc', 'new_ctc'],
};
const LABELS = {
    from_department: 'From department', to_department: 'To department',
    from_designation: 'From designation', to_designation: 'New designation',
    from_location: 'From location', to_location: 'To location',
    old_ctc: 'Old CTC (annual ₹)', new_ctc: 'New CTC (annual ₹)',
};

const tenure = (from) => {
    if (!from) return '—';
    const [y, m, d] = from.split('-').map(Number); const t = new Date();
    let months = (t.getFullYear() - y) * 12 + (t.getMonth() + 1 - m) - (t.getDate() < d ? 1 : 0);
    if (months < 0) return '—';
    const yrs = Math.floor(months / 12); months %= 12;
    return [yrs && `${yrs} yr${yrs > 1 ? 's' : ''}`, months && `${months} mo`].filter(Boolean).join(' ') || 'Less than a month';
};

export default function JobHistoryTab({ empId, current = {} }) {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [adding, setAdding] = useState(null);
    const [err, setErr] = useState(null);
    const [busy, setBusy] = useState(false);

    const load = () => {
        setLoading(true); setLoadError(null);
        profileApi(`/${empId}/job-history`)
            .then(({ data }) => setRows(data || []))
            .catch((e) => setLoadError(e.message))
            .finally(() => setLoading(false));
    };
    useEffect(() => { if (empId) load(); }, [empId]); // eslint-disable-line react-hooks/exhaustive-deps

    const sorted = useMemo(() => [...rows].sort((a, b) => (a.effective_date < b.effective_date ? 1 : a.effective_date > b.effective_date ? -1 : 0)), [rows]);
    const joined = [...sorted].reverse().find((r) => r.event_type === 'JOINING');
    const lastOf = (t) => sorted.find((r) => r.event_type === t);
    const latestCtc = sorted.find((r) => r.new_ctc != null);

    if (!empId) return <EpBody><EpMsg>Save the employee first. Job history can be added after that.</EpMsg></EpBody>;
    if (loading) return <EpBody><Card><EpEmpty>Loading job history…</EpEmpty></Card></EpBody>;
    if (loadError) return <EpBody><EpMsg tone="error">{loadError} <EpLink onClick={load}>Try again</EpLink></EpMsg></EpBody>;

    const startAdd = () => {
        setErr(null);
        setAdding({
            event_type: 'PROMOTION', effective_date: todayYmd(),
            from_department: current.department || '', to_department: '',
            from_designation: current.designation || '', to_designation: '',
            from_location: current.location || '', to_location: '',
            old_ctc: latestCtc?.new_ctc ?? '', new_ctc: '', letter_ref: '', remarks: '',
        });
    };
    const set = (k, v) => setAdding((a) => ({ ...a, [k]: v }));
    const save = async () => {
        setBusy(true); setErr(null);
        const body = { event_type: adding.event_type, effective_date: adding.effective_date, letter_ref: adding.letter_ref, remarks: adding.remarks };
        SHOWS[adding.event_type].forEach((k) => { body[k] = adding[k]; });
        try {
            await profileApi(`/${empId}/job-history`, { method: 'POST', body });
            setAdding(null); toast.success('Added to job history'); load();
        } catch (e) { setErr(e); }
        finally { setBusy(false); }
    };
    const remove = async (r) => {
        if (!window.confirm(`Remove “${EVENTS[r.event_type]?.label || r.event_type}” of ${fmtDate(r.effective_date)} from the history?`)) return;
        try { await profileApi(`/${empId}/job-history/${r.history_id}`, { method: 'DELETE' }); toast.success('Entry removed'); load(); }
        catch (e) { toast.error(e.message); }
    };

    const pct = (a, b) => (a > 0 && b != null ? ((b - a) / a) * 100 : null);

    return (
        <EpBody>
            <div className="tw:grid tw:grid-cols-[repeat(auto-fit,minmax(190px,1fr))] tw:gap-[16px]">
                <JobStat label="Joined">{fmtDate(joined?.effective_date)}</JobStat>
                <JobStat label="With the company">{tenure(joined?.effective_date)}</JobStat>
                <JobStat label="Last promotion" note={lastOf('PROMOTION')?.to_designation && lastOf('PROMOTION').to_designation}>{fmtDate(lastOf('PROMOTION')?.effective_date)}</JobStat>
                <JobStat label="Current CTC (recorded)" note={latestCtc && <>since {fmtDate(latestCtc.effective_date)}</>}>{inr(latestCtc?.new_ctc)}</JobStat>
            </div>

            <Card as="section" aria-labelledby="ep-job-h">
                <CardHeader
                    look="profile"
                    title={<span id="ep-job-h">Career timeline</span>}
                    sub="Every change in role, place or pay, newest first. Letters and appraisals refer to these entries."
                    actions={!adding && <EpButton variant="primary" onClick={startAdd}><Plus size={16} /> Add event</EpButton>}
                />

                {adding && (
                    <CardBody look="profile" className="tw:mb-[6px] tw:[border-bottom:1px_solid_#f0f0f0]">
                        {err && <EpMsg tone="error" role="alert" className="tw:mb-[12px]"><div><b>{err.message}</b>{err.details && err.details.length > 1 && <ul>{err.details.slice(1).map((d) => <li key={d}>{d}</li>)}</ul>}</div></EpMsg>}
                        <EpForm>
                            <EpField label="What happened" htmlFor="jh-type">
                                <EpSelect id="jh-type" value={adding.event_type} onChange={(e) => set('event_type', e.target.value)}>
                                    {Object.entries(EVENTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                </EpSelect>
                            </EpField>
                            <EpField label="Effective date" htmlFor="jh-date"><Input look="profile" id="jh-date" type="date" value={adding.effective_date} onChange={(e) => set('effective_date', e.target.value)} /></EpField>
                            {SHOWS[adding.event_type].map((k) => (
                                <EpField key={k} label={LABELS[k]} htmlFor={`jh-${k}`}>
                                    <Input look="profile" id={`jh-${k}`} value={adding[k]} inputMode={/ctc/.test(k) ? 'numeric' : undefined} onChange={(e) => set(k, /ctc/.test(k) ? e.target.value.replace(/[^0-9]/g, '') : e.target.value)} />
                                    {k === 'new_ctc' && adding.old_ctc && adding.new_ctc && <EpHint>{(() => { const p = pct(Number(adding.old_ctc), Number(adding.new_ctc)); return p == null ? '' : `${p >= 0 ? '+' : ''}${p.toFixed(1)}% change`; })()}</EpHint>}
                                </EpField>
                            ))}
                            <EpField label="Letter reference" htmlFor="jh-ref"><Input look="profile" id="jh-ref" value={adding.letter_ref} placeholder="e.g. HR/PRM/2026/014" onChange={(e) => set('letter_ref', e.target.value)} /></EpField>
                            <EpField label="Remarks" htmlFor="jh-rem" wide><EpTextarea id="jh-rem" value={adding.remarks} onChange={(e) => set('remarks', e.target.value)} /></EpField>
                        </EpForm>
                        <EpActions className="tw:mt-[14px]">
                            <EpButton variant="primary" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Add to history'}</EpButton>
                            <EpButton onClick={() => { setAdding(null); setErr(null); }}>Cancel</EpButton>
                        </EpActions>
                    </CardBody>
                )}

                <CardBody look="profile">
                    {sorted.length === 0 ? <EpEmpty>No history yet. Add the joining entry first.</EpEmpty> : (
                        <ol className="tw:list-none tw:m-0 tw:pt-[4px] tw:px-0 tw:pb-0 tw:relative tw:before:content-[''] tw:before:absolute tw:before:left-[9px] tw:before:top-[14px] tw:before:bottom-[14px] tw:before:w-[2px] tw:before:bg-line">
                            {sorted.map((r, i) => {
                                const ev = EVENTS[r.event_type] || EVENTS.OTHER;
                                const change = pct(r.old_ctc, r.new_ctc);
                                const lines = [];
                                if (r.from_designation || r.to_designation) lines.push(['Designation', r.from_designation, r.to_designation]);
                                if (r.from_department || r.to_department) lines.push(['Department', r.from_department, r.to_department]);
                                if (r.from_location || r.to_location) lines.push(['Location', r.from_location, r.to_location]);
                                return (
                                    <li key={r.history_id || `d-${i}`} className="tw:relative tw:grid tw:grid-cols-[20px_120px_1fr_auto] tw:gap-y-0 tw:gap-x-[16px] tw:py-[14px] tw:px-0 tw:[li+&]:[border-top:1px_dashed_var(--fl-line)] tw:max-[760px]:grid-cols-[20px_1fr_auto]">
                                        <span className={cn('tw:w-[20px] tw:h-[20px] tw:mt-[1px] tw:rounded-[50%] tw:bg-white tw:border-[4px] tw:border-solid tw:border-[#d0d5dd] tw:box-border tw:z-[1] tw:[box-shadow:0_0_0_4px_#fff]', DOT[r.event_type])} aria-hidden="true" />
                                        <span className="tw:text-[14px] tw:font-medium tw:text-mute tw:tabular-nums tw:pt-[1px] tw:max-[760px]:col-[2] tw:max-[760px]:row-[1]">{fmtDate(r.effective_date)}</span>
                                        <div className="tw:flex tw:flex-col tw:gap-[4px] tw:min-w-0 tw:max-[760px]:col-[2]">
                                            <div className="tw:flex tw:items-center tw:gap-[8px] tw:flex-wrap tw:text-[14px] tw:font-medium tw:text-ink"><EpBadge tone={ev.badge}>{ev.label}</EpBadge>{r.derived && <span className={META}>from the employee record</span>}</div>
                                            {lines.map(([what, a, b]) => (
                                                <div className={LINE} key={what}>{what}: {a && <>{a}<span className={ARROW} aria-label="to">→</span></>}<b>{b || '—'}</b></div>
                                            ))}
                                            {(r.old_ctc != null || r.new_ctc != null) && (
                                                <div className={LINE}>CTC: {r.old_ctc != null && <>{inr(r.old_ctc)}<span className={ARROW} aria-label="to">→</span></>}<b>{inr(r.new_ctc)}</b>
                                                    {change != null && <span className={cn('tw:text-[#039855] tw:font-medium tw:ml-[8px] tw:py-[1px] tw:px-[8px] tw:rounded-[999px] tw:bg-good-bg tw:text-[12px]', change < 0 && 'tw:text-[color:var(--fl-bad,#c50f1f)]')}>{change >= 0 ? '+' : ''}{change.toFixed(1)}%</span>}
                                                </div>
                                            )}
                                            {(r.remarks || r.letter_ref) && <div className={META}>{[r.remarks, r.letter_ref && `Letter ${r.letter_ref}`].filter(Boolean).join(' · ')}</div>}
                                        </div>
                                        <span>{r.history_id && <EpIconButton aria-label={`Remove ${ev.label} of ${fmtDate(r.effective_date)}`} title="Remove" onClick={() => remove(r)}><Trash2 size={15} /></EpIconButton>}</span>
                                    </li>
                                );
                            })}
                        </ol>
                    )}
                </CardBody>
            </Card>
        </EpBody>
    );
}

// The dot colour of each kind of event on the career timeline
const DOT = {
    JOINING: 'tw:border-brand', PROMOTION: 'tw:border-[#12b76a]', INCREMENT: 'tw:border-[#0e9384]', TRANSFER: 'tw:border-[#2e90fa]', CONFIRMATION: 'tw:border-[#12b76a]',
};
const LINE = 'tw:text-[14px] tw:text-ink2';
const META = 'tw:text-[13px] tw:text-mute';
const ARROW = 'tw:text-subtle tw:my-0 tw:mx-[8px]';

// A number card above the career timeline (.ep-stat)
const JobStat = ({ label, note, children }) => (
    <div className="tw:py-[18px] tw:px-[20px] tw:rounded-card tw:bg-white tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow2)]">
        <span className="tw:block tw:text-[13px] tw:text-mute">{label}</span>
        <b className="tw:block tw:mt-[4px] tw:text-[20px] tw:font-semibold tw:text-ink">{children}</b>
        {note && <small className="tw:text-[13px] tw:text-mute">{note}</small>}
    </div>
);
