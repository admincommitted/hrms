// One feed item (announcement, praise, poll, post) with its reactions and comments.
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Megaphone, MessageCircle, Pin, PinOff, Send, Trash2 } from 'lucide-react';
import { Button, Card, Chip, IconButton, Skeleton } from '@/components/ui';
import { cn } from '@/lib/utils';
import { api, ago, fmtDay } from '../../../../services/suite.api';
import { Avatar } from '../../shared';
import { useEmployeeIndex } from '../../suite';
import { FONT_INHERIT, FONT_INHERIT_NW, Spacer } from '../parts/suiteUi';
import { BADGE_TONE, CAT, REACTS, isHrRole } from './engageKit';

/** The white card of a feed item (.eg-card); pinned = blue edge. */
export const FEED_CARD = 'tw:pt-[14px] tw:px-[16px] tw:pb-[10px]';

export default function FeedItem({ item, onPatch, onRemoved }) {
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
        <div className="tw:flex tw:items-center tw:gap-[10px]">
            {item.type === 'ANNOUNCEMENT'
                ? <span className="tw:size-[36px] tw:rounded-full tw:grid tw:place-items-center tw:bg-brand-bg tw:text-brand tw:shrink-0"><Megaphone size={17} /></span>
                : <Avatar name={authorName} src={author?.photo} empKey={author?.empId} size={36} />}
            <div className="tw:flex-1 tw:min-w-0 tw:text-[13.5px] tw:text-ink2 tw:leading-[1.35] tw:[&_b]:font-medium tw:[&_b]:text-ink">
                <div>
                    <b>{authorName}</b>
                    {item.type === 'PRAISE' && <> praised {item.to_emp_ids.map((id, n) => <span key={id}>{n ? (n === item.to_emp_ids.length - 1 ? ' and ' : ', ') : ''}<b>{idx.name(id)}</b></span>)}</>}
                    {item.type === 'POLL' && <> started a poll</>}
                    {item.type === 'ANNOUNCEMENT' && <> posted an announcement</>}
                </div>
                <small className="tw:block tw:text-[12px] tw:text-mute">{ago(item.created_at)}{item.valid_to ? ` · until ${fmtDay(item.valid_to)}` : ''}</small>
            </div>
            {item.type === 'ANNOUNCEMENT' && item.is_pinned && <span className="tw:inline-flex tw:items-center tw:gap-[4px] tw:text-[12px] tw:text-brand"><Pin size={13} /> Pinned</span>}
            {item.type === 'ANNOUNCEMENT' && isHrRole() && (
                <IconButton onClick={pin} title={item.is_pinned ? 'Unpin' : 'Pin to top'} aria-label={item.is_pinned ? 'Unpin' : 'Pin to top'}>{item.is_pinned ? <PinOff size={15} /> : <Pin size={15} />}</IconButton>
            )}
            {item.can_delete && <IconButton tone="danger" onClick={remove} title="Delete" aria-label="Delete"><Trash2 size={15} /></IconButton>}
        </div>
    );

    return (
        <Card as="article" className={cn(FEED_CARD, item.is_pinned && 'tw:border-brand-line tw:[box-shadow:0_0_0_3px_rgba(37,99,235,.06)]')}>
            {head}
            {item.type === 'ANNOUNCEMENT' && (
                <div className="tw:mt-[12px]">
                    <Chip tone={CAT[item.category]?.[1] || 'blue'}>{CAT[item.category]?.[0] || item.category}</Chip>
                    <h3 className="tw:mt-[8px] tw:mx-0 tw:mb-0 tw:text-[16px] tw:font-semibold tw:text-ink tw:leading-[1.35]">{item.title}</h3>
                </div>
            )}
            {item.type === 'PRAISE' && <PraiseBanner item={item} />}
            {item.type !== 'POLL' && item.body && (
                <p className="tw:mt-[10px] tw:mx-0 tw:mb-0 tw:text-[14px] tw:leading-[1.55] tw:text-ink2 tw:whitespace-pre-line tw:[overflow-wrap:anywhere]">
                    {text}{long && <button type="button" onClick={() => setExpanded(!expanded)}
                        className={cn('tw:ml-[6px] tw:p-0 tw:[border:0] tw:bg-transparent tw:[box-shadow:none] tw:text-brand tw:text-[13px] tw:cursor-pointer', FONT_INHERIT)}>{expanded ? 'Show less' : 'Read more'}</button>}
                </p>
            )}
            {item.type === 'POLL' && <Poll item={item} onVote={vote} />}

            <div className="tw:flex tw:items-center tw:gap-[4px] tw:mt-[12px] tw:pt-[8px] tw:[border-top:1px_solid_var(--fl-line2)]">
                <div className="tw:flex tw:gap-[4px]">
                    {REACTS.map(([k, e, l]) => {
                        const on = item.my_reaction === k;
                        return (
                            <button key={k} type="button" onClick={() => react(k)} title={l} aria-label={`${l}${item.reactions?.[k] ? `, ${item.reactions[k]}` : ''}`} aria-pressed={on}
                                className={cn(
                                    'tw:inline-flex tw:items-center tw:gap-[4px] tw:h-[30px] tw:py-0 tw:px-[9px] tw:cursor-pointer tw:border tw:border-solid tw:border-transparent tw:bg-transparent tw:[box-shadow:none]',
                                    'tw:[font-style:inherit] tw:[font-weight:inherit] tw:[font-variant-numeric:inherit] tw:text-[15px] tw:leading-none tw:hover:bg-line2',
                                    on && 'tw:bg-brand-bg tw:border-brand-line tw:hover:bg-brand-bg',
                                )}>
                                <span aria-hidden="true">{e}</span>{item.reactions?.[k] ? <small className={cn('tw:text-[12px] tw:text-mute tw:font-medium', on && 'tw:text-brand')}>{item.reactions[k]}</small> : null}
                            </button>
                        );
                    })}
                </div>
                <Spacer />
                <button type="button" onClick={() => setShowComments(!showComments)} aria-expanded={showComments}
                    className={cn(
                        'tw:inline-flex tw:items-center tw:gap-[6px] tw:h-[30px] tw:py-0 tw:px-[10px] tw:cursor-pointer tw:[border:0] tw:bg-transparent tw:[box-shadow:none]',
                        'tw:text-[12.5px] tw:font-medium tw:text-mute tw:hover:bg-line2 tw:hover:text-ink', FONT_INHERIT_NW,
                        showComments && 'tw:bg-line2 tw:text-ink',
                    )}>
                    <MessageCircle size={15} /> {item.comment_count ? `${item.comment_count} comment${item.comment_count === 1 ? '' : 's'}` : 'Comment'}
                </button>
            </div>
            {showComments && <Comments itemKey={item.key} onCount={(n) => onPatch({ comment_count: n })} />}
        </Card>
    );
}

