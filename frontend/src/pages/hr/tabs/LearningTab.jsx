// Learning & skills — course catalogue, training tracker, skill matrix and
// career paths with "how ready is this person for the next role".
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
    AlarmClock, Award, BookOpen, CheckCircle2, ExternalLink, GraduationCap, Layers, Pencil, Plus, Route, ShieldCheck, Trash2, Users,
} from 'lucide-react';
import { api, addDays, fmtDay, ymd } from '../../../services/suite.api';
import { EmployeePicker, useEmployeeIndex } from '../suite';
import { Empty, Field, FieldBox, Panel, Progress, Who } from './parts/legacySuite';
import '../learning.css';

const LEVEL = ['None', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];
const FORMATS = ['Online', 'Classroom', 'Video', 'Reading', 'On the job'];
const A_STATUS = { ASSIGNED: ['Not started', 't-gray'], IN_PROGRESS: ['In progress', 't-blue'], COMPLETED: ['Completed', 't-green'] };

function useLearningData() {
    const [d, setD] = useState({ courses: null, assignments: [], skills: [], empSkills: [], paths: [] });
    const load = useCallback(async () => {
        try {
            const [courses, assignments, skills, empSkills, paths] = await Promise.all([
                api('/api/hr/learning/courses'), api('/api/hr/learning/assignments'), api('/api/hr/learning/skills'), api('/api/hr/learning/emp-skills'), api('/api/hr/learning/paths'),
            ]);
            setD({ courses, assignments, skills, empSkills, paths });
        } catch (e) { toast.error(e.message); setD((x) => ({ ...x, courses: [] })); }
    }, []);
    useEffect(() => { load(); }, [load]);
    return [d, load];
}

export default function LearningTab() {
    const [view, setView] = useState('courses');
    const [d, reload] = useLearningData();
    const tabs = [['courses', 'Courses', BookOpen], ['tracker', 'Training tracker', ShieldCheck], ['matrix', 'Skill matrix', Layers], ['paths', 'Career paths', Route]];
    return (
        <div className="su lr">
            <div className="su-head">
                <div className="su-seg" role="tablist" aria-label="Learning">
                    {tabs.map(([k, l, I]) => <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? 'is-on' : ''} onClick={() => setView(k)}><I size={15} /> {l}</button>)}
                </div>
            </div>
            {d.courses === null ? <div className="su-card"><div className="su-card-body"><div className="su-skel" /></div></div> : (
                <>
                    {view === 'courses' && <CoursesView d={d} reload={reload} />}
                    {view === 'tracker' && <TrackerView d={d} reload={reload} />}
                    {view === 'matrix' && <MatrixView d={d} reload={reload} />}
                    {view === 'paths' && <PathsView d={d} reload={reload} />}
                </>
            )}
        </div>
    );
}

