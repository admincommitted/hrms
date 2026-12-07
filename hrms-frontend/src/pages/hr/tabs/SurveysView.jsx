// Engage › Surveys — pulse surveys and eNPS: list, build, answer, results.
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BarChart3, ClipboardList, Copy, Eye, Lock, Pencil, Play, Plus, Square, Trash2, Users } from 'lucide-react';
import { api, fmtDay, relDay, ymd, addDays } from '../../../services/suite.api';
import { Empty, Field, Panel } from '../suite';

const TYPE_LABEL = { rating: 'Rating 1–5', enps: 'eNPS 0–10', choice: 'Multiple choice', text: 'Comment' };
const STATUS = { DRAFT: ['Draft', 't-gray'], OPEN: ['Open', 't-green'], CLOSED: ['Closed', 't-orange'] };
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

const npsTone = (s) => (s == null ? 't-gray' : s >= 30 ? 't-green' : s >= 0 ? 't-orange' : 't-red');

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
            <div className="su-stats">
                <div className="su-stat"><i className="t-green"><Play size={17} /></i><span>Open surveys</span><b>{open.length}</b></div>
                <div className="su-stat"><i className="t-blue"><Users size={17} /></i><span>Answers to open surveys</span><b>{open.reduce((n, s) => n + s.response_count, 0)}</b></div>
                <div className="su-stat"><i className={npsTone(enpsLatest?.enps?.score)}><BarChart3 size={17} /></i><span>Latest eNPS</span><b>{enpsLatest?.enps ? (enpsLatest.enps.score > 0 ? `+${enpsLatest.enps.score}` : enpsLatest.enps.score) : '—'}{enpsLatest?.enps && <small>{enpsLatest.enps.n} answers</small>}</b></div>
                <div className="su-stat eg-new-survey">
                    <span>Start a survey</span>
                    <div>
                        <button type="button" className="su-btn sm" onClick={() => setBuilding({ ...TEMPLATES.ENPS })}>eNPS</button>
                        <button type="button" className="su-btn sm" onClick={() => setBuilding({ ...TEMPLATES.PULSE })}>Pulse</button>
                        <button type="button" className="su-btn sm primary" onClick={() => setBuilding({ ...TEMPLATES.CUSTOM })}><Plus size={14} /> Custom</button>
                    </div>
                </div>
            </div>

            <div className="su-card">
                {list === null ? <div className="su-card-body"><div className="su-skel" /></div> : list.length === 0 ? (
                    <Empty icon={<ClipboardList size={28} />} title="No surveys yet">Start with an eNPS survey — it takes people under a minute.</Empty>
                ) : (
                    <div className="su-table-wrap">
                        <table className="su-table">
                            <thead><tr><th>Survey</th><th>Status</th><th>Closes</th><th className="num">Answers</th><th>eNPS</th><th /></tr></thead>
                            <tbody>
                                {list.map((s) => (
                                    <tr key={s.survey_id}>
                                        <td>
                                            <div className="sv-title">{s.title}{s.anonymous && <span className="sv-anon" title="Anonymous"><Lock size={12} /> Anonymous</span>}</div>
                                            <div className="jr-sub">{s.questions.length} question{s.questions.length === 1 ? '' : 's'}{s.description ? ` · ${s.description}` : ''}</div>
                                        </td>
                                        <td><span className={`su-chip su-dot ${STATUS[s.status]?.[1]}`}>{s.status === 'OPEN' && !s.is_open ? 'Past closing date' : STATUS[s.status]?.[0]}</span></td>
                                        <td className="nowrap">{s.closes_on ? <>{fmtDay(s.closes_on)}<div className="jr-sub">{relDay(s.closes_on)}</div></> : <span className="jr-sub">No end date</span>}</td>
                                        <td className="num">{s.response_count}</td>
                                        <td>{s.enps ? <span className={`su-chip ${npsTone(s.enps.score)}`}>{s.enps.score > 0 ? '+' : ''}{s.enps.score}</span> : <span className="jr-sub">—</span>}</td>
                                        <td className="sv-acts">
                                            {s.status === 'DRAFT' && <button type="button" className="su-btn sm" onClick={() => setBuilding(s)}><Pencil size={13} /> Edit</button>}
                                            {s.status === 'DRAFT' && <button type="button" className="su-btn sm primary" onClick={() => setStatus(s, 'OPEN')}><Play size={13} /> Open</button>}
                                            {s.is_open && !s.answered && <button type="button" className="su-btn sm" onClick={() => setAnswering(s.survey_id)}><Eye size={13} /> Answer</button>}
                                            {s.status !== 'DRAFT' && <button type="button" className="su-btn sm" onClick={() => setResults(s.survey_id)}><BarChart3 size={13} /> Results</button>}
                                            {s.status === 'OPEN' && <button type="button" className="su-icon-btn" title="Close survey" aria-label="Close survey" onClick={() => setStatus(s, 'CLOSED')}><Square size={14} /></button>}
                                            {s.status === 'CLOSED' && <button type="button" className="su-icon-btn" title="Run again as a new draft" aria-label="Run again" onClick={() => setBuilding({ title: s.title, description: s.description, kind: s.kind, anonymous: s.anonymous, questions: s.questions })}><Copy size={14} /></button>}
                                            <button type="button" className="su-icon-btn danger" title="Delete" aria-label="Delete" onClick={() => remove(s)}><Trash2 size={14} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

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
                <span className="su-spacer" />
                <button type="button" className="su-btn" onClick={onClose}>Cancel</button>
                <button type="button" className="su-btn" onClick={() => save('DRAFT')} disabled={busy}>Save draft</button>
                <button type="button" className="su-btn primary" onClick={() => save('OPEN')} disabled={busy}><Play size={14} /> Save &amp; open</button>
            </>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <Field label="Title"><input className="su-free" type="text" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Monthly pulse — November" /></Field>
                <Field label="Note for people answering"><input className="su-free" type="text" value={description} maxLength={1000} onChange={(e) => setDescription(e.target.value)} placeholder="Optional" /></Field>
                <div className="su-row">
                    <Field label="Closes on"><input type="date" value={closes || ''} min={ymd()} onChange={(e) => setCloses(e.target.value)} /></Field>
                    <div className="su-field"><span>Privacy</span>
                        <label className="su-check" style={{ minHeight: 38 }}><input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} /> Anonymous — names are never stored</label>
                    </div>
                </div>
                <div className="sv-qs">
                    {qs.map((q, i) => (
                        <div key={q.key} className="sv-q">
                            <div className="sv-q-top">
                                <span className="sv-q-n">{i + 1}</span>
                                <input className="su-free" type="text" value={q.text} maxLength={300} placeholder="Question or statement" aria-label={`Question ${i + 1}`} onChange={(e) => set(q.key, 'text', e.target.value)} />
                                <select value={q.type} aria-label="Answer type" onChange={(e) => set(q.key, 'type', e.target.value)}>
                                    {Object.entries(TYPE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                                </select>
                                <button type="button" className="su-icon-btn danger" aria-label="Remove question" disabled={qs.length === 1} onClick={() => setQs((l) => l.filter((x) => x.key !== q.key))}><Trash2 size={14} /></button>
                            </div>
                            {q.type === 'choice' && (
                                <div className="sv-q-opts">
                                    {q.options.map((o, j) => (
                                        <input key={j} className="su-free" type="text" value={o} maxLength={120} placeholder={`Option ${j + 1}`} aria-label={`Option ${j + 1}`}
                                            onChange={(e) => set(q.key, 'options', q.options.map((x, k) => (k === j ? e.target.value : x)))} />
                                    ))}
                                    {q.options.length < 10 && <button type="button" className="su-btn sm ghost" onClick={() => set(q.key, 'options', [...q.options, ''])}>+ Option</button>}
                                </div>
                            )}
                        </div>
                    ))}
                    <button type="button" className="su-btn sm ghost jr-tpl-add" onClick={() => setQs((l) => [...l, { key: nextKey(), type: 'rating', text: '', options: ['', ''] }])}><Plus size={14} /> Add question</button>
                </div>
            </div>
        </Panel>
    );
}

// ── Answer ──────────────────────────────────────────────────────────────────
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
            footer={<><span className="sv-foot-note">{s.anonymous ? <><Lock size={13} /> Anonymous — your name is not saved with your answers.</> : 'Your name is saved with your answers.'}</span><span className="su-spacer" />
                <button type="button" className="su-btn" onClick={onClose}>Cancel</button>
                <button type="button" className="su-btn primary" onClick={submit} disabled={busy}>{busy ? 'Sending…' : 'Submit'}</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                {s.questions.map((q, i) => (
                    <fieldset key={q.id} className="sv-ans">
                        <legend><span>{i + 1}.</span> {q.text}{!q.required && <em> (optional)</em>}</legend>
                        {q.type === 'rating' && (
                            <div className="sv-scale five">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <button key={n} type="button" aria-pressed={a[q.id] === n} className={a[q.id] === n ? 'is-on' : ''} onClick={() => setA({ ...a, [q.id]: n })}>
                                        <b>{n}</b><small>{RATING_WORDS[n - 1]}</small>
                                    </button>
                                ))}
                            </div>
                        )}
                        {q.type === 'enps' && (
                            <>
                                <div className="sv-scale eleven">
                                    {Array.from({ length: 11 }, (_, n) => (
                                        <button key={n} type="button" aria-pressed={a[q.id] === n} className={`${a[q.id] === n ? 'is-on' : ''} ${n <= 6 ? 'det' : n <= 8 ? 'pas' : 'pro'}`} onClick={() => setA({ ...a, [q.id]: n })}><b>{n}</b></button>
                                    ))}
                                </div>
                                <div className="sv-scale-ends"><span>Not at all likely</span><span>Extremely likely</span></div>
                            </>
                        )}
                        {q.type === 'choice' && (
                            <div className="sv-choices">
                                {q.options.map((o) => (
                                    <label key={o} className={`sv-choice${a[q.id] === o ? ' is-on' : ''}`}>
                                        <input type="radio" name={`q${q.id}`} checked={a[q.id] === o} onChange={() => setA({ ...a, [q.id]: o })} /> {o}
                                    </label>
                                ))}
                            </div>
                        )}
                        {q.type === 'text' && (
                            <textarea className="su-free sv-text" rows={3} maxLength={2000} value={a[q.id] || ''} onChange={(e) => setA({ ...a, [q.id]: e.target.value })} placeholder="Type your answer" />
                        )}
                    </fieldset>
                ))}
            </div>
        </Panel>
    );
}

