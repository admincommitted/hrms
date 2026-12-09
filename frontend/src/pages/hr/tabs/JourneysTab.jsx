// Onboarding & exit checklists.
// Onboarding / Exit lists each person's checklist with progress and the next task;
// clicking a row opens the checklist (grouped by phase) to tick tasks, add tasks,
// change the date or buddy. Templates holds the reusable task lists.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlarmClock, CalendarClock, CheckCircle2, ClipboardList, DoorOpen, LayoutTemplate, Plus, UserPlus } from 'lucide-react';
import { Button, Card, CardBody, Chip, Empty, ErrorNote, Segmented, Skeleton, Stat, StatStrip, Table, Td, Th, Tr } from '@/components/ui';
import { cn } from '@/lib/utils';
import { api, daysBetween, fmtDay, fmtDayYear, relDay, ymd } from '../../../services/suite.api';
import { Progress, Who, useEmployeeIndex } from '../suite';
import { Head, Page, Spacer, Sub } from './parts/suiteUi';
import { KIND_WORD, OWNER_LABEL } from './journeys/journeyKit';
import JourneyPanel from './journeys/JourneyPanel';
import StartDialog from './journeys/StartDialog';
import { TemplateEditor, TemplatesView } from './journeys/Templates';
import '../journeys.css';

export default function JourneysTab() {
    const [view, setView] = useState('ONBOARDING');           // ONBOARDING | EXIT | TEMPLATES
    const [status, setStatus] = useState('ACTIVE');
    const [rows, setRows] = useState(null);
    const [templates, setTemplates] = useState([]);
    const [openId, setOpenId] = useState(null);
    const [starting, setStarting] = useState(null);            // kind being started
    const [editTpl, setEditTpl] = useState(null);              // template or {} for new
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        try {
            const [j, t] = await Promise.all([api('/api/hr/journeys'), api('/api/hr/journeys/templates')]);
            setRows(j); setTemplates(t); setError('');
        } catch (e) { setError(e.message); setRows([]); }
    }, []);
    useEffect(() => { load(); }, [load]);

    const kindRows = useMemo(() => (rows || []).filter((r) => r.kind === view), [rows, view]);
    const shown = useMemo(() => kindRows.filter((r) => status === 'ALL' || r.status === status), [kindRows, status]);
    const count = (k) => (rows || []).filter((r) => r.kind === k && r.status === 'ACTIVE').length;

    const today = ymd();
    const active = kindRows.filter((r) => r.status === 'ACTIVE');
    const stats = view === 'EXIT'
        ? [
            { icon: <DoorOpen size={18} />, tone: 'orange', label: 'Exits in progress', value: active.length },
            { icon: <CalendarClock size={18} />, tone: 'blue', label: 'Leaving in 30 days', value: active.filter((r) => r.start_date >= today && daysBetween(today, r.start_date) <= 30).length },
            { icon: <AlarmClock size={18} />, tone: 'red', label: 'Overdue tasks', value: active.reduce((s, r) => s + r.overdue, 0) },
            { icon: <CheckCircle2 size={18} />, tone: 'green', label: 'Completed', value: kindRows.filter((r) => r.status === 'DONE').length },
        ]
        : [
            { icon: <UserPlus size={18} />, tone: 'blue', label: 'Onboarding in progress', value: active.length },
            { icon: <CalendarClock size={18} />, tone: 'violet', label: 'Joining in next 7 days', value: active.filter((r) => r.start_date >= today && daysBetween(today, r.start_date) <= 7).length },
            { icon: <AlarmClock size={18} />, tone: 'red', label: 'Overdue tasks', value: active.reduce((s, r) => s + r.overdue, 0) },
            { icon: <CheckCircle2 size={18} />, tone: 'green', label: 'Completed', value: kindRows.filter((r) => r.status === 'DONE').length },
        ];

    return (
        <Page>
            <Head>
                <Segmented label="Checklists" value={view} onChange={setView} options={[
                    { value: 'ONBOARDING', label: 'Onboarding', icon: <UserPlus size={15} />, count: count('ONBOARDING') },
                    { value: 'EXIT', label: 'Exit', icon: <DoorOpen size={15} />, count: count('EXIT') },
                    { value: 'TEMPLATES', label: 'Templates', icon: <LayoutTemplate size={15} /> },
                ]} />
                <Spacer />
                {view !== 'TEMPLATES' ? (
                    <>
                        <Segmented label="Status" value={status} onChange={setStatus}
                            options={[['ACTIVE', 'In progress'], ['DONE', 'Completed'], ['ALL', 'All']].map(([value, label]) => ({ value, label }))} />
                        <Button variant="primary" onClick={() => setStarting(view)}>
                            <Plus size={16} /> {view === 'EXIT' ? 'Start exit' : 'Start onboarding'}
                        </Button>
                    </>
                ) : (
                    <Button variant="primary" onClick={() => setEditTpl({ kind: 'ONBOARDING', name: '', tasks: [], is_active: true })}>
                        <Plus size={16} /> New template
                    </Button>
                )}
            </Head>

            {error && <ErrorNote>{error}</ErrorNote>}

            {view === 'TEMPLATES' ? (
                <TemplatesView templates={templates} onEdit={setEditTpl} onChanged={load} />
            ) : (
                <>
                    <StatStrip>
                        {stats.map((s) => <Stat key={s.label} icon={s.icon} tone={s.tone} label={s.label} value={s.value} />)}
                    </StatStrip>
                    <Card>
                        {rows === null ? (
                            <CardBody className="tw:grid tw:gap-[12px]">{[1, 2, 3].map((i) => <Skeleton key={i} />)}</CardBody>
                        ) : shown.length === 0 ? (
                            <Empty icon={<ClipboardList size={28} />} title={status === 'ACTIVE' ? `No ${KIND_WORD[view]} in progress` : 'Nothing here'}>
                                {view === 'EXIT' ? 'When someone resigns, start an exit checklist so nothing is missed.' : 'Start a checklist for a new joiner — IT, admin and HR tasks are created for you.'}
                            </Empty>
                        ) : (
                            <Table>
                                <thead>
                                    <tr>
                                        <Th>Employee</Th>
                                        <Th>{view === 'EXIT' ? 'Last working day' : 'Joining date'}</Th>
                                        <Th className="tw:w-[200px]">Progress</Th>
                                        <Th>Next task</Th>
                                        {view === 'ONBOARDING' && <Th>Buddy</Th>}
                                        <Th className="tw:pr-[18px]">Status</Th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {shown.map((r) => (
                                        <JourneyRow key={r.journey_id} r={r} onOpen={() => setOpenId(r.journey_id)} />
                                    ))}
                                </tbody>
                            </Table>
                        )}
                    </Card>
                </>
            )}

            {openId && <JourneyPanel id={openId} onClose={() => setOpenId(null)} onChanged={load} />}
            {starting && (
                <StartDialog kind={starting} templates={templates.filter((t) => t.kind === starting && t.is_active)} rows={rows || []}
                    onClose={() => setStarting(null)}
                    onStarted={(j) => { setStarting(null); load(); setOpenId(j.journey_id); }} />
            )}
            {editTpl && <TemplateEditor tpl={editTpl} onClose={() => setEditTpl(null)} onSaved={() => { setEditTpl(null); load(); }} />}
        </Page>
    );
}

