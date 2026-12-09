// Profile › Timeline
// One story of the employee's time with the company, newest first:
// joining, promotions / transfers / increments, advances, leaves, assets,
// documents, onboarding / exit checklists and praise. Each source is read from
// its own API (so the usual access rules apply) and merged here; a source that
// fails is skipped and named at the bottom instead of breaking the page.
import { useEffect, useMemo, useState } from 'react';
import {
    Award, BadgeIndianRupee, Briefcase, CalendarDays, CalendarHeart, DoorOpen, FileText, Laptop, PartyPopper, TrendingUp,
    Truck, UserPlus, Wallet,
} from 'lucide-react';
import { api } from '../../../services/suite.api';
import { inr } from '../profileApi';
import { cn } from '@/lib/utils';
import { Card, CardBody, CardHeader, Skeleton, TONE } from '@/components/ui';
import { EpBody, EpEmpty, EpMsg } from '../parts/ui';

const FILTERS = [
    ['all', 'Everything'], ['job', 'Job'], ['pay', 'Pay & advances'], ['leave', 'Leave'], ['assets', 'Assets & documents'], ['journey', 'Onboarding & exit'], ['praise', 'Praise'],
];
const JOB = {
    JOINING:       { title: 'Joined the company',  icon: UserPlus,   tone: 't-blue' },
    CONFIRMATION:  { title: 'Confirmed',            icon: Award,      tone: 't-green' },
    PROMOTION:     { title: 'Promoted',             icon: TrendingUp, tone: 't-green' },
    TRANSFER:      { title: 'Transferred',          icon: Truck,      tone: 't-violet' },
    INCREMENT:     { title: 'Salary increment',     icon: BadgeIndianRupee, tone: 't-green' },
    REDESIGNATION: { title: 'Designation changed',  icon: Briefcase,  tone: 't-blue' },
    OTHER:         { title: 'Job change',           icon: Briefcase,  tone: 't-gray' },
};

