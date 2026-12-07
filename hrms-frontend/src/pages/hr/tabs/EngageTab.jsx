// Engage — company feed (announcements, praise, polls, posts) with reactions and
// comments; celebrations and "most praised" on the side. Surveys live in their own view.
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
    Award, BarChart3, Cake, Check, Megaphone, MessageCircle, MessageSquareText, PartyPopper, Pin, PinOff, Send, Sparkles,
    Trash2, Trophy, UserPlus, X,
} from 'lucide-react';
import { api, ago, fmtDay, ymd } from '../../../services/suite.api';
import { Avatar } from '../shared';
import { Empty, EmployeePicker, Field, Who, useEmployeeIndex } from '../suite';
import { getUser } from '../../../auth';
import SurveysView from './SurveysView';
import '../engage.css';

const REACTS = [['like', '👍', 'Like'], ['clap', '👏', 'Applause'], ['heart', '❤️', 'Love'], ['celebrate', '🎉', 'Celebrate']];
const BADGE_TONE = {
    'Team player': ['#1570ef', '#eff8ff', '🤝'], 'Customer hero': ['#c11574', '#fdf2fa', '🦸'], 'Problem solver': ['#7a5af8', '#f4f3ff', '🧩'],
    'Extra mile': ['#dc6803', '#fffaeb', '🚀'], Leadership: ['#0e9384', '#f0fdf9', '🧭'], Innovation: ['#6172f3', '#eef4ff', '💡'], 'Thank you': ['#039855', '#ecfdf3', '🙏'],
};
const CAT = {
    GENERAL: ['General', 't-blue'], POLICY: ['Policy', 't-violet'], EVENT: ['Event', 't-orange'], URGENT: ['Urgent', 't-red'], HOLIDAY: ['Holiday', 't-green'],
};
const FILTERS = [['all', 'All'], ['ANNOUNCEMENT', 'Announcements'], ['PRAISE', 'Praise'], ['POLL', 'Polls'], ['POST', 'Posts']];
const isHrRole = () => ['HR', 'SUPERADMIN', 'ADMIN'].includes(String(getUser()?.role || '').toUpperCase());

export default function EngageTab() {
    const [view, setView] = useState('feed');
    return (
        <div className="su eg">
            <div className="su-head">
                <div className="su-seg" role="tablist" aria-label="Engage">
                    <button type="button" role="tab" aria-selected={view === 'feed'} className={view === 'feed' ? 'is-on' : ''} onClick={() => setView('feed')}><Sparkles size={15} /> Feed</button>
                    <button type="button" role="tab" aria-selected={view === 'surveys'} className={view === 'surveys' ? 'is-on' : ''} onClick={() => setView('surveys')}><BarChart3 size={15} /> Surveys</button>
                </div>
            </div>
            {view === 'feed' ? <Feed /> : <SurveysView />}
        </div>
    );
}

function Feed() {
    const [items, setItems] = useState(null);
    const [filter, setFilter] = useState('all');
    const [leaders, setLeaders] = useState([]);
    const [err, setErr] = useState('');

    const load = useCallback(async () => {
        try {
            const [f, l] = await Promise.all([api('/api/hr/engage/feed'), api('/api/hr/engage/praise/leaders', { query: { days: 30 } })]);
            setItems(f); setLeaders(l); setErr('');
        } catch (e) { setErr(e.message); setItems([]); }
    }, []);
    useEffect(() => { load(); }, [load]);

    const patchItem = (key, patch) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)));
    const shown = (items || []).filter((i) => filter === 'all' || i.type === filter);

    return (
        <div className="eg-layout">
            <div className="eg-main">
                <Composer onPosted={load} />
                <div className="eg-filters" role="tablist" aria-label="Show">
                    {FILTERS.map(([k, l]) => (
                        <button key={k} type="button" role="tab" aria-selected={filter === k} className={filter === k ? 'is-on' : ''} onClick={() => setFilter(k)}>{l}</button>
                    ))}
                </div>
                {err && <div className="su-err">{err}</div>}
                {items === null ? (
                    [1, 2].map((i) => <div key={i} className="su-card eg-card"><div className="su-skel" style={{ width: '40%' }} /><div className="su-skel" style={{ marginTop: 12 }} /><div className="su-skel" style={{ marginTop: 8, width: '70%' }} /></div>)
                ) : shown.length === 0 ? (
                    <div className="su-card"><Empty icon={<Sparkles size={28} />} title="Nothing here yet">Praise a colleague or share an update to get things going.</Empty></div>
                ) : shown.map((i) => <FeedItem key={i.key} item={i} onPatch={(p) => patchItem(i.key, p)} onRemoved={load} />)}
            </div>
            <aside className="eg-side">
                <Celebrations />
                <Leaders leaders={leaders} />
            </aside>
        </div>
    );
}

