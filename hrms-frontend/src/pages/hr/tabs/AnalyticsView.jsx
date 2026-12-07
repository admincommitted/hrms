// Reports › Analytics — headcount, joiners & exits, attrition, department mix,
// tenure, gender, hiring funnel and people-health signals.
// Built from the employee list plus the other modules' APIs; a module that fails
// to load just leaves its tile empty.
import { useEffect, useMemo, useState } from 'react';
import { Activity, BarChart3, Briefcase, GraduationCap, HeartPulse, LogOut, Timer, UserPlus, Users } from 'lucide-react';
import { api } from '../../../services/suite.api';
import { useEmployeeIndex } from '../suite';
import '../analytics.css';

// Reference categorical order (dataviz skill palette) — slot 1 blue, 2 orange, 3 aqua
const C = { s1: '#2a78d6', s2: '#eb6834', s3: '#1baf7a', s4: '#eda100', s5: '#e87ba4' };
const MONTHS = 12;

const dateOf = (v) => { if (!v || !/^\d{4}-\d{2}-\d{2}/.test(String(v))) return null; const d = new Date(v); return isNaN(d) ? null : d; };
const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const monthLabel = (d) => d.toLocaleDateString('en-IN', { month: 'short' });
const fmt1 = (n) => (Math.round(n * 10) / 10).toLocaleString('en-IN');

/** Shared hover tooltip: children call show(e, text) / hide(). */
function useTip() {
    const [tip, setTip] = useState(null);
    return {
        tip,
        show: (e, lines) => { const r = e.currentTarget.closest('.an-chart').getBoundingClientRect(); setTip({ x: e.clientX - r.left, y: e.clientY - r.top, lines }); },
        hide: () => setTip(null),
        node: tip ? <div className="an-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">{tip.lines.map((l, i) => <div key={i} className={i ? '' : 'h'}>{l}</div>)}</div> : null,
    };
}

