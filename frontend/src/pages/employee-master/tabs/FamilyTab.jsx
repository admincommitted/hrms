// Personal › Family & nominees
// Family members (one editable list) and statutory nominees per nomination type
// (PF Form 2, EPS, Gratuity Form F, ESIC, group insurance) whose shares must add up to 100%.
import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Users, UserCheck } from 'lucide-react';
import { profileApi, RELATIONS, relationLabel, ageOf, todayYmd } from '../profileApi';
import { cn } from '@/lib/utils';
import { Card, CardBody, CardHeader, Input } from '@/components/ui';
import { EpActions, EpBody, EpButton, EpCheck, EpEmpty, EpGrid, EpIconButton, EpLink, EpMsg, EpSelect, EpTd, EpTh, ServerErrors } from '../parts/ui';

const NOMINATION_TYPES = [
    { id: 'PF',        label: 'Provident Fund',   form: 'Form 2 (EPF)' },
    { id: 'EPS',       label: 'Pension (EPS)',    form: 'Form 2 (EPS part)' },
    { id: 'GRATUITY',  label: 'Gratuity',         form: 'Form F' },
    { id: 'ESIC',      label: 'ESIC',             form: 'Declaration form 1' },
    { id: 'INSURANCE', label: 'Group insurance',  form: 'Insurer nomination' },
];

