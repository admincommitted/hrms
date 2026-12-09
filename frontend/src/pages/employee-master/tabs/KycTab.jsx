// Personal › KYC & IDs
// Statutory numbers (PAN, Aadhaar, UAN, ESIC), salary bank account, and other
// identity documents (passport, driving licence, voter ID) with expiry tracking.
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Landmark, Plus, Trash2 } from 'lucide-react';
import { profileApi, fmtDate } from '../profileApi';
import { cn } from '@/lib/utils';
import { Card, CardBody, CardHeader, Input } from '@/components/ui';
import { EpActions, EpBadge, EpBody, EpButton, EpCheck, EpEmpty, EpField, EpForm, EpGrid, EpIconButton, EpLink, EpMsg, EpSelect, EpTd, EpTh, ServerErrors } from '../parts/ui';

const ID_TYPES = [['PASSPORT', 'Passport'], ['DRIVING_LICENCE', 'Driving licence'], ['VOTER_ID', 'Voter ID (EPIC)']];

// Client-side checks (the server checks again, including the Aadhaar check digit)
const RULES = {
    pan_number:    [/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Format: ABCDE1234F'],
    aadhar_number: [/^[2-9][0-9]{11}$/, '12 digits, cannot start with 0 or 1'],
    uan_number:    [/^[0-9]{12}$/, '12 digits'],
    esic_number:   [/^([0-9]{10}|[0-9]{17})$/, '10 or 17 digits'],
};
const fieldError = (k, v) => {
    if (!v) return null;
    if (k === 'aadhar_number' && /X/i.test(v)) return null;          // masked, unchanged
    const [re, msg] = RULES[k];
    return re.test(v.replace(/\s/g, '')) ? null : msg;
};
const expiryBadge = (d) => {
    if (!d) return null;
    const days = Math.round((new Date(d) - new Date()) / 86400000);
    if (days < 0) return <EpBadge tone="bad">Expired</EpBadge>;
    if (days <= 90) return <EpBadge tone="warn">Expires in {days} days</EpBadge>;
    return <EpBadge tone="good">Valid</EpBadge>;
};

const blankBank = { bank_name: '', branch_name: '', account_number: '', confirm: '', ifsc_code: '', account_type: 'SAVINGS' };

export default function KycTab({ empId }) {
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [form, setForm] = useState(null);
    const [saved, setSaved] = useState('');
    const [revealed, setRevealed] = useState(false);
    const [err, setErr] = useState(null);
    const [busy, setBusy] = useState('');

    const [bank, setBank] = useState(null);
    const [bankForm, setBankForm] = useState(null);
    const [bankErr, setBankErr] = useState(null);

    const toForm = (d) => ({
        pan_number: d.pan_number || '', aadhar_number: d.aadhar_number || '', uan_number: d.uan_number || '', esic_number: d.esic_number || '',
        documents: (d.documents || []).map((x) => ({ ...x, issue_date: x.issue_date || '', expiry_date: x.expiry_date || '', issue_place: x.issue_place || '' })),
    });

    const load = () => {
        setLoading(true); setLoadError(null);
        Promise.all([profileApi(`/${empId}/kyc`), profileApi(`/${empId}/bank`).catch(() => ({ data: [] }))])
            .then(([k, b]) => {
                const f = toForm(k.data); setForm(f); setSaved(JSON.stringify(f)); setRevealed(false);
                setBank((b.data || []).find((x) => x.is_primary) || (b.data || [])[0] || null);
            })
            .catch((e) => setLoadError(e.message))
            .finally(() => setLoading(false));
    };
    useEffect(() => { if (empId) load(); }, [empId]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!empId) return <EpBody><EpMsg>Save the employee first. KYC details can be added after that.</EpMsg></EpBody>;
    if (loading) return <EpBody><Card><EpEmpty>Loading KYC details…</EpEmpty></Card></EpBody>;
    if (loadError) return <EpBody><EpMsg tone="error">{loadError} <EpLink onClick={load}>Try again</EpLink></EpMsg></EpBody>;

    const dirty = JSON.stringify(form) !== saved;
    const set = (k, v) => { setErr(null); setForm((f) => ({ ...f, [k]: v })); };
    const setDoc = (i, k, v) => setForm((f) => ({ ...f, documents: f.documents.map((d, j) => (j === i ? { ...d, [k]: v } : d)) }));
    const usedTypes = form.documents.map((d) => d.id_type);
    const errs = Object.fromEntries(Object.keys(RULES).map((k) => [k, fieldError(k, form[k])]));
    const hasClientErrors = Object.values(errs).some(Boolean);

    const reveal = async () => {
        if (revealed) { setForm((f) => ({ ...f, aadhar_number: JSON.parse(saved).aadhar_number })); setRevealed(false); return; }
        try {
            const { data } = await profileApi(`/${empId}/kyc?reveal=1`);
            setForm((f) => ({ ...f, aadhar_number: data.aadhar_number || '' }));
            setSaved((s) => JSON.stringify({ ...JSON.parse(s), aadhar_number: data.aadhar_number || '' }));
            setRevealed(true);
        } catch (e) { toast.error(e.message); }
    };

    const save = async () => {
        setBusy('kyc'); setErr(null);
        try {
            const { data } = await profileApi(`/${empId}/kyc`, { method: 'PUT', body: { ...form, pan_number: form.pan_number.toUpperCase() } });
            const f = toForm(data); setForm(f); setSaved(JSON.stringify(f)); setRevealed(false);
            toast.success('KYC details saved');
        } catch (e) { setErr(e); }
        finally { setBusy(''); }
    };

    const bankProblems = bankForm ? [
        !bankForm.bank_name && 'Bank name is required.',
        !/^[0-9]{6,18}$/.test(bankForm.account_number) && 'Account number must be 6–18 digits.',
        bankForm.account_number !== bankForm.confirm && 'Account numbers do not match.',
        !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bankForm.ifsc_code.toUpperCase()) && 'IFSC must look like HDFC0001234.',
    ].filter(Boolean) : [];
    const saveBank = async () => {
        if (bankProblems.length) { setBankErr({ message: bankProblems[0], details: bankProblems }); return; }
        setBusy('bank'); setBankErr(null);
        try {
            await profileApi(`/${empId}/bank`, { method: 'POST', body: { ...bankForm, ifsc_code: bankForm.ifsc_code.toUpperCase(), is_primary: true } });
            const b = await profileApi(`/${empId}/bank`);
            setBank((b.data || []).find((x) => x.is_primary) || (b.data || [])[0] || null);
            setBankForm(null);
            toast.success('Salary account updated');
        } catch (e) { setBankErr(e); }
        finally { setBusy(''); }
    };

    const field = (k, label, extra = {}) => (
        <EpField label={label} htmlFor={`kyc-${k}`} error={errs[k]} hint={extra.hint}>
            {extra.children || <Input look="profile" id={`kyc-${k}`} value={form[k]} onChange={(e) => set(k, e.target.value)} inputMode={extra.numeric ? 'numeric' : undefined} placeholder={extra.placeholder} aria-invalid={!!errs[k]} />}
        </EpField>
    );

    return (
        <EpBody>
            {/* ── Statutory numbers + documents ─────────────────────────── */}
            <Card as="section" aria-labelledby="ep-kyc-h">
                <CardHeader
                    look="profile"
                    title={<span id="ep-kyc-h">Statutory numbers</span>}
                    sub="Needed for payroll, PF, ESIC and TDS filings. Aadhaar is shown masked; viewing the full number is recorded."
                    actions={(
                        <EpActions>
                            {dirty && <EpButton onClick={() => { setForm(JSON.parse(saved)); setErr(null); }}>Discard</EpButton>}
                            <EpButton variant="primary" disabled={!dirty || hasClientErrors || busy === 'kyc'} onClick={save}>{busy === 'kyc' ? 'Saving…' : 'Save KYC'}</EpButton>
                        </EpActions>
                    )}
                />
                <CardBody look="profile">
                    <ServerErrors error={err} />
                    <div className={cn('tw:grid tw:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] tw:gap-y-[18px] tw:gap-x-[20px]', err ? 'tw:mt-[12px]' : 'tw:mt-0')}>
                        {field('pan_number', 'PAN', { placeholder: 'ABCDE1234F', hint: 'Permanent Account Number' })}
                        {field('aadhar_number', 'Aadhaar', {
                            children: (
                                <div className="tw:flex tw:gap-[6px] tw:items-center">
                                    <Input look="profile" id="kyc-aadhar_number" value={form.aadhar_number} inputMode="numeric" placeholder="12-digit number" className="tw:flex-1"
                                        aria-invalid={!!errs.aadhar_number}
                                        onFocus={() => { if (/X/i.test(form.aadhar_number)) set('aadhar_number', ''); }}
                                        onBlur={() => { if (!form.aadhar_number && /X/i.test(JSON.parse(saved).aadhar_number)) set('aadhar_number', JSON.parse(saved).aadhar_number); }}
                                        onChange={(e) => set('aadhar_number', e.target.value.replace(/[^0-9 ]/g, ''))} />
                                    {JSON.parse(saved).aadhar_number && (
                                        <EpButton variant="subtle" onClick={reveal} aria-label={revealed ? 'Hide Aadhaar number' : 'Show full Aadhaar number'}>
                                            {revealed ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </EpButton>
                                    )}
                                </div>
                            ),
                            hint: /X/i.test(form.aadhar_number) ? 'Click the box to replace it' : undefined,
                        })}
                        {field('uan_number', 'UAN (PF)', { numeric: true, placeholder: '12 digits', hint: 'Universal Account Number' })}
                        {field('esic_number', 'ESIC IP number', { numeric: true, placeholder: '10 or 17 digits', hint: 'Only if covered under ESIC' })}
                    </div>
                </CardBody>

                <CardHeader
                    look="profile"
                    className="tw:mt-[4px] tw:[border-top:1px_solid_#f0f0f0]"
                    title="Other identity documents"
                    sub="Passport, driving licence and voter ID, with expiry dates so renewals are not missed."
                    actions={(
                        <EpButton variant="subtle" disabled={usedTypes.length >= ID_TYPES.length}
                            onClick={() => set('documents', [...form.documents, { id_type: ID_TYPES.find(([k]) => !usedTypes.includes(k))[0], id_number: '', issue_date: '', expiry_date: '', issue_place: '', is_verified: false }])}>
                            <Plus size={16} /> Add document
                        </EpButton>
                    )}
                />
                <CardBody look="profile">
                    {form.documents.length === 0 ? (
                        <EpEmpty>No other documents added.</EpEmpty>
                    ) : (
                        <EpGrid>
                            <thead><tr>
                                <EpTh className="tw:min-w-[150px]">Document</EpTh><EpTh className="tw:min-w-[150px]">Number</EpTh><EpTh className="tw:min-w-[140px]">Issued on</EpTh>
                                <EpTh className="tw:min-w-[140px]">Expires on</EpTh><EpTh className="tw:min-w-[120px]">Place of issue</EpTh><EpTh>Status</EpTh><EpTh>Verified</EpTh><EpTh aria-label="Remove" />
                            </tr></thead>
                            <tbody>
                                {form.documents.map((d, i) => (
                                    <tr key={d.id_doc_id || `new-${i}`}>
                                        <EpTd>
                                            <EpSelect aria-label={`Document type ${i + 1}`} value={d.id_type} onChange={(e) => setDoc(i, 'id_type', e.target.value)}>
                                                {ID_TYPES.map(([k, l]) => <option key={k} value={k} disabled={k !== d.id_type && usedTypes.includes(k)}>{l}</option>)}
                                            </EpSelect>
                                        </EpTd>
                                        <EpTd><Input look="profile" aria-label={`Document number ${i + 1}`} value={d.id_number} onChange={(e) => setDoc(i, 'id_number', e.target.value.toUpperCase())} /></EpTd>
                                        <EpTd><Input look="profile" type="date" aria-label={`Issue date ${i + 1}`} value={d.issue_date} onChange={(e) => setDoc(i, 'issue_date', e.target.value)} /></EpTd>
                                        <EpTd><Input look="profile" type="date" aria-label={`Expiry date ${i + 1}`} value={d.expiry_date} onChange={(e) => setDoc(i, 'expiry_date', e.target.value)} /></EpTd>
                                        <EpTd><Input look="profile" aria-label={`Place of issue ${i + 1}`} value={d.issue_place} onChange={(e) => setDoc(i, 'issue_place', e.target.value)} /></EpTd>
                                        <EpTd>{expiryBadge(d.expiry_date) || <span className="tw:text-mute">No expiry</span>}</EpTd>
                                        <EpTd><EpCheck checked={!!d.is_verified} onChange={(e) => setDoc(i, 'is_verified', e.target.checked)}> Checked by HR</EpCheck></EpTd>
                                        <EpTd><EpIconButton aria-label={`Remove document ${i + 1}`} title="Remove" onClick={() => set('documents', form.documents.filter((_, j) => j !== i))}><Trash2 size={15} /></EpIconButton></EpTd>
                                    </tr>
                                ))}
                            </tbody>
                        </EpGrid>
                    )}
                </CardBody>
            </Card>

            {/* ── Salary bank account ───────────────────────────────────── */}
            <Card as="section" aria-labelledby="ep-bank-h">
                <CardHeader
                    look="profile"
                    title={<span id="ep-bank-h">Salary bank account</span>}
                    sub="Salary is paid into the primary account. Adding a new account makes it the primary one; the old one is kept for records."
                    actions={!bankForm && <EpButton onClick={() => { setBankForm({ ...blankBank }); setBankErr(null); }}><Landmark size={16} /> {bank ? 'Change account' : 'Add account'}</EpButton>}
                />
                <CardBody look="profile">
                    {!bankForm && (bank ? (
                        <div className="tw:grid tw:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] tw:gap-y-[14px] tw:gap-x-[20px] tw:p-[16px] tw:rounded-[12px] tw:bg-[linear-gradient(135deg,#eff6ff,#fcfaff)] tw:border tw:border-solid tw:border-brand-line">
                            <BankFact label="Bank">{bank.bank_name}</BankFact>
                            <BankFact label="Branch">{bank.branch_name || '—'}</BankFact>
                            <BankFact label="Account number">{bank.account_number}</BankFact>
                            <BankFact label="IFSC">{bank.ifsc_code}</BankFact>
                            <BankFact label="Type">{String(bank.account_type || '').charAt(0) + String(bank.account_type || '').slice(1).toLowerCase()}</BankFact>
                            <BankFact label="Added on">{fmtDate(bank.created_at)}</BankFact>
                        </div>
                    ) : <EpEmpty>No bank account yet. Salary cannot be paid by bank transfer until one is added.</EpEmpty>)}

                    {bankForm && (
                        <>
                            <ServerErrors error={bankErr} />
                            <EpForm className={bankErr ? 'tw:mt-[12px]' : 'tw:mt-0'}>
                                <EpField label="Bank name" htmlFor="bk-name"><Input look="profile" id="bk-name" value={bankForm.bank_name} onChange={(e) => setBankForm({ ...bankForm, bank_name: e.target.value })} /></EpField>
                                <EpField label="Branch" htmlFor="bk-branch"><Input look="profile" id="bk-branch" value={bankForm.branch_name} onChange={(e) => setBankForm({ ...bankForm, branch_name: e.target.value })} /></EpField>
                                <EpField label="Account number" htmlFor="bk-acc"><Input look="profile" id="bk-acc" inputMode="numeric" autoComplete="off" value={bankForm.account_number} onChange={(e) => setBankForm({ ...bankForm, account_number: e.target.value.replace(/\D/g, '') })} /></EpField>
                                <EpField label="Confirm account number" htmlFor="bk-acc2" hint="Type it again; pasting is turned off"><Input look="profile" id="bk-acc2" inputMode="numeric" autoComplete="off" onPaste={(e) => e.preventDefault()} value={bankForm.confirm} onChange={(e) => setBankForm({ ...bankForm, confirm: e.target.value.replace(/\D/g, '') })} /></EpField>
                                <EpField label="IFSC" htmlFor="bk-ifsc"><Input look="profile" id="bk-ifsc" value={bankForm.ifsc_code} placeholder="HDFC0001234" onChange={(e) => setBankForm({ ...bankForm, ifsc_code: e.target.value.toUpperCase() })} /></EpField>
                                <EpField label="Account type" htmlFor="bk-type">
                                    <EpSelect id="bk-type" value={bankForm.account_type} onChange={(e) => setBankForm({ ...bankForm, account_type: e.target.value })}><option value="SAVINGS">Savings</option><option value="CURRENT">Current</option><option value="SALARY">Salary</option></EpSelect>
                                </EpField>
                            </EpForm>
                            <EpActions className="tw:mt-[14px]">
                                <EpButton variant="primary" disabled={busy === 'bank'} onClick={saveBank}>{busy === 'bank' ? 'Saving…' : 'Save account'}</EpButton>
                                <EpButton onClick={() => { setBankForm(null); setBankErr(null); }}>Cancel</EpButton>
                            </EpActions>
                        </>
                    )}
                </CardBody>
            </Card>
        </EpBody>
    );
}

// One fact of the bank account card (.ep-kv)
const BankFact = ({ label, children }) => (
    <div className="tw:flex tw:flex-col tw:gap-[2px]">
        <span className="tw:text-[13px] tw:text-mute">{label}</span>
        <b className="tw:text-[15px] tw:font-medium tw:text-ink tw:tabular-nums">{children}</b>
    </div>
);