export default function AnalyticsView() {
    const { employees } = useEmployeeIndex();
    const [extra, setExtra] = useState({});
    useEffect(() => {
        const now = new Date(); const y = now.getFullYear(); const m = String(now.getMonth() + 1).padStart(2, '0');
        const last = new Date(y, now.getMonth() + 1, 0).getDate();
        const calls = {
            exits: api('/api/hr/journeys', { query: { kind: 'EXIT' } }),
            jobs: api('/api/hr/hiring/jobs'),
            cands: api('/api/hr/hiring/candidates'),
            surveys: api('/api/hr/surveys'),
            courses: api('/api/hr/learning/courses'),
            ts: api('/api/hr/timesheets/summary', { query: { from: `${y}-${m}-01`, to: `${y}-${m}-${last}` } }),
        };
        Promise.allSettled(Object.values(calls)).then((res) => {
            const out = {}; Object.keys(calls).forEach((k, i) => { out[k] = res[i].status === 'fulfilled' ? res[i].value : null; }); setExtra(out);
        });
    }, []);

    const m = useMemo(() => {
        const now = new Date(); now.setHours(0, 0, 0, 0);
        const months = Array.from({ length: MONTHS }, (_, i) => new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1 - i), 1));
        const people = employees.map((e) => ({ ...e, _doj: dateOf(e.doj), _dol: dateOf(e.dol) || (e.status === 'Inactive' ? dateOf(e.updated_at) : null) }));
        // add completed exit checklists whose person has no leaving date
        (extra.exits || []).filter((j) => j.status === 'DONE').forEach((j) => { const p = people.find((x) => Number(x.empId) === j.emp_id); if (p && !p._dol) p._dol = dateOf(j.start_date); });
        const activeOn = (d) => people.filter((p) => p._doj && p._doj <= d && (!p._dol || p._dol > d)).length;
        const endOf = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
        const trend = months.map((d) => ({ d, label: monthLabel(d), n: activeOn(endOf(d) > now ? now : endOf(d)) }));
        const flows = months.map((d) => {
            const k = monthKey(d);
            return { d, label: monthLabel(d), join: people.filter((p) => p._doj && monthKey(p._doj) === k).length, exit: people.filter((p) => p._dol && p._dol <= now && monthKey(p._dol) === k).length };
        });
        const joiners = flows.reduce((s, f) => s + f.join, 0);
        const exits = flows.reduce((s, f) => s + f.exit, 0);
        const avgHead = trend.reduce((s, t) => s + t.n, 0) / trend.length || 0;
        const attrition = avgHead ? (exits / avgHead) * 100 : 0;
        const active = people.filter((p) => p.status !== 'Inactive' && (!p._dol || p._dol > now));
        const tenureYrs = active.filter((p) => p._doj).map((p) => (now - p._doj) / (365.25 * 864e5));
        const avgTenure = tenureYrs.length ? tenureYrs.reduce((a, b) => a + b, 0) / tenureYrs.length : 0;
        const deptMap = {}; active.forEach((p) => { const d = p.dept && p.dept !== '-' ? p.dept : 'Not set'; deptMap[d] = (deptMap[d] || 0) + 1; });
        const depts = Object.entries(deptMap).sort((a, b) => b[1] - a[1]);
        const bands = [['< 1 yr', 0, 1], ['1–2 yrs', 1, 2], ['2–5 yrs', 2, 5], ['5–10 yrs', 5, 10], ['10+ yrs', 10, 99]].map(([l, a, b]) => [l, tenureYrs.filter((t) => t >= a && t < b).length]);
        const g = { Male: 0, Female: 0, Other: 0 };
        active.forEach((p) => { const x = String(p.gender || '').toLowerCase(); if (x.startsWith('m')) g.Male++; else if (x.startsWith('f')) g.Female++; else g.Other++; });
        const ages = active.map((p) => dateOf(p.dob)).filter(Boolean).map((d) => (now - d) / (365.25 * 864e5));
        const ageBands = [['< 25', 0, 25], ['25–34', 25, 35], ['35–44', 35, 45], ['45+', 45, 200]].map(([l, a, b]) => [l, ages.filter((x) => x >= a && x < b).length]);
        const upcomingExits = (extra.exits || []).filter((j) => j.status === 'ACTIVE').length;
        return { trend, flows, joiners, exits, attrition, active: active.length, avgTenure, depts, bands, g, ageBands, upcomingExits };
    }, [employees, extra.exits]);

    const funnel = useMemo(() => {
        const c = extra.cands || []; if (!extra.cands) return null;
        const order = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'HIRED'];
        // "reached" = currently at this stage or beyond (rejected ones count up to where history shows them)
        const rank = (x) => { const hs = (x.history || []).map((h) => order.indexOf(h.stage)).filter((i) => i >= 0); return Math.max(order.indexOf(x.stage), ...hs, 0); };
        return order.map((s, i) => [s[0] + s.slice(1).toLowerCase(), c.filter((x) => rank(x) >= i).length]);
    }, [extra.cands]);
    const enps = (extra.surveys || []).find((s) => s.enps)?.enps;
    const mand = (extra.courses || []).filter((c) => c.mandatory && c.assigned);
    const mandPct = mand.length ? Math.round((mand.reduce((s, c) => s + c.completed, 0) / mand.reduce((s, c) => s + c.assigned, 0)) * 100) : null;
    const billPct = extra.ts?.total ? Math.round((extra.ts.billable / extra.ts.total) * 100) : null;

    const kpis = [
        { icon: <Users size={17} />, tone: 't-blue', label: 'Active headcount', value: m.active },
        { icon: <UserPlus size={17} />, tone: 't-green', label: 'Joined (12 months)', value: m.joiners },
        { icon: <LogOut size={17} />, tone: 't-orange', label: 'Left (12 months)', value: m.exits, sub: m.upcomingExits ? `${m.upcomingExits} on notice` : null },
        { icon: <Activity size={17} />, tone: m.attrition > 20 ? 't-red' : 't-violet', label: 'Attrition (12 months)', value: `${fmt1(m.attrition)}%` },
        { icon: <Timer size={17} />, tone: 't-teal', label: 'Average tenure', value: `${fmt1(m.avgTenure)} yrs` },
    ];

    return (
        <div className="an">
            <div className="su-stats">{kpis.map((k) => <div key={k.label} className="su-stat"><i className={k.tone}>{k.icon}</i><span>{k.label}</span><b>{k.value}{k.sub ? <small>{k.sub}</small> : null}</b></div>)}</div>

            <div className="an-grid">
                <Card title="Headcount" sub="Active employees at each month end">
                    <LineChart data={m.trend} />
                </Card>
                <Card title="Joiners and leavers" sub="Per month" legend={[['Joined', C.s1], ['Left', C.s2]]}>
                    <PairBars data={m.flows} />
                </Card>
                <Card title="By department" sub={`${m.active} active`}>
                    <HBars rows={m.depts} color={C.s1} />
                </Card>
                <Card title="Tenure" sub="Years with the company">
                    <VBars rows={m.bands} color={C.s1} />
                </Card>
                <Card title="Gender" sub="Active employees">
                    <Split parts={[['Male', m.g.Male, C.s1], ['Female', m.g.Female, C.s2], ['Other / not set', m.g.Other, C.s3]]} />
                    <div className="an-sub-h">Age</div>
                    <VBars rows={m.ageBands} color={C.s3} small />
                </Card>
                <Card title="Hiring funnel" sub="Candidates who reached each stage">
                    {funnel ? <HBars rows={funnel} color={C.s1} funnel /> : <p className="an-empty">Hiring data not available.</p>}
                </Card>
            </div>

            <div className="an-health">
                <Health icon={<HeartPulse size={18} />} label="Latest eNPS" value={enps ? `${enps.score > 0 ? '+' : ''}${enps.score}` : '—'} note={enps ? `${enps.n} answers · ${enps.promoters} promoters, ${enps.detractors} detractors` : 'Run an eNPS survey under Engage'} status={enps ? (enps.score >= 30 ? 'good' : enps.score >= 0 ? 'warn' : 'bad') : null} />
                <Health icon={<GraduationCap size={18} />} label="Mandatory training done" value={mandPct != null ? `${mandPct}%` : '—'} note={mandPct != null ? 'POSH, safety and other required courses' : 'No mandatory course assigned'} status={mandPct == null ? null : mandPct >= 90 ? 'good' : mandPct >= 70 ? 'warn' : 'bad'} />
                <Health icon={<BarChart3 size={18} />} label="Billable hours (this month)" value={billPct != null ? `${billPct}%` : '—'} note={extra.ts ? `${fmt1(extra.ts.total)} hours logged` : 'No timesheets yet'} status={billPct == null ? null : billPct >= 70 ? 'good' : billPct >= 50 ? 'warn' : 'bad'} />
                <Health icon={<Briefcase size={18} />} label="Open positions" value={extra.jobs ? extra.jobs.filter((j) => j.status === 'OPEN').reduce((s, j) => s + Math.max(0, j.openings - j.hired), 0) : '—'} note={extra.jobs ? `${extra.jobs.filter((j) => j.status === 'OPEN').length} open jobs` : 'Hiring data not available'} />
            </div>
        </div>
    );
}

