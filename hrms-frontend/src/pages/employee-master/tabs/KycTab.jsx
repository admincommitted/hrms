// Personal › KYC & IDs
// Statutory numbers (PAN, Aadhaar, UAN, ESIC), salary bank account, and other
// identity documents (passport, driving licence, voter ID) with expiry tracking.
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Landmark, Plus, Trash2 } from 'lucide-react';
import { profileApi, fmtDate } from '../profileApi';
import '../profile.css';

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
    if (days < 0) return <span className="ep-badge bad">Expired</span>;
    if (days <= 90) return <span className="ep-badge warn">Expires in {days} days</span>;
    return <span className="ep-badge good">Valid</span>;
};

const ServerErrors = ({ error }) => !error ? null : (
    <div className="ep-msg error" role="alert">
        <div><b>{error.message}</b>{error.details && error.details.length > 1 && <ul>{error.details.slice(1).map((d) => <li key={d}>{d}</li>)}</ul>}</div>
    </div>
);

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

    if (!empId) return <div className="ep-body"><div className="ep-msg info">Save the employee first. KYC details can be added after that.</div></div>;
    if (loading) return <div className="ep-body"><div className="ep-card"><div className="ep-empty">Loading KYC details…</div></div></div>;
    if (loadError) return <div className="ep-body"><div className="ep-msg error">{loadError} <button type="button" className="ep-link" onClick={load}>Try again</button></div></div>;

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
        <div className="ep-field">
            <label htmlFor={`kyc-${k}`}>{label}</label>
            {extra.children || <input id={`kyc-${k}`} value={form[k]} onChange={(e) => set(k, e.target.value)} className={errs[k] ? 'is-invalid' : ''} inputMode={extra.numeric ? 'numeric' : undefined} placeholder={extra.placeholder} aria-invalid={!!errs[k]} />}
            {errs[k] ? <span className="err">{errs[k]}</span> : extra.hint ? <span className="hint">{extra.hint}</span> : null}
        </div>
    );

    return (
        <div className="ep-body">
            {/* ── Statutory numbers + documents ─────────────────────────── */}
            <section className="ep-card" aria-labelledby="ep-kyc-h">
                <div className="ep-card-head">
                    <div>
                        <h3 id="ep-kyc-h">Statutory numbers</h3>
                        <p>Needed for payroll, PF, ESIC and TDS filings. Aadhaar is shown masked; viewing the full number is recorded.</p>
                    </div>
                    <div className="ep-actions">
                        {dirty && <button type="button" className="ep-btn" onClick={() => { setForm(JSON.parse(saved)); setErr(null); }}>Discard</button>}
                        <button type="button" className="ep-btn primary" disabled={!dirty || hasClientErrors || busy === 'kyc'} onClick={save}>{busy === 'kyc' ? 'Saving…' : 'Save KYC'}</button>
                    </div>
                </div>
                <div className="ep-card-body">
                    <ServerErrors error={err} />
                    <div className="ep-kyc" style={{ marginTop: err ? 12 : 0 }}>
                        {field('pan_number', 'PAN', { placeholder: 'ABCDE1234F', hint: 'Permanent Account Number' })}
                        {field('aadhar_number', 'Aadhaar', {
                            children: (
                                <div className="ep-inline">
                                    <input id="kyc-aadhar_number" value={form.aadhar_number} inputMode="numeric" placeholder="12-digit number"
                                        className={errs.aadhar_number ? 'is-invalid' : ''} aria-invalid={!!errs.aadhar_number}
                                        onFocus={() => { if (/X/i.test(form.aadhar_number)) set('aadhar_number', ''); }}
                                        onBlur={() => { if (!form.aadhar_number && /X/i.test(JSON.parse(saved).aadhar_number)) set('aadhar_number', JSON.parse(saved).aadhar_number); }}
                                        onChange={(e) => set('aadhar_number', e.target.value.replace(/[^0-9 ]/g, ''))} />
                                    {JSON.parse(saved).aadhar_number && (
                                        <button type="button" className="ep-btn subtle" onClick={reveal} aria-label={revealed ? 'Hide Aadhaar number' : 'Show full Aadhaar number'}>
                                            {revealed ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    )}
                                </div>
                            ),
                            hint: /X/i.test(form.aadhar_number) ? 'Click the box to replace it' : undefined,
                        })}
                        {field('uan_number', 'UAN (PF)', { numeric: true, placeholder: '12 digits', hint: 'Universal Account Number' })}
                        {field('esic_number', 'ESIC IP number', { numeric: true, placeholder: '10 or 17 digits', hint: 'Only if covered under ESIC' })}
                    </div>
                </div>

                <div className="ep-card-head" style={{ borderTop: '1px solid #f0f0f0', marginTop: 4 }}>
                    <div>
                        <h3>Other identity documents</h3>
                        <p>Passport, driving licence and voter ID, with expiry dates so renewals are not missed.</p>
                    </div>
                    <button type="button" className="ep-btn subtle" disabled={usedTypes.length >= ID_TYPES.length}
                        onClick={() => set('documents', [...form.documents, { id_type: ID_TYPES.find(([k]) => !usedTypes.includes(k))[0], id_number: '', issue_date: '', expiry_date: '', issue_place: '', is_verified: false }])}>
                        <Plus size={16} /> Add document
                    </button>
                </div>
                <div className="ep-card-body">
                    {form.documents.length === 0 ? (
                        <div className="ep-empty">No other documents added.</div>
                    ) : (
                        <div className="ep-grid-wrap">
                            <table className="ep-grid">
                                <thead><tr>
                                    <th style={{ minWidth: 150 }}>Document</th><th style={{ minWidth: 150 }}>Number</th><th style={{ minWidth: 140 }}>Issued on</th>
                                    <th style={{ minWidth: 140 }}>Expires on</th><th style={{ minWidth: 120 }}>Place of issue</th><th>Status</th><th>Verified</th><th aria-label="Remove" />
                                </tr></thead>
                                <tbody>
                                    {form.documents.map((d, i) => (
                                        <tr key={d.id_doc_id || `new-${i}`}>
                                            <td>
                                                <select aria-label={`Document type ${i + 1}`} value={d.id_type} onChange={(e) => setDoc(i, 'id_type', e.target.value)}>
                                                    {ID_TYPES.map(([k, l]) => <option key={k} value={k} disabled={k !== d.id_type && usedTypes.includes(k)}>{l}</option>)}
                                                </select>
                                            </td>
                                            <td><input aria-label={`Document number ${i + 1}`} value={d.id_number} onChange={(e) => setDoc(i, 'id_number', e.target.value.toUpperCase())} className={!d.id_number ? 'is-invalid' : ''} /></td>
                                            <td><input type="date" aria-label={`Issue date ${i + 1}`} value={d.issue_date} onChange={(e) => setDoc(i, 'issue_date', e.target.value)} /></td>
                                            <td><input type="date" aria-label={`Expiry date ${i + 1}`} value={d.expiry_date} onChange={(e) => setDoc(i, 'expiry_date', e.target.value)} /></td>
                                            <td><input aria-label={`Place of issue ${i + 1}`} value={d.issue_place} onChange={(e) => setDoc(i, 'issue_place', e.target.value)} /></td>
                                            <td>{expiryBadge(d.expiry_date) || <span className="muted">No expiry</span>}</td>
                                            <td><label className="ep-check"><input type="checkbox" checked={!!d.is_verified} onChange={(e) => setDoc(i, 'is_verified', e.target.checked)} /> Checked by HR</label></td>
                                            <td><button type="button" className="ep-icon-btn" aria-label={`Remove document ${i + 1}`} title="Remove" onClick={() => set('documents', form.documents.filter((_, j) => j !== i))}><Trash2 size={15} /></button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

            {/* ── Salary bank account ───────────────────────────────────── */}
            <section className="ep-card" aria-labelledby="ep-bank-h">
                <div className="ep-card-head">
                    <div>
                        <h3 id="ep-bank-h">Salary bank account</h3>
                        <p>Salary is paid into the primary account. Adding a new account makes it the primary one; the old one is kept for records.</p>
                    </div>
                    {!bankForm && <button type="button" className="ep-btn" onClick={() => { setBankForm({ ...blankBank }); setBankErr(null); }}><Landmark size={16} /> {bank ? 'Change account' : 'Add account'}</button>}
                </div>
                <div className="ep-card-body">
                    {!bankForm && (bank ? (
                        <div className="ep-bank">
                            <div className="ep-kv"><span>Bank</span><b>{bank.bank_name}</b></div>
                            <div className="ep-kv"><span>Branch</span><b>{bank.branch_name || '—'}</b></div>
                            <div className="ep-kv"><span>Account number</span><b>{bank.account_number}</b></div>
                            <div className="ep-kv"><span>IFSC</span><b>{bank.ifsc_code}</b></div>
                            <div className="ep-kv"><span>Type</span><b>{String(bank.account_type || '').charAt(0) + String(bank.account_type || '').slice(1).toLowerCase()}</b></div>
                            <div className="ep-kv"><span>Added on</span><b>{fmtDate(bank.created_at)}</b></div>
                        </div>
                    ) : <div className="ep-empty">No bank account yet. Salary cannot be paid by bank transfer until one is added.</div>)}

                    {bankForm && (
                        <>
                            <ServerErrors error={bankErr} />
                            <div className="ep-form" style={{ marginTop: bankErr ? 12 : 0 }}>
                                <div className="ep-field"><label htmlFor="bk-name">Bank name</label><input id="bk-name" value={bankForm.bank_name} onChange={(e) => setBankForm({ ...bankForm, bank_name: e.target.value })} /></div>
                                <div className="ep-field"><label htmlFor="bk-branch">Branch</label><input id="bk-branch" value={bankForm.branch_name} onChange={(e) => setBankForm({ ...bankForm, branch_name: e.target.value })} /></div>
                                <div className="ep-field"><label htmlFor="bk-acc">Account number</label><input id="bk-acc" inputMode="numeric" autoComplete="off" value={bankForm.account_number} onChange={(e) => setBankForm({ ...bankForm, account_number: e.target.value.replace(/\D/g, '') })} /></div>
                                <div className="ep-field"><label htmlFor="bk-acc2">Confirm account number</label><input id="bk-acc2" inputMode="numeric" autoComplete="off" onPaste={(e) => e.preventDefault()} value={bankForm.confirm} onChange={(e) => setBankForm({ ...bankForm, confirm: e.target.value.replace(/\D/g, '') })} className={bankForm.confirm && bankForm.confirm !== bankForm.account_number ? 'is-invalid' : ''} /><span className="hint">Type it again; pasting is turned off</span></div>
                                <div className="ep-field"><label htmlFor="bk-ifsc">IFSC</label><input id="bk-ifsc" value={bankForm.ifsc_code} placeholder="HDFC0001234" onChange={(e) => setBankForm({ ...bankForm, ifsc_code: e.target.value.toUpperCase() })} /></div>
                                <div className="ep-field"><label htmlFor="bk-type">Account type</label>
                                    <select id="bk-type" value={bankForm.account_type} onChange={(e) => setBankForm({ ...bankForm, account_type: e.target.value })}><option value="SAVINGS">Savings</option><option value="CURRENT">Current</option><option value="SALARY">Salary</option></select>
                                </div>
                            </div>
                            <div className="ep-actions" style={{ marginTop: 14 }}>
                                <button type="button" className="ep-btn primary" disabled={busy === 'bank'} onClick={saveBank}>{busy === 'bank' ? 'Saving…' : 'Save account'}</button>
                                <button type="button" className="ep-btn" onClick={() => { setBankForm(null); setBankErr(null); }}>Cancel</button>
                            </div>
                        </>
                    )}
                </div>
            </section>
        </div>
    );
}
