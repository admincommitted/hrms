// Engage › Surveys — pulse surveys and eNPS: list, build, answer, results.
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BarChart3, ClipboardList, Copy, Eye, Lock, Pencil, Play, Plus, Square, Trash2, Users } from 'lucide-react';
import { Button, Card, CardBody, Chip, Empty, ErrorNote, Form, FormRow, IconButton, Skeleton, Stat, StatStrip, TONE, Table, Td, Th } from '@/components/ui';
import { cn } from '@/lib/utils';
import { api, fmtDay, relDay, ymd, addDays } from '../../../services/suite.api';
import { Field, FieldBox, Panel } from '../suite';
import { Check, FONT_INHERIT, Input, POP_FOCUS, PopButton, PopIconButton, Spacer, Sub } from './parts/suiteUi';

const TYPE_LABEL = { rating: 'Rating 1–5', enps: 'eNPS 0–10', choice: 'Multiple choice', text: 'Comment' };
const STATUS = { DRAFT: ['Draft', 'gray'], OPEN: ['Open', 'green'], CLOSED: ['Closed', 'orange'] };
const RATING_WORDS = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];

const TEMPLATES = {
    ENPS: { kind: 'ENPS', title: 'Quarterly eNPS', description: 'Two quick questions. Your answers are anonymous.', questions: [
        { type: 'enps', text: 'How likely are you to recommend Committed Cargo Care as a place to work to a friend?' },
        { type: 'text', text: 'What is the main reason for your score?' }] },
    PULSE: { kind: 'PULSE', title: 'Monthly pulse', description: 'Five statements — about two minutes.', questions: [
        { type: 'rating', text: 'I have what I need to do my job well.' },
        { type: 'rating', text: 'My manager gives me useful feedback.' },
        { type: 'rating', text: 'My workload is manageable.' },
        { type: 'rating', text: 'I feel recognised for good work.' },
        { type: 'text', text: 'Anything else on your mind?' }] },
    CUSTOM: { kind: 'CUSTOM', title: '', description: '', questions: [{ type: 'rating', text: '' }] },
};

const npsTone = (s) => (s == null ? 'gray' : s >= 30 ? 'green' : s >= 0 ? 'orange' : 'red');
/** The boxes of the question builder (.sv-q input / select). */
const Q_BOX = cn('tw:h-[36px] tw:py-0 tw:px-[10px] tw:border tw:border-solid tw:border-control-line tw:rounded-[9px] tw:text-[13px] tw:bg-white tw:outline-0 tw:min-w-0', FONT_INHERIT, POP_FOCUS);
/** eNPS colours (promoters / passives / detractors). */
const NPS_BG = { pro: 'tw:bg-good', pas: 'tw:bg-[#fdb022]', det: 'tw:bg-[#f97066]' };

