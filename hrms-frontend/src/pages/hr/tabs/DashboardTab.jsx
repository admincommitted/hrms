// "dashboard" tab of HRModule — the HR team's home screen (modern HR-app style).
// Styles: pages/dashboard.css (hd-* classes). Layout is customisable (DashboardCustomizer).
import React, { useEffect, useMemo, useState } from 'react';
import {
    Users, UserPlus, Megaphone, Settings, Check, X, Trash2, Gift, Award, IndianRupee,
    Briefcase, TrendingUp, Wallet, CalendarClock, ChevronRight, Inbox, UserCheck, Palmtree,
    PlayCircle, ClipboardCheck, Sparkles, CalendarHeart, PartyPopper, Sprout, BellRing,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import DashboardCustomizer from '../../../components/DashboardCustomizer';
import { attendanceApi } from '../../../services/hrms.service';
import { useHRModule } from '../context';
import { usePhoto } from '../photos';

// ── small helpers ────────────────────────────────────────────────────────────
const AVATAR_TONES = [
    ['#3b82f6', '#eff6ff'], ['#1570ef', '#eff8ff'], ['#039855', '#ecfdf3'], ['#dc6803', '#fffaeb'],
    ['#dd2590', '#fdf2fa'], ['#0e9384', '#f0fdf9'], ['#3b82f6', '#eff6ff'], ['#c4320a', '#fff6ed'],
];
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const toneFor = (name = '') => AVATAR_TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TONES.length];
const Avatar = ({ name, size, src }) => {
    const photo = usePhoto(name, src);
    const [fg, bg] = toneFor(name);
    return (
        <span className={`hd-avatar${size ? ` ${size}` : ''}${photo ? ' has-photo' : ''}`} style={{ color: fg, background: bg }} aria-hidden="true">
            {photo ? <img src={photo} alt="" loading="lazy" onError={(e) => { e.currentTarget.remove(); }} /> : null}
            {initials(name)}
        </span>
    );
};