// ── Results ─────────────────────────────────────────────────────────────────
function Results({ id, onClose }) {
    const [r, setR] = useState(null);
    useEffect(() => { api(`/api/hr/surveys/${id}/results`).then(setR).catch((e) => { toast.error(e.message); onClose(); }); }, [id, onClose]);
    if (!r) return null;
    return (
        <Panel wide onClose={onClose} title={r.title} sub={`${r.response_count} answer${r.response_count === 1 ? '' : 's'}${r.anonymous ? ' · anonymous' : ''}${r.closes_on ? ` · closes ${fmtDay(r.closes_on)}` : ''}`}
            footer={<button type="button" className="su-btn" onClick={onClose}>Close</button>}>
            {r.hidden ? (
                <Empty icon={<Lock size={28} />} title="Not enough answers yet">Results of an anonymous survey appear once at least {r.min} people have answered, so no one can be identified.</Empty>
            ) : r.questions.map((q, i) => (
                <section key={q.id} className="sv-res">
                    <h3><span>{i + 1}.</span> {q.text}</h3>
                    <p className="sv-res-sub">{TYPE_LABEL[q.type]} · {q.answered} answered</p>
                    {q.type === 'enps' && q.enps && (
                        <div className="sv-enps">
                            <div className={`sv-enps-score ${npsTone(q.enps.score)}`}><b>{q.enps.score > 0 ? '+' : ''}{q.enps.score}</b><span>eNPS</span></div>
                            <div className="sv-enps-bar" aria-label={`Promoters ${q.enps.promoters}, passives ${q.enps.passives}, detractors ${q.enps.detractors}`}>
                                <i className="pro" style={{ flex: q.enps.promoters || 0.0001 }} />
                                <i className="pas" style={{ flex: q.enps.passives || 0.0001 }} />
                                <i className="det" style={{ flex: q.enps.detractors || 0.0001 }} />
                            </div>
                            <ul className="sv-enps-legend">
                                <li><i className="pro" /> Promoters (9–10) <b>{q.enps.promoters}</b></li>
                                <li><i className="pas" /> Passives (7–8) <b>{q.enps.passives}</b></li>
                                <li><i className="det" /> Detractors (0–6) <b>{q.enps.detractors}</b></li>
                            </ul>
                            <p className="sv-res-sub">eNPS = % promoters − % detractors. Above 0 is good, above +30 is very good.</p>
                        </div>
                    )}
                    {q.type === 'rating' && (
                        <div className="sv-rating">
                            <div className="sv-avg"><b>{q.average ?? '—'}</b><span>out of 5</span></div>
                            <div className="sv-dist">
                                {q.distribution.map((d) => {
                                    const max = Math.max(1, ...q.distribution.map((x) => x.count));
                                    return (
                                        <div key={d.value} className="sv-dist-row">
                                            <span>{d.value} · {RATING_WORDS[d.value - 1]}</span>
                                            <div className="su-bar" style={{ height: 8 }}><i style={{ width: `${(d.count / max) * 100}%`, background: d.value >= 4 ? 'var(--fl-good)' : d.value === 3 ? '#f79009' : 'var(--fl-bad)' }} /></div>
                                            <b>{d.count}</b>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                    {q.type === 'choice' && (
                        <div className="sv-dist">
                            {[...q.counts].sort((x, y) => y.count - x.count).map((c) => (
                                <div key={c.option} className="sv-dist-row wide">
                                    <span>{c.option}</span>
                                    <div className="su-bar" style={{ height: 8 }}><i style={{ width: `${q.answered ? (c.count / q.answered) * 100 : 0}%` }} /></div>
                                    <b>{q.answered ? Math.round((c.count / q.answered) * 100) : 0}%</b>
                                </div>
                            ))}
                        </div>
                    )}
                    {q.type === 'text' && (
                        q.answers.length ? <ul className="sv-texts">{q.answers.map((t, n) => <li key={n}>“{t}”</li>)}</ul> : <p className="sv-res-sub">No comments.</p>
                    )}
                </section>
            ))}
        </Panel>
    );
}