export default function SurveysView() {
    const [list, setList] = useState(null);
    const [building, setBuilding] = useState(null);
    const [answering, setAnswering] = useState(null);
    const [results, setResults] = useState(null);

    const load = useCallback(async () => {
        try { setList(await api('/api/hr/surveys')); } catch (e) { toast.error(e.message); setList([]); }
    }, []);
    useEffect(() => { load(); }, [load]);

    const setStatus = async (s, status) => {
        try { await api(`/api/hr/surveys/${s.survey_id}`, { method: 'PUT', body: { status } }); toast.success(status === 'OPEN' ? 'Survey is open — everyone can answer now' : 'Survey closed'); load(); }
        catch (e) { toast.error(e.message); }
    };
    const remove = async (s) => {
        if (!window.confirm(`Delete “${s.title}” and all its answers?`)) return;
        try { await api(`/api/hr/surveys/${s.survey_id}`, { method: 'DELETE' }); toast.success('Survey deleted'); load(); } catch (e) { toast.error(e.message); }
    };

    const open = (list || []).filter((s) => s.is_open);
    const enpsLatest = (list || []).find((s) => s.enps);

    return (
        <>
            <StatStrip>
                <Stat icon={<Play size={17} />} tone="green" label="Open surveys" value={open.length} />
                <Stat icon={<Users size={17} />} tone="blue" label="Answers to open surveys" value={open.reduce((n, s) => n + s.response_count, 0)} />
                <Stat icon={<BarChart3 size={17} />} tone={npsTone(enpsLatest?.enps?.score)} label="Latest eNPS"
                    value={enpsLatest?.enps ? (enpsLatest.enps.score > 0 ? `+${enpsLatest.enps.score}` : enpsLatest.enps.score) : '—'}
                    unit={enpsLatest?.enps ? `${enpsLatest.enps.n} answers` : undefined} />
                <div className="tw:grid tw:grid-cols-1 tw:gap-x-[12px] tw:gap-y-[8px] tw:items-center tw:py-[12px] tw:px-[14px] tw:bg-white tw:border tw:border-solid tw:border-line tw:rounded-[14px] tw:[box-shadow:var(--fl-shadow2)]">
                    <span className="tw:text-[12px] tw:text-mute tw:leading-[1.25]">Start a survey</span>
                    <div className="tw:flex tw:gap-[6px] tw:flex-wrap">
                        <Button size="sm" onClick={() => setBuilding({ ...TEMPLATES.ENPS })}>eNPS</Button>
                        <Button size="sm" onClick={() => setBuilding({ ...TEMPLATES.PULSE })}>Pulse</Button>
                        <Button size="sm" variant="primary" onClick={() => setBuilding({ ...TEMPLATES.CUSTOM })}><Plus size={14} /> Custom</Button>
                    </div>
                </div>
            </StatStrip>

            <Card>
                {list === null ? <CardBody><Skeleton /></CardBody> : list.length === 0 ? (
                    <Empty icon={<ClipboardList size={28} />} title="No surveys yet">Start with an eNPS survey — it takes people under a minute.</Empty>
                ) : (
                    <Table>
                        <thead><tr><Th>Survey</Th><Th>Status</Th><Th>Closes</Th><Th num>Answers</Th><Th>eNPS</Th><Th /></tr></thead>
                        <tbody>
                            {list.map((s) => (
                                <tr key={s.survey_id}>
                                    <Td>
                                        <div className="tw:flex tw:items-center tw:gap-[8px] tw:text-ink tw:font-medium">{s.title}{s.anonymous && <span className="tw:inline-flex tw:items-center tw:gap-[4px] tw:text-[11.5px] tw:font-normal tw:text-mute" title="Anonymous"><Lock size={12} /> Anonymous</span>}</div>
                                        <Sub as="div">{s.questions.length} question{s.questions.length === 1 ? '' : 's'}{s.description ? ` · ${s.description}` : ''}</Sub>
                                    </Td>
                                    <Td><Chip tone={STATUS[s.status]?.[1]} dot>{s.status === 'OPEN' && !s.is_open ? 'Past closing date' : STATUS[s.status]?.[0]}</Chip></Td>
                                    <Td nowrap>{s.closes_on ? <>{fmtDay(s.closes_on)}<Sub as="div">{relDay(s.closes_on)}</Sub></> : <Sub>No end date</Sub>}</Td>
                                    <Td num>{s.response_count}</Td>
                                    <Td>{s.enps ? <Chip tone={npsTone(s.enps.score)}>{s.enps.score > 0 ? '+' : ''}{s.enps.score}</Chip> : <Sub>—</Sub>}</Td>
                                    <Td className="tw:text-right tw:whitespace-nowrap tw:[&>*]:ml-[4px] tw:[&>*]:align-middle">
                                        {s.status === 'DRAFT' && <Button size="sm" onClick={() => setBuilding(s)}><Pencil size={13} /> Edit</Button>}
                                        {s.status === 'DRAFT' && <Button size="sm" variant="primary" onClick={() => setStatus(s, 'OPEN')}><Play size={13} /> Open</Button>}
                                        {s.is_open && !s.answered && <Button size="sm" onClick={() => setAnswering(s.survey_id)}><Eye size={13} /> Answer</Button>}
                                        {s.status !== 'DRAFT' && <Button size="sm" onClick={() => setResults(s.survey_id)}><BarChart3 size={13} /> Results</Button>}
                                        {s.status === 'OPEN' && <IconButton title="Close survey" aria-label="Close survey" onClick={() => setStatus(s, 'CLOSED')}><Square size={14} /></IconButton>}
                                        {s.status === 'CLOSED' && <IconButton title="Run again as a new draft" aria-label="Run again" onClick={() => setBuilding({ title: s.title, description: s.description, kind: s.kind, anonymous: s.anonymous, questions: s.questions })}><Copy size={14} /></IconButton>}
                                        <IconButton tone="danger" title="Delete" aria-label="Delete" onClick={() => remove(s)}><Trash2 size={14} /></IconButton>
                                    </Td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </Card>

            {building && <Builder initial={building} onClose={() => setBuilding(null)} onSaved={() => { setBuilding(null); load(); }} />}
            {answering && <Answer id={answering} onClose={() => setAnswering(null)} onDone={() => { setAnswering(null); load(); }} />}
            {results && <Results id={results} onClose={() => setResults(null)} />}
        </>
    );
}

// ── Builder ─────────────────────────────────────────────────────────────────
function Builder({ initial, onClose, onSaved }) {
    const isEdit = !!initial.survey_id;
    const [title, setTitle] = useState(initial.title || '');
    const [description, setDescription] = useState(initial.description || '');
    const [anonymous, setAnonymous] = useState(initial.anonymous !== false);
    const [closes, setCloses] = useState(initial.closes_on || addDays(ymd(), 14));
    const [qs, setQs] = useState(() => (initial.questions || []).map((q, i) => ({ ...q, key: i, options: q.options || ['', ''] })));
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    const nextKey = () => Math.max(0, ...qs.map((q) => q.key)) + 1;
    const set = (key, k, v) => setQs((l) => l.map((q) => (q.key === key ? { ...q, [k]: v } : q)));

    const save = async (status) => {
        setErr('');
        const questions = qs.map(({ key, ...q }) => ({ type: q.type, text: q.text, ...(q.type === 'choice' ? { options: q.options.filter((o) => o.trim()) } : {}) }));
        setBusy(true);
        try {
            const body = { title, description, anonymous, closes_on: closes || null, questions, kind: initial.kind || 'CUSTOM' };
            if (isEdit) await api(`/api/hr/surveys/${initial.survey_id}`, { method: 'PUT', body: { ...body, status } });
            else await api('/api/hr/surveys', { method: 'POST', body: { ...body, status } });
            toast.success(status === 'OPEN' ? 'Survey is open' : 'Draft saved'); onSaved();
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    };

    return (
        <Panel wide onClose={onClose} title={isEdit ? 'Edit survey' : 'New survey'} sub="People answer from the employee portal or from Engage › Surveys."
            footer={<>
                <Spacer />
                <PopButton onClick={onClose}>Cancel</PopButton>
                <PopButton onClick={() => save('DRAFT')} disabled={busy}>Save draft</PopButton>
                <PopButton variant="primary" onClick={() => save('OPEN')} disabled={busy}><Play size={14} /> Save &amp; open</PopButton>
            </>}>
            <Form>
                {err && <ErrorNote>{err}</ErrorNote>}
                <Field label="Title"><Input className="su-free" type="text" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Monthly pulse — November" /></Field>
                <Field label="Note for people answering"><Input className="su-free" type="text" value={description} maxLength={1000} onChange={(e) => setDescription(e.target.value)} placeholder="Optional" /></Field>
                <FormRow>
                    <Field label="Closes on"><Input type="date" value={closes || ''} min={ymd()} onChange={(e) => setCloses(e.target.value)} /></Field>
                    <FieldBox label="Privacy">
                        <Check className="tw:min-h-[38px]" label="Anonymous — names are never stored" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
                    </FieldBox>
                </FormRow>
                <div className="tw:flex tw:flex-col tw:gap-[10px]">
                    {qs.map((q, i) => (
                        <div key={q.key} className="tw:p-[10px] tw:border tw:border-solid tw:border-line tw:rounded-[12px] tw:bg-[#fcfcfd] tw:flex tw:flex-col tw:gap-[8px]">
                            <div className="tw:grid tw:grid-cols-[26px_1fr_170px_32px] tw:gap-[8px] tw:items-center tw:max-[640px]:grid-cols-[26px_1fr_32px] tw:max-[640px]:[&>select]:col-[2]">
                                <span className="tw:size-[26px] tw:rounded-full tw:grid tw:place-items-center tw:bg-brand-bg tw:text-brand tw:text-[12px] tw:font-semibold">{i + 1}</span>
                                <input className={cn('su-free', Q_BOX)} type="text" value={q.text} maxLength={300} placeholder="Question or statement" aria-label={`Question ${i + 1}`} onChange={(e) => set(q.key, 'text', e.target.value)} />
                                <select className={Q_BOX} value={q.type} aria-label="Answer type" onChange={(e) => set(q.key, 'type', e.target.value)}>
                                    {Object.entries(TYPE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                                </select>
                                <PopIconButton tone="danger" aria-label="Remove question" disabled={qs.length === 1} onClick={() => setQs((l) => l.filter((x) => x.key !== q.key))}><Trash2 size={14} /></PopIconButton>
                            </div>
                            {q.type === 'choice' && (
                                <div className="tw:grid tw:grid-cols-2 tw:gap-[6px] tw:pl-[34px]">
                                    {q.options.map((o, j) => (
                                        <input key={j} className={cn('su-free', Q_BOX)} type="text" value={o} maxLength={120} placeholder={`Option ${j + 1}`} aria-label={`Option ${j + 1}`}
                                            onChange={(e) => set(q.key, 'options', q.options.map((x, k) => (k === j ? e.target.value : x)))} />
                                    ))}
                                    {q.options.length < 10 && <PopButton size="sm" variant="ghost" onClick={() => set(q.key, 'options', [...q.options, ''])}>+ Option</PopButton>}
                                </div>
                            )}
                        </div>
                    ))}
                    <PopButton size="sm" variant="ghost" className="tw:self-start tw:text-brand" onClick={() => setQs((l) => [...l, { key: nextKey(), type: 'rating', text: '', options: ['', ''] }])}><Plus size={14} /> Add question</PopButton>
                </div>
            </Form>
        </Panel>
    );
}

// ── Answer ──────────────────────────────────────────────────────────────────
const SCALE_BTN = cn(
    'tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-[2px] tw:min-h-[44px] tw:py-[6px] tw:px-[4px] tw:cursor-pointer',
    'tw:border tw:border-solid tw:border-line tw:rounded-[10px] tw:bg-white tw:text-ink2 tw:hover:border-brand', FONT_INHERIT,
);
const SCALE_ON = { base: 'tw:border-brand tw:bg-brand tw:text-white', det: 'tw:bg-bad tw:border-bad tw:hover:border-bad', pas: 'tw:bg-[#f79009] tw:border-[#f79009] tw:hover:border-[#f79009]', pro: 'tw:bg-good tw:border-good tw:hover:border-good' };

function Answer({ id, onClose, onDone }) {
    const [s, setS] = useState(null);
    const [a, setA] = useState({});
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    useEffect(() => { api(`/api/hr/surveys/${id}`).then(setS).catch((e) => { toast.error(e.message); onClose(); }); }, [id, onClose]);
    const submit = async () => {
        setErr(''); setBusy(true);
        try { await api(`/api/hr/surveys/${id}/respond`, { method: 'POST', body: { answers: a } }); toast.success('Thank you — your answers are in'); onDone(); }
        catch (e) { setErr(e.message); } finally { setBusy(false); }
    };
    if (!s) return null;
    return (
        <Panel variant="center" wide onClose={onClose} title={s.title} sub={s.description}
            footer={<><span className="tw:inline-flex tw:items-center tw:gap-[6px] tw:text-[12.5px] tw:text-mute">{s.anonymous ? <><Lock size={13} /> Anonymous — your name is not saved with your answers.</> : 'Your name is saved with your answers.'}</span><Spacer />
                <PopButton onClick={onClose}>Cancel</PopButton>
                <PopButton variant="primary" onClick={submit} disabled={busy}>{busy ? 'Sending…' : 'Submit'}</PopButton></>}>
            <Form>
                {err && <ErrorNote>{err}</ErrorNote>}
                {s.questions.map((q, i) => (
                    <fieldset key={q.id} className="tw:m-0 tw:p-0 tw:[border:0] tw:min-w-0">
                        <legend className="tw:p-0 tw:mb-[10px] tw:text-[14px] tw:font-medium tw:text-ink tw:leading-[1.4]">
                            <span className="tw:text-mute tw:mr-[2px]">{i + 1}.</span> {q.text}{!q.required && <em className="tw:not-italic tw:font-normal tw:text-mute tw:text-[12.5px]"> (optional)</em>}
                        </legend>
                        {q.type === 'rating' && (
                            <div className="tw:grid tw:gap-[6px] tw:grid-cols-5 tw:max-[640px]:grid-cols-1">
                                {[1, 2, 3, 4, 5].map((n) => {
                                    const on = a[q.id] === n;
                                    return (
                                        <button key={n} type="button" aria-pressed={on} className={cn(SCALE_BTN, on && SCALE_ON.base)} onClick={() => setA({ ...a, [q.id]: n })}>
                                            <b className="tw:text-[15px] tw:font-semibold">{n}</b><small className={cn('tw:text-[11px] tw:text-mute tw:text-center tw:leading-[1.2]', on && 'tw:text-[#dbeafe]')}>{RATING_WORDS[n - 1]}</small>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        {q.type === 'enps' && (
                            <>
                                <div className="tw:grid tw:gap-[6px] tw:grid-cols-11 tw:max-[640px]:grid-cols-6">
                                    {Array.from({ length: 11 }, (_, n) => {
                                        const on = a[q.id] === n;
                                        return (
                                            <button key={n} type="button" aria-pressed={on} className={cn(SCALE_BTN, on && SCALE_ON.base, on && SCALE_ON[n <= 6 ? 'det' : n <= 8 ? 'pas' : 'pro'])} onClick={() => setA({ ...a, [q.id]: n })}>
                                                <b className="tw:text-[15px] tw:font-semibold">{n}</b>
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="tw:flex tw:justify-between tw:mt-[4px] tw:text-[12px] tw:text-mute"><span>Not at all likely</span><span>Extremely likely</span></div>
                            </>
                        )}
                        {q.type === 'choice' && (
                            <div className="tw:flex tw:flex-col tw:gap-[6px]">
                                {q.options.map((o) => (
                                    <label key={o} className={cn('tw:flex tw:items-center tw:gap-[10px] tw:py-[10px] tw:px-[12px] tw:border tw:border-solid tw:border-line tw:rounded-[10px] tw:cursor-pointer tw:hover:border-brand-line',
                                        a[q.id] === o && 'tw:border-brand tw:bg-brand-bg tw:hover:border-brand')}>
                                        <input type="radio" className="tw:accent-brand tw:m-0" name={`q${q.id}`} checked={a[q.id] === o} onChange={() => setA({ ...a, [q.id]: o })} /> {o}
                                    </label>
                                ))}
                            </div>
                        )}
                        {q.type === 'text' && (
                            <textarea className={cn('su-free tw:w-full tw:box-border tw:py-[10px] tw:px-[12px] tw:border tw:border-solid tw:border-control-line tw:rounded-[10px] tw:text-[13.5px] tw:outline-0', FONT_INHERIT, POP_FOCUS)}
                                rows={3} maxLength={2000} value={a[q.id] || ''} onChange={(e) => setA({ ...a, [q.id]: e.target.value })} placeholder="Type your answer" />
                        )}
                    </fieldset>
                ))}
            </Form>
        </Panel>
    );
}

// ── Results ─────────────────────────────────────────────────────────────────
const RES_SUB = 'tw:mt-[4px] tw:mx-0 tw:mb-[10px] tw:text-[12px] tw:text-mute';
const BAR = 'tw:relative tw:h-[8px] tw:rounded-[999px] tw:bg-line2 tw:overflow-hidden tw:min-w-[60px]';
// no tw background on the fill: the rating rows colour it inline (an important tw colour would beat that)
const BAR_FILL = 'tw:absolute tw:inset-y-0 tw:left-0 tw:rounded-[inherit] tw:[transition:width_.3s]';

function Results({ id, onClose }) {
    const [r, setR] = useState(null);
    useEffect(() => { api(`/api/hr/surveys/${id}/results`).then(setR).catch((e) => { toast.error(e.message); onClose(); }); }, [id, onClose]);
    if (!r) return null;
    return (
        <Panel wide onClose={onClose} title={r.title} sub={`${r.response_count} answer${r.response_count === 1 ? '' : 's'}${r.anonymous ? ' · anonymous' : ''}${r.closes_on ? ` · closes ${fmtDay(r.closes_on)}` : ''}`}
            footer={<PopButton onClick={onClose}>Close</PopButton>}>
            {r.hidden ? (
                <Empty icon={<Lock size={28} />} title="Not enough answers yet">Results of an anonymous survey appear once at least {r.min} people have answered, so no one can be identified.</Empty>
            ) : r.questions.map((q, i) => (
                <section key={q.id} className="tw:pt-[14px] tw:px-0 tw:pb-[18px] tw:[border-bottom:1px_solid_var(--fl-line2)] tw:last:border-b-0">
                    <h3 className="tw:m-0 tw:text-[14.5px] tw:font-medium tw:text-ink"><span className="tw:text-mute">{i + 1}.</span> {q.text}</h3>
                    <p className={RES_SUB}>{TYPE_LABEL[q.type]} · {q.answered} answered</p>
                    {q.type === 'enps' && q.enps && (
                        <div className="tw:grid tw:grid-cols-[auto_1fr] tw:gap-y-[10px] tw:gap-x-[18px] tw:items-center">
                            <div className={cn('tw:row-[1/3] tw:size-[96px] tw:rounded-full tw:flex tw:flex-col tw:items-center tw:justify-center', TONE[npsTone(q.enps.score)])}>
                                <b className="tw:text-[28px] tw:font-semibold tw:leading-none">{q.enps.score > 0 ? '+' : ''}{q.enps.score}</b><span className="tw:text-[12px] tw:mt-[2px]">eNPS</span>
                            </div>
                            <div className="tw:flex tw:h-[14px] tw:rounded-[999px] tw:overflow-hidden tw:gap-[2px]" aria-label={`Promoters ${q.enps.promoters}, passives ${q.enps.passives}, detractors ${q.enps.detractors}`}>
                                <i className={cn('tw:block', NPS_BG.pro)} style={{ flex: q.enps.promoters || 0.0001 }} />
                                <i className={cn('tw:block', NPS_BG.pas)} style={{ flex: q.enps.passives || 0.0001 }} />
                                <i className={cn('tw:block', NPS_BG.det)} style={{ flex: q.enps.detractors || 0.0001 }} />
                            </div>
                            <ul className="tw:list-none tw:m-0 tw:p-0 tw:flex tw:gap-[16px] tw:flex-wrap tw:text-[12.5px] tw:text-ink2 tw:[&_b]:font-semibold tw:[&_b]:text-ink">
                                <li className="tw:inline-flex tw:items-center tw:gap-[6px]"><i className={cn('tw:block tw:size-[10px] tw:rounded-[3px]', NPS_BG.pro)} /> Promoters (9–10) <b>{q.enps.promoters}</b></li>
                                <li className="tw:inline-flex tw:items-center tw:gap-[6px]"><i className={cn('tw:block tw:size-[10px] tw:rounded-[3px]', NPS_BG.pas)} /> Passives (7–8) <b>{q.enps.passives}</b></li>
                                <li className="tw:inline-flex tw:items-center tw:gap-[6px]"><i className={cn('tw:block tw:size-[10px] tw:rounded-[3px]', NPS_BG.det)} /> Detractors (0–6) <b>{q.enps.detractors}</b></li>
                            </ul>
                            <p className={cn(RES_SUB, 'tw:col-[1/-1] tw:mt-[4px] tw:mb-0')}>eNPS = % promoters − % detractors. Above 0 is good, above +30 is very good.</p>
                        </div>
                    )}
                    {q.type === 'rating' && (
                        <div className="tw:grid tw:grid-cols-[96px_1fr] tw:gap-[18px] tw:items-center">
                            <div className="tw:flex tw:flex-col tw:items-center tw:justify-center tw:h-[80px] tw:rounded-[14px] tw:bg-[#f9fafb]">
                                <b className="tw:text-[26px] tw:font-semibold tw:text-ink tw:leading-[1.1]">{q.average ?? '—'}</b><span className="tw:text-[12px] tw:text-mute">out of 5</span>
                            </div>
                            <div className="tw:flex tw:flex-col tw:gap-[6px]">
                                {q.distribution.map((d) => {
                                    const max = Math.max(1, ...q.distribution.map((x) => x.count));
                                    return (
                                        <div key={d.value} className="tw:grid tw:grid-cols-[160px_1fr_34px] tw:gap-[10px] tw:items-center tw:text-[12.5px] tw:text-ink2">
                                            <span>{d.value} · {RATING_WORDS[d.value - 1]}</span>
                                            <div className={BAR}><i className={BAR_FILL} style={{ width: `${(d.count / max) * 100}%`, background: d.value >= 4 ? 'var(--fl-good)' : d.value === 3 ? '#f79009' : 'var(--fl-bad)' }} /></div>
                                            <b className="tw:text-right tw:font-medium tw:tabular-nums">{d.count}</b>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                    {q.type === 'choice' && (
                        <div className="tw:flex tw:flex-col tw:gap-[6px]">
                            {[...q.counts].sort((x, y) => y.count - x.count).map((c) => (
                                <div key={c.option} className="tw:grid tw:grid-cols-[minmax(140px,220px)_1fr_40px] tw:gap-[10px] tw:items-center tw:text-[12.5px] tw:text-ink2">
                                    <span>{c.option}</span>
                                    <div className={BAR}><i className={cn(BAR_FILL, 'tw:bg-brand')} style={{ width: `${q.answered ? (c.count / q.answered) * 100 : 0}%` }} /></div>
                                    <b className="tw:text-right tw:font-medium tw:tabular-nums">{q.answered ? Math.round((c.count / q.answered) * 100) : 0}%</b>
                                </div>
                            ))}
                        </div>
                    )}
                    {q.type === 'text' && (
                        q.answers.length ? (
                            <ul className="tw:list-none tw:m-0 tw:p-0 tw:flex tw:flex-col tw:gap-[6px]">
                                {q.answers.map((t, n) => <li key={n} className="tw:py-[9px] tw:px-[12px] tw:rounded-[10px] tw:bg-[#f9fafb] tw:text-[13px] tw:text-ink2">“{t}”</li>)}
                            </ul>
                        ) : <p className={RES_SUB}>No comments.</p>
                    )}
                </section>
            ))}
        </Panel>
    );
}