const fmtDay = (d) => {
    if (!d) return '';
    const dt = new Date(d);
    return Number.isNaN(dt.getTime()) ? String(d) : dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
const inrShort = (n) => {
    const v = Number(n || 0);
    if (v >= 1e7) return `₹${(v / 1e7).toFixed(v >= 1e8 ? 0 : 1)} Cr`;
    if (v >= 1e5) return `₹${(v / 1e5).toFixed(v >= 1e6 ? 0 : 1)} L`;
    return inr(v);
};
const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
const plural = (n, word) => `${n} ${word}${Number(n) === 1 ? '' : 's'}`;

function Panel({ title, icon: Icon, tone = 'purple', count, action, children, className = '' }) {
    return (
        <section className={`hd-panel ${className}`}>
            <header className="hd-panel-head">
                <h3>
                    {Icon && <span className={`hd-ico sm ${tone}`} aria-hidden="true"><Icon size={16} /></span>}
                    {title}{count ? <span className="hd-count">{count}</span> : null}
                </h3>
                {action}
            </header>
            <div className="hd-panel-body">{children}</div>
        </section>
    );
}

const Empty = ({ icon: Icon, text }) => (
    <div className="hd-empty"><span className="hd-ico gray" aria-hidden="true"><Icon size={18} /></span><span>{text}</span></div>
);

const Skeleton = ({ rows = 3 }) => (
    <ul className="hd-list" aria-hidden="true">
        {Array.from({ length: rows }).map((_, i) => (
            <li key={i} className="hd-row"><span className="hd-sk circle" /><span className="hd-sk line" /></li>
        ))}
    </ul>
);

// ── last 7 days of attendance, from the monthly matrix (current + previous month) ──
const PRESENT = new Set(['P', 'LT', 'HD', 'OT', 'MISSING']);
const LEAVE = new Set(['L', 'LEAVE']);
// Local YYYY-MM-DD of a date-ish value (API dates may be UTC midnight or local midnight)
const ymdLocal = (v) => {
    if (!v) return null;
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    const d = new Date(v); if (Number.isNaN(d.getTime())) return null;
    const utc = d.getUTCHours() === 0 && d.getUTCMinutes() === 0;
    const y = utc ? d.getUTCFullYear() : d.getFullYear(), m = (utc ? d.getUTCMonth() : d.getMonth()) + 1, day = utc ? d.getUTCDate() : d.getDate();
    return `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};
const dateOf = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d); };
const daysUntil = (dt) => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((dt - t) / 86400000); };
const whenText = (n) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`);

// Next company holidays (this year and next, so December still shows January)
function useUpcomingHolidays() {
    const [state, setState] = useState({ loading: true, list: [] });
    useEffect(() => {
        let alive = true;
        const y = new Date().getFullYear();
        const h = { Authorization: 'Bearer ' + localStorage.getItem('token') };
        Promise.all([y, y + 1].map((yr) => fetch(`/api/hr-masters/holidays?year=${yr}`, { headers: h }).then((r) => r.json()).catch(() => ({}))))
            .then((res) => {
                if (!alive) return;
                const seen = new Set();
                const list = res.flatMap((r) => (Array.isArray(r) ? r : r.data || []))
                    .map((x) => ({ name: x.holiday_name || x.name, ymd: ymdLocal(x.holiday_date || x.date), type: x.holiday_type || x.type || '' }))
                    .filter((x) => x.name && x.ymd && !seen.has(x.ymd + x.name) && seen.add(x.ymd + x.name))
                    .map((x) => ({ ...x, dt: dateOf(x.ymd) }))
                    .filter((x) => daysUntil(x.dt) >= 0)
                    .sort((a, b) => a.dt - b.dt);
                setState({ loading: false, list });
            });
        return () => { alive = false; };
    }, []);
    return state;
}

function useWeekAttendance() {
    const [state, setState] = useState({ loading: true, days: [], todayLeave: [] });
    useEffect(() => {
        let stale = false;
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() - (6 - i)); return d; });
        const months = [...new Set(days.map((d) => `${d.getFullYear()}-${d.getMonth() + 1}`))];
        Promise.all(months.map((k) => {
            const [y, m] = k.split('-').map(Number);
            return attendanceApi.getMonthlyMatrix({ month: m, year: y }).then((r) => [k, (r && r.data) || {}]).catch(() => [k, {}]);
        })).then((res) => {
            if (stale) return;
            const byMonth = Object.fromEntries(res);
            const empCodes = new Set(res.flatMap(([, m]) => Object.keys(m)));
            const out = days.map((d) => {
                const m = byMonth[`${d.getFullYear()}-${d.getMonth() + 1}`] || {};
                let present = 0, leave = 0, absent = 0, recorded = 0;
                for (const code of Object.keys(m)) {
                    const s = String(m[code]?.[d.getDate()]?.status || '').toUpperCase();
                    if (!s) continue;
                    recorded++;
                    if (PRESENT.has(s)) present++; else if (LEAVE.has(s)) leave++; else if (s === 'A') absent++;
                }
                const off = d.getDay() === 0 && present === 0;
                return { date: d, present, leave, absent, recorded, off };
            });
            const tm = byMonth[`${today.getFullYear()}-${today.getMonth() + 1}`] || {};
            const todayLeave = Object.keys(tm).filter((c) => LEAVE.has(String(tm[c]?.[today.getDate()]?.status || '').toUpperCase()));
            setState({ loading: false, days: out, total: empCodes.size, todayLeave });
        });
        return () => { stale = true; };
    }, []);
    return state;
}

// Short name of what was requested ("Casual Leave", "attendance", "advance"…)
const reqKind = (r) => r.leave_name || (r.type && r.type !== 'Leave' ? r.type : 'Leave');

