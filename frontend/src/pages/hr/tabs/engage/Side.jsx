// Side column of the feed: celebrations this week and the most praised people.
import { useMemo } from 'react';
import { Cake, PartyPopper, Trophy, UserPlus } from 'lucide-react';
import { Card, CardHeader, Empty, TONE } from '@/components/ui';
import { cn } from '@/lib/utils';
import { Who, useEmployeeIndex } from '../../suite';
import { BADGE_TONE } from './engageKit';

const LIST = 'tw:list-none tw:m-0 tw:pt-[6px] tw:px-[10px] tw:pb-[10px]';
const ITEM = 'tw:flex tw:items-center tw:gap-[10px] tw:py-[7px] tw:px-[6px] tw:rounded-[10px] tw:hover:bg-[#fafbfc]';
const HeadNote = ({ children }) => <p className="tw:m-0 tw:text-[12px] tw:text-mute">{children}</p>;

export function Celebrations() {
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
    const ICON = { birthday: [Cake, 'pink', 'Birthday'], anniv: [PartyPopper, 'violet', null], new: [UserPlus, 'blue', 'New joiner'] };
    return (
        <Card as="section">
            <CardHeader title="Celebrations" actions={<HeadNote>This week</HeadNote>} />
            {list.length === 0 ? <Empty className="tw:p-[20px]">No birthdays or anniversaries this week.</Empty> : (
                <ul className={LIST}>
                    {list.map((c) => {
                        const [Icon, tone, label] = ICON[c.kind];
                        return (
                            <li key={`${c.kind}-${c.e.empId}`} className={ITEM}>
                                <Who emp={c.e} sub={`${label || `${c.yrs} year${c.yrs > 1 ? 's' : ''} at work`} · ${when(c)}`} size={34} className="tw:flex-1" />
                                <i className={cn('tw:size-[28px] tw:rounded-[8px] tw:grid tw:place-items-center tw:not-italic tw:shrink-0', TONE[tone])}><Icon size={15} /></i>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}

const RANK = ['tw:bg-[#fef0c7] tw:text-[#b54708]', 'tw:bg-[#eaecf0] tw:text-[#475467]', 'tw:bg-[#fbe8dc] tw:text-[#b9562a]'];

export function Leaders({ leaders }) {
    return (
        <Card as="section">
            <CardHeader title="Most praised" actions={<HeadNote>Last 30 days</HeadNote>} />
            {leaders.length === 0 ? <Empty className="tw:p-[20px]">No praise yet this month.</Empty> : (
                <ol className={LIST}>
                    {leaders.slice(0, 5).map((l, i) => {
                        const top = Object.entries(l.badges).sort((a, b) => b[1] - a[1])[0]?.[0];
                        return (
                            <li key={l.emp_id} className={ITEM}>
                                <span className={cn('tw:size-[24px] tw:shrink-0 tw:rounded-full tw:grid tw:place-items-center tw:text-[12px] tw:font-semibold tw:text-mute tw:bg-line2', RANK[i])}>{i < 3 ? <Trophy size={13} /> : i + 1}</span>
                                <Who empId={l.emp_id} sub={top ? `${BADGE_TONE[top]?.[2] || ''} ${top}` : ''} size={30} className="tw:flex-1" />
                                <b className="tw:text-[15px] tw:font-semibold tw:text-ink tw:tabular-nums">{l.count}</b>
                            </li>
                        );
                    })}
                </ol>
            )}
        </Card>
    );
}
