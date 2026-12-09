// Settings › Automations — workflow rules ("when X, do Y"), their run log and HR alerts.
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bell, CalendarHeart, Eye, GraduationCap, History, Megaphone, Pencil, Play, Plus, Trash2, UserPlus, Workflow, Zap } from 'lucide-react';
import { api, ago } from '../../../services/suite.api';
import { Empty, Field, Panel, Who } from './parts/legacySuite';
import '../rules.css';

const ACTION_ICON = { NOTIFY_HR: Bell, POST_FEED: Megaphone, START_ONBOARDING: UserPlus, ASSIGN_COURSE: GraduationCap };
const VARS = { BIRTHDAY: ['{name}'], ANNIVERSARY: ['{name}', '{years}'], JOINING_SOON: ['{name}', '{date}'], PROBATION_ENDING: ['{name}', '{date}'], TRAINING_OVERDUE: ['{name}', '{detail}'], TIMESHEET_MISSING: ['{name}', '{date}'], REVIEW_DUE: ['{name}', '{date}', '{detail}'] };

export default function RulesView() {
    const [meta, setMeta] = useState(null);
    const [rules, setRules] = useState(null);
    const [logRows, setLog] = useState([]);
    const [edit, setEdit] = useState(null);
    const [preview, setPreview] = useState(null);
    const load = useCallback(async () => {
        try { const [m, r, l] = await Promise.all([api('/api/hr/rules/meta'), api('/api/hr/rules'), api('/api/hr/rules/log')]); setMeta(m); setRules(r); setLog(l); }
        catch (e) { toast.error(e.message); setRules([]); }
    }, []);
    useEffect(() => { load(); }, [load]);

    const toggle = async (r) => { try { await api(`/api/hr/rules/${r.rule_id}`, { method: 'PUT', body: { is_active: !r.is_active } }); load(); } catch (e) { toast.error(e.message); } };
    const run = async (r) => {
        try { const o = await api(`/api/hr/rules/${r.rule_id}/run`, { method: 'POST' }); toast.success(o.actioned ? `${r.name}: done for ${o.actioned} ${o.actioned === 1 ? 'person' : 'people'}` : `${r.name}: nothing to do today`); load(); }
        catch (e) { toast.error(e.message); }
    };
    const doPreview = async (r) => { try { setPreview({ rule: r, data: await api(`/api/hr/rules/${r.rule_id}/preview`, { method: 'POST' }) }); } catch (e) { toast.error(e.message); } };

    if (!rules || !meta) return <div className="su-card"><div className="su-card-body"><div className="su-skel" /></div></div>;
    return (
        <div className="su ru">
            <div className="ru-intro su-card">
                <span className="ru-intro-ico"><Workflow size={20} /></span>
                <div><h2>Workflow rules</h2><p>Each active rule is checked every morning after 9 am. It never acts twice for the same person and occasion. Use <b>Preview</b> to see who it would pick today.</p></div>
                <span style={{ flex: 1 }} />
                <button type="button" className="su-btn primary" onClick={() => setEdit({ trigger_type: 'BIRTHDAY', actions: [{ type: 'NOTIFY_HR', text: '' }], is_active: true })}><Plus size={15} /> New rule</button>
            </div>
            {rules.length === 0 ? <div className="su-card"><Empty icon={<Zap size={28} />} title="No rules yet">Start with birthday wishes or a probation reminder.</Empty></div> : (
                <div className="ru-list">
                    {rules.map((r) => (
                        <article key={r.rule_id} className={`su-card ru-rule${r.is_active ? '' : ' is-off'}`}>
                            <label className="ru-switch" title={r.is_active ? 'On' : 'Off'}><input type="checkbox" checked={!!r.is_active} onChange={() => toggle(r)} aria-label={`${r.name} ${r.is_active ? 'on' : 'off'}`} /><i /></label>
                            <div className="ru-main">
                                <h3>{r.name}</h3>
                                <div className="ru-flow">
                                    <span className="ru-when"><CalendarHeart size={13} /> {meta.triggers[r.trigger_type]?.label.replace('N days', `${r.days || 0} days`)}{r.department ? ` · ${r.department}` : ''}</span>
                                    <span className="ru-arrow">→</span>
                                    {(r.actions || []).map((a, i) => { const I = ACTION_ICON[a.type] || Zap; return <span key={i} className="ru-do"><I size={13} /> {meta.actions[a.type]?.label}</span>; })}
                                </div>
                                <small>{r.last_run_at ? `Last checked ${ago(r.last_run_at)} · matched ${r.last_matched ?? 0}` : 'Not run yet'}</small>
                            </div>
                            <div className="ru-acts">
                                <button type="button" className="su-btn sm" onClick={() => doPreview(r)}><Eye size={13} /> Preview</button>
                                <button type="button" className="su-btn sm" onClick={() => run(r)} disabled={!r.is_active}><Play size={13} /> Run now</button>
                                <button type="button" className="su-icon-btn" aria-label="Edit rule" onClick={() => setEdit(r)}><Pencil size={14} /></button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
            <section className="su-card">
                <div className="su-card-head"><History size={16} /><h3>Recent activity</h3></div>
                {logRows.length === 0 ? <div className="su-empty">Nothing has run yet.</div> : (
                    <ul className="ru-log">
                        {logRows.slice(0, 15).map((l) => (
                            <li key={l.log_id}>
                                <span className="ru-log-t">{ago(l.created_at)}</span>
                                <span><b>{l.rule_name}</b> — {l.actioned ? `acted for ${(l.details || []).map((d) => d.name).join(', ')}` : 'nothing to do'}{l.manual ? ' (run by hand)' : ''}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
            {edit && <RuleEditor rule={edit} meta={meta} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
            {preview && (
                <Panel variant="center" onClose={() => setPreview(null)} title={`Preview — ${preview.rule.name}`}
                    sub={`${preview.data.matched} match today · ${preview.data.would_action} would be actioned`}
                    footer={<><span className="su-spacer" /><button type="button" className="su-btn" onClick={() => setPreview(null)}>Close</button><button type="button" className="su-btn primary" disabled={!preview.data.would_action || !preview.rule.is_active} onClick={() => { const r = preview.rule; setPreview(null); run(r); }}><Play size={14} /> Run now</button></>}>
                    {preview.data.people.length === 0 ? <Empty icon={<Zap size={26} />} title="No one matches today">The rule will check again tomorrow morning.</Empty> : (
                        <ul className="ru-prev">
                            {preview.data.people.map((p) => <li key={p.emp_id}><Who empId={p.emp_id} name={p.name} sub={p.detail || ''} size={28} />{p.done_before ? <span className="su-chip t-gray">Already done</span> : <span className="su-chip t-blue">Will act</span>}</li>)}
                        </ul>
                    )}
                </Panel>
            )}
        </div>
    );
}

function RuleEditor({ rule, meta, onClose, onSaved }) {
    const isEdit = !!rule.rule_id;
    const [f, setF] = useState({ name: rule.name || '', trigger_type: rule.trigger_type, days: rule.days ?? 7, department: rule.department || '', is_active: rule.is_active !== false });
    const [actions, setActions] = useState(rule.actions || []);
    const [courses, setCourses] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [err, setErr] = useState('');
    useEffect(() => {
        api('/api/hr/learning/courses').then(setCourses).catch(() => {});
        api('/api/hr/journeys/templates', { query: { kind: 'ONBOARDING' } }).then(setTemplates).catch(() => {});
    }, []);
    const needsDays = meta.triggers[f.trigger_type]?.needsDays;
    const setA = (i, k, v) => setActions((l) => l.map((a, j) => (j === i ? { ...a, [k]: v } : a)));
    const save = async () => {
        setErr('');
        try {
            const body = { ...f, days: needsDays ? Number(f.days) : null, actions };
            if (isEdit) await api(`/api/hr/rules/${rule.rule_id}`, { method: 'PUT', body }); else await api('/api/hr/rules', { method: 'POST', body });
            toast.success('Rule saved'); onSaved();
        } catch (e) { setErr(e.message); }
    };
    const remove = async () => { if (!window.confirm(`Delete the rule “${rule.name}”?`)) return; try { await api(`/api/hr/rules/${rule.rule_id}`, { method: 'DELETE' }); toast.success('Rule deleted'); onSaved(); } catch (e) { setErr(e.message); } };
    return (
        <Panel wide onClose={onClose} title={isEdit ? 'Edit rule' : 'New rule'}
            footer={<>{isEdit && <button type="button" className="su-btn danger" onClick={remove}><Trash2 size={14} /> Delete</button>}<span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save}>Save rule</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <Field label="Rule name"><input className="su-free" type="text" value={f.name} maxLength={120} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Probation review reminder" autoFocus /></Field>
                <div className="ru-step"><span>1</span><b>When</b></div>
                <div className="pf-row3">
                    <Field label="This happens">
                        <select value={f.trigger_type} onChange={(e) => setF({ ...f, trigger_type: e.target.value })}>{Object.entries(meta.triggers).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</select>
                    </Field>
                    {needsDays && <Field label="Days ahead"><input type="number" min={1} max={365} value={f.days} onChange={(e) => setF({ ...f, days: e.target.value })} /></Field>}
                    <Field label="Only for department" hint="Leave empty for everyone"><input className="su-free" type="text" value={f.department} maxLength={100} onChange={(e) => setF({ ...f, department: e.target.value })} /></Field>
                </div>
                <div className="ru-step"><span>2</span><b>Do this</b><em>You can use {VARS[f.trigger_type].join(' ')} in messages.</em></div>
                {actions.map((a, i) => (
                    <div key={i} className="ru-action">
                        <select value={a.type} onChange={(e) => setA(i, 'type', e.target.value)} aria-label="Action">{Object.entries(meta.actions).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}</select>
                        {(a.type === 'NOTIFY_HR' || a.type === 'POST_FEED') && <input className="su-free" type="text" value={a.text || ''} maxLength={500} placeholder={a.type === 'POST_FEED' ? 'Happy birthday, {name}! 🎂' : '{name} — what HR should do'} aria-label="Message" onChange={(e) => setA(i, 'text', e.target.value)} />}
                        {a.type === 'START_ONBOARDING' && <select value={a.template_id || ''} onChange={(e) => setA(i, 'template_id', Number(e.target.value))} aria-label="Template"><option value="">Default onboarding template</option>{templates.map((t) => <option key={t.template_id} value={t.template_id}>{t.name}</option>)}</select>}
                        {a.type === 'ASSIGN_COURSE' && <>
                            <select value={a.course_id || ''} onChange={(e) => setA(i, 'course_id', Number(e.target.value))} aria-label="Course"><option value="">Choose course…</option>{courses.filter((c) => c.is_active).map((c) => <option key={c.course_id} value={c.course_id}>{c.title}</option>)}</select>
                            <input type="number" min={1} max={365} value={a.due_in_days || 30} onChange={(e) => setA(i, 'due_in_days', Number(e.target.value))} aria-label="Due in days" title="Due in days" style={{ maxWidth: 90 }} />
                        </>}
                        <button type="button" className="su-icon-btn danger" aria-label="Remove action" disabled={actions.length === 1} onClick={() => setActions(actions.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
                    </div>
                ))}
                {actions.length < 4 && <button type="button" className="su-btn sm ghost jr-tpl-add" onClick={() => setActions([...actions, { type: 'NOTIFY_HR', text: '' }])}><Plus size={14} /> Add action</button>}
                <label className="su-check"><input type="checkbox" checked={f.is_active} onChange={(e) => setF({ ...f, is_active: e.target.checked })} /> Rule is on</label>
            </div>
        </Panel>
    );
}