function Card({ title, sub, legend, children }) {
    return (
        <section className="su-card an-card">
            <div className="an-card-head">
                <div><h3>{title}</h3>{sub && <p>{sub}</p>}</div>
                {legend && <div className="an-legend">{legend.map(([l, c]) => <span key={l}><i style={{ background: c }} />{l}</span>)}</div>}
            </div>
            <div className="an-card-body">{children}</div>
        </section>
    );
}

function Health({ icon, label, value, note, status }) {
    const S = { good: ['On track', 'good'], warn: ['Watch', 'warn'], bad: ['Needs attention', 'bad'] };
    return (
        <div className="su-card an-h">
            <div className="an-h-top"><span className="an-h-ico">{icon}</span><span>{label}</span>{status && <em className={`an-st ${S[status][1]}`}>{S[status][0]}</em>}</div>
            <b>{value}</b>
            <small>{note}</small>
        </div>
    );
}

// ── Charts (SVG, hover tooltips) ────────────────────────────────────────────
function LineChart({ data }) {
    const t = useTip();
    const W = 520, H = 190, P = { l: 30, r: 10, t: 12, b: 24 };
    const max = Math.max(1, ...data.map((d) => d.n)); const top = Math.ceil(max * 1.15);
    const x = (i) => P.l + (i * (W - P.l - P.r)) / (data.length - 1 || 1);
    const y = (v) => P.t + (H - P.t - P.b) * (1 - v / top);
    const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.n)}`).join(' ');
    const ticks = [0, Math.round(top / 2), top];
    const [hi, setHi] = useState(null);
    return (
        <div className="an-chart" onMouseLeave={() => { setHi(null); t.hide(); }}>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Headcount over the last 12 months, from ${data[0]?.n} to ${data[data.length - 1]?.n}`}>
                {ticks.map((v) => <g key={v}><line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className="an-grid-line" /><text x={P.l - 6} y={y(v) + 4} className="an-axis" textAnchor="end">{v}</text></g>)}
                <path d={`${path} L${x(data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={C.s1} opacity=".08" />
                <path d={path} fill="none" stroke={C.s1} strokeWidth="2" strokeLinejoin="round" />
                {data.map((d, i) => (i % 2 === (data.length - 1) % 2) && <text key={i} x={x(i)} y={H - 6} className="an-axis" textAnchor="middle">{d.label}</text>)}
                {hi != null && <><line x1={x(hi)} x2={x(hi)} y1={P.t} y2={y(0)} className="an-cross" /><circle cx={x(hi)} cy={y(data[hi].n)} r="5" fill={C.s1} stroke="#fff" strokeWidth="2" /></>}
                <circle cx={x(data.length - 1)} cy={y(data[data.length - 1].n)} r="4" fill={C.s1} />
                <text x={x(data.length - 1) - 6} y={y(data[data.length - 1].n) - 9} className="an-val" textAnchor="end">{data[data.length - 1].n}</text>
                {data.map((d, i) => (
                    <rect key={i} x={x(i) - (W - P.l - P.r) / (data.length - 1) / 2} y={P.t} width={(W - P.l - P.r) / (data.length - 1)} height={H - P.t - P.b} fill="transparent"
                        onMouseMove={(e) => { setHi(i); t.show(e, [d.d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), `${d.n} employees`]); }} />
                ))}
            </svg>
            {t.node}
        </div>
    );
}

function PairBars({ data }) {
    const t = useTip();
    const W = 520, H = 190, P = { l: 30, r: 10, t: 12, b: 24 };
    const max = Math.max(1, ...data.flatMap((d) => [d.join, d.exit])); const top = Math.max(2, Math.ceil(max * 1.2));
    const band = (W - P.l - P.r) / data.length; const bw = Math.min(12, band / 2 - 3);
    const y = (v) => P.t + (H - P.t - P.b) * (1 - v / top);
    const any = data.some((d) => d.join || d.exit);
    return (
        <div className="an-chart" onMouseLeave={t.hide}>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Joiners and leavers per month">
                {[0, Math.round(top / 2), top].map((v) => <g key={v}><line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className="an-grid-line" /><text x={P.l - 6} y={y(v) + 4} className="an-axis" textAnchor="end">{v}</text></g>)}
                {data.map((d, i) => {
                    const cx = P.l + band * i + band / 2;
                    const bar = (v, xx, c) => v > 0 && <path d={roundTop(xx, y(v), bw, y(0) - y(v))} fill={c} />;
                    return (
                        <g key={i}>
                            {bar(d.join, cx - bw - 1, C.s1)}
                            {bar(d.exit, cx + 1, C.s2)}
                            {(i % 2 === (data.length - 1) % 2) && <text x={cx} y={H - 6} className="an-axis" textAnchor="middle">{d.label}</text>}
                            <rect x={cx - band / 2} y={P.t} width={band} height={H - P.t - P.b} fill="transparent"
                                onMouseMove={(e) => t.show(e, [d.d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), `Joined: ${d.join}`, `Left: ${d.exit}`])} />
                        </g>
                    );
                })}
                {!any && <text x={W / 2} y={H / 2} className="an-axis" textAnchor="middle">No one joined or left in the last 12 months</text>}
            </svg>
            {t.node}
        </div>
    );
}
// Bar with 4px rounded top, flat at the baseline
function roundTop(x, y, w, h) {
    const r = Math.min(4, w / 2, h);
    return `M${x},${y + h} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h} Z`;
}

function HBars({ rows, color, funnel }) {
    const t = useTip();
    const max = Math.max(1, ...rows.map((r) => r[1]));
    const total = rows.reduce((s, r) => s + r[1], 0);
    if (!rows.length) return <p className="an-empty">No data yet.</p>;
    return (
        <div className="an-chart an-hbars" onMouseLeave={t.hide}>
            {rows.map(([l, v], i) => (
                <div key={l} className="an-hrow" onMouseMove={(e) => t.show(e, [l, funnel ? `${v} candidate${v === 1 ? '' : 's'}${i ? ` · ${rows[i - 1][1] ? Math.round((v / rows[i - 1][1]) * 100) : 0}% of previous stage` : ''}` : `${v} people · ${total ? Math.round((v / total) * 100) : 0}%`])}>
                    <span className="an-hl">{l}</span>
                    <span className="an-ht"><i style={{ width: `${(v / max) * 100}%`, background: color, opacity: funnel ? 1 - i * 0.13 : 1 }} /></span>
                    <b>{v}</b>
                </div>
            ))}
            {t.node}
        </div>
    );
}

function VBars({ rows, color, small }) {
    const t = useTip();
    const max = Math.max(1, ...rows.map((r) => r[1]));
    const total = rows.reduce((s, r) => s + r[1], 0);
    return (
        <div className={`an-chart an-vbars${small ? ' sm' : ''}`} onMouseLeave={t.hide}>
            {rows.map(([l, v]) => (
                <div key={l} className="an-vcol" onMouseMove={(e) => t.show(e, [l, `${v} people · ${total ? Math.round((v / total) * 100) : 0}%`])}>
                    <b>{v}</b>
                    <span className="an-vt"><i style={{ height: `${(v / max) * 100}%`, background: color }} /></span>
                    <small>{l}</small>
                </div>
            ))}
            {t.node}
        </div>
    );
}

function Split({ parts }) {
    const t = useTip();
    const total = parts.reduce((s, p) => s + p[1], 0) || 1;
    const shown = parts.filter((p) => p[1] > 0);
    return (
        <div className="an-chart an-split-wrap" onMouseLeave={t.hide}>
            <div className="an-split">
                {shown.map(([l, v, c]) => <i key={l} style={{ flex: v, background: c }} onMouseMove={(e) => t.show(e, [l, `${v} · ${Math.round((v / total) * 100)}%`])} />)}
            </div>
            <div className="an-legend an-split-legend">{shown.map(([l, v, c]) => <span key={l}><i style={{ background: c }} />{l} <b>{Math.round((v / total) * 100)}%</b></span>)}</div>
            {t.node}
        </div>
    );
}
