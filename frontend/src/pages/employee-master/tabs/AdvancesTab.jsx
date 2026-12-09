// Pay › Loans & advances
// Give a salary advance or loan and see what is still to be recovered from salary.
import { Plus, Wallet, CheckCircle2, Clock3 } from 'lucide-react';
import { useEmployeeMaster } from '../context';
import { fmtDate, inr } from '../profileApi';
import { cn } from '@/lib/utils';
import { Card, CardBody, CardHeader, Input } from '@/components/ui';
import { EpActions, EpBadge, EpBody, EpButton, EpEmpty, EpErr, EpField, EpForm, EpGrid, EpMsg, EpSelect, EpTd, EpTh } from '../parts/ui';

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
        <EpBody>
            <div className="tw:grid tw:grid-cols-[repeat(auto-fit,minmax(170px,1fr))] tw:gap-[12px]">
                <AdvStat label={<><Wallet size={14} /> Given (active)</>}>{inr(loanSummary.total_advance_granted)}</AdvStat>
                <AdvStat label={<><CheckCircle2 size={14} /> Recovered</>}>{inr(loanSummary.total_amount_recovered)}</AdvStat>
                <AdvStat warn label={<><Clock3 size={14} /> Still to recover</>}>{inr(loanSummary.pending_balance)}</AdvStat>
                <AdvStat label="Deducted every month">{inr(rows.filter(isActive).reduce((s, r) => s + num(r.monthly_emi), 0))}</AdvStat>
            </div>

            <Card as="section" aria-labelledby="ep-adv-h">
                <CardHeader
                    look="profile"
                    title={<span id="ep-adv-h">Loans & salary advances</span>}
                    sub="Money given to the employee and recovered from salary every month."
                    actions={!showAdvanceForm && employee?.emp_id && (
                        <EpButton variant="primary" onClick={() => setShowAdvanceForm(true)}>
                            <Plus size={16} /> Give advance
                        </EpButton>
                    )}
                />

                {!employee?.emp_id && <CardBody look="profile"><EpMsg>Save the employee first. Advances can be given after that.</EpMsg></CardBody>}

                {showAdvanceForm && employee?.emp_id && (
                    <CardBody look="profile" className="tw:[border-bottom:1px_solid_var(--fl-line2)] tw:mb-[4px] tw:bg-[#fcfcfd] tw:pt-[14px]">
                        <EpForm>
                            <EpField label="Type" htmlFor="adv-type">
                                <EpSelect id="adv-type" value={advanceReason} onChange={(ev) => setAdvanceReason(ev.target.value)}>
                                    {[...new Set([advanceReason, ...TYPES])].map((t) => <option key={t}>{t}</option>)}
                                </EpSelect>
                            </EpField>
                            <EpField label="Amount (₹)" htmlFor="adv-amt">
                                <Input look="profile" id="adv-amt" data-adv="amount" inputMode="numeric" value={advanceAmount} placeholder="e.g. 30000" onChange={(ev) => onAmount(ev.target.value)} autoFocus />
                            </EpField>
                            <EpField label="Given on" htmlFor="adv-date">
                                <Input look="profile" id="adv-date" type="date" value={advanceDate} onChange={(ev) => setAdvanceDate(ev.target.value)} />
                            </EpField>
                            <EpField label="Deduct per month (₹)" htmlFor="adv-emi" error={emiTooHigh && 'More than the amount'}>
                                <Input look="profile" id="adv-emi" data-adv="emi" inputMode="numeric" value={advanceEMI} placeholder="e.g. 5000" onChange={(ev) => onEmi(ev.target.value)} />
                            </EpField>
                            <EpField label="Number of months" htmlFor="adv-months">
                                <Input look="profile" id="adv-months" data-adv="months" inputMode="numeric" value={advanceMonths} placeholder="Worked out for you" onChange={(ev) => onMonths(ev.target.value)} />
                            </EpField>
                        </EpForm>

                        {lastInst != null && !emiTooHigh && (
                            <div className="tw:mt-[12px] tw:py-[10px] tw:px-[14px] tw:rounded-[10px] tw:bg-brand-bg tw:border tw:border-solid tw:border-brand-line tw:text-[13px] tw:text-ink2 tw:[&_b]:text-ink">
                                {lastInst > 0 ? (
                                    <>Recovery: <b>{inr(e)}</b> a month for <b>{m} month{m > 1 ? 's' : ''}</b>, {monthLabel(advanceDate, 1)} to {monthLabel(advanceDate, m)}
                                        {lastInst !== e && <> · last month <b>{inr(lastInst)}</b></>}</>
                                ) : (
                                    <EpErr className="tw:text-bad-ink">Months × deduction is more than the amount. Reduce the months.</EpErr>
                                )}
                            </div>
                        )}

                        <EpActions className="tw:mt-[12px]">
                            <EpButton variant="primary" onClick={handleGrantAdvance} disabled={emiTooHigh || (lastInst != null && lastInst <= 0)}>Save advance</EpButton>
                            <EpButton onClick={() => setShowAdvanceForm(false)}>Cancel</EpButton>
                        </EpActions>
                    </CardBody>
                )}

                <EpGrid>
                    <thead>
                        <tr>
                            <EpTh>Given on</EpTh><EpTh>Type</EpTh><EpTh num>Amount</EpTh><EpTh num>Per month</EpTh>
                            <EpTh className="tw:w-[22%]">Recovered</EpTh><EpTh num>Balance</EpTh><EpTh num>Months left</EpTh><EpTh>Status</EpTh>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r) => (
                            <tr key={r.loan_id}>
                                <EpTd>{fmtDate(ymd(r.disbursement_date))}</EpTd>
                                <EpTd>{r.loan_type}</EpTd>
                                <EpTd num>{inr(r.total)}</EpTd>
                                <EpTd num>{inr(r.monthly_emi)}</EpTd>
                                <EpTd>
                                    <div className="tw:h-[6px] tw:rounded-[999px] tw:bg-line2 tw:overflow-hidden tw:mb-[4px]" title={`${r.pct}% recovered`}><i className="tw:block tw:h-full tw:rounded-[999px] tw:bg-[linear-gradient(90deg,#3b82f6,#12b76a)]" style={{ width: `${r.pct}%` }} /></div>
                                    <small className="tw:text-mute">{inr(r.recovered)} · {r.pct}%</small>
                                </EpTd>
                                <EpTd num><b>{inr(r.balance)}</b></EpTd>
                                <EpTd num>{r.months_left}</EpTd>
                                <EpTd><EpBadge tone={isActive(r) ? 'warn' : 'good'}>{isActive(r) ? 'Deducting' : (String(r.status).toUpperCase() === 'CLOSED' ? 'Closed' : r.status)}</EpBadge></EpTd>
                            </tr>
                        ))}
                        {rows.length === 0 && (
                            <tr><EpTd colSpan={8}><EpEmpty>No loans or advances yet.</EpEmpty></EpTd></tr>
                        )}
                    </tbody>
                </EpGrid>
            </Card>
        </EpBody>
    );
}

// A number card above the advances table (.ep-stats.compact .ep-stat); warn = the yellow "still to recover" card
const AdvStat = ({ label, warn, children }) => (
    <div className={cn('tw:py-[12px] tw:px-[16px] tw:rounded-card tw:bg-white tw:border tw:border-solid tw:border-line tw:[box-shadow:var(--fl-shadow2)]', warn && 'tw:bg-[#fffaeb] tw:border-[#fedf89]')}>
        <span className={cn('tw:flex tw:items-center tw:gap-[6px] tw:text-[12px] tw:text-mute tw:[&_svg]:text-brand', warn && 'tw:[&_svg]:text-[#b54708]')}>{label}</span>
        <b className="tw:block tw:mt-[2px] tw:text-[18px] tw:font-semibold tw:text-ink">{children}</b>
    </div>
);
