// Engage — company feed (announcements, praise, polls, posts) with reactions and
// comments; celebrations and "most praised" on the side. Surveys live in their own view.
import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Sparkles } from 'lucide-react';
import { Card, Empty, ErrorNote, Segmented, Skeleton } from '@/components/ui';
import { api } from '../../../services/suite.api';
import { Head, Page, Pill } from './parts/suiteUi';
import { FILTERS } from './engage/engageKit';
import Composer from './engage/Composer';
import FeedItem, { FEED_CARD } from './engage/FeedItem';
import { Celebrations, Leaders } from './engage/Side';
import SurveysView from './SurveysView';
// engage.css: its last rules (.eg-filters, .eg-opt) are still used by Learning and Performance
import '../engage.css';

export default function EngageTab() {
    const [view, setView] = useState('feed');
    return (
        <Page>
            <Head>
                <Segmented label="Engage" value={view} onChange={setView} options={[
                    { value: 'feed', label: 'Feed', icon: <Sparkles size={15} /> },
                    { value: 'surveys', label: 'Surveys', icon: <BarChart3 size={15} /> },
                ]} />
            </Head>
            {view === 'feed' ? <Feed /> : <SurveysView />}
        </Page>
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
        <div className="tw:grid tw:grid-cols-[minmax(0,1fr)_320px] tw:gap-[16px] tw:items-start tw:max-w-[1180px] tw:max-[1100px]:grid-cols-1">
            <div className="tw:flex tw:flex-col tw:gap-[12px] tw:min-w-0">
                <Composer onPosted={load} />
                <div className="tw:flex tw:gap-[6px] tw:flex-wrap" role="tablist" aria-label="Show">
                    {FILTERS.map(([k, l]) => (
                        <Pill key={k} role="tab" aria-selected={filter === k} on={filter === k} onClick={() => setFilter(k)}>{l}</Pill>
                    ))}
                </div>
                {err && <ErrorNote>{err}</ErrorNote>}
                {items === null ? (
                    [1, 2].map((i) => <Card key={i} className={FEED_CARD}><Skeleton className="tw:w-[40%]" /><Skeleton className="tw:mt-[12px]" /><Skeleton className="tw:mt-[8px] tw:w-[70%]" /></Card>)
                ) : shown.length === 0 ? (
                    <Card><Empty icon={<Sparkles size={28} />} title="Nothing here yet">Praise a colleague or share an update to get things going.</Empty></Card>
                ) : shown.map((i) => <FeedItem key={i.key} item={i} onPatch={(p) => patchItem(i.key, p)} onRemoved={load} />)}
            </div>
            <aside className="tw:flex tw:flex-col tw:gap-[14px] tw:sticky tw:top-[12px] tw:max-[1100px]:static">
                <Celebrations />
                <Leaders leaders={leaders} />
            </aside>
        </div>
    );
}