// ── Courses ─────────────────────────────────────────────────────────────────
function CoursesView({ d, reload }) {
    const [edit, setEdit] = useState(null);
    const [open, setOpen] = useState(null);
    const [cat, setCat] = useState('ALL');
    const cats = [...new Set(d.courses.map((c) => c.category).filter(Boolean))];
    const shown = d.courses.filter((c) => cat === 'ALL' || c.category === cat);
    const mand = d.courses.filter((c) => c.mandatory && c.is_active);
    const mandAs = d.assignments.filter((a) => mand.some((c) => c.course_id === a.course_id));
    const stats = [
        { icon: <BookOpen size={17} />, tone: 't-blue', label: 'Active courses', value: d.courses.filter((c) => c.is_active).length },
        { icon: <ShieldCheck size={17} />, tone: 't-green', label: 'Mandatory training done', value: `${mandAs.length ? Math.round((mandAs.filter((a) => a.status === 'COMPLETED').length / mandAs.length) * 100) : 0}%` },
        { icon: <GraduationCap size={17} />, tone: 't-violet', label: 'In progress', value: d.assignments.filter((a) => a.status === 'IN_PROGRESS').length },
        { icon: <AlarmClock size={17} />, tone: 't-red', label: 'Overdue', value: d.assignments.filter((a) => a.overdue).length },
    ];
    const skillName = (id) => d.skills.find((s) => s.skill_id === id)?.name;
    return (
        <>
            <div className="su-stats">{stats.map((s) => <div key={s.label} className="su-stat"><i className={s.tone}>{s.icon}</i><span>{s.label}</span><b>{s.value}</b></div>)}</div>
            <div className="su-head">
                <div className="eg-filters">
                    <button type="button" className={cat === 'ALL' ? 'is-on' : ''} onClick={() => setCat('ALL')}>All</button>
                    {cats.map((c) => <button key={c} type="button" className={cat === c ? 'is-on' : ''} onClick={() => setCat(c)}>{c}</button>)}
                </div>
                <span className="su-spacer" />
                <button type="button" className="su-btn primary" onClick={() => setEdit({})}><Plus size={15} /> New course</button>
            </div>
            {shown.length === 0 ? <div className="su-card"><Empty icon={<BookOpen size={28} />} title="No courses yet">Add the trainings you run — compliance, product, tools, soft skills.</Empty></div> : (
                <div className="su-grid3">
                    {shown.map((c) => (
                        <article key={c.course_id} className={`su-card lr-course${c.is_active ? '' : ' is-off'}`} tabIndex={0} onClick={() => setOpen(c)} onKeyDown={(e) => { if (e.key === 'Enter') setOpen(c); }}>
                            <div className="lr-course-top">
                                <span className="lr-course-ico"><BookOpen size={18} /></span>
                                <div className="lr-course-tags">
                                    {c.mandatory && <span className="su-chip t-red">Mandatory</span>}
                                    {c.category && <span className="su-chip t-gray">{c.category}</span>}
                                </div>
                            </div>
                            <h3>{c.title}</h3>
                            <p>{[c.format, c.duration_hours ? `${c.duration_hours} h` : null, c.provider, c.valid_months ? `renew every ${c.valid_months} mo` : null].filter(Boolean).join(' · ')}</p>
                            {(c.skill_ids || []).length > 0 && <div className="lr-skill-tags">{c.skill_ids.map((id) => skillName(id) && <span key={id}>{skillName(id)}</span>)}</div>}
                            <div className="lr-course-foot">
                                <Progress value={c.completed} total={c.assigned || 1} tone={c.assigned && c.completed === c.assigned ? 'good' : ''} />
                                <span>{c.completed}/{c.assigned} done{c.overdue ? <b className="lr-bad"> · {c.overdue} overdue</b> : null}</span>
                            </div>
                        </article>
                    ))}
                </div>
            )}
            {edit && <CourseEditor course={edit} skills={d.skills} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
            {open && <CoursePanel course={d.courses.find((c) => c.course_id === open.course_id) || open} d={d} onClose={() => setOpen(null)} onEdit={() => { setEdit(open); setOpen(null); }} reload={reload} />}
        </>
    );
}

function CourseEditor({ course, skills, onClose, onSaved }) {
    const isEdit = !!course.course_id;
    const [f, setF] = useState({
        title: course.title || '', category: course.category || '', provider: course.provider || '', format: course.format || 'Online', duration_hours: course.duration_hours ?? '',
        link: course.link || '', description: course.description || '', mandatory: !!course.mandatory, valid_months: course.valid_months ?? '', skill_ids: course.skill_ids || [], is_active: course.is_active !== false,
    });
    const [err, setErr] = useState('');
    const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = async () => {
        setErr('');
        try { if (isEdit) await api(`/api/hr/learning/courses/${course.course_id}`, { method: 'PUT', body: f }); else await api('/api/hr/learning/courses', { method: 'POST', body: f }); toast.success('Course saved'); onSaved(); }
        catch (e) { setErr(e.message); }
    };
    const remove = async () => {
        if (!window.confirm(`Delete “${course.title}”?`)) return;
        try { await api(`/api/hr/learning/courses/${course.course_id}`, { method: 'DELETE' }); toast.success('Course deleted'); onSaved(); } catch (e) { setErr(e.message); }
    };
    return (
        <Panel wide onClose={onClose} title={isEdit ? 'Edit course' : 'New course'}
            footer={<>{isEdit && <button type="button" className="su-btn danger" onClick={remove}><Trash2 size={14} /> Delete</button>}<span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save}>Save course</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <Field label="Title"><input className="su-free" type="text" value={f.title} maxLength={150} onChange={(e) => set('title', e.target.value)} autoFocus /></Field>
                <div className="pf-row4">
                    <Field label="Category"><input className="su-free" type="text" value={f.category} maxLength={60} onChange={(e) => set('category', e.target.value)} placeholder="e.g. Compliance" /></Field>
                    <Field label="Format"><select value={f.format} onChange={(e) => set('format', e.target.value)}>{FORMATS.map((x) => <option key={x}>{x}</option>)}</select></Field>
                    <Field label="Hours"><input type="number" min={0} step={0.5} value={f.duration_hours} onChange={(e) => set('duration_hours', e.target.value)} /></Field>
                    <Field label="Provider"><input className="su-free" type="text" value={f.provider} maxLength={100} onChange={(e) => set('provider', e.target.value)} /></Field>
                </div>
                <Field label="Link" hint="Where people take the course (optional)"><input className="su-free" type="url" value={f.link} maxLength={500} onChange={(e) => set('link', e.target.value)} placeholder="https://" /></Field>
                <div className="su-row">
                    <div className="su-field"><span>Required?</span><label className="su-check" style={{ minHeight: 38 }}><input type="checkbox" checked={f.mandatory} onChange={(e) => set('mandatory', e.target.checked)} /> Mandatory for everyone it is assigned to</label></div>
                    <Field label="Renew every (months)" hint="Leave empty if it never expires"><input type="number" min={0} max={120} value={f.valid_months} onChange={(e) => set('valid_months', e.target.value)} /></Field>
                </div>
                <div className="su-field"><span>Builds these skills</span>
                    <div className="lr-pick-skills">
                        {skills.map((s) => (
                            <label key={s.skill_id} className={`lr-skill-pick${f.skill_ids.includes(s.skill_id) ? ' is-on' : ''}`}>
                                <input type="checkbox" checked={f.skill_ids.includes(s.skill_id)} onChange={(e) => set('skill_ids', e.target.checked ? [...f.skill_ids, s.skill_id] : f.skill_ids.filter((x) => x !== s.skill_id))} /> {s.name}
                            </label>
                        ))}
                    </div>
                </div>
                <Field label="About"><textarea className="su-free" rows={3} value={f.description} maxLength={2000} onChange={(e) => set('description', e.target.value)} /></Field>
                {isEdit && <label className="su-check"><input type="checkbox" checked={f.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Active (shown for new assignments)</label>}
            </div>
        </Panel>
    );
}

function CoursePanel({ course, d, onClose, onEdit, reload }) {
    const idx = useEmployeeIndex();
    const [assignOpen, setAssignOpen] = useState(false);
    const rows = d.assignments.filter((a) => a.course_id === course.course_id);
    const mark = async (a, status) => { try { await api(`/api/hr/learning/assignments/${a.assignment_id}`, { method: 'PUT', body: { status } }); reload(); } catch (e) { toast.error(e.message); } };
    const remove = async (a) => { if (!window.confirm(`Remove ${idx.name(a.emp_id)} from this course?`)) return; try { await api(`/api/hr/learning/assignments/${a.assignment_id}`, { method: 'DELETE' }); reload(); } catch (e) { toast.error(e.message); } };
    return (
        <Panel wide onClose={onClose} title={course.title} sub={[course.format, course.duration_hours ? `${course.duration_hours} h` : null, course.provider].filter(Boolean).join(' · ')}
            footer={<><button type="button" className="su-btn" onClick={onEdit}><Pencil size={14} /> Edit course</button><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Close</button><button type="button" className="su-btn primary" onClick={() => setAssignOpen(true)} disabled={!course.is_active}><Users size={15} /> Assign people</button></>}>
            {course.description && <p className="lr-desc">{course.description}</p>}
            {course.link && <a className="hi-link" href={course.link} target="_blank" rel="noreferrer noopener" style={{ marginBottom: 14, display: 'inline-flex' }}><ExternalLink size={13} /> Open course</a>}
            {rows.length === 0 ? <Empty icon={<Users size={26} />} title="No one assigned yet">Assign this course to people or a whole department.</Empty> : (
                <table className="su-table lr-ass">
                    <thead><tr><th>Person</th><th>Due</th><th>Progress</th><th>Status</th><th /></tr></thead>
                    <tbody>
                        {rows.map((a) => (
                            <tr key={a.assignment_id}>
                                <td><Who empId={a.emp_id} size={28} /></td>
                                <td className={`nowrap${a.overdue ? ' lr-bad' : ''}`}>{a.due_date ? fmtDay(a.due_date) : '—'}{a.overdue ? ' · overdue' : ''}</td>
                                <td style={{ minWidth: 120 }}><Progress value={a.progress} total={100} /></td>
                                <td><span className={`su-chip ${A_STATUS[a.status][1]}`}>{A_STATUS[a.status][0]}</span>{a.completed_on && <div className="jr-sub">{fmtDay(a.completed_on)}{a.score != null ? ` · ${a.score}%` : ''}</div>}</td>
                                <td className="nowrap" style={{ textAlign: 'right' }}>
                                    {a.status !== 'COMPLETED' ? <button type="button" className="su-btn sm" onClick={() => mark(a, 'COMPLETED')}><CheckCircle2 size={13} /> Mark done</button>
                                        : <button type="button" className="su-btn sm ghost" onClick={() => mark(a, 'ASSIGNED')}>Undo</button>}
                                    <button type="button" className="su-icon-btn danger" aria-label="Remove" onClick={() => remove(a)}><Trash2 size={13} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            {assignOpen && <AssignDialog course={course} taken={rows.filter((a) => a.status !== 'COMPLETED').map((a) => a.emp_id)} onClose={() => setAssignOpen(false)} onDone={() => { setAssignOpen(false); reload(); }} />}
        </Panel>
    );
}

function AssignDialog({ course, taken, onClose, onDone }) {
    const { employees } = useEmployeeIndex();
    const active = employees.filter((e) => e.status !== 'Inactive');
    const depts = [...new Set(active.map((e) => e.dept).filter((x) => x && x !== '-'))];
    const [picked, setPicked] = useState(new Set());
    const [due, setDue] = useState(addDays(ymd(), 30));
    const [err, setErr] = useState('');
    const toggle = (id, on) => { const n = new Set(picked); if (on) n.add(id); else n.delete(id); setPicked(n); };
    const save = async () => {
        setErr('');
        try { const r = await api('/api/hr/learning/assignments', { method: 'POST', body: { course_id: course.course_id, emp_ids: [...picked], due_date: due } }); toast.success(`Assigned to ${r.added}${r.skipped ? ` (${r.skipped} already had it)` : ''}`); onDone(); }
        catch (e) { setErr(e.message); }
    };
    return (
        <Panel variant="center" wide onClose={onClose} title={`Assign “${course.title}”`}
            footer={<><span className="jr-sub">{picked.size} selected</span><span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save} disabled={!picked.size}>Assign</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <div className="su-row">
                    <Field label="Due date"><input type="date" value={due} min={ymd()} onChange={(e) => setDue(e.target.value)} /></Field>
                    <div className="su-field"><span>Quick pick</span>
                        <div className="hi-quick">
                            <button type="button" onClick={() => setPicked(new Set(active.filter((e) => !taken.includes(Number(e.empId))).map((e) => Number(e.empId))))}>Everyone</button>
                            {depts.map((dp) => <button key={dp} type="button" onClick={() => setPicked(new Set([...picked, ...active.filter((e) => e.dept === dp && !taken.includes(Number(e.empId))).map((e) => Number(e.empId))]))}>{dp}</button>)}
                        </div>
                    </div>
                </div>
                <div className="pf-people" style={{ maxHeight: 320 }}>
                    {active.map((e) => {
                        const has = taken.includes(Number(e.empId));
                        return (
                            <label key={e.empId} className="su-check pf-person" style={has ? { opacity: .5 } : undefined}>
                                <input type="checkbox" disabled={has} checked={picked.has(Number(e.empId))} onChange={(ev) => toggle(Number(e.empId), ev.target.checked)} />
                                <Who emp={e} sub={has ? 'Already assigned' : `${e.role} · ${e.dept}`} size={26} />
                            </label>
                        );
                    })}
                </div>
            </div>
        </Panel>
    );
}

// ── Training tracker (per person) ───────────────────────────────────────────
function TrackerView({ d, reload }) {
    const { employees } = useEmployeeIndex();
    const [only, setOnly] = useState('ALL');
    const active = employees.filter((e) => e.status !== 'Inactive');
    const rows = active.map((e) => {
        const mine = d.assignments.filter((a) => a.emp_id === Number(e.empId));
        const mand = mine.filter((a) => d.courses.find((c) => c.course_id === a.course_id)?.mandatory);
        return { e, mine, done: mine.filter((a) => a.status === 'COMPLETED').length, overdue: mine.filter((a) => a.overdue).length,
            mandDone: mand.filter((a) => a.status === 'COMPLETED').length, mandTotal: mand.length,
            hours: mine.filter((a) => a.status === 'COMPLETED').reduce((s, a) => s + Number(d.courses.find((c) => c.course_id === a.course_id)?.duration_hours || 0), 0) };
    }).filter((r) => only === 'ALL' || (only === 'OVERDUE' ? r.overdue > 0 : r.mandDone < r.mandTotal));
    const mark = async (a) => { try { await api(`/api/hr/learning/assignments/${a.assignment_id}`, { method: 'PUT', body: { status: 'COMPLETED' } }); toast.success('Marked as done'); reload(); } catch (e) { toast.error(e.message); } };
    return (
        <div className="su-card">
            <div className="pf-toolbar">
                <div className="su-seg">{[['ALL', 'Everyone'], ['OVERDUE', 'Has overdue'], ['MAND', 'Mandatory pending']].map(([k, l]) => <button key={k} type="button" className={only === k ? 'is-on' : ''} onClick={() => setOnly(k)}>{l}</button>)}</div>
            </div>
            {rows.length === 0 ? <Empty icon={<CheckCircle2 size={28} />} title="All clear">No one matches this filter.</Empty> : (
                <div className="su-table-wrap">
                    <table className="su-table">
                        <thead><tr><th>Employee</th><th>Mandatory</th><th className="num">Completed</th><th className="num">Hours</th><th>Open courses</th></tr></thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r.e.empId}>
                                    <td><Who emp={r.e} /></td>
                                    <td style={{ minWidth: 140 }}>{r.mandTotal ? <><Progress value={r.mandDone} total={r.mandTotal} /><div className="jr-sub">{r.mandDone}/{r.mandTotal}</div></> : <span className="jr-sub">—</span>}</td>
                                    <td className="num">{r.done}</td>
                                    <td className="num">{r.hours}</td>
                                    <td>
                                        <div className="lr-open">
                                            {r.mine.filter((a) => a.status !== 'COMPLETED').map((a) => {
                                                const c = d.courses.find((x) => x.course_id === a.course_id);
                                                return (
                                                    <span key={a.assignment_id} className={`lr-open-item${a.overdue ? ' bad' : ''}`}>
                                                        {c?.title}{a.due_date ? ` · ${a.overdue ? 'overdue ' : 'due '}${fmtDay(a.due_date)}` : ''}
                                                        <button type="button" title="Mark done" aria-label={`Mark ${c?.title} done`} onClick={() => mark(a)}><CheckCircle2 size={13} /></button>
                                                    </span>
                                                );
                                            })}
                                            {r.mine.every((a) => a.status === 'COMPLETED') && <span className="jr-sub">Nothing open</span>}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

// ── Skill matrix ────────────────────────────────────────────────────────────
function MatrixView({ d, reload }) {
    const { employees } = useEmployeeIndex();
    const [dept, setDept] = useState('ALL');
    const [cat, setCat] = useState('ALL');
    const [editSkill, setEditSkill] = useState(null);
    const [cell, setCell] = useState(null);
    const active = employees.filter((e) => e.status !== 'Inactive' && (dept === 'ALL' || e.dept === dept));
    const depts = [...new Set(employees.map((e) => e.dept).filter((x) => x && x !== '-'))];
    const cats = [...new Set(d.skills.map((s) => s.category))];
    const cols = d.skills.filter((s) => cat === 'ALL' || s.category === cat);
    const lvl = (e, s) => d.empSkills.find((x) => x.emp_id === Number(e.empId) && x.skill_id === s.skill_id)?.level || 0;
    const set = async (e, s, level) => {
        try { await api('/api/hr/learning/emp-skills', { method: 'PUT', body: { emp_id: Number(e.empId), skill_id: s.skill_id, level } }); setCell(null); reload(); } catch (err) { toast.error(err.message); }
    };
    const coverage = (s) => active.filter((e) => lvl(e, s) >= 3).length;
    return (
        <>
            <div className="su-head">
                <select className="lr-select" value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Department"><option value="ALL">All departments</option>{depts.map((x) => <option key={x}>{x}</option>)}</select>
                <select className="lr-select" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Skill group"><option value="ALL">All skill groups</option>{cats.map((x) => <option key={x}>{x}</option>)}</select>
                <div className="lr-legend">{LEVEL.map((l, i) => <span key={l}><i className={`lv${i}`} />{l}</span>)}</div>
                <span className="su-spacer" />
                <button type="button" className="su-btn" onClick={() => setEditSkill({})}><Plus size={15} /> Skill</button>
            </div>
            <div className="su-card lr-matrix-card">
                <div className="lr-matrix-wrap">
                    <table className="lr-matrix">
                        <thead>
                            <tr>
                                <th className="lr-m-who">Employee</th>
                                {cols.map((s) => (
                                    <th key={s.skill_id}><button type="button" className="lr-m-skill" onClick={() => setEditSkill(s)} title={`${s.category} — click to edit`}><span>{s.name}</span></button></th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {active.map((e) => (
                                <tr key={e.empId}>
                                    <td className="lr-m-who"><Who emp={e} size={26} /></td>
                                    {cols.map((s) => {
                                        const v = lvl(e, s);
                                        const isOpen = cell && cell.e === e.empId && cell.s === s.skill_id;
                                        return (
                                            <td key={s.skill_id} className="lr-m-cell">
                                                <button type="button" className={`lr-lv lv${v}`} onClick={() => setCell(isOpen ? null : { e: e.empId, s: s.skill_id })} aria-label={`${e.name}, ${s.name}: ${LEVEL[v]}`} title={LEVEL[v]}>{v || ''}</button>
                                                {isOpen && (
                                                    <div className="lr-lv-pop" role="menu">
                                                        {LEVEL.map((l, i) => <button key={l} type="button" role="menuitem" className={i === v ? 'is-on' : ''} onClick={() => set(e, s, i)}><i className={`lv${i}`} />{l}</button>)}
                                                    </div>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td className="lr-m-who"><span className="jr-sub">Advanced or better</span></td>
                                {cols.map((s) => { const n = coverage(s); return <td key={s.skill_id} className={`lr-m-cov${n === 0 ? ' bad' : n === 1 ? ' warn' : ''}`}>{n}</td>; })}
                            </tr>
                        </tfoot>
                    </table>
                </div>
                <p className="jr-sub lr-foot">Click a cell to set the level. The bottom row shows how many people are advanced or expert — 0 or 1 means the team depends on one person.</p>
            </div>
            {editSkill && <SkillEditor skill={editSkill} onClose={() => setEditSkill(null)} onSaved={() => { setEditSkill(null); reload(); }} />}
        </>
    );
}

function SkillEditor({ skill, onClose, onSaved }) {
    const isEdit = !!skill.skill_id;
    const [f, setF] = useState({ name: skill.name || '', category: skill.category || '', description: skill.description || '' });
    const [err, setErr] = useState('');
    const save = async () => { setErr(''); try { if (isEdit) await api(`/api/hr/learning/skills/${skill.skill_id}`, { method: 'PUT', body: f }); else await api('/api/hr/learning/skills', { method: 'POST', body: f }); toast.success('Skill saved'); onSaved(); } catch (e) { setErr(e.message); } };
    const remove = async () => { if (!window.confirm(`Delete the skill “${skill.name}”? Ratings, course links and path requirements for it are removed too.`)) return; try { await api(`/api/hr/learning/skills/${skill.skill_id}`, { method: 'DELETE' }); toast.success('Skill deleted'); onSaved(); } catch (e) { setErr(e.message); } };
    return (
        <Panel variant="center" onClose={onClose} title={isEdit ? 'Edit skill' : 'New skill'}
            footer={<>{isEdit && <button type="button" className="su-btn danger" onClick={remove}><Trash2 size={14} /> Delete</button>}<span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save}>Save</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <div className="su-row">
                    <Field label="Skill"><input className="su-free" type="text" value={f.name} maxLength={80} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus /></Field>
                    <Field label="Group"><input className="su-free" type="text" value={f.category} maxLength={60} onChange={(e) => setF({ ...f, category: e.target.value })} placeholder="e.g. Customs" /></Field>
                </div>
                <Field label="What good looks like"><input className="su-free" type="text" value={f.description} maxLength={300} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
            </div>
        </Panel>
    );
}

// ── Career paths & readiness ────────────────────────────────────────────────
function PathsView({ d, reload }) {
    const [edit, setEdit] = useState(null);
    const [pathId, setPathId] = useState(d.paths[0]?.path_id || null);
    const [empId, setEmpId] = useState('');
    const [ready, setReady] = useState(null);
    const skillName = (id) => d.skills.find((s) => s.skill_id === id)?.name || 'Skill';
    useEffect(() => {
        if (!empId || !pathId) { setReady(null); return; }
        api('/api/hr/learning/readiness', { query: { emp_id: empId, path_id: pathId } }).then(setReady).catch((e) => toast.error(e.message));
    }, [empId, pathId, d.empSkills]);
    const assignCourse = async (courseId) => {
        try { const r = await api('/api/hr/learning/assignments', { method: 'POST', body: { course_id: courseId, emp_ids: [empId], due_date: addDays(ymd(), 30) } }); toast.success(r.added ? 'Course assigned' : 'Already assigned'); reload(); } catch (e) { toast.error(e.message); }
    };
    return (
        <div className="lr-paths">
            <section className="su-card">
                <div className="su-card-head"><h3>Career paths</h3><span className="su-spacer" style={{ flex: 1 }} /><button type="button" className="su-btn sm primary" onClick={() => setEdit({})}><Plus size={14} /> Path</button></div>
                {d.paths.length === 0 ? <Empty icon={<Route size={26} />} title="No paths yet">Describe what it takes to move from one role to the next.</Empty> : (
                    <ul className="lr-path-list">
                        {d.paths.map((p) => (
                            <li key={p.path_id} className={pathId === p.path_id ? 'is-on' : ''}>
                                <button type="button" className="lr-path" onClick={() => setPathId(p.path_id)}>
                                    <span className="lr-path-roles"><b>{p.from_role}</b><i>→</i><b>{p.to_role}</b></span>
                                    <span className="lr-path-reqs">{(p.requirements || []).map((r) => `${skillName(r.skill_id)} ${LEVEL[r.level]}`).join(' · ') || 'No skills listed'}{p.min_years ? ` · ${p.min_years}+ yrs` : ''}</span>
                                </button>
                                <button type="button" className="su-icon-btn" aria-label="Edit path" onClick={() => setEdit(p)}><Pencil size={14} /></button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
            <section className="su-card">
                <div className="su-card-head"><h3>Readiness check</h3></div>
                <div className="su-card-body su-form">
                    <FieldBox label="Employee"><EmployeePicker value={empId} onChange={setEmpId} /></FieldBox>
                    {!empId ? <p className="jr-sub">Pick a person and a path to see the skill gaps and the courses that close them.</p> : !ready ? <div className="su-skel" /> : (
                        <>
                            <div className="lr-ready">
                                <div className={`lr-ready-ring ${ready.ready_pct >= 80 ? 'good' : ready.ready_pct >= 50 ? 'mid' : 'low'}`} style={{ '--p': ready.ready_pct }}><b>{ready.ready_pct}%</b></div>
                                <div><b>{ready.ready_pct >= 80 ? 'Ready or nearly ready' : ready.ready_pct >= 50 ? 'On the way' : 'Early days'}</b><p>for {ready.path.to_role}{ready.path.min_years ? ` (needs ${ready.path.min_years}+ years in role)` : ''}</p></div>
                            </div>
                            <ul className="lr-gaps">
                                {ready.skills.map((s) => (
                                    <li key={s.skill_id} className={s.gap ? 'gap' : 'ok'}>
                                        <div className="lr-gap-top"><b>{s.name}</b><span>{LEVEL[s.have]} → needs {LEVEL[s.need]}</span>{s.gap ? <span className="su-chip t-orange">{s.gap} level{s.gap > 1 ? 's' : ''} to go</span> : <span className="su-chip t-green">Met</span>}</div>
                                        <div className="lr-gap-bar"><i style={{ width: `${(Math.min(s.have, s.need) / s.need) * 100}%` }} /></div>
                                        {s.courses.length > 0 && (
                                            <div className="lr-gap-courses">
                                                {s.courses.map((c) => <button key={c.course_id} type="button" className="su-btn sm" onClick={() => assignCourse(c.course_id)}><Award size={13} /> Assign “{c.title}”</button>)}
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            </section>
            {edit && <PathEditor path={edit} skills={d.skills} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
        </div>
    );
}

function PathEditor({ path, skills, onClose, onSaved }) {
    const isEdit = !!path.path_id;
    const [f, setF] = useState({ from_role: path.from_role || '', to_role: path.to_role || '', min_years: path.min_years ?? '', notes: path.notes || '' });
    const [reqs, setReqs] = useState(path.requirements?.length ? path.requirements : [{ skill_id: skills[0]?.skill_id || '', level: 3 }]);
    const [err, setErr] = useState('');
    const save = async () => {
        setErr('');
        try { const body = { ...f, requirements: reqs.filter((r) => r.skill_id) }; if (isEdit) await api(`/api/hr/learning/paths/${path.path_id}`, { method: 'PUT', body }); else await api('/api/hr/learning/paths', { method: 'POST', body }); toast.success('Path saved'); onSaved(); }
        catch (e) { setErr(e.message); }
    };
    const remove = async () => { if (!window.confirm('Delete this career path?')) return; try { await api(`/api/hr/learning/paths/${path.path_id}`, { method: 'DELETE' }); toast.success('Path deleted'); onSaved(); } catch (e) { setErr(e.message); } };
    return (
        <Panel onClose={onClose} title={isEdit ? 'Edit career path' : 'New career path'}
            footer={<>{isEdit && <button type="button" className="su-btn danger" onClick={remove}><Trash2 size={14} /> Delete</button>}<span className="su-spacer" /><button type="button" className="su-btn" onClick={onClose}>Cancel</button><button type="button" className="su-btn primary" onClick={save}>Save path</button></>}>
            <div className="su-form">
                {err && <div className="su-err" role="alert">{err}</div>}
                <div className="su-row">
                    <Field label="From role"><input className="su-free" type="text" value={f.from_role} maxLength={100} onChange={(e) => setF({ ...f, from_role: e.target.value })} placeholder="e.g. Executive" /></Field>
                    <Field label="To role"><input className="su-free" type="text" value={f.to_role} maxLength={100} onChange={(e) => setF({ ...f, to_role: e.target.value })} placeholder="e.g. Senior Executive" /></Field>
                </div>
                <Field label="Minimum years in current role"><input type="number" min={0} step={0.5} value={f.min_years} onChange={(e) => setF({ ...f, min_years: e.target.value })} style={{ maxWidth: 160 }} /></Field>
                <div className="su-field"><span>Skills needed</span>
                    {reqs.map((r, i) => (
                        <div key={i} className="lr-req">
                            <select value={r.skill_id} aria-label="Skill" onChange={(e) => setReqs(reqs.map((x, j) => (j === i ? { ...x, skill_id: Number(e.target.value) } : x)))}>
                                {skills.map((s) => <option key={s.skill_id} value={s.skill_id}>{s.name}</option>)}
                            </select>
                            <select value={r.level} aria-label="Level" onChange={(e) => setReqs(reqs.map((x, j) => (j === i ? { ...x, level: Number(e.target.value) } : x)))}>
                                {[1, 2, 3, 4].map((l) => <option key={l} value={l}>{LEVEL[l]}</option>)}
                            </select>
                            <button type="button" className="su-icon-btn danger" aria-label="Remove" onClick={() => setReqs(reqs.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
                        </div>
                    ))}
                    <button type="button" className="su-btn sm ghost jr-tpl-add" onClick={() => setReqs([...reqs, { skill_id: skills[0]?.skill_id || '', level: 3 }])}><Plus size={14} /> Add skill</button>
                </div>
                <Field label="Notes"><textarea className="su-free" rows={2} value={f.notes} maxLength={1000} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="What the next role is responsible for" /></Field>
            </div>
        </Panel>
    );
}

