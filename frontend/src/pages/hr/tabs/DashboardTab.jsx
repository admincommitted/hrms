// "dashboard" tab of HRModule — the HR team's home screen (modern HR-app style).
// Styles: tw: classes (building blocks in ./dashboard/parts.jsx). Layout is customisable (DashboardCustomizer).
import React, { useEffect, useMemo, useState } from 'react';
import {
    Users, UserPlus, Megaphone, Settings, Check, X, Trash2, Gift, Award, IndianRupee,
    Briefcase, TrendingUp, Wallet, CalendarClock, ChevronRight, Inbox, UserCheck, Palmtree,
    PlayCircle, ClipboardCheck, Sparkles, CalendarHeart, PartyPopper, Sprout, BellRing,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui';
import DashboardCustomizer from '../../../components/DashboardCustomizer';
import { attendanceApi } from '../../../services/hrms.service';
import { useHRModule } from '../context';
import { Avatar, Empty, EmptyBig, HD_FOCUS, HD_FONT, HD_FONT_REST, IconTile, LinkButton, MoreAvatar, Panel, Pill, RowMain, SHIMMER, Skeleton, listClass, rowClass } from './dashboard/parts';
import RequestWindow from './dashboard/RequestWindow';

// ── small helpers ────────────────────────────────────────────────────────────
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
                action={<LinkButton onClick={() => setActiveTab('attendance')}>Open attendance <ChevronRight size={14} /></LinkButton>}>
                <div className="tw:grid tw:grid-cols-[repeat(4,minmax(0,1fr))] tw:gap-[12px] tw:pt-[6px] tw:px-[20px] tw:pb-[4px] tw:max-[760px]:grid-cols-[repeat(2,minmax(0,1fr))]">
                    <Fig value={<>{loading ? '—' : present}<small className={FIG_SMALL}> / {loading ? '—' : total}</small></>} label={<><Dot kind="present" />Present today</>} />
                    <Fig value={loading ? '—' : onLeave} label={<><Dot kind="leave" />On leave</>} />
                    <Fig value={loading ? '—' : absent} label={<><Dot kind="absent" />Not checked in</>} />
                    <Fig accent value={loading ? '—' : `${pct(present, total)}%`} label="Attendance today" />
                </div>
                {week.loading ? <div className={cn(CHART, 'tw:h-[176px] tw:p-0 tw:mt-[18px] tw:mx-[20px] tw:mb-[6px] tw:rounded-[12px]', SHIMMER)} aria-hidden="true" /> : (
                    <div className={cn(CHART, 'tw:h-[200px] tw:pt-[18px] tw:px-[20px] tw:pb-[6px]')} role="img" aria-label={`Attendance for the last 7 days: ${week.days.map((d) => `${d.date.toLocaleDateString('en-IN', { weekday: 'short' })} ${d.present} present`).join(', ')}`}>
                        {week.days.map((d, i) => {
                            const isToday = i === week.days.length - 1;
                            return (
                                <div key={i} className="tw:flex tw:flex-col tw:items-center tw:gap-[6px] tw:h-full tw:min-w-0">
                                    <span className="tw:text-[12px] tw:font-medium tw:text-mute">{d.off ? 'Off' : d.recorded ? `${pct(d.present, d.recorded)}%` : '—'}</span>
                                    <div className={cn('tw:flex-1 tw:w-full tw:max-w-[44px] tw:flex tw:flex-col tw:justify-end tw:gap-[2px] tw:rounded-[10px] tw:bg-[#f9fafb] tw:overflow-hidden', isToday && 'tw:[box-shadow:0_0_0_2px_var(--fl-brand-line)]')} title={`${d.present} present · ${d.leave} on leave · ${d.absent} absent`}>
                                        {!d.off && <>
                                            <Bar kind="absent" value={d.absent} max={maxBar} />
                                            <Bar kind="leave" value={d.leave} max={maxBar} />
                                            <Bar kind="present" value={d.present} max={maxBar} />
                                        </>}
                                    </div>
                                    <span className={cn('tw:text-[12px] tw:font-medium', isToday ? 'tw:text-brand' : 'tw:text-ink2')}>{isToday ? 'Today' : d.date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                                    <span className="tw:text-[11px] tw:text-subtle tw:mt-[-4px]">{d.date.getDate()}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
                <div className="tw:flex tw:flex-wrap tw:gap-[16px] tw:pt-[6px] tw:px-[20px] tw:pb-[4px] tw:text-[12px] tw:text-mute">
                    <span className={LEGEND}><Dot kind="present" />Present</span><span className={LEGEND}><Dot kind="leave" />On leave</span><span className={LEGEND}><Dot kind="absent" />Absent</span>
                    {todayRow && !todayRow.recorded && <span className={cn(LEGEND, 'tw:ml-auto tw:italic')}>Today’s punches are still coming in</span>}
                </div>
            </Panel>
        ),

        quick: (
            <Panel title="Quick actions" icon={Sparkles} tone="pink">
                <div className="tw:grid tw:grid-cols-[repeat(2,minmax(0,1fr))] tw:gap-[12px] tw:pt-[6px] tw:px-[20px] tw:pb-[8px]">
                    <QuickAction icon={UserPlus} tone="purple" title="Add employee" sub="Start onboarding" onClick={() => { setActiveTab('employees'); setEditingEmployee({ isNew: true }); }} />
                    <QuickAction icon={ClipboardCheck} tone="orange" title="Review requests" sub={approvals.length ? `${approvals.length} waiting` : 'All caught up'} badge={approvals.length} onClick={() => setActiveTab('approvals')} />
                    <QuickAction icon={PlayCircle} tone="green" title="Run payroll" sub={new Date().toLocaleDateString('en-IN', { month: 'long' })} onClick={() => setActiveTab('payroll')} />
                    <QuickAction icon={Megaphone} tone="blue" title="Post notice" sub="Reach everyone" onClick={() => setShowNoticeModal(true)} />
                </div>
            </Panel>
        ),

        approvals: (
            <Panel title="Pending approvals" icon={Inbox} tone="orange" count={approvals.length}
                action={<LinkButton onClick={() => setActiveTab('approvals')}>View all <ChevronRight size={14} /></LinkButton>}>
                {loading ? <Skeleton rows={4} /> : approvals.length === 0 ? <Empty icon={Inbox} text="You're all caught up. New leave and advance requests will show up here." /> : (
                    <ul className={listClass}>
                        {approvals.slice(0, 5).map((r, i) => {
                            const name = r.emp || r.full_name || 'Employee';
                            const from = r.from || fmtDay(r.from_date);
                            const to = r.to || fmtDay(r.to_date);
                            const days = r.days || r.total_days || 1;
                            return (
                                <li key={r.id || i} className={rowClass(false)}>
                                    <Avatar name={name} />
                                    <RowMain name={name}>{from ? `${from}${to && to !== from ? ` – ${to}` : ''} · ` : ''}{r.amount ? inr(r.amount) : plural(days, 'day')}</RowMain>
                                    <span className="tw:shrink-0 tw:py-[3px] tw:px-[10px] tw:rounded-[999px] tw:bg-brand-bg tw:text-brand tw:text-[12px] tw:font-medium tw:max-[760px]:hidden">{r.type || r.leave_name || 'Leave'}</span>
                                    <span className="tw:shrink-0 tw:flex tw:gap-[6px]">
                                        <button type="button" className={cn(ICON_BTN, 'tw:text-good tw:hover:bg-good-bg tw:hover:border-[#a6f4c5]')} title="Approve" aria-label={`Approve ${name}`} onClick={() => handleLeaveAction(r.id, 'Approved')}><Check size={16} /></button>
                                        <button type="button" className={cn(ICON_BTN, 'tw:text-bad tw:hover:bg-bad-bg tw:hover:border-[#fecdca]')} title="Reject" aria-label={`Reject ${name}`} onClick={() => handleLeaveAction(r.id, 'Rejected')}><X size={16} /></button>
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
                {approvals.length > 5 && <button type="button" className={cn('tw:mt-[4px] tw:mx-[20px] tw:mb-[8px] tw:p-[8px] tw:[border:1px_dashed_#d0d5dd] tw:rounded-[10px] tw:[background:none] tw:text-brand tw:text-[13px] tw:font-medium tw:cursor-pointer tw:hover:bg-brand-bg', HD_FONT_REST, HD_FOCUS)} onClick={() => setActiveTab('approvals')}>+{approvals.length - 5} more requests</button>}
            </Panel>
        ),

        offtoday: (
            <Panel title="Who's off today" icon={Palmtree} tone="orange" count={offToday.length}>
                {week.loading ? <Skeleton rows={3} /> : offToday.length === 0 ? <Empty icon={UserCheck} text="Everyone is in today." /> : (
                    <>
                        <div className="tw:flex tw:pt-[4px] tw:px-[20px] tw:pb-[6px]" aria-hidden="true">
                            {offToday.slice(0, 6).map((e) => <Avatar key={e.id} name={e.name} size="md" />)}
                            {offToday.length > 6 && <MoreAvatar size="md">+{offToday.length - 6}</MoreAvatar>}
                        </div>
                        <ul className={listClass}>
                            {offToday.slice(0, 4).map((e) => (
                                <li key={e.id} className={rowClass(true)}>
                                    <Avatar name={e.name} />
                                    <RowMain name={e.name}>{[e.role, e.dept].filter((x) => x && x !== '-').join(' · ')}</RowMain>
                                    <Pill tone="leave">On leave</Pill>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </Panel>
        ),

        notices: (
            <Panel title="Announcements" icon={Megaphone} tone="blue" count={notices.length}
                action={<LinkButton onClick={() => setShowNoticeModal(true)}>+ Post</LinkButton>}>
                {loading ? <Skeleton rows={3} /> : notices.length === 0 ? <Empty icon={Megaphone} text="No announcements yet. Post one to reach every employee." /> : (
                    <ul className="tw:list-none tw:m-0 tw:pt-[4px] tw:px-[20px] tw:pb-[6px] tw:flex tw:flex-col tw:gap-[10px]">
                        {notices.slice(0, 3).map((n, i) => (
                            <li key={n.announcement_id || i} className="tw:py-[12px] tw:px-[14px] tw:flex tw:flex-col tw:gap-[4px] tw:rounded-[12px] tw:bg-[#f9fafb] tw:[border:1px_solid_var(--fl-line2)]">
                                <div className="tw:flex tw:items-center tw:gap-[8px]">
                                    <span className={cn('tw:py-[2px] tw:px-[10px] tw:rounded-[999px] tw:text-[12px] tw:font-medium', tagTone(n.category))}>{n.category || 'General'}</span>
                                    <span className="tw:text-[12px] tw:text-subtle">{fmtDay(n.created_at)}</span>
                                    <button type="button" className={cn('tw:w-[30px] tw:h-[30px] tw:[border:1px_solid_transparent] tw:bg-transparent tw:text-subtle tw:grid tw:place-items-center tw:cursor-pointer tw:ml-auto tw:hover:bg-bad-bg tw:hover:text-bad', HD_FONT, HD_FOCUS)} title="Delete announcement" aria-label={`Delete announcement ${n.title}`} onClick={() => handleDeleteNotice(n.announcement_id)}><Trash2 size={14} /></button>
                                </div>
                                <strong className="tw:text-[14px] tw:font-medium tw:leading-[1.4]">{n.title}</strong>
                                {n.body && <p className="tw:m-0 tw:text-[13px] tw:leading-[1.5] tw:text-mute tw:line-clamp-2">{n.body}</p>}
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        ),

        birthdays: (
            <Panel title="Birthdays" icon={Gift} tone="pink" count={birthdays.length}>
                {loading ? <Skeleton rows={3} /> : birthdays.length === 0 ? <Empty icon={Gift} text="No birthdays in the next 30 days." /> : (
                    <ul className={listClass}>
                        {birthdays.slice(0, 5).map((b, i) => {
                            const name = b.full_name || [b.first_name, b.last_name].filter(Boolean).join(' ');
                            const today = b.days_left === 0;
                            return (
                                <li key={b.emp_id || i} className={rowClass(true)}>
                                    <Avatar name={name} />
                                    <RowMain name={name}>{b.desig_name || b.dept_name || ''}</RowMain>
                                    <Pill tone={today ? 'today' : ''}>{today ? 'Today 🎂' : fmtDay(b.dob)}</Pill>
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
                    <ul className={listClass}>
                        {confirmations.slice(0, 5).map((c, i) => {
                            const name = c.full_name || [c.first_name, c.last_name].filter(Boolean).join(' ');
                            return (
                                <li key={c.emp_id || i} className={rowClass(true)}>
                                    <Avatar name={name} />
                                    <RowMain name={name} warn>Ends in {plural(c.days_remaining ?? 0, 'day')}</RowMain>
                                    <Button size="lg" className={cn(CMD_BTN, 'tw:h-[34px] tw:px-[12px] tw:text-[13px]')} onClick={() => openEmployee(c.emp_id)}>Review</Button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Panel>
        ),

        holidays: (
            <Panel title="Upcoming holidays" icon={CalendarHeart} tone="blue" count={holidays.list.length}
                action={<LinkButton onClick={() => setActiveTab('settings')}>Holiday list <ChevronRight size={14} /></LinkButton>}>
                {holidays.loading ? <Skeleton rows={3} /> : holidays.list.length === 0 ? <Empty icon={CalendarHeart} text="No upcoming holidays. Add them in Settings → Company Holidays." /> : (
                    <ul className={listClass}>
                        {holidays.list.slice(0, 5).map((h) => {
                            const n = daysUntil(h.dt);
                            return (
                                <li key={h.ymd + h.name} className={rowClass(true)}>
                                    <span className="tw:w-[40px] tw:h-[42px] tw:shrink-0 tw:flex tw:flex-col tw:items-center tw:justify-center tw:rounded-[10px] tw:bg-ac-blue-bg tw:[border:1px_solid_#d1e9ff] tw:leading-[1.05]" aria-hidden="true">
                                        <b className="tw:text-[15px] tw:font-semibold tw:text-ac-blue">{h.dt.getDate()}</b>
                                        <span className="tw:text-[10.5px] tw:font-medium tw:text-[#175cd3] tw:tracking-[.04em]">{h.dt.toLocaleDateString('en-IN', { month: 'short' })}</span>
                                    </span>
                                    <RowMain name={h.name}>{h.dt.toLocaleDateString('en-IN', { weekday: 'long' })}{h.type ? ` · ${h.type}` : ''}</RowMain>
                                    <Pill tone={n <= 1 ? 'today' : ''}>{whenText(n)}</Pill>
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
                    <ul className={listClass}>
                        {anniversaries.slice(0, 5).map(({ e, years, inDays, next }) => (
                            <li key={e.id} className={rowClass(true, true)} onClick={() => openEmployee(e.empId)}>
                                <Avatar name={e.name} />
                                <RowMain name={e.name}>{plural(years, 'year')} with the company</RowMain>
                                <Pill tone={inDays === 0 ? 'today' : ''}>{inDays === 0 ? 'Today 🎉' : next.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Pill>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        ),

        joiners: (
            <Panel title="New joiners" icon={Sprout} tone="green" count={joiners.length}
                action={<LinkButton onClick={() => setActiveTab('employees')}>All employees <ChevronRight size={14} /></LinkButton>}>
                {joiners.length === 0 ? <Empty icon={Sprout} text="Nobody joined in the last 30 days." /> : (
                    <ul className={listClass}>
                        {joiners.slice(0, 5).map(({ e, doj, ago }) => (
                            <li key={e.id} className={rowClass(true, true)} onClick={() => openEmployee(e.empId)}>
                                <Avatar name={e.name} />
                                <RowMain name={e.name}>{[e.role !== '-' && e.role, e.dept !== '-' && e.dept].filter(Boolean).join(' · ')}</RowMain>
                                <Pill tone={ago === 0 ? 'today' : ''}>{ago === 0 ? 'Joined today' : `Joined ${doj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}</Pill>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        ),
    };
    const shownPanels = dashLayout.widgets.filter((w) => w.on && panels[w.id]);

    return (
        <div className="tw:flex tw:flex-col tw:gap-[24px] tw:text-ink tw:text-[14px] tw:tabular-nums">
            {/* Actions + one-line summary (hd-cmdbar: marker for the no-hover-shadow rule of shell.css) */}
            <div className="hd-cmdbar tw:flex tw:items-center tw:justify-between tw:gap-y-[12px] tw:gap-x-[24px] tw:flex-wrap tw:mt-[-6px]">
                <p className="tw:m-0 tw:text-[15px] tw:text-mute">{loading ? summary : [onLeave ? `${onLeave} on leave today` : 'Everyone is in today', birthdays.some((b) => b.days_left === 0) ? 'a birthday to celebrate 🎂' : null].filter(Boolean).join(' · ')}</p>
                <div className="tw:flex tw:items-center tw:gap-[10px] tw:flex-wrap">
                    <Button size="lg" className={CMD_BTN} onClick={() => setShowCustomize(true)}><Settings size={16} /> Customize</Button>
                    <Button size="lg" className={CMD_BTN} onClick={() => setShowNoticeModal(true)}><Megaphone size={16} /> Post notice</Button>
                    <Button size="lg" variant="primary" className={CMD_BTN} onClick={() => { setActiveTab('employees'); setEditingEmployee({ isNew: true }); }}>
                        <UserPlus size={16} /> Add employee
                    </Button>
                </div>
            </div>

            {/* Pending requests: one alert line; clicking it opens the request window */}
            {!loading && pendingReq.length > 0 && (
                <button type="button" className={cn('tw:group tw:flex tw:items-center tw:gap-[14px] tw:w-full tw:py-[12px] tw:px-[16px] tw:text-left tw:cursor-pointer tw:[border:1px_solid_#fedf89] tw:[background:linear-gradient(90deg,#fffaeb,#fffdf6)] tw:hover:border-[#fec84b] tw:hover:[box-shadow:0_6px_16px_-8px_rgba(181,71,8,.35)] tw:focus-visible:[outline:2px_solid_#f79009] tw:focus-visible:outline-offset-2', HD_FONT)} onClick={() => setReqOpen(true)}>
                    <span className="tw:w-[38px] tw:h-[38px] tw:shrink-0 tw:rounded-[10px] tw:grid tw:place-items-center tw:bg-[#fef0c7] tw:text-[#dc6803]" aria-hidden="true"><BellRing size={18} /></span>
                    <span className="tw:flex-1 tw:min-w-0 tw:flex tw:flex-col tw:gap-[2px]">
                        <b className="tw:text-[14px] tw:font-semibold tw:text-[#7a2e0e]">{plural(pendingReq.length, 'request')} {pendingReq.length === 1 ? 'is' : 'are'} waiting for your approval</b>
                        <span className="tw:text-[12.5px] tw:text-[#93370d] tw:opacity-[.85] tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis">{Object.entries(pendingReq.reduce((m, r) => { const k = reqKind(r); m[k] = (m[k] || 0) + 1; return m; }, {})).map(([k, n]) => `${n} ${k}`).join(' · ')}</span>
                    </span>
                    <span className="tw:flex tw:items-center tw:max-[700px]:hidden" aria-hidden="true">
                        {pendingReq.slice(0, 4).map((r, i) => <Avatar key={r.id || i} name={r.emp || r.full_name || '?'} size="sm" />)}
                        {pendingReq.length > 4 && <MoreAvatar size="sm">+{pendingReq.length - 4}</MoreAvatar>}
                    </span>
                    <span className="tw:inline-flex tw:items-center tw:gap-[4px] tw:h-[34px] tw:py-0 tw:px-[12px] tw:rounded-[9px] tw:bg-[#dc6803] tw:text-[#fff] tw:text-[13px] tw:font-medium tw:whitespace-nowrap tw:group-hover:bg-[#b54708]">Review <ChevronRight size={16} /></span>
                </button>
            )}

            {reqOpen && (
                <RequestWindow
                    requests={pendingReq}
                    onClose={() => setReqOpen(false)}
                    onDecide={(r, action) => { handleLeaveAction(r.id, action); setDecided((d) => new Set(d).add(String(r.id))); }}
                    onOpenAll={() => { setReqOpen(false); setActiveTab('approvals'); }}
                    fmtDay={fmtDay} inr={inr} plural={plural} reqKind={reqKind}
                />
            )}

            {/* Key figures */}
            {shownKpis.length > 0 && (
                <div className="tw:grid tw:grid-cols-[repeat(var(--hd-cols,4),minmax(0,1fr))] tw:gap-[14px] tw:max-[1100px]:grid-cols-[repeat(min(var(--hd-cols,4),4),minmax(0,1fr))] tw:max-[900px]:grid-cols-[repeat(2,minmax(0,1fr))]" style={{ '--hd-cols': shownKpis.length <= 4 ? shownKpis.length : Math.ceil(shownKpis.length / 2) }}>
                    {shownKpis.map(({ id }) => {
                        const k = kpis[id]; const Icon = k.icon;
                        return (
                            <button key={id} type="button" className={KPI} onClick={() => setActiveTab(k.go)} aria-label={`${k.label}: ${loading ? 'loading' : k.value}. Open ${k.label}`}>
                                <span className="tw:contents tw:items-center tw:justify-between tw:w-full tw:mb-[12px]">
                                    <IconTile tone={k.tone} size="kpi" aria-hidden="true"><Icon size={20} className="tw:w-[18px] tw:h-[18px]" /></IconTile>
                                    <ChevronRight size={16} className="tw:text-subtle tw:[grid-area:go] tw:[justify-self:end] tw:w-[14px] tw:h-[14px] tw:hidden" aria-hidden="true" />
                                </span>
                                <span className="tw:[grid-area:label] tw:text-[13px] tw:font-medium tw:text-mute tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis tw:max-w-full">{k.label}</span>
                                <span className={cn('tw:[grid-area:val] tw:text-[22px] tw:font-semibold tw:leading-[1.25] tw:tracking-[-.02em] tw:whitespace-nowrap tw:overflow-hidden tw:text-ellipsis tw:max-w-full', loading ? 'tw:text-[#d0d5dd]' : 'tw:text-ink')}>{loading ? '—' : k.value}</span>
                                {!loading && <span className={cn('tw:[grid-area:chip] tw:[justify-self:end] tw:mt-0 tw:inline-flex tw:items-center tw:py-[1px] tw:px-[8px] tw:rounded-[999px] tw:text-[11.5px] tw:font-medium tw:whitespace-nowrap tw:max-w-full tw:overflow-hidden tw:text-ellipsis', CHIP_TONE[k.chipTone])}>{k.chip}</span>}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Panels */}
            {shownPanels.length > 0 && (
                <div className="tw:grid tw:grid-cols-[repeat(3,minmax(0,1fr))] tw:[grid-auto-flow:row_dense] tw:gap-[24px] tw:items-stretch tw:max-[1180px]:grid-cols-[repeat(2,minmax(0,1fr))] tw:max-[760px]:grid-cols-[1fr]">
                    {shownPanels.map((w) => (
                        <div key={w.id} className={cn('tw:min-w-0 tw:flex', CELL[w.size])}>{panels[w.id]}</div>
                    ))}
                </div>
            )}

            {shownKpis.length === 0 && shownPanels.length === 0 && (
                <EmptyBig>
                    Everything is hidden. <LinkButton onClick={() => setShowCustomize(true)}>Choose what to show</LinkButton>
                </EmptyBig>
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

// ── pieces of the dashboard ─────────────────────────────────────────────────
// cmdbar / panel buttons: shell.css takes their hover shadow away
const CMD_BTN = cn('tw:tabular-nums tw:enabled:hover:[box-shadow:none] tw:[&_svg]:shrink', HD_FOCUS);
const ICON_BTN = cn('tw:w-[36px] tw:h-[36px] tw:[border:1px_solid_var(--fl-line)] tw:bg-[#fff] tw:grid tw:place-items-center tw:cursor-pointer', HD_FONT, HD_FOCUS);
const KPI = cn(
    'tw:relative tw:grid tw:flex-col tw:items-center tw:gap-y-0 tw:gap-x-[12px] tw:text-left tw:min-w-0 tw:py-[14px] tw:px-[16px] tw:cursor-pointer',
    'tw:[border:1px_solid_var(--fl-line)] tw:bg-[#fff] tw:[box-shadow:var(--fl-shadow2)]',
    "tw:grid-cols-[40px_minmax(0,1fr)_auto] tw:[grid-template-areas:'ico_label_label'_'ico_val_chip']",
    'tw:hover:[box-shadow:var(--fl-shadow16)] tw:hover:[transform:translateY(-2px)] tw:hover:border-brand-line tw:motion-reduce:hover:[transform:none]',
    HD_FONT, HD_FOCUS,
);
const CHIP_TONE = { '': 'tw:bg-line2 tw:text-ink2', good: 'tw:bg-good-bg tw:text-[#027a48]', warn: 'tw:bg-warn-bg tw:text-[#b54708]' };
const CELL = {
    1: 'tw:[grid-column:span_1] tw:max-[760px]:[grid-column:1/-1]',
    2: 'tw:[grid-column:span_2] tw:max-[1180px]:[grid-column:1/-1]',
    3: 'tw:[grid-column:1/-1]',
};
const CHART = 'tw:grid tw:grid-cols-[repeat(7,minmax(0,1fr))] tw:gap-[12px] tw:[align-items:end]';
const LEGEND = 'tw:inline-flex tw:items-center tw:gap-[6px]';
const FIG_SMALL = 'tw:text-[15px] tw:font-medium tw:text-mute tw:tracking-[0]';
const DOT = { present: 'tw:bg-brand', leave: 'tw:bg-[#fdb022]', absent: 'tw:bg-[#fda29b]' };
const Dot = ({ kind }) => <i className={cn('tw:w-[9px] tw:h-[9px] tw:rounded-[3px] tw:inline-block tw:shrink-0', DOT[kind])} />;
const Fig = ({ value, label, accent }) => (
    <div className="tw:flex tw:flex-col tw:gap-[4px] tw:min-w-0">
        <span className={cn('tw:text-[26px] tw:font-semibold tw:leading-[1.1] tw:tracking-[-.02em]', accent && 'tw:text-brand')}>{value}</span>
        <span className="tw:flex tw:items-center tw:gap-[6px] tw:text-[13px] tw:text-mute">{label}</span>
    </div>
);
// one coloured part of a day's bar; a part of 0 % is not drawn
const BAR = { present: 'tw:bg-[linear-gradient(180deg,#60a5fa,#2563eb)] tw:rounded-[8px_8px_0_0]', leave: 'tw:bg-[#fdb022]', absent: 'tw:bg-[#fda29b]' };
const Bar = ({ kind, value, max }) => (
    <span className={cn('tw:block tw:w-full tw:[transition:height_.4s_ease] tw:motion-reduce:[transition:none]', BAR[kind], value === 0 && 'tw:hidden')} style={{ height: `${(value / max) * 100}%` }} />
);
const QuickAction = ({ icon: Icon, tone, title, sub, badge, onClick }) => (
    <button type="button" className={cn('tw:relative tw:flex tw:flex-col tw:items-start tw:gap-[4px] tw:p-[16px] tw:min-w-0 tw:text-left tw:[border:1px_solid_var(--fl-line)] tw:bg-[#fff] tw:cursor-pointer tw:hover:border-brand-line tw:hover:bg-[#fcfaff]', HD_FONT, HD_FOCUS)} onClick={onClick}>
        <IconTile tone={tone} size="qa"><Icon size={18} /></IconTile><b className="tw:text-[14px] tw:font-medium tw:text-ink">{title}</b><span className="tw:text-[12px] tw:text-mute">{sub}</span>
        {badge > 0 && <em className="tw:absolute tw:top-[12px] tw:right-[12px] tw:min-w-[22px] tw:h-[22px] tw:py-0 tw:px-[7px] tw:rounded-[999px] tw:bg-[#f04438] tw:text-[#fff] tw:text-[11px] tw:font-semibold tw:not-italic tw:grid tw:place-items-center">{badge}</em>}
    </button>
);
// announcement category -> tag colour
const tagTone = (category) => {
    const t = String(category || 'general').toLowerCase().replace(/\W+/g, '-');
    if (t === 'hr-notice' || t === 'policy') return 'tw:bg-brand-bg tw:text-brand';
    if (t === 'appreciation') return 'tw:bg-good-bg tw:text-good';
    if (t === 'urgent') return 'tw:bg-bad-bg tw:text-bad';
    return 'tw:bg-ac-blue-bg tw:text-ac-blue';
};