function JourneyRow({ r, onOpen }) {
    const idx = useEmployeeIndex();
    const today = ymd();
    const pct = r.total ? Math.round((r.done / r.total) * 100) : 0;
    const overdueNext = r.next_task?.due_date && r.next_task.due_date < today;
    return (
        <Tr onClick={onOpen} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') onOpen(); }}>
            <Td><Who empId={r.emp_id} /></Td>
            <Td nowrap>
                <div className="tw:text-ink tw:tabular-nums">{fmtDayYear(r.start_date)}</div>
                <Sub as="div">{relDay(r.start_date)}</Sub>
            </Td>
            <Td>
                <div className="tw:flex tw:items-center tw:gap-[10px]">
                    <Progress value={r.done} total={r.total} className="tw:flex-1" />
                    <span className="tw:text-[12px] tw:text-ink2 tw:tabular-nums tw:min-w-[34px]">{r.done}/{r.total}</span>
                </div>
                <Sub as="div">{pct}% done</Sub>
            </Td>
            <Td className={cn(r.next_task && 'tw:min-w-[220px]')}>
                {r.next_task ? (
                    <div className="tw:flex tw:flex-col tw:max-w-[300px]">
                        <span className="tw:text-ink">{r.next_task.title}</span>
                        <Sub bad={overdueNext}>
                            {OWNER_LABEL[r.next_task.owner_role] || r.next_task.owner_role} · {overdueNext ? `overdue since ${fmtDay(r.next_task.due_date)}` : `due ${fmtDay(r.next_task.due_date)}`}
                        </Sub>
                    </div>
                ) : <Sub>All tasks done</Sub>}
            </Td>
            {r.kind === 'ONBOARDING' && <Td>{r.buddy_emp_id ? <span className="tw:text-ink2">{idx.name(r.buddy_emp_id)}</span> : <Sub>—</Sub>}</Td>}
            <Td nowrap className="tw:pr-[18px]">
                {r.status === 'DONE' ? <Chip tone="green" dot>Completed</Chip>
                    : r.overdue > 0 ? <Chip tone="red" dot>{r.overdue} overdue</Chip>
                        : <Chip tone="blue" dot>On track</Chip>}
            </Td>
        </Tr>
    );
}