function PraiseBanner({ item }) {
    const idx = useEmployeeIndex();
    const [c, bg, e] = BADGE_TONE[item.badge] || ['#1570ef', '#eff8ff', '🏅'];
    return (
        <div className="tw:mt-[12px] tw:flex tw:items-center tw:justify-between tw:gap-[16px] tw:py-[16px] tw:px-[18px] tw:rounded-[14px] tw:bg-[linear-gradient(135deg,var(--bb)_0%,#fff_120%)] tw:border tw:border-solid tw:[border-color:color-mix(in_srgb,var(--bc)_18%,transparent)]"
            style={{ '--bc': c, '--bb': bg }}>
            <div className="tw:flex tw:[&>*]:-ml-[10px] tw:[&>*]:[box-shadow:0_0_0_3px_#fff] tw:[&>*]:rounded-full tw:[&>*:first-child]:ml-0">
                {item.to_emp_ids.slice(0, 4).map((id) => { const p = idx.get(id); return <Avatar key={id} name={idx.name(id)} src={p?.photo} empKey={id} size={44} />; })}
            </div>
            <div className="tw:flex tw:items-center tw:gap-[10px] tw:[color:var(--bc)]">
                <span aria-hidden="true" className="tw:text-[28px] tw:leading-none">{e}</span><b className="tw:text-[15px] tw:font-semibold">{item.badge}</b>
            </div>
        </div>
    );
}

