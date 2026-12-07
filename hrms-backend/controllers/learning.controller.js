/**
 * Learning & skills — courses, training assignments, skill matrix, career paths.
 * Mounted at /api/hr/learning.
 *
 *   GET/POST /courses              PUT/DELETE /courses/:id               (write: HR)
 *   GET      /assignments?course_id=&emp_id=
 *   POST     /assignments          HR: { course_id, emp_ids, due_date }  (skips people already assigned)
 *   PUT      /assignments/:id      HR or the learner: { progress, status, score, certificate_link }
 *   DELETE   /assignments/:id      HR
 *   GET/POST /skills               PUT/DELETE /skills/:id                (write: HR)
 *   GET      /emp-skills?emp_id=
 *   PUT      /emp-skills           HR or the employee for self: { emp_id, skill_id, level, target_level }
 *   GET/POST /paths                PUT/DELETE /paths/:id                 (write: HR)
 *   GET      /readiness?emp_id=&path_id=   how ready someone is for the next role
 */
'use strict';

const { defineTable, handle, isHr, hrOnly, forbidden, badRequest, userId, myEmpId, daysFromToday } = require('../utils/repo');

const LEVELS = { 0: 'None', 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced', 4: 'Expert' };

const skills = defineTable({
    table: 'hr_skills', liveSeed: true, pk: 'skill_id', label: 'Skill', orderBy: 'category ASC',
    columns: { name: { type: 'str', len: 80, required: true, label: 'Skill name' }, category: { type: 'str', len: 60, default: 'General' }, description: { type: 'str', len: 300 } },
    seed: () => [
        { name: 'ICEGATE filing', category: 'Customs' }, { name: 'HS classification', category: 'Customs' }, { name: 'Air export documentation', category: 'Operations' },
        { name: 'Sea freight booking', category: 'Operations' }, { name: 'Client communication', category: 'Soft skills' }, { name: 'Tally / accounting', category: 'Finance' },
        { name: 'GST compliance', category: 'Finance' }, { name: 'Excel', category: 'Tools' }, { name: 'Team leadership', category: 'Soft skills' }, { name: 'Dangerous goods (DGR)', category: 'Operations' },
    ],
});
const courses = defineTable({
    table: 'hr_courses', pk: 'course_id', label: 'Course', orderBy: 'course_id ASC',
    columns: {
        title: { type: 'str', len: 150, required: true, label: 'Course title' }, category: { type: 'str', len: 60 },
        provider: { type: 'str', len: 100 }, format: { type: 'str', len: 20, oneOf: ['Classroom', 'Online', 'Video', 'Reading', 'On the job'], default: 'Online' },
        duration_hours: { type: 'num', min: 0, max: 1000 }, link: { type: 'str', len: 500 }, description: { type: 'str', len: 2000 },
        mandatory: { type: 'bit', default: false }, valid_months: { type: 'int', min: 0, max: 120 }, skill_ids: { type: 'json' }, is_active: { type: 'bit', default: true },
    },
    seed: () => [
        { title: 'POSH awareness', category: 'Compliance', provider: 'Internal HR', format: 'Online', duration_hours: 1.5, mandatory: true, valid_months: 12, skill_ids: [], description: 'Prevention of sexual harassment at the workplace — required every year.' },
        { title: 'Fire safety & first aid', category: 'Compliance', provider: 'Internal Admin', format: 'Classroom', duration_hours: 2, mandatory: true, valid_months: 24, skill_ids: [] },
        { title: 'ICEGATE e-filing masterclass', category: 'Customs', provider: 'CBIC e-learning', format: 'Online', duration_hours: 6, link: 'https://www.icegate.gov.in', skill_ids: [1, 2] },
        { title: 'IATA Dangerous Goods (Cat 6)', category: 'Operations', provider: 'IATA', format: 'Classroom', duration_hours: 24, valid_months: 24, skill_ids: [10, 3] },
        { title: 'Writing clear client emails', category: 'Soft skills', provider: 'Internal', format: 'Video', duration_hours: 1, skill_ids: [5] },
        { title: 'Advanced Excel for operations', category: 'Tools', provider: 'Udemy', format: 'Online', duration_hours: 8, skill_ids: [8] },
        { title: 'First-time manager', category: 'Leadership', provider: 'Internal', format: 'Classroom', duration_hours: 12, skill_ids: [9, 5] },
    ],
});
const assignments = defineTable({
    table: 'hr_course_assignments', pk: 'assignment_id', label: 'Assignment', orderBy: 'assignment_id ASC', indexes: [['course_id'], ['emp_id']],
    columns: {
        course_id: { type: 'int', required: true }, emp_id: { type: 'int', required: true }, due_date: { type: 'date' },
        status: { type: 'str', len: 12, oneOf: ['ASSIGNED', 'IN_PROGRESS', 'COMPLETED'], default: 'ASSIGNED' },
        progress: { type: 'int', min: 0, max: 100, default: 0 }, completed_on: { type: 'date' }, score: { type: 'num', min: 0, max: 100 }, certificate_link: { type: 'str', len: 500 },
    },
    seed: () => {
        const out = [];
        for (let e = 1; e <= 8; e++) {
            const done = e % 3 !== 0;
            out.push({ course_id: 1, emp_id: e, due_date: daysFromToday(e === 6 ? -5 : 20), status: done ? 'COMPLETED' : e === 6 ? 'ASSIGNED' : 'IN_PROGRESS', progress: done ? 100 : e === 6 ? 0 : 40, completed_on: done ? daysFromToday(-30 - e) : null, score: done ? 80 + e : null });
            out.push({ course_id: 2, emp_id: e, due_date: daysFromToday(45), status: e <= 4 ? 'COMPLETED' : 'ASSIGNED', progress: e <= 4 ? 100 : 0, completed_on: e <= 4 ? daysFromToday(-90) : null });
        }
        out.push({ course_id: 3, emp_id: 7, due_date: daysFromToday(14), status: 'IN_PROGRESS', progress: 60 });
        out.push({ course_id: 3, emp_id: 6, due_date: daysFromToday(30), status: 'ASSIGNED', progress: 0 });
        out.push({ course_id: 4, emp_id: 3, due_date: daysFromToday(-40), status: 'COMPLETED', progress: 100, completed_on: daysFromToday(-45), score: 91 });
        out.push({ course_id: 7, emp_id: 3, due_date: daysFromToday(25), status: 'IN_PROGRESS', progress: 30 });
        out.push({ course_id: 5, emp_id: 4, due_date: daysFromToday(-2), status: 'ASSIGNED', progress: 0 });
        return out;
    },
});
const empSkills = defineTable({
    table: 'hr_emp_skills', pk: 'emp_skill_id', label: 'Skill rating', orderBy: 'emp_skill_id ASC', indexes: [['emp_id']],
    columns: { emp_id: { type: 'int', required: true }, skill_id: { type: 'int', required: true }, level: { type: 'int', min: 0, max: 4, default: 0 }, target_level: { type: 'int', min: 0, max: 4 }, rated_by: { type: 'str', len: 20 } },
    seed: () => {
        const m = {
            1: { 3: 4, 4: 4, 5: 4, 9: 4, 8: 3, 1: 3 }, 2: { 6: 4, 7: 4, 8: 4, 5: 3 }, 3: { 1: 4, 2: 4, 3: 3, 5: 3, 9: 2, 8: 2 }, 4: { 3: 3, 4: 2, 5: 3, 10: 1 },
            5: { 5: 4, 9: 3, 8: 3 }, 6: { 1: 2, 3: 2, 5: 3, 4: 1 }, 7: { 1: 2, 2: 1, 3: 1, 8: 2 }, 8: { 6: 2, 7: 1, 8: 2 },
        };
        const out = [];
        Object.entries(m).forEach(([e, s]) => Object.entries(s).forEach(([k, v]) => out.push({ emp_id: Number(e), skill_id: Number(k), level: v, rated_by: 'MANAGER' })));
        return out;
    },
});
const paths = defineTable({
    table: 'hr_career_paths', liveSeed: true, pk: 'path_id', label: 'Career path', orderBy: 'path_id ASC',
    columns: {
        from_role: { type: 'str', len: 100, required: true, label: 'Current role' }, to_role: { type: 'str', len: 100, required: true, label: 'Next role' },
        min_years: { type: 'num', min: 0, max: 40 }, requirements: { type: 'json' }, notes: { type: 'str', len: 1000 },
    },
    seed: () => [
        { from_role: 'Executive', to_role: 'Senior Executive', min_years: 2, requirements: [{ skill_id: 3, level: 3 }, { skill_id: 5, level: 3 }, { skill_id: 8, level: 2 }], notes: 'Handles shipments end to end without supervision.' },
        { from_role: 'Senior Executive', to_role: 'Assistant Manager', min_years: 3, requirements: [{ skill_id: 1, level: 3 }, { skill_id: 5, level: 4 }, { skill_id: 9, level: 2 }, { skill_id: 8, level: 3 }], notes: 'Owns key accounts and guides 2–3 executives.' },
        { from_role: 'Assistant Manager', to_role: 'Manager', min_years: 3, requirements: [{ skill_id: 9, level: 3 }, { skill_id: 5, level: 4 }, { skill_id: 2, level: 3 }] },
    ],
});

// ── Helpers ─────────────────────────────────────────────────────────────────
const today = () => new Date().toISOString().slice(0, 10);
const withState = (a) => ({ ...a, overdue: a.status !== 'COMPLETED' && !!a.due_date && a.due_date < today() });
const linkOk = (u) => !u || /^https?:\/\//i.test(u);
function cleanReqs(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    return list.filter((r) => r && Number(r.skill_id) > 0).map((r) => {
        const s = Number(r.skill_id), l = Number(r.level);
        if (seen.has(s)) throw badRequest('The same skill is listed twice.');
        seen.add(s);
        if (!(l >= 1 && l <= 4)) throw badRequest('Required level must be 1 to 4.');
        return { skill_id: s, level: l };
    });
}

// ── Courses ─────────────────────────────────────────────────────────────────
const listCourses = handle('learn.courses', async () => {
    const [cs, as] = await Promise.all([courses.list(), assignments.list()]);
    return cs.map((c) => {
        const mine = as.filter((a) => a.course_id === c.course_id).map(withState);
        return { ...c, assigned: mine.length, completed: mine.filter((a) => a.status === 'COMPLETED').length, overdue: mine.filter((a) => a.overdue).length };
    });
});
const saveCourse = (isNew) => handle('learn.saveCourse', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    if (!linkOk(b.link)) throw badRequest('Link must start with http:// or https://');
    const row = {};
    ['title', 'category', 'provider', 'format', 'duration_hours', 'link', 'description', 'mandatory', 'valid_months', 'skill_ids', 'is_active'].forEach((k) => { if (b[k] !== undefined) row[k] = b[k] === '' ? null : b[k]; });
    if (row.skill_ids) row.skill_ids = [...new Set(row.skill_ids.map(Number).filter((n) => n > 0))];
    if (isNew) { res.status(201); return courses.insert(row, userId(req)); }
    return courses.update(req.params.id, row);
});
const deleteCourse = handle('learn.deleteCourse', async (req) => {
    hrOnly(req);
    const c = await courses.get(req.params.id);
    if ((await assignments.list({ course_id: c.course_id, status: 'COMPLETED' })).length) throw badRequest('People have completed this course — mark it inactive instead, so their records stay.');
    await assignments.remove({ course_id: c.course_id });
    await courses.remove(c.course_id);
    return { deleted: true };
});

