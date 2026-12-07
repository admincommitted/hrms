// Personal › Family & nominees
// Family members (one editable list) and statutory nominees per nomination type
// (PF Form 2, EPS, Gratuity Form F, ESIC, group insurance) whose shares must add up to 100%.
import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Users, UserCheck } from 'lucide-react';
import { profileApi, RELATIONS, relationLabel, ageOf, todayYmd } from '../profileApi';
import '../profile.css';

const NOMINATION_TYPES = [
    { id: 'PF',        label: 'Provident Fund',   form: 'Form 2 (EPF)' },
    { id: 'EPS',       label: 'Pension (EPS)',    form: 'Form 2 (EPS part)' },
    { id: 'GRATUITY',  label: 'Gratuity',         form: 'Form F' },
    { id: 'ESIC',      label: 'ESIC',             form: 'Declaration form 1' },
    { id: 'INSURANCE', label: 'Group insurance',  form: 'Insurer nomination' },
];

const blankMember  = () => ({ member_name: '', relation: '', gender: '', dob: '', phone: '', occupation: '', is_dependent: false });
const blankNominee = () => ({ nominee_name: '', relation: '', dob: '', share_pct: '', guardian_name: '', address: '' });

const ServerErrors = ({ error }) => !error ? null : (
    <div className="ep-msg error" role="alert">
        <div>
            <b>{error.message}</b>
            {error.details && error.details.length > 1 && <ul>{error.details.slice(1).map((d) => <li key={d}>{d}</li>)}</ul>}
        </div>
    </div>
);

