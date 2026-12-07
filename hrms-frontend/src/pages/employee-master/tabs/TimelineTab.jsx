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
import '../timeline.css';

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

    if (!empId) return <div className="ep-body"><div className="ep-msg info">Save the employee first. The timeline fills in as things happen.</div></div>;

    // Group by year
    const years = [];
    shown.forEach((i) => { const y = i.date.slice(0, 4); const g = years.find((x) => x.y === y); if (g) g.items.push(i); else years.push({ y, items: [i] }); });

    return (
        <div className="ep-body">
            <div className="tl-top">
                <div className="tl-tenure">
                    <span>With the company</span>
                    <b>{tenureText(dayOf(employee?.doj)) || '—'}</b>
                    {dayOf(employee?.doj) && <small>since {fmt(dayOf(employee.doj))}</small>}
                </div>
                {upcoming.map((u) => {
                    const Icon = u.icon;
                    return (
                        <div key={u.text} className="tl-up">
                            <i className={u.tone}><Icon size={16} /></i>
                            <span><b>{u.text}</b><small>{u.when.days === 0 ? 'Today' : u.when.days === 1 ? 'Tomorrow' : `in ${u.when.days} days · ${u.when.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}</small></span>
                        </div>
                    );
                })}
            </div>

            <section className="ep-card tl-card" aria-labelledby="tl-h">
                <div className="ep-card-head">
                    <div>
                        <h3 id="tl-h">Timeline</h3>
                        <p>Everything that happened, newest first.</p>
                    </div>
                </div>
                <div className="tl-filters" role="tablist" aria-label="Show">
                    {FILTERS.filter(([k]) => k === 'all' || counts[k]).map(([k, l]) => (
                        <button key={k} type="button" role="tab" aria-selected={filter === k} className={filter === k ? 'is-on' : ''} onClick={() => setFilter(k)}>
                            {l} <span>{k === 'all' ? items.length : counts[k]}</span>
                        </button>
                    ))}
                </div>
                <div className="ep-card-body">
                    {src === null ? (
                        <div className="tl-loading">{[1, 2, 3, 4].map((i) => <div key={i} className="su-skel" style={{ height: 14, borderRadius: 6, background: '#f2f4f7', margin: '14px 0' }} />)}</div>
                    ) : shown.length === 0 ? (
                        <div className="ep-empty">Nothing to show yet.</div>
                    ) : (
                        years.map((g) => (
                            <div key={g.y} className="tl-year">
                                <h4>{g.y}</h4>
                                <ol className="tl-list">
                                    {g.items.map((i) => {
                                        const Icon = i.icon;
                                        return (
                                            <li key={i.key} className="tl-item">
                                                <i className={`tl-dot ${i.tone}`}><Icon size={15} /></i>
                                                <div className="tl-main">
                                                    <div className="tl-title">
                                                        <b>{i.title}</b>
                                                        {i.badge && <span className="tl-badge">{i.badge}</span>}
                                                        <time dateTime={i.date}>{fmt(i.date)}</time>
                                                    </div>
                                                    {i.lines?.map((l, n) => <div key={n} className="tl-line">{l}</div>)}
                                                    {i.meta ? <div className="tl-meta">{i.meta}</div> : null}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </div>
                        ))
                    )}
                    {failed.length > 0 && <p className="tl-failed">Could not load: {failed.join(', ')}. The rest of the timeline is complete.</p>}
                </div>
            </section>
        </div>
    );
}