// ── Assignments ─────────────────────────────────────────────────────────────
const listAssignments = handle('learn.assignments', async (req) => {
    const where = {};
    if (req.query.course_id) where.course_id = Number(req.query.course_id);
    if (req.query.emp_id) where.emp_id = Number(req.query.emp_id);
    if (!isHr(req.user)) where.emp_id = myEmpId(req) || -1;
    return (await assignments.list(where)).map(withState);
});
const assign = handle('learn.assign', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    const c = await courses.get(b.course_id);
    if (!c.is_active) throw badRequest('This course is inactive.');
    const ids = [...new Set((Array.isArray(b.emp_ids) ? b.emp_ids : []).map(Number).filter((n) => n > 0))];
    if (!ids.length) throw badRequest('Choose at least one person.');
    if (b.due_date && b.due_date < today()) throw badRequest('Due date is in the past.');
    const have = await assignments.list({ course_id: c.course_id });
    let added = 0, skipped = 0;
    for (const e of ids) {
        const open = have.find((a) => a.emp_id === e && a.status !== 'COMPLETED');
        if (open) { skipped++; continue; }
        await assignments.insert({ course_id: c.course_id, emp_id: e, due_date: b.due_date || null, status: 'ASSIGNED', progress: 0 }, userId(req));
        added++;
    }
    res.status(201);
    return { added, skipped };
});
const updateAssignment = handle('learn.updateAssignment', async (req) => {
    const a = await assignments.get(req.params.id);
    if (!isHr(req.user) && a.emp_id !== myEmpId(req)) throw forbidden();
    const b = req.body || {};
    const patch = {};
    if (b.progress !== undefined) patch.progress = Math.max(0, Math.min(100, Math.round(Number(b.progress) || 0)));
    if (b.status !== undefined) patch.status = String(b.status).toUpperCase();
    if (b.score !== undefined) patch.score = b.score === '' ? null : b.score;
    if (b.certificate_link !== undefined) { if (!linkOk(b.certificate_link)) throw badRequest('Certificate link must start with http:// or https://'); patch.certificate_link = b.certificate_link || null; }
    if (isHr(req.user) && b.due_date !== undefined) patch.due_date = b.due_date || null;
    if (patch.status === 'COMPLETED' || patch.progress === 100) { patch.status = 'COMPLETED'; patch.progress = 100; patch.completed_on = b.completed_on || today(); }
    else if (patch.status === 'IN_PROGRESS' || (patch.progress > 0 && a.status === 'ASSIGNED')) { patch.status = 'IN_PROGRESS'; patch.completed_on = null; }
    else if (patch.status === 'ASSIGNED') { patch.progress = 0; patch.completed_on = null; }
    return withState(await assignments.update(a.assignment_id, patch));
});
const deleteAssignment = handle('learn.deleteAssignment', async (req) => { hrOnly(req); await assignments.get(req.params.id); await assignments.remove(Number(req.params.id)); return { deleted: true }; });

