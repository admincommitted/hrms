// Pay › Loans & advances
// Give a salary advance or loan and see what is still to be recovered from salary.
import { Plus, Wallet, CheckCircle2, Clock3 } from 'lucide-react';
import { useEmployeeMaster } from '../context';
import { fmtDate, inr } from '../profileApi';
import '../profile.css';

const TYPES = ['Salary Advance', 'Festival Advance', 'Medical Emergency', 'Personal Loan', 'Wedding / Function', 'Travel Advance', 'Other'];

const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const monthLabel = (ymd, add) => {
    if (!ymd) return '';
    const [y, m] = ymd.split('-').map(Number);
    return new Date(y, m - 1 + add, 1).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
};
// "2026-10-23", "2026-10-23T00:00:00.000Z" or a Date → YYYY-MM-DD for fmtDate
const ymd = (v) => {
    if (!v) return '';
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
    const d = new Date(v); if (isNaN(d)) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function AdvancesTab() {
    const {
        advanceAmount, advanceDate, advanceEMI, advanceMonths, advanceReason,
        handleGrantAdvance, loanSummary, loans, employee,
        setAdvanceAmount, setAdvanceDate, setAdvanceEMI, setAdvanceMonths, setAdvanceReason,
        setShowAdvanceForm, showAdvanceForm,
    } = useEmployeeMaster();

    // Amount + monthly deduction → months; amount + months → monthly deduction
    const onAmount = (v) => {
        const a = v.replace(/[^0-9]/g, ''); setAdvanceAmount(a);
        if (num(a) > 0 && num(advanceEMI) > 0) setAdvanceMonths(String(Math.ceil(num(a) / num(advanceEMI))));
    };
    const onEmi = (v) => {
        const e = v.replace(/[^0-9]/g, ''); setAdvanceEMI(e);
        if (num(advanceAmount) > 0 && num(e) > 0) setAdvanceMonths(String(Math.ceil(num(advanceAmount) / num(e))));
    };
    const onMonths = (v) => {
        const m = v.replace(/[^0-9]/g, ''); setAdvanceMonths(m);
        if (num(advanceAmount) > 0 && num(m) > 0) setAdvanceEMI(String(Math.ceil(num(advanceAmount) / num(m))));
    };

    const a = num(advanceAmount), e = num(advanceEMI), m = num(advanceMonths);
    const lastInst = a > 0 && e > 0 && m > 0 ? a - e * (m - 1) : null;
    const emiTooHigh = e > 0 && a > 0 && e > a;

    const rows = loans.map((l) => {
        const total = num(l.total_amount);
        const balance = Math.max(0, Math.min(total, l.pending_balance != null ? num(l.pending_balance) : num(l.monthly_emi) * num(l.months_left)));
        const recovered = total - balance;
        return { ...l, total, balance, recovered, pct: total > 0 ? Math.round((recovered / total) * 100) : 0 };
    });
    const isActive = (r) => String(r.status).toUpperCase() === 'ACTIVE';

    return (
        <div className="ep-body">
            <div className="ep-stats compact">
                <div className="ep-stat"><span><Wallet size={14} /> Given (active)</span><b>{inr(loanSummary.total_advance_granted)}</b></div>
                <div className="ep-stat"><span><CheckCircle2 size={14} /> Recovered</span><b>{inr(loanSummary.total_amount_recovered)}</b></div>
                <div className="ep-stat warn"><span><Clock3 size={14} /> Still to recover</span><b>{inr(loanSummary.pending_balance)}</b></div>
                <div className="ep-stat"><span>Deducted every month</span><b>{inr(rows.filter(isActive).reduce((s, r) => s + num(r.monthly_emi), 0))}</b></div>
            </div>

            <section className="ep-card" aria-labelledby="ep-adv-h">
                <div className="ep-card-head">
                    <div>
                        <h3 id="ep-adv-h">Loans & salary advances</h3>
                        <p>Money given to the employee and recovered from salary every month.</p>
                    </div>
                    {!showAdvanceForm && employee?.emp_id && (
                        <button type="button" className="ep-btn primary" onClick={() => setShowAdvanceForm(true)}>
                            <Plus size={16} /> Give advance
                        </button>
                    )}
                </div>

                {!employee?.emp_id && <div className="ep-card-body"><div className="ep-msg info">Save the employee first. Advances can be given after that.</div></div>}

                {showAdvanceForm && employee?.emp_id && (
                    <div className="ep-card-body ep-adv-form">
                        <div className="ep-form">
                            <div className="ep-field"><label htmlFor="adv-type">Type</label>
                                <select id="adv-type" value={advanceReason} onChange={(ev) => setAdvanceReason(ev.target.value)}>
                                    {[...new Set([advanceReason, ...TYPES])].map((t) => <option key={t}>{t}</option>)}
                                </select>
                            </div>
                            <div className="ep-field"><label htmlFor="adv-amt">Amount (₹)</label>
                                <input id="adv-amt" data-adv="amount" inputMode="numeric" value={advanceAmount} placeholder="e.g. 30000" onChange={(ev) => onAmount(ev.target.value)} autoFocus />
                            </div>
                            <div className="ep-field"><label htmlFor="adv-date">Given on</label>
                                <input id="adv-date" type="date" value={advanceDate} onChange={(ev) => setAdvanceDate(ev.target.value)} />
                            </div>
                            <div className="ep-field"><label htmlFor="adv-emi">Deduct per month (₹)</label>
                                <input id="adv-emi" data-adv="emi" inputMode="numeric" value={advanceEMI} placeholder="e.g. 5000" className={emiTooHigh ? 'is-invalid' : ''} onChange={(ev) => onEmi(ev.target.value)} />
                                {emiTooHigh && <span className="err">More than the amount</span>}
                            </div>
                            <div className="ep-field"><label htmlFor="adv-months">Number of months</label>
                                <input id="adv-months" data-adv="months" inputMode="numeric" value={advanceMonths} placeholder="Worked out for you" onChange={(ev) => onMonths(ev.target.value)} />
                            </div>
                        </div>

                        {lastInst != null && !emiTooHigh && (
                            <div className="ep-adv-plan">
                                {lastInst > 0 ? (
                                    <>Recovery: <b>{inr(e)}</b> a month for <b>{m} month{m > 1 ? 's' : ''}</b>, {monthLabel(advanceDate, 1)} to {monthLabel(advanceDate, m)}
                                        {lastInst !== e && <> · last month <b>{inr(lastInst)}</b></>}</>
                                ) : (
                                    <span className="err">Months × deduction is more than the amount. Reduce the months.</span>
                                )}
                            </div>
                        )}

                        <div className="ep-actions" style={{ marginTop: 12 }}>
                            <button type="button" className="ep-btn primary" onClick={handleGrantAdvance} disabled={emiTooHigh || (lastInst != null && lastInst <= 0)}>Save advance</button>
                            <button type="button" className="ep-btn" onClick={() => setShowAdvanceForm(false)}>Cancel</button>
                        </div>
                    </div>
                )}

                <div className="ep-grid-wrap">
                    <table className="ep-grid">
                        <thead>
                            <tr>
                                <th>Given on</th><th>Type</th><th className="num">Amount</th><th className="num">Per month</th>
                                <th style={{ width: '22%' }}>Recovered</th><th className="num">Balance</th><th className="num">Months left</th><th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r.loan_id}>
                                    <td>{fmtDate(ymd(r.disbursement_date))}</td>
                                    <td>{r.loan_type}</td>
                                    <td className="num">{inr(r.total)}</td>
                                    <td className="num">{inr(r.monthly_emi)}</td>
                                    <td>
                                        <div className="ep-recov" title={`${r.pct}% recovered`}><i style={{ width: `${r.pct}%` }} /></div>
                                        <small className="muted">{inr(r.recovered)} · {r.pct}%</small>
                                    </td>
                                    <td className="num"><b>{inr(r.balance)}</b></td>
                                    <td className="num">{r.months_left}</td>
                                    <td><span className={`ep-badge ${isActive(r) ? 'warn' : 'good'}`}>{isActive(r) ? 'Deducting' : (String(r.status).toUpperCase() === 'CLOSED' ? 'Closed' : r.status)}</span></td>
                                </tr>
                            ))}
                            {rows.length === 0 && (
                                <tr><td colSpan={8}><div className="ep-empty">No loans or advances yet.</div></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