// ── Composer ────────────────────────────────────────────────────────────────
function Composer({ onPosted }) {
    const hr = isHrRole();
    const [mode, setMode] = useState(null);         // null = collapsed
    const [body, setBody] = useState('');
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('GENERAL');
    const [pinned, setPinned] = useState(false);
    const [validTo, setValidTo] = useState('');
    const [to, setTo] = useState([]);
    const [badge, setBadge] = useState('Team player');
    const [opts, setOpts] = useState(['', '']);
    const [closes, setCloses] = useState('');
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');
    const idx = useEmployeeIndex();

    const reset = () => { setMode(null); setBody(''); setTitle(''); setCategory('GENERAL'); setPinned(false); setValidTo(''); setTo([]); setBadge('Team player'); setOpts(['', '']); setCloses(''); setErr(''); };
    const submit = async () => {
        setErr(''); setBusy(true);
        try {
            if (mode === 'ANNOUNCEMENT') await api('/api/hr/engage/announcements', { method: 'POST', body: { title, body, category, is_pinned: pinned, valid_to: validTo || null } });
            else if (mode === 'PRAISE') await api('/api/hr/engage/posts', { method: 'POST', body: { kind: 'PRAISE', body, to_emp_ids: to, badge } });
            else if (mode === 'POLL') await api('/api/hr/engage/posts', { method: 'POST', body: { kind: 'POLL', body, options: opts.map((o) => o.trim()).filter(Boolean), closes_on: closes || null } });
            else await api('/api/hr/engage/posts', { method: 'POST', body: { kind: 'POST', body } });
            toast.success(mode === 'PRAISE' ? 'Praise posted 🎉' : mode === 'ANNOUNCEMENT' ? 'Announcement published' : mode === 'POLL' ? 'Poll posted' : 'Posted');
            reset(); onPosted();
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    };

    const tabs = [['POST', 'Post', MessageSquareText], ['PRAISE', 'Praise', Award], ['POLL', 'Poll', BarChart3], ...(hr ? [['ANNOUNCEMENT', 'Announcement', Megaphone]] : [])];

    if (!mode) {
        return (
            <div className="su-card eg-compose collapsed">
                <button type="button" className="eg-compose-open" onClick={() => setMode('POST')}>Share an update with everyone…</button>
                <div className="eg-compose-quick">
                    {tabs.slice(1).map(([k, l, Icon]) => <button key={k} type="button" className="su-btn sm ghost" onClick={() => setMode(k)}><Icon size={15} /> {l}</button>)}
                </div>
            </div>
        );
    }
    return (
        <div className="su-card eg-compose">
            <div className="eg-compose-tabs" role="tablist" aria-label="What to post">
                {tabs.map(([k, l, Icon]) => (
                    <button key={k} type="button" role="tab" aria-selected={mode === k} className={mode === k ? 'is-on' : ''} onClick={() => { setMode(k); setErr(''); }}><Icon size={15} /> {l}</button>
                ))}
                <span className="su-spacer" />
                <button type="button" className="su-icon-btn" aria-label="Close" onClick={reset}><X size={16} /></button>
            </div>
            <div className="eg-compose-body su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                {mode === 'ANNOUNCEMENT' && (
                    <>
                        <Field label="Title"><input className="su-free" type="text" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Office closed on Friday" autoFocus /></Field>
                        <Field label="Message"><textarea className="su-free" rows={4} value={body} maxLength={5000} onChange={(e) => setBody(e.target.value)} placeholder="What does everyone need to know?" /></Field>
                        <div className="eg-row3">
                            <Field label="Category">
                                <select value={category} onChange={(e) => setCategory(e.target.value)}>{Object.entries(CAT).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
                            </Field>
                            <Field label="Show until" hint="Optional — hides it after this date"><input type="date" value={validTo} min={ymd()} onChange={(e) => setValidTo(e.target.value)} /></Field>
                            <label className="su-check eg-pin"><input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} /> Pin to the top</label>
                        </div>
                    </>
                )}
                {mode === 'PRAISE' && (
                    <>
                        <div className="su-field">
                            <span>Who are you praising?</span>
                            <div className="eg-to">
                                {to.map((id) => (
                                    <span key={id} className="eg-to-chip"><Avatar name={idx.name(id)} size={20} /> {idx.name(id)}
                                        <button type="button" aria-label={`Remove ${idx.name(id)}`} onClick={() => setTo(to.filter((x) => x !== id))}><X size={12} /></button></span>
                                ))}
                            </div>
                            {to.length < 10 && <EmployeePicker value="" exclude={[...to, Number(getUser()?.empId) || 0]} onChange={(v) => v && setTo([...to, v])} placeholder={to.length ? 'Add someone else' : 'Search a colleague'} />}
                        </div>
                        <div className="su-field">
                            <span>Badge</span>
                            <div className="eg-badges" role="radiogroup" aria-label="Badge">
                                {Object.entries(BADGE_TONE).map(([b, [c, bg, e]]) => (
                                    <button key={b} type="button" role="radio" aria-checked={badge === b} className={badge === b ? 'is-on' : ''} style={{ '--bc': c, '--bb': bg }} onClick={() => setBadge(b)}>
                                        <span aria-hidden="true">{e}</span> {b}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <Field label="What did they do?"><textarea className="su-free" rows={3} value={body} maxLength={3000} onChange={(e) => setBody(e.target.value)} placeholder="Be specific — it means more." /></Field>
                    </>
                )}
                {mode === 'POLL' && (
                    <>
                        <Field label="Question"><input className="su-free" type="text" value={body} maxLength={300} onChange={(e) => setBody(e.target.value)} placeholder="Ask everyone something" autoFocus /></Field>
                        <div className="su-field">
                            <span>Options</span>
                            {opts.map((o, i) => (
                                <div key={i} className="eg-opt">
                                    <input className="su-free" type="text" value={o} maxLength={120} placeholder={`Option ${i + 1}`} aria-label={`Option ${i + 1}`} onChange={(e) => setOpts(opts.map((x, j) => (j === i ? e.target.value : x)))} />
                                    {opts.length > 2 && <button type="button" className="su-icon-btn" aria-label="Remove option" onClick={() => setOpts(opts.filter((_, j) => j !== i))}><X size={14} /></button>}
                                </div>
                            ))}
                            {opts.length < 6 && <button type="button" className="su-btn sm ghost eg-add-opt" onClick={() => setOpts([...opts, ''])}>+ Add option</button>}
                        </div>
                        <Field label="Closes on" hint="Optional"><input type="date" value={closes} min={ymd()} onChange={(e) => setCloses(e.target.value)} style={{ maxWidth: 220 }} /></Field>
                    </>
                )}
                {mode === 'POST' && (
                    <textarea className="su-free eg-post-text" rows={3} value={body} maxLength={3000} autoFocus onChange={(e) => setBody(e.target.value)} placeholder="Share an update, a photo story, a thank-you…" aria-label="Post" />
                )}
                <div className="eg-compose-foot">
                    <span className="eg-hint">{mode === 'ANNOUNCEMENT' ? 'Also shown in the employee portal.' : 'Everyone in the company can see this.'}</span>
                    <button type="button" className="su-btn" onClick={reset}>Cancel</button>
                    <button type="button" className="su-btn primary" onClick={submit} disabled={busy}><Send size={15} /> {busy ? 'Posting…' : mode === 'ANNOUNCEMENT' ? 'Publish' : 'Post'}</button>
                </div>
            </div>
        </div>
    );
}

// ── One feed item ───────────────────────────────────────────────────────────
function FeedItem({ item, onPatch, onRemoved }) {
    const idx = useEmployeeIndex();
    const [showComments, setShowComments] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const author = item.author_emp_id ? idx.get(item.author_emp_id) : null;
    const authorName = author?.name || item.author_name || 'HR Team';

    const react = async (emoji) => {
        try { onPatch(await api('/api/hr/engage/react', { method: 'POST', body: { key: item.key, emoji } })); } catch (e) { toast.error(e.message); }
    };
    const remove = async () => {
        if (!window.confirm(item.type === 'ANNOUNCEMENT' ? 'Remove this announcement for everyone?' : 'Delete this post?')) return;
        try {
            await api(item.type === 'ANNOUNCEMENT' ? `/api/hr/engage/announcements/${item.id}` : `/api/hr/engage/posts/${item.id}`, { method: 'DELETE' });
            toast.success('Removed'); onRemoved();
        } catch (e) { toast.error(e.message); }
    };
    const pin = async () => {
        try { await api(`/api/hr/engage/announcements/${item.id}`, { method: 'PATCH', body: { is_pinned: !item.is_pinned } }); onRemoved(); } catch (e) { toast.error(e.message); }
    };
    const vote = async (optionId) => {
        try { onPatch(await api(`/api/hr/engage/polls/${item.id}/vote`, { method: 'POST', body: { option_id: optionId } })); } catch (e) { toast.error(e.message); }
    };

    const long = (item.body || '').length > 280;
    const text = long && !expanded ? `${item.body.slice(0, 260).trimEnd()}…` : item.body;
    const head = (
        <div className="eg-head">
            {item.type === 'ANNOUNCEMENT'
                ? <span className="eg-ann-ico"><Megaphone size={17} /></span>
                : <Avatar name={authorName} src={author?.photo} empKey={author?.empId} size={36} />}
            <div className="eg-head-text">
                <div>
                    <b>{authorName}</b>
                    {item.type === 'PRAISE' && <> praised {item.to_emp_ids.map((id, n) => <span key={id}>{n ? (n === item.to_emp_ids.length - 1 ? ' and ' : ', ') : ''}<b>{idx.name(id)}</b></span>)}</>}
                    {item.type === 'POLL' && <> started a poll</>}
                    {item.type === 'ANNOUNCEMENT' && <> posted an announcement</>}
                </div>
                <small>{ago(item.created_at)}{item.valid_to ? ` · until ${fmtDay(item.valid_to)}` : ''}</small>
            </div>
            {item.type === 'ANNOUNCEMENT' && item.is_pinned && <span className="eg-pinned"><Pin size={13} /> Pinned</span>}
            {item.type === 'ANNOUNCEMENT' && isHrRole() && (
                <button type="button" className="su-icon-btn" onClick={pin} title={item.is_pinned ? 'Unpin' : 'Pin to top'} aria-label={item.is_pinned ? 'Unpin' : 'Pin to top'}>{item.is_pinned ? <PinOff size={15} /> : <Pin size={15} />}</button>
            )}
            {item.can_delete && <button type="button" className="su-icon-btn danger" onClick={remove} title="Delete" aria-label="Delete"><Trash2 size={15} /></button>}
        </div>
    );

    return (
        <article className={`su-card eg-card eg-k-${item.type.toLowerCase()}${item.is_pinned ? ' is-pinned' : ''}`}>
            {head}
            {item.type === 'ANNOUNCEMENT' && (
                <div className="eg-ann">
                    <span className={`su-chip ${CAT[item.category]?.[1] || 't-blue'}`}>{CAT[item.category]?.[0] || item.category}</span>
                    <h3>{item.title}</h3>
                </div>
            )}
            {item.type === 'PRAISE' && <PraiseBanner item={item} />}
            {item.type !== 'POLL' && item.body && (
                <p className="eg-body">{text}{long && <button type="button" className="eg-more" onClick={() => setExpanded(!expanded)}>{expanded ? 'Show less' : 'Read more'}</button>}</p>
            )}
            {item.type === 'POLL' && <Poll item={item} onVote={vote} />}

            <div className="eg-actions">
                <div className="eg-reacts">
                    {REACTS.map(([k, e, l]) => (
                        <button key={k} type="button" className={`eg-react${item.my_reaction === k ? ' is-on' : ''}`} onClick={() => react(k)} title={l} aria-label={`${l}${item.reactions?.[k] ? `, ${item.reactions[k]}` : ''}`} aria-pressed={item.my_reaction === k}>
                            <span aria-hidden="true">{e}</span>{item.reactions?.[k] ? <small>{item.reactions[k]}</small> : null}
                        </button>
                    ))}
                </div>
                <span className="su-spacer" />
                <button type="button" className={`eg-cmt-btn${showComments ? ' is-on' : ''}`} onClick={() => setShowComments(!showComments)} aria-expanded={showComments}>
                    <MessageCircle size={15} /> {item.comment_count ? `${item.comment_count} comment${item.comment_count === 1 ? '' : 's'}` : 'Comment'}
                </button>
            </div>
            {showComments && <Comments itemKey={item.key} onCount={(n) => onPatch({ comment_count: n })} />}
        </article>
    );
}

function PraiseBanner({ item }) {
    const idx = useEmployeeIndex();
    const [c, bg, e] = BADGE_TONE[item.badge] || ['#1570ef', '#eff8ff', '🏅'];
    return (
        <div className="eg-praise" style={{ '--bc': c, '--bb': bg }}>
            <div className="eg-praise-people">
                {item.to_emp_ids.slice(0, 4).map((id) => { const p = idx.get(id); return <Avatar key={id} name={idx.name(id)} src={p?.photo} empKey={id} size={44} />; })}
            </div>
            <div className="eg-praise-badge"><span aria-hidden="true">{e}</span><b>{item.badge}</b></div>
        </div>
    );
}

function Poll({ item, onVote }) {
    const voted = item.my_vote != null;
    const show = voted || item.is_closed;
    return (
        <div className="eg-poll">
            <h3>{item.body}</h3>
            <div className="eg-poll-opts" role="radiogroup" aria-label={item.body}>
                {item.options.map((o) => {
                    const pct = item.total_votes ? Math.round((o.votes / item.total_votes) * 100) : 0;
                    const mine = item.my_vote === o.id;
                    return (
                        <button key={o.id} type="button" role="radio" aria-checked={mine} disabled={item.is_closed}
                            className={`eg-poll-opt${mine ? ' is-mine' : ''}${show ? ' show' : ''}`} onClick={() => onVote(o.id)}>
                            {show && <i style={{ width: `${pct}%` }} />}
                            <span className="eg-poll-text">{mine && <Check size={14} />} {o.text}</span>
                            {show && <span className="eg-poll-pct">{pct}%</span>}
                        </button>
                    );
                })}
            </div>
            <small className="eg-poll-foot">
                {item.total_votes} vote{item.total_votes === 1 ? '' : 's'}
                {item.is_closed ? ' · Closed' : item.closes_on ? ` · Closes ${fmtDay(item.closes_on)}` : ''}
                {voted && !item.is_closed ? ' · You can change your vote' : ''}
            </small>
        </div>
    );
}

function Comments({ itemKey, onCount }) {
    const idx = useEmployeeIndex();
    const [list, setList] = useState(null);
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    useEffect(() => { api(`/api/hr/engage/comments/${encodeURIComponent(itemKey)}`).then(setList).catch((e) => { toast.error(e.message); setList([]); }); }, [itemKey]);
    const add = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setBusy(true);
        try { const c = await api('/api/hr/engage/comments', { method: 'POST', body: { key: itemKey, body: text } }); const n = [...(list || []), c]; setList(n); onCount(n.length); setText(''); }
        catch (err) { toast.error(err.message); } finally { setBusy(false); }
    };
    const del = async (c) => {
        try { await api(`/api/hr/engage/comments/${c.comment_id}`, { method: 'DELETE' }); const n = list.filter((x) => x.comment_id !== c.comment_id); setList(n); onCount(n.length); }
        catch (err) { toast.error(err.message); }
    };
    return (
        <div className="eg-comments">
            {list === null ? <div className="su-skel" /> : list.map((c) => {
                const who = c.emp_id ? idx.get(c.emp_id) : null;
                const name = who?.name || c.author_name;
                return (
                    <div key={c.comment_id} className="eg-cmt">
                        <Avatar name={name} src={who?.photo} empKey={who?.empId} size={28} />
                        <div className="eg-cmt-bubble"><b>{name}</b> <small>{ago(c.created_at)}</small><p>{c.body}</p></div>
                        {c.can_delete && <button type="button" className="su-icon-btn danger" aria-label="Delete comment" onClick={() => del(c)}><Trash2 size={13} /></button>}
                    </div>
                );
            })}
            <form className="eg-cmt-form" onSubmit={add}>
                <input className="su-free" type="text" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder="Write a comment…" aria-label="Write a comment" />
                <button type="submit" className="su-btn sm primary" disabled={busy || !text.trim()}><Send size={14} /></button>
            </form>
        </div>
    );
}

// ── Side column ─────────────────────────────────────────────────────────────
function Celebrations() {
    const { employees } = useEmployeeIndex();
    const list = useMemo(() => {
        const t = new Date(); t.setHours(0, 0, 0, 0);
        const out = [];
        const nextOf = (v) => {
            const d = v ? new Date(v) : null; if (!d || isNaN(d)) return null;
            let n = new Date(t.getFullYear(), d.getMonth(), d.getDate()); if (n < t) n = new Date(t.getFullYear() + 1, d.getMonth(), d.getDate());
            return { n, days: Math.round((n - t) / 86400000), year: d.getFullYear() };
        };
        employees.filter((e) => e.status !== 'Inactive').forEach((e) => {
            const b = nextOf(e.dob); if (b && b.days <= 7) out.push({ e, kind: 'birthday', days: b.days, n: b.n });
            const a = nextOf(e.doj);
            if (a && a.days <= 7) { const yrs = a.n.getFullYear() - a.year; if (yrs > 0) out.push({ e, kind: 'anniv', days: a.days, n: a.n, yrs }); }
            const j = e.doj ? new Date(e.doj) : null;
            if (j && !isNaN(j)) { const since = Math.round((t - j) / 86400000); if (since >= 0 && since <= 14) out.push({ e, kind: 'new', days: -since, n: j }); }
        });
        return out.sort((x, y) => Math.abs(x.days) - Math.abs(y.days)).slice(0, 8);
    }, [employees]);
    const when = (c) => (c.kind === 'new' ? (c.days === 0 ? 'Joined today' : `Joined ${-c.days} day${c.days === -1 ? '' : 's'} ago`) : c.days === 0 ? 'Today' : c.days === 1 ? 'Tomorrow' : c.n.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }));
    const ICON = { birthday: [Cake, 't-pink', 'Birthday'], anniv: [PartyPopper, 't-violet', null], new: [UserPlus, 't-blue', 'New joiner'] };
    return (
        <section className="su-card">
            <div className="su-card-head"><h3>Celebrations</h3><p className="su-spacer" /><p>This week</p></div>
            {list.length === 0 ? <div className="su-empty" style={{ padding: 20 }}>No birthdays or anniversaries this week.</div> : (
                <ul className="eg-cele">
                    {list.map((c) => {
                        const [Icon, tone, label] = ICON[c.kind];
                        return (
                            <li key={`${c.kind}-${c.e.empId}`}>
                                <Who emp={c.e} sub={`${label || `${c.yrs} year${c.yrs > 1 ? 's' : ''} at work`} · ${when(c)}`} size={34} />
                                <i className={tone}><Icon size={15} /></i>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

function Leaders({ leaders }) {
    return (
        <section className="su-card">
            <div className="su-card-head"><h3>Most praised</h3><p className="su-spacer" /><p>Last 30 days</p></div>
            {leaders.length === 0 ? <div className="su-empty" style={{ padding: 20 }}>No praise yet this month.</div> : (
                <ol className="eg-leaders">
                    {leaders.slice(0, 5).map((l, i) => {
                        const top = Object.entries(l.badges).sort((a, b) => b[1] - a[1])[0]?.[0];
                        return (
                            <li key={l.emp_id}>
                                <span className={`eg-rank r${i + 1}`}>{i < 3 ? <Trophy size={13} /> : i + 1}</span>
                                <Who empId={l.emp_id} sub={top ? `${BADGE_TONE[top]?.[2] || ''} ${top}` : ''} size={30} />
                                <b className="eg-lead-n">{l.count}</b>
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
}