// ── Skills ──────────────────────────────────────────────────────────────────
const listSkills = handle('learn.skills', async () => skills.list());
const saveSkill = (isNew) => handle('learn.saveSkill', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    const name = String(b.name || '').trim();
    if (name) {
        const dupe = (await skills.list()).find((s) => s.name.toLowerCase() === name.toLowerCase() && String(s.skill_id) !== String(req.params.id));
        if (dupe) throw badRequest('A skill with this name already exists.');
    }
    const row = { name: b.name, category: b.category || 'General', description: b.description || null };
    if (isNew) { res.status(201); return skills.insert(row, userId(req)); }
    return skills.update(req.params.id, row);
});
const deleteSkill = handle('learn.deleteSkill', async (req) => {
    hrOnly(req);
    const s = await skills.get(req.params.id);
    await empSkills.remove({ skill_id: s.skill_id });
    for (const c of await courses.list()) if ((c.skill_ids || []).includes(s.skill_id)) await courses.update(c.course_id, { skill_ids: c.skill_ids.filter((x) => x !== s.skill_id) });
    for (const p of await paths.list()) if ((p.requirements || []).some((r) => r.skill_id === s.skill_id)) await paths.update(p.path_id, { requirements: p.requirements.filter((r) => r.skill_id !== s.skill_id) });
    await skills.remove(s.skill_id);
    return { deleted: true };
});
const listEmpSkills = handle('learn.empSkills', async (req) => {
    const where = req.query.emp_id ? { emp_id: Number(req.query.emp_id) } : {};
    if (!isHr(req.user)) where.emp_id = myEmpId(req) || -1;
    return empSkills.list(where);
});
const setEmpSkill = handle('learn.setEmpSkill', async (req) => {
    const b = req.body || {};
    const empId = Number(b.emp_id);
    if (!isHr(req.user) && empId !== myEmpId(req)) throw forbidden('You can only rate your own skills.');
    await skills.get(b.skill_id);
    const level = Number(b.level);
    if (!(level >= 0 && level <= 4)) throw badRequest('Level must be 0 to 4.');
    const have = (await empSkills.list({ emp_id: empId, skill_id: Number(b.skill_id) }))[0];
    const row = { level, rated_by: isHr(req.user) ? 'HR' : 'SELF' };
    if (b.target_level !== undefined) row.target_level = b.target_level === '' || b.target_level === null ? null : Number(b.target_level);
    if (have) return empSkills.update(have.emp_skill_id, row);
    return empSkills.insert({ emp_id: empId, skill_id: Number(b.skill_id), ...row }, userId(req));
});