const pad = (n) => String(n).padStart(2, '0');
const dayOf = (v) => {
    if (!v) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return String(v);
    const d = new Date(v);
    return isNaN(d) ? null : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const fmt = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
const rows = (x) => (Array.isArray(x) ? x : Array.isArray(x?.data) ? x.data : []);
const mine = (list, empId) => list.filter((r) => r.emp_id == null || Number(r.emp_id) === Number(empId));
const tenureText = (from) => {
    if (!from) return '';
    const [y, m, d] = from.split('-').map(Number); const t = new Date();
    let months = (t.getFullYear() - y) * 12 + (t.getMonth() + 1 - m) - (t.getDate() < d ? 1 : 0);
    if (months < 0) return '';
    const yrs = Math.floor(months / 12); months %= 12;
    return [yrs && `${yrs} yr${yrs > 1 ? 's' : ''}`, months && `${months} mo`].filter(Boolean).join(' ') || 'less than a month';
};

/** Build timeline items from every source. */
function buildItems(src, emp) {
    const out = [];
    const add = (o) => { if (o.date) out.push(o); };

    // Job history
    const jh = src.job || [];
    jh.forEach((r) => {
        const j = JOB[r.event_type] || JOB.OTHER;
        const lines = [];
        if (r.from_designation || r.to_designation) lines.push(`${r.from_designation ? `${r.from_designation} → ` : ''}${r.to_designation || '—'}`);
        if (r.from_department || r.to_department) lines.push(`${r.from_department ? `${r.from_department} → ` : ''}${r.to_department || '—'}`);
        if (r.from_location || r.to_location) lines.push(`${r.from_location ? `${r.from_location} → ` : ''}${r.to_location || '—'}`);
        if (r.new_ctc != null) {
            const ch = r.old_ctc > 0 ? ((r.new_ctc - r.old_ctc) / r.old_ctc) * 100 : null;
            lines.push(`CTC ${r.old_ctc != null ? `${inr(r.old_ctc)} → ` : ''}${inr(r.new_ctc)}${ch != null ? ` (${ch >= 0 ? '+' : ''}${ch.toFixed(1)}%)` : ''}`);
        }
        add({ key: `jh-${r.history_id || r.effective_date}`, date: dayOf(r.effective_date), group: r.event_type === 'INCREMENT' ? 'pay' : 'job', ...j, lines, meta: [r.remarks, r.letter_ref && `Letter ${r.letter_ref}`].filter(Boolean).join(' · ') });
    });
    const doj = dayOf(emp?.doj);
    if (doj && !jh.some((r) => r.event_type === 'JOINING')) {
        add({ key: 'doj', date: doj, group: 'job', ...JOB.JOINING, lines: [[emp?.desig_name || emp?.role, emp?.dept_name || emp?.dept].filter((x) => x && x !== '-').join(' · ')].filter(Boolean) });
    }

    // Advances & loans
    (src.loans || []).forEach((l) => {
        const amt = Number(l.total_amount || l.amount || 0);
        add({ key: `ln-${l.loan_id}`, date: dayOf(l.disbursement_date || l.loan_date || l.created_at), group: 'pay', icon: Wallet, tone: 't-orange',
            title: `${l.loan_type || 'Advance'} of ${inr(amt)}`,
            lines: [l.monthly_emi ? `Recovery ${inr(l.monthly_emi)} a month` : null, l.pending_balance != null ? (Number(l.pending_balance) > 0 ? `${inr(l.pending_balance)} still to recover` : 'Fully recovered') : null].filter(Boolean) });
    });

    // Leave (approved = taken, pending = applied)
    (src.leaves || []).forEach((l) => {
        const st = String(l.status || '').toLowerCase();
        if (st.startsWith('rej') || st.startsWith('can')) return;
        const days = Number(l.total_days || l.days || 0);
        const type = l.leave_name || l.leave_type || 'leave';
        const from = dayOf(l.from_date), to = dayOf(l.to_date);
        add({ key: `lv-${l.leave_id}`, date: from, group: 'leave', icon: CalendarDays, tone: st.startsWith('app') ? 't-teal' : 't-gray',
            title: `${st.startsWith('app') ? 'On' : 'Applied for'} ${type}${days ? ` · ${days} day${days === 1 ? '' : 's'}` : ''}`,
            lines: [from && to && from !== to ? `${fmt(from)} – ${fmt(to)}` : null, l.reason || null].filter(Boolean),
            badge: st.startsWith('app') ? null : (l.status || 'Pending') });
    });

    // Assets — only rows that look like real asset records
    (src.assets || []).filter((a) => a.asset_name || a.asset_type).forEach((a) => {
        const name = [a.asset_type, a.asset_name].filter(Boolean).join(' · ');
        add({ key: `as-${a.asset_id || a.id}`, date: dayOf(a.issue_date || a.assigned_date || a.created_at), group: 'assets', icon: Laptop, tone: 't-violet',
            title: `${name} issued`, lines: [a.serial_no || a.serial_number ? `Serial ${a.serial_no || a.serial_number}` : null].filter(Boolean) });
        const back = dayOf(a.return_date || a.returned_on);
        if (back) add({ key: `asr-${a.asset_id || a.id}`, date: back, group: 'assets', icon: Laptop, tone: 't-gray', title: `${name} returned`, lines: [] });
    });

    // Documents — only rows with a name that is not a placeholder
    (src.docs || []).filter((d) => d.doc_name && d.doc_url).forEach((d) => {
        add({ key: `dc-${d.doc_id}`, date: dayOf(d.created_at), group: 'assets', icon: FileText, tone: 't-gray', title: `Document added: ${d.doc_name}`, lines: [d.doc_type].filter(Boolean) });
    });

    // Onboarding / exit checklists
    (src.journeys || []).forEach((j) => {
        const exit = j.kind === 'EXIT';
        add({ key: `jr-${j.journey_id}`, date: dayOf(j.created_at), group: 'journey', icon: exit ? DoorOpen : UserPlus, tone: exit ? 't-orange' : 't-blue',
            title: exit ? 'Exit checklist started' : 'Onboarding started',
            lines: [`${exit ? 'Last working day' : 'Joining'} ${fmt(j.start_date)} · ${j.done}/${j.total} tasks done`] });
        if (j.status === 'DONE') add({ key: `jrd-${j.journey_id}`, date: dayOf(j.updated_at), group: 'journey', icon: exit ? DoorOpen : PartyPopper, tone: 't-green', title: exit ? 'Exit formalities completed' : 'Onboarding completed', lines: [] });
    });

    // Praise received
    (src.praise || []).forEach((p) => {
        add({ key: `pr-${p.post_id}`, date: dayOf(p.created_at), group: 'praise', icon: Award, tone: 't-pink', title: `Praised${p.badge ? ` · ${p.badge}` : ''}`, lines: [p.body].filter(Boolean), meta: p.author_name ? `by ${p.author_name}` : '' });
    });

    return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export default function TimelineTab({ employee }) {
    const empId = employee?.emp_id;
    const [src, setSrc] = useState(null);
    const [failed, setFailed] = useState([]);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (!empId) return;
        let live = true;
        const sources = {
            job:      [`/api/employees/${empId}/job-history`, 'Job history'],
            loans:    [`/api/employees/${empId}/loans`, 'Advances'],
            leaves:   [`/api/leave/requests?emp_id=${empId}`, 'Leave'],
            assets:   [`/api/employees/${empId}/assets`, 'Assets'],
            docs:     [`/api/employees/${empId}/documents`, 'Documents'],
            journeys: [`/api/hr/journeys?emp_id=${empId}`, 'Onboarding & exit'],
            praise:   [`/api/hr/engage/praise?emp_id=${empId}`, 'Praise'],
        };
        Promise.allSettled(Object.values(sources).map(([u]) => api(u))).then((res) => {
            if (!live) return;
            const out = {}; const bad = [];
            Object.keys(sources).forEach((k, i) => {
                if (res[i].status === 'fulfilled') out[k] = mine(rows(res[i].value), empId);
                else { out[k] = []; if (!/404|not found/i.test(res[i].reason?.message || '')) bad.push(sources[k][1]); }
            });
            setSrc(out); setFailed(bad);
        });
        return () => { live = false; };
    }, [empId]);

    const items = useMemo(() => (src ? buildItems(src, employee) : []), [src, employee]);
    const shown = filter === 'all' ? items : items.filter((i) => i.group === filter);
    const counts = useMemo(() => items.reduce((m, i) => ({ ...m, [i.group]: (m[i.group] || 0) + 1 }), {}), [items]);

    // Upcoming: next work anniversary and birthday
    const upcoming = useMemo(() => {
        const out = [];
        const next = (v) => {
            const d = dayOf(v); if (!d) return null;
            const [, m, dd] = d.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0);
            let n = new Date(t.getFullYear(), m - 1, dd); if (n < t) n = new Date(t.getFullYear() + 1, m - 1, dd);
            return { date: n, days: Math.round((n - t) / 86400000) };
        };
        const doj = dayOf(employee?.doj);
        const a = next(doj);
        if (a && doj) { const yrs = a.date.getFullYear() - Number(doj.slice(0, 4)); if (yrs > 0) out.push({ icon: PartyPopper, tone: 't-violet', text: `${yrs} year${yrs > 1 ? 's' : ''} with the company`, when: a }); }
        const b = next(employee?.dob);
        if (b) out.push({ icon: CalendarHeart, tone: 't-pink', text: 'Birthday', when: b });
        return out.filter((x) => x.when.days <= 60).sort((x, y) => x.when.days - y.when.days);
    }, [employee]);

    if (!empId) return <EpBody><EpMsg>Save the employee first. The timeline fills in as things happen.</EpMsg></EpBody>;

    // Group by year
    const years = [];
    shown.forEach((i) => { const y = i.date.slice(0, 4); const g = years.find((x) => x.y === y); if (g) g.items.push(i); else years.push({ y, items: [i] }); });

    return (
        <EpBody>
            <div className="tw:flex tw:gap-[12px] tw:flex-wrap tw:mb-[14px]">
                <div className={cn(TOP_CARD, 'tw:flex-col tw:min-w-[180px]')}>
                    <span className="tw:text-[12px] tw:text-mute">With the company</span>
                    <b className="tw:text-[18px] tw:font-semibold tw:text-ink">{tenureText(dayOf(employee?.doj)) || '—'}</b>
                    {dayOf(employee?.doj) && <small className="tw:text-[12px] tw:text-mute">since {fmt(dayOf(employee.doj))}</small>}
                </div>
                {upcoming.map((u) => {
                    const Icon = u.icon;
                    return (
                        <div key={u.text} className={cn(TOP_CARD, 'tw:items-center tw:gap-[12px]')}>
                            <i className={cn('tw:w-[34px] tw:h-[34px] tw:rounded-[10px] tw:grid tw:place-items-center tw:not-italic', toneOf(u.tone))}><Icon size={16} /></i>
                            <span className="tw:flex tw:flex-col"><b className="tw:text-[13.5px] tw:font-medium tw:text-ink">{u.text}</b><small className="tw:text-[12px] tw:text-mute">{u.when.days === 0 ? 'Today' : u.when.days === 1 ? 'Tomorrow' : `in ${u.when.days} days · ${u.when.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}</small></span>
                        </div>
                    );
                })}
            </div>

            <Card as="section" aria-labelledby="tl-h">
                <CardHeader look="profile" title={<span id="tl-h">Timeline</span>} sub="Everything that happened, newest first." />
                <div className="tw:flex tw:gap-[6px] tw:flex-wrap tw:pt-0 tw:px-[18px] tw:pb-[12px]" role="tablist" aria-label="Show">
                    {FILTERS.filter(([k]) => k === 'all' || counts[k]).map(([k, l]) => (
                        <button key={k} type="button" role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
                            className={cn(
                                'tw:inline-flex tw:items-center tw:gap-[6px] tw:h-[30px] tw:px-[12px] tw:cursor-pointer tw:border tw:border-solid tw:border-line tw:rounded-[999px] tw:bg-white',
                                'tw:leading-[inherit] tw:text-[12.5px] tw:font-medium tw:text-ink2 tw:hover:border-brand-line',
                                filter === k && 'tw:bg-brand-bg tw:border-brand-line tw:text-brand',
                            )}>
                            {l} <span className={cn('tw:text-[11px] tw:text-mute', filter === k && 'tw:text-brand')}>{k === 'all' ? items.length : counts[k]}</span>
                        </button>
                    ))}
                </div>
                <CardBody look="profile">
                    {src === null ? (
                        <div>{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="tw:my-[14px] tw:mx-0 tw:[background:#f2f4f7]" />)}</div>
                    ) : shown.length === 0 ? (
                        <EpEmpty>Nothing to show yet.</EpEmpty>
                    ) : (
                        years.map((g) => (
                            <div key={g.y} className="tw:[&+&]:mt-[8px]">
                                <h4 className="tw:mt-0 tw:mx-0 tw:mb-[8px] tw:text-[12px] tw:font-medium tw:tracking-[.05em] tw:text-subtle">{g.y}</h4>
                                <ol className="tw:list-none tw:mt-0 tw:mr-0 tw:mb-0 tw:ml-[4px] tw:p-0 tw:relative tw:before:content-[''] tw:before:absolute tw:before:left-[15px] tw:before:top-[8px] tw:before:bottom-[8px] tw:before:w-[2px] tw:before:bg-line2 tw:before:rounded-[2px]">
                                    {g.items.map((i) => {
                                        const Icon = i.icon;
                                        return (
                                            <li key={i.key} className="tw:relative tw:flex tw:gap-[14px] tw:pt-[6px] tw:px-0 tw:pb-[14px]">
                                                <i className={cn('tw:relative tw:z-[1] tw:w-[32px] tw:h-[32px] tw:shrink-0 tw:rounded-[50%] tw:grid tw:place-items-center tw:not-italic tw:[box-shadow:0_0_0_4px_#fff]', toneOf(i.tone))}><Icon size={15} /></i>
                                                <div className="tw:flex-1 tw:min-w-0 tw:pt-[5px]">
                                                    <div className="tw:flex tw:items-baseline tw:gap-[8px] tw:flex-wrap">
                                                        <b className="tw:text-[13.5px] tw:font-medium tw:text-ink">{i.title}</b>
                                                        {i.badge && <span className="tw:text-[11.5px] tw:py-[1px] tw:px-[8px] tw:rounded-[999px] tw:bg-warn-bg tw:text-[#b54708]">{i.badge}</span>}
                                                        <time dateTime={i.date} className="tw:ml-auto tw:text-[12px] tw:text-mute tw:whitespace-nowrap tw:tabular-nums">{fmt(i.date)}</time>
                                                    </div>
                                                    {i.lines?.map((l, n) => <div key={n} className="tw:mt-[2px] tw:text-[13px] tw:text-ink2">{l}</div>)}
                                                    {i.meta ? <div className="tw:mt-[2px] tw:text-[12px] tw:text-mute">{i.meta}</div> : null}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </div>
                        ))
                    )}
                    {failed.length > 0 && <p className="tw:mt-[10px] tw:mx-0 tw:mb-0 tw:text-[12px] tw:text-mute">Could not load: {failed.join(', ')}. The rest of the timeline is complete.</p>}
                </CardBody>
            </Card>
        </EpBody>
    );
}

// the white cards above the timeline (.tl-tenure, .tl-up)
const TOP_CARD = 'tw:flex tw:py-[12px] tw:px-[16px] tw:bg-white tw:border tw:border-solid tw:border-line tw:rounded-[14px] tw:[box-shadow:var(--fl-shadow2)]';
// 't-blue' → the blue icon tile colours
const toneOf = (t) => TONE[String(t).replace(/^t-/, '')] || '';