function Poll({ item, onVote }) {
    const voted = item.my_vote != null;
    const show = voted || item.is_closed;
    return (
        <div className="tw:mt-[12px]">
            <h3 className="tw:mt-0 tw:mx-0 tw:mb-[10px] tw:text-[15px] tw:font-medium tw:text-ink">{item.body}</h3>
            <div className="tw:flex tw:flex-col tw:gap-[6px]" role="radiogroup" aria-label={item.body}>
                {item.options.map((o) => {
                    const pct = item.total_votes ? Math.round((o.votes / item.total_votes) * 100) : 0;
                    const mine = item.my_vote === o.id;
                    return (
                        <button key={o.id} type="button" role="radio" aria-checked={mine} disabled={item.is_closed} onClick={() => onVote(o.id)}
                            className={cn(
                                'tw:relative tw:flex tw:items-center tw:justify-between tw:gap-[10px] tw:min-h-[40px] tw:py-0 tw:px-[14px] tw:overflow-hidden tw:cursor-pointer',
                                'tw:border tw:border-solid tw:border-line tw:rounded-[10px] tw:bg-white tw:[box-shadow:none] tw:text-[13.5px] tw:text-ink tw:text-left', FONT_INHERIT,
                                'tw:disabled:cursor-default',
                                mine && 'tw:border-brand-line',
                                'tw:enabled:hover:border-brand',
                            )}>
                            {show && <i className={cn('tw:absolute tw:inset-y-0 tw:left-0 tw:bg-[#f2f4f7] tw:[transition:width_.35s]', mine && 'tw:bg-brand-bg')} style={{ width: `${pct}%` }} />}
                            <span className="tw:relative tw:inline-flex tw:items-center tw:gap-[6px] tw:[&_svg]:text-brand">{mine && <Check size={14} />} {o.text}</span>
                            {show && <span className="tw:relative tw:inline-flex tw:items-center tw:gap-[6px] tw:font-medium tw:tabular-nums tw:text-ink2">{pct}%</span>}
                        </button>
                    );
                })}
            </div>
            <small className="tw:block tw:mt-[8px] tw:text-[12px] tw:text-mute">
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
        <div className="tw:flex tw:flex-col tw:gap-[8px] tw:mt-[8px] tw:pt-[10px] tw:[border-top:1px_solid_var(--fl-line2)]">
            {list === null ? <Skeleton /> : list.map((c) => {
                const who = c.emp_id ? idx.get(c.emp_id) : null;
                const name = who?.name || c.author_name;
                return (
                    <div key={c.comment_id} className="tw:group tw:flex tw:gap-[8px] tw:items-start">
                        <Avatar name={name} src={who?.photo} empKey={who?.empId} size={28} />
                        <div className="tw:flex-1 tw:min-w-0 tw:py-[7px] tw:px-[11px] tw:rounded-[12px] tw:bg-[#f6f7f9] tw:text-[12.5px] tw:text-ink">
                            <b className="tw:font-medium">{name}</b> <small className="tw:text-mute tw:text-[11.5px]">{ago(c.created_at)}</small>
                            <p className="tw:mt-[2px] tw:mx-0 tw:mb-0 tw:text-[13px] tw:text-ink2 tw:leading-[1.45] tw:[overflow-wrap:anywhere]">{c.body}</p>
                        </div>
                        {c.can_delete && <IconButton tone="danger" className="tw:opacity-0 tw:group-hover:opacity-100" aria-label="Delete comment" onClick={() => del(c)}><Trash2 size={13} /></IconButton>}
                    </div>
                );
            })}
            {/* the round send button: a parent rule, because the Button's own corner class is not merged away */}
            <form className="tw:flex tw:gap-[6px] tw:[&>button]:rounded-[50%]" onSubmit={add}>
                <input className={cn('su-free tw:flex-1 tw:h-[34px] tw:py-0 tw:px-[12px] tw:text-[13px]', FONT_INHERIT)} type="text" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder="Write a comment…" aria-label="Write a comment" />
                <Button type="submit" size="sm" variant="primary" className="tw:w-[34px] tw:h-[34px] tw:p-0" disabled={busy || !text.trim()}><Send size={14} /></Button>
            </form>
        </div>
    );
}