// ── Career paths ────────────────────────────────────────────────────────────
const listPaths = handle('learn.paths', async () => paths.list());
const savePath = (isNew) => handle('learn.savePath', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    if (b.from_role && b.to_role && String(b.from_role).trim().toLowerCase() === String(b.to_role).trim().toLowerCase()) throw badRequest('Next role must be different.');
    const row = { from_role: b.from_role, to_role: b.to_role, min_years: b.min_years === '' ? null : b.min_years, notes: b.notes || null, requirements: cleanReqs(b.requirements) };
    if (isNew) { res.status(201); return paths.insert(row, userId(req)); }
    return paths.update(req.params.id, row);
});
const deletePath = handle('learn.deletePath', async (req) => { hrOnly(req); await paths.get(req.params.id); await paths.remove(Number(req.params.id)); return { deleted: true }; });

const readiness = handle('learn.readiness', async (req) => {
    const empId = Number(req.query.emp_id);
    if (!isHr(req.user) && empId !== myEmpId(req)) throw forbidden();
    const p = await paths.get(req.query.path_id);
    const [mine, sk, cs] = await Promise.all([empSkills.list({ emp_id: empId }), skills.list(), courses.list({ is_active: true })]);
    const rows = (p.requirements || []).map((r) => {
        const have = mine.find((m) => m.skill_id === r.skill_id)?.level || 0;
        const s = sk.find((x) => x.skill_id === r.skill_id);
        return { skill_id: r.skill_id, name: s?.name || 'Skill', need: r.level, have, gap: Math.max(0, r.level - have),
            courses: r.level > have ? cs.filter((c) => (c.skill_ids || []).includes(r.skill_id)).map((c) => ({ course_id: c.course_id, title: c.title })) : [] };
    });
    const needSum = rows.reduce((s, r) => s + r.need, 0);
    const pct = needSum ? Math.round((rows.reduce((s, r) => s + Math.min(r.have, r.need), 0) / needSum) * 100) : 100;
    return { path: p, ready_pct: pct, skills: rows, levels: LEVELS };
});

module.exports = {
    listCourses, createCourse: saveCourse(true), updateCourse: saveCourse(false), deleteCourse,
    listAssignments, assign, updateAssignment, deleteAssignment,
    listSkills, createSkill: saveSkill(true), updateSkill: saveSkill(false), deleteSkill, listEmpSkills, setEmpSkill,
    listPaths, createPath: savePath(true), updatePath: savePath(false), deletePath, readiness,
};