export default function FamilyTab({ empId }) {
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [members, setMembers] = useState([]);
    const [savedMembers, setSavedMembers] = useState('[]');
    const [nominees, setNominees] = useState([]);           // all types, as saved
    const [type, setType] = useState('PF');
    const [draft, setDraft] = useState([]);                 // nominees of `type` being edited
    const [busy, setBusy] = useState('');
    const [memberErr, setMemberErr] = useState(null);
    const [nomErr, setNomErr] = useState(null);

    const load = () => {
        setLoading(true); setLoadError(null);
        profileApi(`/${empId}/family`)
            .then(({ data }) => {
                const m = (data.members || []).map((r) => ({ ...r, dob: r.dob || '', phone: r.phone || '', occupation: r.occupation || '', gender: r.gender || '' }));
                setMembers(m); setSavedMembers(JSON.stringify(m));
                setNominees(data.nominees || []);
            })
            .catch((e) => setLoadError(e.message))
            .finally(() => setLoading(false));
    };
    useEffect(() => { if (empId) load(); }, [empId]); // eslint-disable-line react-hooks/exhaustive-deps

    // When the nomination type (or saved data) changes, start editing that type's list
    useEffect(() => {
        setDraft(nominees.filter((n) => n.nomination_type === type).map((n) => ({ ...n, dob: n.dob || '', guardian_name: n.guardian_name || '', address: n.address || '', share_pct: String(n.share_pct) })));
        setNomErr(null);
    }, [type, nominees]);

    const membersDirty = JSON.stringify(members) !== savedMembers;
    const serNominees = (list) => JSON.stringify(list.map((n) => [n.nominee_name, n.relation, n.dob || '', String(Number(n.share_pct) || 0), n.guardian_name || '', n.address || '']));
    const savedDraft = useMemo(() => serNominees(nominees.filter((n) => n.nomination_type === type)), [nominees, type]);
    const draftDirty = serNominees(draft) !== savedDraft;
    const total = Math.round(draft.reduce((s, n) => s + (Number(n.share_pct) || 0), 0) * 100) / 100;
    const typeStatus = (t) => {
        const list = nominees.filter((n) => n.nomination_type === t);
        if (!list.length) return '';
        return Math.round(list.reduce((s, n) => s + Number(n.share_pct || 0), 0)) === 100 ? 'ok' : 'bad';
    };

    // ── members ────────────────────────────────────────────────────────────
    const setMember = (i, k, v) => { setMemberErr(null); setMembers((list) => list.map((m, j) => (j === i ? { ...m, [k]: v } : m))); };
    const saveMembers = async () => {
        setBusy('members'); setMemberErr(null);
        try {
            const { data } = await profileApi(`/${empId}/family`, { method: 'PUT', body: { members } });
            const m = (data.members || []).map((r) => ({ ...r, dob: r.dob || '', phone: r.phone || '', occupation: r.occupation || '', gender: r.gender || '' }));
            setMembers(m); setSavedMembers(JSON.stringify(m));
            if (data.nominees) setNominees(data.nominees);
            toast.success('Family details saved');
        } catch (e) { setMemberErr(e); }
        finally { setBusy(''); }
    };

    // ── nominees ───────────────────────────────────────────────────────────
    const setNom = (i, k, v) => { setNomErr(null); setDraft((list) => list.map((n, j) => (j === i ? { ...n, [k]: v } : n))); };
    const pickFromFamily = (i, memberId) => {
        const m = members.find((x) => String(x.member_id) === String(memberId));
        if (!m) return;
        setDraft((list) => list.map((n, j) => (j === i ? { ...n, nominee_name: m.member_name, relation: m.relation, dob: m.dob || '' } : n)));
    };
    const addNominee = () => setDraft((list) => {
        const remaining = Math.max(0, 100 - list.reduce((s, n) => s + (Number(n.share_pct) || 0), 0));
        return [...list, { ...blankNominee(), share_pct: remaining ? String(remaining) : '' }];
    });
    const saveNominees = async () => {
        setBusy('nominees'); setNomErr(null);
        try {
            const { data } = await profileApi(`/${empId}/nominees`, { method: 'PUT', body: { nomination_type: type, nominees: draft } });
            setNominees(data.nominees || []);
            toast.success(`${NOMINATION_TYPES.find((t) => t.id === type).label} nominees saved`);
        } catch (e) { setNomErr(e); }
        finally { setBusy(''); }
    };

    if (!empId) return <div className="ep-body"><div className="ep-msg info">Save the employee first. Family details and nominees can be added after that.</div></div>;
    if (loading) return <div className="ep-body"><div className="ep-card"><div className="ep-empty">Loading family details…</div></div></div>;
    if (loadError) return <div className="ep-body"><div className="ep-msg error">{loadError} <button type="button" className="ep-link" onClick={load}>Try again</button></div></div>;

    const curType = NOMINATION_TYPES.find((t) => t.id === type);

    return (
        <div className="ep-body">
            {/* ── Family members ─────────────────────────────────────────── */}
            <section className="ep-card" aria-labelledby="ep-fam-h">
                <div className="ep-card-head">
                    <div>
                        <h3 id="ep-fam-h">Family members</h3>
                        <p>Used for nominations, medical insurance and emergencies. Tick “Dependent” for members covered under insurance.</p>
                    </div>
                    <div className="ep-actions">
                        <button type="button" className="ep-btn subtle" onClick={() => setMembers((l) => [...l, blankMember()])}><Plus size={16} /> Add member</button>
                        {membersDirty && <button type="button" className="ep-btn" onClick={() => { setMembers(JSON.parse(savedMembers)); setMemberErr(null); }}>Discard</button>}
                        <button type="button" className="ep-btn primary" disabled={!membersDirty || busy === 'members'} onClick={saveMembers}>{busy === 'members' ? 'Saving…' : 'Save family'}</button>
                    </div>
                </div>
                <div className="ep-card-body">
                    <ServerErrors error={memberErr} />
                    {members.length === 0 ? (
                        <div className="ep-empty"><Users size={18} /><div>No family members yet. Add spouse, children and parents.</div></div>
                    ) : (
                        <div className="ep-grid-wrap" style={{ marginTop: memberErr ? 10 : 0 }}>
                            <table className="ep-grid">
                                <thead><tr>
                                    <th style={{ minWidth: 180 }}>Name</th><th style={{ minWidth: 130 }}>Relation</th><th style={{ minWidth: 100 }}>Gender</th>
                                    <th style={{ minWidth: 140 }}>Date of birth</th><th>Age</th><th style={{ minWidth: 120 }}>Phone</th>
                                    <th style={{ minWidth: 120 }}>Occupation</th><th>Dependent</th><th aria-label="Remove" />
                                </tr></thead>
                                <tbody>
                                    {members.map((m, i) => {
                                        const age = ageOf(m.dob);
                                        return (
                                            <tr key={m.member_id || `new-${i}`}>
                                                <td><input aria-label={`Name, row ${i + 1}`} value={m.member_name} onChange={(e) => setMember(i, 'member_name', e.target.value)} className={!m.member_name ? 'is-invalid' : ''} /></td>
                                                <td>
                                                    <select aria-label={`Relation, row ${i + 1}`} value={m.relation} onChange={(e) => setMember(i, 'relation', e.target.value)} className={!m.relation ? 'is-invalid' : ''}>
                                                        <option value="">Select</option>
                                                        {RELATIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                                                    </select>
                                                </td>
                                                <td>
                                                    <select aria-label={`Gender, row ${i + 1}`} value={m.gender} onChange={(e) => setMember(i, 'gender', e.target.value)}>
                                                        <option value="">—</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
                                                    </select>
                                                </td>
                                                <td><input type="date" aria-label={`Date of birth, row ${i + 1}`} value={m.dob} max={todayYmd()} onChange={(e) => setMember(i, 'dob', e.target.value)} /></td>
                                                <td className="muted num">{age == null ? '—' : age}</td>
                                                <td><input aria-label={`Phone, row ${i + 1}`} inputMode="tel" value={m.phone} onChange={(e) => setMember(i, 'phone', e.target.value)} /></td>
                                                <td><input aria-label={`Occupation, row ${i + 1}`} value={m.occupation} onChange={(e) => setMember(i, 'occupation', e.target.value)} /></td>
                                                <td><label className="ep-check"><input type="checkbox" checked={!!m.is_dependent} onChange={(e) => setMember(i, 'is_dependent', e.target.checked)} /> Yes</label></td>
                                                <td><button type="button" className="ep-icon-btn" aria-label={`Remove ${m.member_name || 'row ' + (i + 1)}`} title="Remove" onClick={() => setMembers((l) => l.filter((_, j) => j !== i))}><Trash2 size={15} /></button></td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

            {/* ── Nominees ───────────────────────────────────────────────── */}
            <section className="ep-card" aria-labelledby="ep-nom-h">
                <div className="ep-card-head">
                    <div>
                        <h3 id="ep-nom-h">Nominees</h3>
                        <p>Who receives the money if something happens to the employee. Shares of each nomination must add up to 100%.</p>
                    </div>
                </div>
                <div className="ep-card-body">
                    <div className="ep-pivot" role="tablist" aria-label="Nomination type">
                        {NOMINATION_TYPES.map((t) => (
                            <button key={t.id} type="button" role="tab" aria-selected={type === t.id} className={type === t.id ? 'is-active' : ''}
                                onClick={() => { if (draftDirty && !window.confirm('Discard unsaved nominee changes?')) return; setType(t.id); }}>
                                <span className={`ep-dot ${typeStatus(t.id)}`} aria-hidden="true" /> {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="ep-card-head" style={{ padding: '0 0 10px' }}>
                        <div className={`ep-meter${total === 100 ? ' ok' : total > 100 ? ' over' : ''}`} aria-live="polite">
                            <span>{curType.form}</span>
                            <div className="ep-meter-bar" aria-hidden="true"><span style={{ width: `${Math.min(100, total)}%` }} /></div>
                            <span><b>{total}%</b> of 100% allocated</span>
                        </div>
                        <div className="ep-actions">
                            <button type="button" className="ep-btn subtle" onClick={addNominee}><UserCheck size={16} /> Add nominee</button>
                            {draftDirty && <button type="button" className="ep-btn" onClick={() => setNominees((n) => [...n])}>Discard</button>}
                            <button type="button" className="ep-btn primary" disabled={busy === 'nominees' || (!draftDirty)} onClick={saveNominees}>{busy === 'nominees' ? 'Saving…' : 'Save nominees'}</button>
                        </div>
                    </div>

                    <ServerErrors error={nomErr} />
                    {draft.length === 0 ? (
                        <div className="ep-empty">No {curType.label.toLowerCase()} nominee yet.{members.length ? ' Add one and pick from the family list.' : ' Add family members first, or type the nominee’s details.'}</div>
                    ) : (
                        <div className="ep-grid-wrap" style={{ marginTop: nomErr ? 10 : 0 }}>
                            <table className="ep-grid">
                                <thead><tr>
                                    <th style={{ minWidth: 150 }}>From family</th><th style={{ minWidth: 170 }}>Nominee name</th><th style={{ minWidth: 130 }}>Relation</th>
                                    <th style={{ minWidth: 140 }}>Date of birth</th><th style={{ minWidth: 90 }}>Share %</th><th style={{ minWidth: 170 }}>Guardian (if minor)</th>
                                    <th style={{ minWidth: 180 }}>Address</th><th aria-label="Remove" />
                                </tr></thead>
                                <tbody>
                                    {draft.map((n, i) => {
                                        const minor = (ageOf(n.dob) ?? 99) < 18;
                                        return (
                                            <tr key={n.nominee_id || `new-${i}`}>
                                                <td>
                                                    <select aria-label={`Pick from family, nominee ${i + 1}`} value="" onChange={(e) => pickFromFamily(i, e.target.value)} disabled={!members.some((m) => m.member_id)}>
                                                        <option value="">Choose…</option>
                                                        {members.filter((m) => m.member_id).map((m) => <option key={m.member_id} value={m.member_id}>{m.member_name} ({relationLabel(m.relation)})</option>)}
                                                    </select>
                                                </td>
                                                <td><input aria-label={`Nominee name ${i + 1}`} value={n.nominee_name} onChange={(e) => setNom(i, 'nominee_name', e.target.value)} className={!n.nominee_name ? 'is-invalid' : ''} /></td>
                                                <td>
                                                    <select aria-label={`Relation, nominee ${i + 1}`} value={n.relation} onChange={(e) => setNom(i, 'relation', e.target.value)} className={!n.relation ? 'is-invalid' : ''}>
                                                        <option value="">Select</option>
                                                        {RELATIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                                                    </select>
                                                </td>
                                                <td><input type="date" aria-label={`Date of birth, nominee ${i + 1}`} value={n.dob} onChange={(e) => setNom(i, 'dob', e.target.value)} /></td>
                                                <td><input aria-label={`Share percent, nominee ${i + 1}`} inputMode="decimal" className="num" value={n.share_pct} onChange={(e) => setNom(i, 'share_pct', e.target.value.replace(/[^0-9.]/g, ''))} /></td>
                                                <td><input aria-label={`Guardian, nominee ${i + 1}`} value={n.guardian_name} disabled={!minor} placeholder={minor ? 'Required for a minor' : 'Not needed'} onChange={(e) => setNom(i, 'guardian_name', e.target.value)} className={minor && !n.guardian_name ? 'is-invalid' : ''} /></td>
                                                <td><input aria-label={`Address, nominee ${i + 1}`} value={n.address} onChange={(e) => setNom(i, 'address', e.target.value)} /></td>
                                                <td><button type="button" className="ep-icon-btn" aria-label={`Remove nominee ${i + 1}`} title="Remove" onClick={() => setDraft((l) => l.filter((_, j) => j !== i))}><Trash2 size={15} /></button></td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
