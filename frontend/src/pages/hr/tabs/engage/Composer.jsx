// The feed composer: collapsed "Share an update" line, or the open form for a post, praise, poll or announcement.
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Award, BarChart3, Megaphone, MessageSquareText, Send, X } from 'lucide-react';
import { Button, Card, ErrorNote, Form, IconButton, NativeSelect, Textarea } from '@/components/ui';
import { cn } from '@/lib/utils';
import { api, ymd } from '../../../../services/suite.api';
import { Avatar } from '../../shared';
import { EmployeePicker, Field, FieldBox, useEmployeeIndex } from '../../suite';
import { getUser } from '../../../../auth';
import { Check, FONT_INHERIT, FONT_INHERIT_NW, Input, Spacer } from '../parts/suiteUi';
import { BADGE_TONE, CAT, isHrRole } from './engageKit';

export default function Composer({ onPosted }) {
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
            <Card className="tw:overflow-hidden tw:flex tw:items-center tw:gap-[8px] tw:py-[10px] tw:px-[12px] tw:flex-wrap">
                <button type="button" onClick={() => setMode('POST')}
                    className={cn(
                        'tw:flex-1 tw:min-w-[220px] tw:h-[40px] tw:py-0 tw:px-[14px] tw:text-left tw:cursor-text tw:border tw:border-solid tw:border-line tw:bg-[#f9fafb] tw:[box-shadow:none]',
                        'tw:text-[13.5px] tw:text-subtle tw:hover:border-brand-line tw:hover:bg-white', FONT_INHERIT,
                    )}>
                    Share an update with everyone…
                </button>
                <div className="tw:flex tw:gap-[2px]">
                    {tabs.slice(1).map(([k, l, Icon]) => <Button key={k} size="sm" variant="ghost" onClick={() => setMode(k)}><Icon size={15} /> {l}</Button>)}
                </div>
            </Card>
        );
    }
    return (
        <Card className="tw:overflow-hidden">
            <div className="tw:flex tw:items-center tw:gap-[2px] tw:pt-[8px] tw:px-[10px] tw:pb-0 tw:[border-bottom:1px_solid_var(--fl-line2)]" role="tablist" aria-label="What to post">
                {tabs.map(([k, l, Icon]) => (
                    <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setErr(''); }}
                        className={cn(
                            'tw:inline-flex tw:items-center tw:gap-[6px] tw:h-[36px] tw:py-0 tw:px-[12px] tw:-mb-px tw:cursor-pointer',
                            'tw:border-0 tw:border-b-2 tw:border-solid tw:border-transparent tw:rounded-none tw:bg-transparent tw:[box-shadow:none]',
                            'tw:text-[13px] tw:font-medium tw:text-mute tw:hover:text-ink', FONT_INHERIT_NW,
                            mode === k && 'tw:text-brand tw:border-b-brand tw:hover:text-brand',
                        )}>
                        <Icon size={15} /> {l}
                    </button>
                ))}
                <Spacer />
                <IconButton aria-label="Close" onClick={reset}><X size={16} /></IconButton>
            </div>
            <Form className="tw:py-[14px] tw:px-[16px]">
                {err && <ErrorNote>{err}</ErrorNote>}
                {mode === 'ANNOUNCEMENT' && (
                    <>
                        <Field label="Title"><Input className="su-free" type="text" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Office closed on Friday" autoFocus /></Field>
                        <Field label="Message"><Textarea className="su-free" rows={4} value={body} maxLength={5000} onChange={(e) => setBody(e.target.value)} placeholder="What does everyone need to know?" /></Field>
                        <div className="tw:grid tw:grid-cols-[1fr_1fr_auto] tw:gap-[12px] tw:items-end tw:max-[640px]:grid-cols-1">
                            <Field label="Category">
                                <NativeSelect value={category} onChange={(e) => setCategory(e.target.value)}>{Object.entries(CAT).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</NativeSelect>
                            </Field>
                            <Field label="Show until" hint="Optional — hides it after this date"><Input type="date" value={validTo} min={ymd()} onChange={(e) => setValidTo(e.target.value)} /></Field>
                            <Check className="tw:h-[38px]" label="Pin to the top" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
                        </div>
                    </>
                )}
                {mode === 'PRAISE' && (
                    <>
                        <FieldBox label="Who are you praising?">
                            <div className="tw:flex tw:flex-wrap tw:gap-[6px] tw:empty:hidden">
                                {to.map((id) => (
                                    <span key={id} className="tw:inline-flex tw:items-center tw:gap-[6px] tw:h-[28px] tw:py-0 tw:px-[4px] tw:rounded-[999px] tw:bg-brand-bg tw:text-ink tw:text-[12.5px]"><Avatar name={idx.name(id)} size={20} /> {idx.name(id)}
                                        <button type="button" aria-label={`Remove ${idx.name(id)}`} onClick={() => setTo(to.filter((x) => x !== id))}
                                            className="tw:grid tw:place-items-center tw:size-[20px] tw:p-0 tw:[border:0] tw:rounded-[50%] tw:bg-transparent tw:[box-shadow:none] tw:text-mute tw:cursor-pointer tw:hover:bg-[#dbeafe] tw:hover:text-ink"><X size={12} /></button></span>
                                ))}
                            </div>
                            {to.length < 10 && <EmployeePicker value="" exclude={[...to, Number(getUser()?.empId) || 0]} onChange={(v) => v && setTo([...to, v])} placeholder={to.length ? 'Add someone else' : 'Search a colleague'} />}
                        </FieldBox>
                        <FieldBox label="Badge">
                            <div className="tw:flex tw:flex-wrap tw:gap-[6px]" role="radiogroup" aria-label="Badge">
                                {Object.entries(BADGE_TONE).map(([b, [c, bg, e]]) => (
                                    <button key={b} type="button" role="radio" aria-checked={badge === b} style={{ '--bc': c, '--bb': bg }} onClick={() => setBadge(b)}
                                        className={cn(
                                            'tw:inline-flex tw:items-center tw:gap-[6px] tw:h-[32px] tw:py-0 tw:px-[12px] tw:cursor-pointer tw:border tw:border-solid tw:rounded-[999px] tw:[box-shadow:none]',
                                            'tw:text-[12.5px] tw:hover:[border-color:var(--bc)]', FONT_INHERIT_NW,
                                            badge === b ? 'tw:[border-color:var(--bc)] tw:[background-color:var(--bb)] tw:[color:var(--bc)] tw:font-medium' : 'tw:border-line tw:bg-white tw:text-ink2 tw:[font-weight:inherit]',
                                        )}>
                                        <span aria-hidden="true">{e}</span> {b}
                                    </button>
                                ))}
                            </div>
                        </FieldBox>
                        <Field label="What did they do?"><Textarea className="su-free" rows={3} value={body} maxLength={3000} onChange={(e) => setBody(e.target.value)} placeholder="Be specific — it means more." /></Field>
                    </>
                )}
                {mode === 'POLL' && (
                    <>
                        <Field label="Question"><Input className="su-free" type="text" value={body} maxLength={300} onChange={(e) => setBody(e.target.value)} placeholder="Ask everyone something" autoFocus /></Field>
                        <FieldBox label="Options">
                            {opts.map((o, i) => (
                                <div key={i} className="tw:flex tw:gap-[6px] tw:items-center">
                                    <Input className="su-free tw:flex-1" type="text" value={o} maxLength={120} placeholder={`Option ${i + 1}`} aria-label={`Option ${i + 1}`} onChange={(e) => setOpts(opts.map((x, j) => (j === i ? e.target.value : x)))} />
                                    {opts.length > 2 && <IconButton aria-label="Remove option" onClick={() => setOpts(opts.filter((_, j) => j !== i))}><X size={14} /></IconButton>}
                                </div>
                            ))}
                            {opts.length < 6 && <Button size="sm" variant="ghost" className="tw:self-start tw:text-brand" onClick={() => setOpts([...opts, ''])}>+ Add option</Button>}
                        </FieldBox>
                        <Field label="Closes on" hint="Optional"><Input type="date" value={closes} min={ymd()} onChange={(e) => setCloses(e.target.value)} className="tw:max-w-[220px]" /></Field>
                    </>
                )}
                {mode === 'POST' && (
                    <textarea className={cn('su-free tw:w-full tw:min-h-[90px] tw:py-[10px] tw:px-[12px] tw:box-border tw:text-[14px]', FONT_INHERIT)} rows={3} value={body} maxLength={3000} autoFocus
                        onChange={(e) => setBody(e.target.value)} placeholder="Share an update, a photo story, a thank-you…" aria-label="Post" />
                )}
                <div className="tw:flex tw:items-center tw:gap-[8px]">
                    <span className="tw:flex-1 tw:text-[12px] tw:text-mute">{mode === 'ANNOUNCEMENT' ? 'Also shown in the employee portal.' : 'Everyone in the company can see this.'}</span>
                    <Button onClick={reset}>Cancel</Button>
                    <Button variant="primary" onClick={submit} disabled={busy}><Send size={15} /> {busy ? 'Posting…' : mode === 'ANNOUNCEMENT' ? 'Publish' : 'Post'}</Button>
                </div>
            </Form>
        </Card>
    );
}