// Side window listing every pending request with Approve / Reject
function RequestWindow({ requests, onClose, onDecide, onOpenAll }) {
    useEffect(() => {
        const esc = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', esc);
        return () => document.removeEventListener('keydown', esc);
    }, [onClose]);
    return createPortal(
        <div className="hd-rw-wrap" role="dialog" aria-modal="true" aria-labelledby="hd-rw-title">
            <div className="hd-rw-backdrop" onClick={onClose} />
            <aside className="hd-rw">
                <header className="hd-rw-head">
                    <span className="hd-ico orange sm" aria-hidden="true"><Inbox size={16} /></span>
                    <h2 id="hd-rw-title">Pending requests</h2>
                    <span className="hd-req-count">{requests.length}</span>
                    <button type="button" className="hd-rw-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
                </header>
                <div className="hd-rw-body">
                    {requests.length === 0 ? (
                        <p className="hd-req-none"><Check size={15} /> All done — no requests left.</p>
                    ) : requests.map((r, i) => {
                        const name = r.emp || r.full_name || 'Employee';
                        const from = r.from || fmtDay(r.from_date);
                        const to = r.to || fmtDay(r.to_date);
                        const days = Number(r.days || r.total_days || 1);
                        return (
                            <article key={r.id || i} className="hd-req-card">
                                <div className="hd-req-who">
                                    <Avatar name={name} />
                                    <p><b>{name}</b> applied for <b>{reqKind(r)}</b>{r.role ? <span className="hd-req-role"> · {r.role}</span> : null}</p>
                                </div>
                                <div className="hd-req-meta">
                                    <span><CalendarClock size={13} /> {from ? `${from}${to && to !== from ? ` – ${to}` : ''}` : '—'}</span>
                                    <span>{r.amount ? inr(r.amount) : plural(days, 'day')}</span>
                                    {r.appliedAt && <span>Applied {r.appliedAt}</span>}
                                </div>
                                {r.reason && <p className="hd-req-reason wrap">“{r.reason}”</p>}
                                <div className="hd-req-actions">
                                    <button type="button" className="hd-req-btn ok" onClick={() => onDecide(r, 'Approved')}><Check size={14} /> Approve</button>
                                    <button type="button" className="hd-req-btn no" onClick={() => onDecide(r, 'Rejected')}><X size={14} /> Reject</button>
                                </div>
                            </article>
                        );
                    })}
                </div>
                <footer className="hd-rw-foot">
                    <button type="button" className="hd-btn" onClick={onOpenAll}>Open Approvals page <ChevronRight size={15} /></button>
                </footer>
            </aside>
        </div>,
        document.body
    );
}