const blankMember  = () => ({ member_name: '', relation: '', gender: '', dob: '', phone: '', occupation: '', is_dependent: false });
const blankNominee = () => ({ nominee_name: '', relation: '', dob: '', share_pct: '', guardian_name: '', address: '' });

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

    if (!empId) return <EpBody><EpMsg>Save the employee first. Family details and nominees can be added after that.</EpMsg></EpBody>;
    if (loading) return <EpBody><Card><EpEmpty>Loading family details…</EpEmpty></Card></EpBody>;
    if (loadError) return <EpBody><EpMsg tone="error">{loadError} <EpLink onClick={load}>Try again</EpLink></EpMsg></EpBody>;

    const curType = NOMINATION_TYPES.find((t) => t.id === type);

    return (
        <EpBody>
            {/* ── Family members ─────────────────────────────────────────── */}
            <Card as="section" aria-labelledby="ep-fam-h">
                <CardHeader
                    look="profile"
                    title={<span id="ep-fam-h">Family members</span>}
                    sub="Used for nominations, medical insurance and emergencies. Tick “Dependent” for members covered under insurance."
                    actions={(
                        <EpActions>
                            <EpButton variant="subtle" onClick={() => setMembers((l) => [...l, blankMember()])}><Plus size={16} /> Add member</EpButton>
                            {membersDirty && <EpButton onClick={() => { setMembers(JSON.parse(savedMembers)); setMemberErr(null); }}>Discard</EpButton>}
                            <EpButton variant="primary" disabled={!membersDirty || busy === 'members'} onClick={saveMembers}>{busy === 'members' ? 'Saving…' : 'Save family'}</EpButton>
                        </EpActions>
                    )}
                />
                <CardBody look="profile">
                    <ServerErrors error={memberErr} />
                    {members.length === 0 ? (
                        <EpEmpty><Users size={18} /><div>No family members yet. Add spouse, children and parents.</div></EpEmpty>
                    ) : (
                        <EpGrid wrapClassName={memberErr ? 'tw:mt-[10px]' : 'tw:mt-0'}>
                            <thead><tr>
                                <EpTh className="tw:min-w-[180px]">Name</EpTh><EpTh className="tw:min-w-[130px]">Relation</EpTh><EpTh className="tw:min-w-[100px]">Gender</EpTh>
                                <EpTh className="tw:min-w-[140px]">Date of birth</EpTh><EpTh>Age</EpTh><EpTh className="tw:min-w-[120px]">Phone</EpTh>
                                <EpTh className="tw:min-w-[120px]">Occupation</EpTh><EpTh>Dependent</EpTh><EpTh aria-label="Remove" />
                            </tr></thead>
                            <tbody>
                                {members.map((m, i) => {
                                    const age = ageOf(m.dob);
                                    return (
                                        <tr key={m.member_id || `new-${i}`}>
                                            <EpTd><Input look="profile" aria-label={`Name, row ${i + 1}`} value={m.member_name} onChange={(e) => setMember(i, 'member_name', e.target.value)} /></EpTd>
                                            <EpTd>
                                                <EpSelect aria-label={`Relation, row ${i + 1}`} value={m.relation} onChange={(e) => setMember(i, 'relation', e.target.value)} invalid={!m.relation}>
                                                    <option value="">Select</option>
                                                    {RELATIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                                                </EpSelect>
                                            </EpTd>
                                            <EpTd>
                                                <EpSelect aria-label={`Gender, row ${i + 1}`} value={m.gender} onChange={(e) => setMember(i, 'gender', e.target.value)}>
                                                    <option value="">—</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
                                                </EpSelect>
                                            </EpTd>
                                            <EpTd><Input look="profile" type="date" aria-label={`Date of birth, row ${i + 1}`} value={m.dob} max={todayYmd()} onChange={(e) => setMember(i, 'dob', e.target.value)} /></EpTd>
                                            <EpTd num>{age == null ? '—' : age}</EpTd>
                                            <EpTd><Input look="profile" aria-label={`Phone, row ${i + 1}`} inputMode="tel" value={m.phone} onChange={(e) => setMember(i, 'phone', e.target.value)} /></EpTd>
                                            <EpTd><Input look="profile" aria-label={`Occupation, row ${i + 1}`} value={m.occupation} onChange={(e) => setMember(i, 'occupation', e.target.value)} /></EpTd>
                                            <EpTd><EpCheck checked={!!m.is_dependent} onChange={(e) => setMember(i, 'is_dependent', e.target.checked)}> Yes</EpCheck></EpTd>
                                            <EpTd><EpIconButton aria-label={`Remove ${m.member_name || 'row ' + (i + 1)}`} title="Remove" onClick={() => setMembers((l) => l.filter((_, j) => j !== i))}><Trash2 size={15} /></EpIconButton></EpTd>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </EpGrid>
                    )}
                </CardBody>
            </Card>

            {/* ── Nominees ───────────────────────────────────────────────── */}
            <Card as="section" aria-labelledby="ep-nom-h">
                <CardHeader
                    look="profile"
                    title={<span id="ep-nom-h">Nominees</span>}
                    sub="Who receives the money if something happens to the employee. Shares of each nomination must add up to 100%."
                />
                <CardBody look="profile">
                    <div className="tw:flex tw:gap-[6px] tw:mb-[16px] tw:overflow-x-auto tw:p-[4px] tw:bg-[#f9fafb] tw:border tw:border-solid tw:border-line tw:rounded-[12px] tw:w-fit tw:max-w-full" role="tablist" aria-label="Nomination type">
                        {NOMINATION_TYPES.map((t) => (
                            <button key={t.id} type="button" role="tab" aria-selected={type === t.id}
                                className={cn(
                                    'tw:relative tw:h-[36px] tw:px-[14px] tw:[border:0] tw:rounded-[9px] tw:bg-transparent tw:cursor-pointer tw:whitespace-nowrap',
                                    'tw:leading-[inherit] tw:text-[14px] tw:font-medium tw:text-mute tw:inline-flex tw:items-center tw:gap-[8px] tw:hover:text-ink',
                                    type === t.id && 'tw:bg-white tw:text-ink tw:[box-shadow:var(--fl-shadow4)]',
                                )}
                                onClick={() => { if (draftDirty && !window.confirm('Discard unsaved nominee changes?')) return; setType(t.id); }}>
                                <NomDot status={typeStatus(t.id)} /> {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="tw:flex tw:items-center tw:justify-between tw:gap-[12px] tw:flex-wrap tw:pt-0 tw:px-0 tw:pb-[10px]">
                        <div className="tw:flex tw:items-center tw:gap-[12px] tw:text-[14px] tw:text-mute" aria-live="polite">
                            <span>{curType.form}</span>
                            <div className="tw:w-[180px] tw:h-[8px] tw:rounded-[999px] tw:bg-line2 tw:overflow-hidden" aria-hidden="true">
                                <span className={cn('tw:block tw:h-full tw:rounded-[999px]', total === 100 ? 'tw:bg-[#12b76a]' : total > 100 ? 'tw:bg-[#f04438]' : 'tw:bg-brand')} style={{ width: `${Math.min(100, total)}%` }} />
                            </div>
                            <span><b className="tw:text-ink tw:font-medium">{total}%</b> of 100% allocated</span>
                        </div>
                        <EpActions>
                            <EpButton variant="subtle" onClick={addNominee}><UserCheck size={16} /> Add nominee</EpButton>
                            {draftDirty && <EpButton onClick={() => setNominees((n) => [...n])}>Discard</EpButton>}
                            <EpButton variant="primary" disabled={busy === 'nominees' || (!draftDirty)} onClick={saveNominees}>{busy === 'nominees' ? 'Saving…' : 'Save nominees'}</EpButton>
                        </EpActions>
                    </div>

                    <ServerErrors error={nomErr} />
                    {draft.length === 0 ? (
                        <EpEmpty>No {curType.label.toLowerCase()} nominee yet.{members.length ? ' Add one and pick from the family list.' : ' Add family members first, or type the nominee’s details.'}</EpEmpty>
                    ) : (
                        <EpGrid wrapClassName={nomErr ? 'tw:mt-[10px]' : 'tw:mt-0'}>
                            <thead><tr>
                                <EpTh className="tw:min-w-[150px]">From family</EpTh><EpTh className="tw:min-w-[170px]">Nominee name</EpTh><EpTh className="tw:min-w-[130px]">Relation</EpTh>
                                <EpTh className="tw:min-w-[140px]">Date of birth</EpTh><EpTh className="tw:min-w-[90px]">Share %</EpTh><EpTh className="tw:min-w-[170px]">Guardian (if minor)</EpTh>
                                <EpTh className="tw:min-w-[180px]">Address</EpTh><EpTh aria-label="Remove" />
                            </tr></thead>
                            <tbody>
                                {draft.map((n, i) => {
                                    const minor = (ageOf(n.dob) ?? 99) < 18;
                                    return (
                                        <tr key={n.nominee_id || `new-${i}`}>
                                            <EpTd>
                                                <EpSelect aria-label={`Pick from family, nominee ${i + 1}`} value="" onChange={(e) => pickFromFamily(i, e.target.value)} disabled={!members.some((m) => m.member_id)}>
                                                    <option value="">Choose…</option>
                                                    {members.filter((m) => m.member_id).map((m) => <option key={m.member_id} value={m.member_id}>{m.member_name} ({relationLabel(m.relation)})</option>)}
                                                </EpSelect>
                                            </EpTd>
                                            <EpTd><Input look="profile" aria-label={`Nominee name ${i + 1}`} value={n.nominee_name} onChange={(e) => setNom(i, 'nominee_name', e.target.value)} /></EpTd>
                                            <EpTd>
                                                <EpSelect aria-label={`Relation, nominee ${i + 1}`} value={n.relation} onChange={(e) => setNom(i, 'relation', e.target.value)} invalid={!n.relation}>
                                                    <option value="">Select</option>
                                                    {RELATIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                                                </EpSelect>
                                            </EpTd>
                                            <EpTd><Input look="profile" type="date" aria-label={`Date of birth, nominee ${i + 1}`} value={n.dob} onChange={(e) => setNom(i, 'dob', e.target.value)} /></EpTd>
                                            <EpTd><Input look="profile" aria-label={`Share percent, nominee ${i + 1}`} inputMode="decimal" className="tw:text-right" value={n.share_pct} onChange={(e) => setNom(i, 'share_pct', e.target.value.replace(/[^0-9.]/g, ''))} /></EpTd>
                                            <EpTd><Input look="profile" aria-label={`Guardian, nominee ${i + 1}`} value={n.guardian_name} disabled={!minor} placeholder={minor ? 'Required for a minor' : 'Not needed'} onChange={(e) => setNom(i, 'guardian_name', e.target.value)} /></EpTd>
                                            <EpTd><Input look="profile" aria-label={`Address, nominee ${i + 1}`} value={n.address} onChange={(e) => setNom(i, 'address', e.target.value)} /></EpTd>
                                            <EpTd><EpIconButton aria-label={`Remove nominee ${i + 1}`} title="Remove" onClick={() => setDraft((l) => l.filter((_, j) => j !== i))}><Trash2 size={15} /></EpIconButton></EpTd>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </EpGrid>
                    )}
                </CardBody>
            </Card>
        </EpBody>
    );
}

// The small status dot of a nomination type: green when the shares add up to 100%, orange when not
const NomDot = ({ status }) => (
    <span className={cn('tw:w-[8px] tw:h-[8px] tw:rounded-[50%]', status === 'ok' ? 'tw:bg-[#12b76a]' : status === 'bad' ? 'tw:bg-[#f79009]' : 'tw:bg-[#d0d5dd]')} aria-hidden="true" />
);