export default function DashboardTab() {
    const {
        dashLayout,
        dashLoading,
        dashStats,
        employees,
        handleDeleteNotice,
        handleLeaveAction,
        leaves,
        setActiveTab,
        setEditingEmployee,
        setShowCustomize,
        setShowNoticeModal,
        showCustomize,
        updateDashLayout,
    } = useHRModule();

    const s = dashStats || {};
    const loading = !!dashLoading && !dashStats;
    const week = useWeekAttendance();

    // ── numbers ──────────────────────────────────────────────────────────────
    const total = Number(s.total_employees || 0);
    const present = Number(s.active_present || 0);
    const onLeave = Number(s.on_leave || 0);
    const absent = Math.max(0, total - present - onLeave);
    const payroll = Number(s.mtd_payroll?.amount ?? s.mtd_payroll_raw ?? (typeof s.mtd_payroll === 'number' ? s.mtd_payroll : 0)) || 0;
    const approvals = s.pending_approvals || (leaves || []).filter((l) => l.status === 'Pending');
    const [reqOpen, setReqOpen] = useState(false);
    const [decided, setDecided] = useState(() => new Set());   // approved/rejected here, hidden at once
    const pendingReq = approvals.filter((r) => !decided.has(String(r.id)));
    const notices = s.notices || [];
    const birthdays = s.upcoming_birthdays || s.birthdays || [];
    const confirmations = s.upcoming_confirmations || s.confirmations || [];
    const loanAmt = s.active_loans_amount && s.active_loans_amount !== '₹0' ? s.active_loans_amount : null;

    const empByCode = useMemo(() => Object.fromEntries((employees || []).map((e) => [e.id, e])), [employees]);
    const offToday = week.todayLeave.map((c) => empByCode[c]).filter(Boolean);
    const holidays = useUpcomingHolidays();

    // Work anniversaries in the next 30 days, and people who joined in the last 30 days
    const { anniversaries, joiners } = useMemo(() => {
        const t = new Date(); t.setHours(0, 0, 0, 0);
        const ann = []; const joined = [];
        (employees || []).forEach((e) => {
            const ymd = ymdLocal(e.doj); if (!ymd) return;
            const doj = dateOf(ymd);
            const since = daysUntil(doj);
            if (since <= 0 && since >= -30) joined.push({ e, doj, ago: -since });
            let next = new Date(t.getFullYear(), doj.getMonth(), doj.getDate());
            if (next < t) next = new Date(t.getFullYear() + 1, doj.getMonth(), doj.getDate());
            const years = next.getFullYear() - doj.getFullYear();
            const inDays = daysUntil(next);
            if (years >= 1 && inDays <= 30) ann.push({ e, years, inDays, next });
        });
        ann.sort((a, b) => a.inDays - b.inDays);
        joined.sort((a, b) => a.ago - b.ago);
        return { anniversaries: ann, joiners: joined };
    }, [employees]);

    const summary = loading ? 'Loading today’s numbers…' : [
        approvals.length ? `${plural(approvals.length, 'request')} waiting for you` : 'No requests waiting for you',
        onLeave ? `${onLeave} on leave today` : null,
        birthdays.some((b) => b.days_left === 0) ? 'a birthday to celebrate 🎂' : null,
    ].filter(Boolean).join(' · ');

    const openEmployee = (empId) => {
        const emp = (employees || []).find((e) => e.empId === empId || e.id === empId);
        setActiveTab('employees');
        if (emp) setEditingEmployee(emp);
    };

    // ── key figures (each one can be shown/hidden in Customize) ─────────────
    const kpis = {
        employees: { icon: Users, tone: 'purple', label: 'Total employees', value: total, chip: s.new_this_month ? `+${s.new_this_month} this month` : 'No joiners this month', chipTone: s.new_this_month ? 'good' : '', go: 'employees' },
        present: { icon: UserCheck, tone: 'green', label: 'Present today', value: present, chip: `${pct(present, total)}% attendance`, chipTone: pct(present, total) >= 90 ? 'good' : 'warn', go: 'attendance' },
        leave: { icon: Palmtree, tone: 'orange', label: 'On leave today', value: onLeave, chip: `${pct(onLeave, total)}% of workforce`, chipTone: '', go: 'approvals' },
        payroll: { icon: IndianRupee, tone: 'blue', label: 'Payroll this month', value: inrShort(payroll), chip: payroll > 0 ? 'Processed' : 'Not run yet', chipTone: payroll > 0 ? 'good' : 'warn', go: 'payroll' },
        vacancies: { icon: Briefcase, tone: 'pink', label: 'Open vacancies', value: s.open_vacancies ?? 0, chip: `${s.high_priority_vacancies ?? 0} urgent`, chipTone: s.high_priority_vacancies ? 'warn' : '', go: 'recruitment' },
        appraisals: { icon: TrendingUp, tone: 'teal', label: 'Appraisals due', value: s.appraisals_due ?? 0, chip: 'Current cycle', chipTone: '', go: 'performance' },
        loans: { icon: Wallet, tone: 'blue', label: 'Active loans', value: s.active_loans ?? s.active_loans_count ?? 0, chip: loanAmt ? `${loanAmt} due` : 'Nothing due', chipTone: '', go: 'claims' },
        notice: { icon: CalendarClock, tone: 'orange', label: 'Serving notice', value: s.in_notice_period ?? 0, chip: 'F&F to settle', chipTone: s.in_notice_period ? 'warn' : '', go: 'employees' },
    };
    const shownKpis = dashLayout.kpis.filter((k) => k.on && kpis[k.id]);

    // ── panels ───────────────────────────────────────────────────────────────
    const maxBar = Math.max(1, ...week.days.map((d) => d.present + d.leave + d.absent));
    const todayRow = week.days[week.days.length - 1];

    const panels = {
        week: (
            <Panel title="Attendance this week" icon={TrendingUp} tone="purple"
                action={<button type="button" className="hd-link" onClick={() => setActiveTab('attendance')}>Open attendance <ChevronRight size={14} /></button>}>
                <div className="hd-week-top">
                    <div className="hd-fig"><span className="hd-big">{loading ? '—' : present}<small> / {loading ? '—' : total}</small></span><span className="hd-fig-label"><i className="dot present" />Present today</span></div>
                    <div className="hd-fig"><span className="hd-big">{loading ? '—' : onLeave}</span><span className="hd-fig-label"><i className="dot leave" />On leave</span></div>
                    <div className="hd-fig"><span className="hd-big">{loading ? '—' : absent}</span><span className="hd-fig-label"><i className="dot absent" />Not checked in</span></div>
                    <div className="hd-fig"><span className="hd-big accent">{loading ? '—' : `${pct(present, total)}%`}</span><span className="hd-fig-label">Attendance today</span></div>
                </div>
                {week.loading ? <div className="hd-chart is-loading" aria-hidden="true" /> : (
                    <div className="hd-chart" role="img" aria-label={`Attendance for the last 7 days: ${week.days.map((d) => `${d.date.toLocaleDateString('en-IN', { weekday: 'short' })} ${d.present} present`).join(', ')}`}>
                        {week.days.map((d, i) => {
                            const isToday = i === week.days.length - 1;
                            return (
                                <div key={i} className={`hd-bar-col${isToday ? ' is-today' : ''}`}>
                                    <span className="hd-bar-val">{d.off ? 'Off' : d.recorded ? `${pct(d.present, d.recorded)}%` : '—'}</span>
                                    <div className="hd-bar-track" title={`${d.present} present · ${d.leave} on leave · ${d.absent} absent`}>
                                        {!d.off && <>
                                            <span className="seg absent" style={{ height: `${(d.absent / maxBar) * 100}%` }} />
                                            <span className="seg leave" style={{ height: `${(d.leave / maxBar) * 100}%` }} />
                                            <span className="seg present" style={{ height: `${(d.present / maxBar) * 100}%` }} />
                                        </>}
                                    </div>
                                    <span className="hd-bar-day">{isToday ? 'Today' : d.date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                                    <span className="hd-bar-date">{d.date.getDate()}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
                <div className="hd-legend"><span><i className="dot present" />Present</span><span><i className="dot leave" />On leave</span><span><i className="dot absent" />Absent</span>{todayRow && !todayRow.recorded && <span className="muted">Today’s punches are still coming in</span>}</div>
            </Panel>
        ),

        quick: (
            <Panel title="Quick actions" icon={Sparkles} tone="pink">
                <div className="hd-quick-grid">
                    <button type="button" className="hd-qa" onClick={() => { setActiveTab('employees'); setEditingEmployee({ isNew: true }); }}>
                        <span className="hd-ico purple"><UserPlus size={18} /></span><b>Add employee</b><span>Start onboarding</span>
                    </button>
                    <button type="button" className="hd-qa" onClick={() => setActiveTab('approvals')}>
                        <span className="hd-ico orange"><ClipboardCheck size={18} /></span><b>Review requests</b><span>{approvals.length ? `${approvals.length} waiting` : 'All caught up'}</span>
                        {approvals.length > 0 && <em className="hd-qa-badge">{approvals.length}</em>}
                    </button>
                    <button type="button" className="hd-qa" onClick={() => setActiveTab('payroll')}>
                        <span className="hd-ico green"><PlayCircle size={18} /></span><b>Run payroll</b><span>{new Date().toLocaleDateString('en-IN', { month: 'long' })}</span>
                    </button>
                    <button type="button" className="hd-qa" onClick={() => setShowNoticeModal(true)}>
                        <span className="hd-ico blue"><Megaphone size={18} /></span><b>Post notice</b><span>Reach everyone</span>
                    </button>
                </div>
            </Panel>
        ),

        approvals: (
            <Panel title="Pending approvals" icon={Inbox} tone="orange" count={approvals.length}
                action={<button type="button" className="hd-link" onClick={() => setActiveTab('approvals')}>View all <ChevronRight size={14} /></button>}>
                {loading ? <Skeleton rows={4} /> : approvals.length === 0 ? <Empty icon={Inbox} text="You're all caught up. New leave and advance requests will show up here." /> : (
                    <ul className="hd-list">
                        {approvals.slice(0, 5).map((r, i) => {
                            const name = r.emp || r.full_name || 'Employee';
                            const from = r.from || fmtDay(r.from_date);
                            const to = r.to || fmtDay(r.to_date);
                            const days = r.days || r.total_days || 1;
                            return (
                                <li key={r.id || i} className="hd-row">
                                    <Avatar name={name} />
                                    <div className="hd-main">
                                        <strong>{name}</strong>
                                        <span>{from ? `${from}${to && to !== from ? ` – ${to}` : ''} · ` : ''}{r.amount ? inr(r.amount) : plural(days, 'day')}</span>
                                    </div>
                                    <span className="hd-chip">{r.type || r.leave_name || 'Leave'}</span>
                                    <span className="hd-actions">
                                        <button type="button" className="hd-icon ok" title="Approve" aria-label={`Approve ${name}`} onClick={() => handleLeaveAction(r.id, 'Approved')}><Check size={16} /></button>
                                        <button type="button" className="hd-icon no" title="Reject" aria-label={`Reject ${name}`} onClick={() => handleLeaveAction(r.id, 'Rejected')}><X size={16} /></button>
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
                {approvals.length > 5 && <button type="button" className="hd-more" onClick={() => setActiveTab('approvals')}>+{approvals.length - 5} more requests</button>}
            </Panel>
        ),

        offtoday: (
            <Panel title="Who's off today" icon={Palmtree} tone="orange" count={offToday.length}>
                {week.loading ? <Skeleton rows={3} /> : offToday.length === 0 ? <Empty icon={UserCheck} text="Everyone is in today." /> : (
                    <>
                        <div className="hd-stack" aria-hidden="true">
                            {offToday.slice(0, 6).map((e) => <Avatar key={e.id} name={e.name} size="md" />)}
                            {offToday.length > 6 && <span className="hd-avatar md more">+{offToday.length - 6}</span>}
                        </div>
                        <ul className="hd-list compact">
                            {offToday.slice(0, 4).map((e) => (
                                <li key={e.id} className="hd-row">
                                    <Avatar name={e.name} />
                                    <div className="hd-main"><strong>{e.name}</strong><span>{[e.role, e.dept].filter((x) => x && x !== '-').join(' · ')}</span></div>
                                    <span className="hd-pill leave">On leave</span>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </Panel>
        ),

        notices: (
            <Panel title="Announcements" icon={Megaphone} tone="blue" count={notices.length}
                action={<button type="button" className="hd-link" onClick={() => setShowNoticeModal(true)}>+ Post</button>}>
                {loading ? <Skeleton rows={3} /> : notices.length === 0 ? <Empty icon={Megaphone} text="No announcements yet. Post one to reach every employee." /> : (
                    <ul className="hd-notices">
                        {notices.slice(0, 3).map((n, i) => (
                            <li key={n.announcement_id || i}>
                                <div className="hd-notice-top">
                                    <span className={`hd-tag t-${String(n.category || 'general').toLowerCase().replace(/\W+/g, '-')}`}>{n.category || 'General'}</span>
                                    <span className="hd-date">{fmtDay(n.created_at)}</span>
                                    <button type="button" className="hd-icon ghost" title="Delete announcement" aria-label={`Delete announcement ${n.title}`} onClick={() => handleDeleteNotice(n.announcement_id)}><Trash2 size={14} /></button>
                                </div>
                                <strong>{n.title}</strong>
                                {n.body && <p>{n.body}</p>}
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        ),

        birthdays: (
            <Panel title="Birthdays" icon={Gift} tone="pink" count={birthdays.length}>
                {loading ? <Skeleton rows={3} /> : birthdays.length === 0 ? <Empty icon={Gift} text="No birthdays in the next 30 days." /> : (
                    <ul className="hd-list compact">
                        {birthdays.slice(0, 5).map((b, i) => {
                            const name = b.full_name || [b.first_name, b.last_name].filter(Boolean).join(' ');
                            const today = b.days_left === 0;
                            return (
                                <li key={b.emp_id || i} className="hd-row">
                                    <Avatar name={name} />
                                    <div className="hd-main"><strong>{name}</strong><span>{b.desig_name || b.dept_name || ''}</span></div>
                                    <span className={`hd-pill${today ? ' today' : ''}`}>{today ? 'Today 🎂' : fmtDay(b.dob)}</span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Panel>
        ),

        confirmations: (
            <Panel title="Probation ending" icon={Award} tone="teal" count={confirmations.length}>
                {loading ? <Skeleton rows={3} /> : confirmations.length === 0 ? <Empty icon={Award} text="No probations end in the next 30 days." /> : (
                    <ul className="hd-list compact">
                        {confirmations.slice(0, 5).map((c, i) => {
                            const name = c.full_name || [c.first_name, c.last_name].filter(Boolean).join(' ');
                            return (
                                <li key={c.emp_id || i} className="hd-row">
                                    <Avatar name={name} />
                                    <div className="hd-main">
                                        <strong>{name}</strong>
                                        <span className="warn">Ends in {plural(c.days_remaining ?? 0, 'day')}</span>
                                    </div>
                                    <button type="button" className="hd-btn small" onClick={() => openEmployee(c.emp_id)}>Review</button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Panel>
        ),

        holidays: (
            <Panel title="Upcoming holidays" icon={CalendarHeart} tone="blue" count={holidays.list.length}
                action={<button type="button" className="hd-link" onClick={() => setActiveTab('settings')}>Holiday list <ChevronRight size={14} /></button>}>
                {holidays.loading ? <Skeleton rows={3} /> : holidays.list.length === 0 ? <Empty icon={CalendarHeart} text="No upcoming holidays. Add them in Settings → Company Holidays." /> : (
                    <ul className="hd-list compact">
                        {holidays.list.slice(0, 5).map((h) => {
                            const n = daysUntil(h.dt);
                            return (
                                <li key={h.ymd + h.name} className="hd-row">
                                    <span className="hd-cal" aria-hidden="true">
                                        <b>{h.dt.getDate()}</b>
                                        <span>{h.dt.toLocaleDateString('en-IN', { month: 'short' })}</span>
                                    </span>
                                    <div className="hd-main"><strong>{h.name}</strong><span>{h.dt.toLocaleDateString('en-IN', { weekday: 'long' })}{h.type ? ` · ${h.type}` : ''}</span></div>
                                    <span className={`hd-pill${n <= 1 ? ' today' : ''}`}>{whenText(n)}</span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Panel>
        ),

        anniversaries: (
            <Panel title="Work anniversaries" icon={PartyPopper} tone="purple" count={anniversaries.length}>
                {anniversaries.length === 0 ? <Empty icon={PartyPopper} text="No work anniversaries in the next 30 days." /> : (
                    <ul className="hd-list compact">
                        {anniversaries.slice(0, 5).map(({ e, years, inDays, next }) => (
                            <li key={e.id} className="hd-row hd-click" onClick={() => openEmployee(e.empId)}>
                                <Avatar name={e.name} />
                                <div className="hd-main"><strong>{e.name}</strong><span>{plural(years, 'year')} with the company</span></div>
                                <span className={`hd-pill${inDays === 0 ? ' today' : ''}`}>{inDays === 0 ? 'Today 🎉' : next.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        ),

        joiners: (
            <Panel title="New joiners" icon={Sprout} tone="green" count={joiners.length}
                action={<button type="button" className="hd-link" onClick={() => setActiveTab('employees')}>All employees <ChevronRight size={14} /></button>}>
                {joiners.length === 0 ? <Empty icon={Sprout} text="Nobody joined in the last 30 days." /> : (
                    <ul className="hd-list compact">
                        {joiners.slice(0, 5).map(({ e, doj, ago }) => (
                            <li key={e.id} className="hd-row hd-click" onClick={() => openEmployee(e.empId)}>
                                <Avatar name={e.name} />
                                <div className="hd-main"><strong>{e.name}</strong><span>{[e.role !== '-' && e.role, e.dept !== '-' && e.dept].filter(Boolean).join(' · ')}</span></div>
                                <span className={`hd-pill${ago === 0 ? ' today' : ''}`}>{ago === 0 ? 'Joined today' : `Joined ${doj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        ),
    };
    const shownPanels = dashLayout.widgets.filter((w) => w.on && panels[w.id]);

    return (
        <div className="hd">
            {/* Actions + one-line summary */}
            <div className="hd-cmdbar">
                <p className="hd-summary">{loading ? summary : [onLeave ? `${onLeave} on leave today` : 'Everyone is in today', birthdays.some((b) => b.days_left === 0) ? 'a birthday to celebrate 🎂' : null].filter(Boolean).join(' · ')}</p>
                <div className="hd-cmds">
                    <button type="button" className="hd-btn" onClick={() => setShowCustomize(true)}><Settings size={16} /> Customize</button>
                    <button type="button" className="hd-btn" onClick={() => setShowNoticeModal(true)}><Megaphone size={16} /> Post notice</button>
                    <button type="button" className="hd-btn primary" onClick={() => { setActiveTab('employees'); setEditingEmployee({ isNew: true }); }}>
                        <UserPlus size={16} /> Add employee
                    </button>
                </div>
            </div>

            {/* Pending requests: one alert line; clicking it opens the request window */}
            {!loading && pendingReq.length > 0 && (
                <button type="button" className="hd-alert" onClick={() => setReqOpen(true)}>
                    <span className="hd-alert-ico" aria-hidden="true"><BellRing size={18} /></span>
                    <span className="hd-alert-text">
                        <b>{plural(pendingReq.length, 'request')} {pendingReq.length === 1 ? 'is' : 'are'} waiting for your approval</b>
                        <span>{Object.entries(pendingReq.reduce((m, r) => { const k = reqKind(r); m[k] = (m[k] || 0) + 1; return m; }, {})).map(([k, n]) => `${n} ${k}`).join(' · ')}</span>
                    </span>
                    <span className="hd-alert-faces" aria-hidden="true">
                        {pendingReq.slice(0, 4).map((r, i) => <Avatar key={r.id || i} name={r.emp || r.full_name || '?'} size="sm" />)}
                        {pendingReq.length > 4 && <span className="hd-avatar sm more">+{pendingReq.length - 4}</span>}
                    </span>
                    <span className="hd-alert-go">Review <ChevronRight size={16} /></span>
                </button>
            )}

            {reqOpen && (
                <RequestWindow
                    requests={pendingReq}
                    onClose={() => setReqOpen(false)}
                    onDecide={(r, action) => { handleLeaveAction(r.id, action); setDecided((d) => new Set(d).add(String(r.id))); }}
                    onOpenAll={() => { setReqOpen(false); setActiveTab('approvals'); }}
                />
            )}

            {/* Key figures */}
            {shownKpis.length > 0 && (
                <div className="hd-kpis" style={{ '--hd-cols': shownKpis.length <= 4 ? shownKpis.length : Math.ceil(shownKpis.length / 2) }}>
                    {shownKpis.map(({ id }) => {
                        const k = kpis[id]; const Icon = k.icon;
                        return (
                            <button key={id} type="button" className="hd-kpi" onClick={() => setActiveTab(k.go)} aria-label={`${k.label}: ${loading ? 'loading' : k.value}. Open ${k.label}`}>
                                <span className="hd-kpi-top">
                                    <span className={`hd-ico ${k.tone}`} aria-hidden="true"><Icon size={20} /></span>
                                    <ChevronRight size={16} className="hd-kpi-go" aria-hidden="true" />
                                </span>
                                <span className="hd-kpi-label">{k.label}</span>
                                <span className={`hd-kpi-value${loading ? ' is-loading' : ''}`}>{loading ? '—' : k.value}</span>
                                {!loading && <span className={`hd-chip-sm ${k.chipTone}`}>{k.chip}</span>}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Panels */}
            {shownPanels.length > 0 && (
                <div className="hd-grid">
                    {shownPanels.map((w) => (
                        <div key={w.id} className={`hd-cell span-${w.size}`}>{panels[w.id]}</div>
                    ))}
                </div>
            )}

            {shownKpis.length === 0 && shownPanels.length === 0 && (
                <div className="hd-empty big">
                    Everything is hidden. <button type="button" className="hd-link" onClick={() => setShowCustomize(true)}>Choose what to show</button>
                </div>
            )}

            <DashboardCustomizer
                open={showCustomize}
                layout={dashLayout}
                onChange={updateDashLayout}
                onClose={() => setShowCustomize(false)}
                kpiLabels={Object.fromEntries(Object.entries(kpis).map(([id, k]) => [id, k.label]))}
                widgetLabels={{ week: 'Attendance this week', quick: 'Quick actions', approvals: 'Pending approvals', offtoday: "Who's off today", notices: 'Announcements', birthdays: 'Birthdays', confirmations: 'Probation ending', holidays: 'Upcoming holidays', anniversaries: 'Work anniversaries', joiners: 'New joiners' }}
            />
        </div>
    );
}
