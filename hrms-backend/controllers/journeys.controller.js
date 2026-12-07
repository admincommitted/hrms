/**
 * Onboarding & exit checklists ("journeys")
 * Mounted at /api/hr/journeys
 *
 *   GET    /templates                 checklist templates
 *   POST   /templates                 new template                         (HR)
 *   PUT    /templates/:tid            edit name / tasks / active            (HR)
 *   DELETE /templates/:tid                                                  (HR)
 *   GET    /?kind=ONBOARDING|EXIT     journeys with progress
 *   POST   /                          start one from a template            (HR)
 *   GET    /:id                       journey + tasks
 *   PATCH  /:id                       status / buddy / notes / date         (HR)
 *   DELETE /:id                       cancel and remove                     (HR)
 *   POST   /:id/tasks                 add a task                            (HR)
 *   PATCH  /tasks/:taskId             tick / untick, note, due, assignee    (HR or the assignee)
 *   DELETE /tasks/:taskId                                                   (HR)
 *   GET    /mine                      open tasks assigned to me (any role)
 */
'use strict';

const { defineTable, handle, isHr, hrOnly, forbidden, badRequest, userId, myEmpId, toYmd, daysFromToday } = require('../utils/repo');

const KINDS  = ['ONBOARDING', 'EXIT'];
const OWNERS = ['HR', 'IT', 'ADMIN', 'MANAGER', 'EMPLOYEE', 'FINANCE'];

// ── Tables ──────────────────────────────────────────────────────────────────
const T = (title, owner, days, category) => ({ title, owner, days, category });
const ONBOARD_TASKS = [
    T('Send offer letter and collect acceptance', 'HR', -14, 'Paperwork'),
    T('Collect PAN, Aadhaar, bank and education documents', 'HR', -5, 'Paperwork'),
    T('Create official email and system login', 'IT', -2, 'Accounts'),
    T('Prepare laptop / desktop and ID card', 'IT', -1, 'Assets'),
    T('Arrange desk, access card and stationery', 'ADMIN', -1, 'Workplace'),
    T('Welcome the new joiner and introduce the team', 'MANAGER', 0, 'Welcome'),
    T('Explain HR policies, attendance and leave rules', 'HR', 0, 'Induction'),
    T('Enrol biometric attendance and assign shift', 'HR', 0, 'Accounts'),
    T('Add to PF / ESIC and payroll', 'FINANCE', 3, 'Payroll'),
    T('Fill personal, family and nominee details in ESS', 'EMPLOYEE', 3, 'Self-service'),
    T('Set goals for the first 90 days', 'MANAGER', 7, 'Goals'),
    T('30-day check-in with the manager', 'MANAGER', 30, 'Check-in'),
    T('Probation review and confirmation', 'HR', 180, 'Review'),
];
const EXIT_TASKS = [
    T('Accept resignation and confirm last working day', 'HR', -30, 'Paperwork'),
    T('Plan knowledge transfer and hand over open work', 'MANAGER', -14, 'Handover'),
    T('Exit interview', 'HR', -3, 'Feedback'),
    T('Return laptop, ID card and access card', 'EMPLOYEE', 0, 'Assets'),
    T('Disable email, system and biometric access', 'IT', 0, 'Accounts'),
    T('Recover pending advances and loans', 'FINANCE', 0, 'Dues'),
    T('Full & final settlement', 'FINANCE', 15, 'Settlement'),
    T('Issue relieving and experience letters', 'HR', 15, 'Letters'),
];

const templates = defineTable({
    table: 'hr_checklist_templates', liveSeed: true, pk: 'template_id', label: 'Template', orderBy: 'kind ASC',
    columns: {
        name:      { type: 'str', len: 120, required: true, label: 'Template name' },
        kind:      { type: 'str', len: 12, required: true, oneOf: KINDS, label: 'Type' },
        tasks:     { type: 'json', label: 'Tasks' },
        is_active: { type: 'bit', default: true },
    },
    seed: () => [
        { name: 'Standard onboarding', kind: 'ONBOARDING', tasks: ONBOARD_TASKS, is_active: true },
        { name: 'Resignation / exit',  kind: 'EXIT',       tasks: EXIT_TASKS,    is_active: true },
    ],
});

const journeys = defineTable({
    table: 'hr_journeys', pk: 'journey_id', label: 'Checklist', orderBy: 'start_date ASC', indexes: [['emp_id']],
    columns: {
        emp_id:       { type: 'int', required: true, label: 'Employee' },
        kind:         { type: 'str', len: 12, required: true, oneOf: KINDS, label: 'Type' },
        template_id:  { type: 'int' },
        start_date:   { type: 'date', required: true, label: 'Date' },
        status:       { type: 'str', len: 12, oneOf: ['ACTIVE', 'DONE', 'CANCELLED'], default: 'ACTIVE' },
        buddy_emp_id: { type: 'int', label: 'Buddy' },
        notes:        { type: 'text', len: 2000 },
    },
    seed: () => [
        { emp_id: 7, kind: 'ONBOARDING', template_id: 1, start_date: daysFromToday(-3), status: 'ACTIVE', buddy_emp_id: 1, notes: null },
        { emp_id: 6, kind: 'ONBOARDING', template_id: 1, start_date: daysFromToday(5),  status: 'ACTIVE', buddy_emp_id: 2, notes: null },
        { emp_id: 4, kind: 'EXIT',       template_id: 2, start_date: daysFromToday(12), status: 'ACTIVE', buddy_emp_id: null, notes: 'Resigned — moving to another city.' },
    ],
});

const tasks = defineTable({
    table: 'hr_journey_tasks', pk: 'task_id', label: 'Task', orderBy: 'due_date ASC', indexes: [['journey_id']],
    columns: {
        journey_id:      { type: 'int', required: true },
        title:           { type: 'str', len: 200, required: true, label: 'Task' },
        category:        { type: 'str', len: 40 },
        owner_role:      { type: 'str', len: 12, oneOf: OWNERS, default: 'HR', label: 'Owner' },
        assignee_emp_id: { type: 'int' },
        due_date:        { type: 'date', label: 'Due date' },
        done:            { type: 'bit', default: false },
        done_at:         { type: 'datetime' },
        done_by:         { type: 'int' },
        note:            { type: 'str', len: 500 },
    },
    seed: () => {
        // Tasks for the three sample journeys, with the earlier ones already ticked
        const out = [];
        const add = (jid, list, start, doneBefore) => list.forEach((t) => {
            const due = daysFromToday(start + t.days);
            const done = due < daysFromToday(doneBefore) && !(jid === 1 && /biometric/.test(t.title));
            out.push({ journey_id: jid, title: t.title, category: t.category, owner_role: t.owner, assignee_emp_id: null,
                due_date: due, done, done_at: done ? new Date().toISOString() : null, done_by: null, note: null });
        });
        add(1, ONBOARD_TASKS, -3, -1);   // joined 3 days ago, one overdue item left open
        add(2, ONBOARD_TASKS, 5, -3);    // joins in 5 days
        add(3, EXIT_TASKS, 12, 0);       // last day in 12 days
        return out;
    },
});

// ── Helpers ─────────────────────────────────────────────────────────────────
const addDays = (ymd, n) => { const [y, m, d] = ymd.split('-').map(Number); const t = new Date(y, m - 1, d + n); return toYmd(t); };
const today = () => toYmd(new Date());

function cleanTemplateTasks(list) {
    if (!Array.isArray(list) || !list.length) throw badRequest('Add at least one task to the template.');
    if (list.length > 60) throw badRequest('A template can have at most 60 tasks.');
    return list.map((t, i) => {
        const title = String(t?.title || '').trim();
        if (!title) throw badRequest(`Task ${i + 1} needs a title.`);
        if (title.length > 200) throw badRequest(`Task ${i + 1}: title is too long (max 200 characters).`);
        const owner = String(t.owner || 'HR').toUpperCase();
        if (!OWNERS.includes(owner)) throw badRequest(`Task ${i + 1}: owner must be one of ${OWNERS.join(', ')}.`);
        const days = Number(t.days ?? 0);
        if (!Number.isInteger(days) || days < -365 || days > 365) throw badRequest(`Task ${i + 1}: days must be a whole number between -365 and 365.`);
        return { title, owner, days, category: String(t.category || '').trim().slice(0, 40) || null };
    });
}

const summarise = (j, list) => {
    const t = today();
    const total = list.length;
    const done = list.filter((x) => x.done).length;
    const overdue = list.filter((x) => !x.done && x.due_date && x.due_date < t).length;
    const next = list.filter((x) => !x.done).sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)))[0] || null;
    return { ...j, total, done, overdue, next_task: next ? { title: next.title, due_date: next.due_date, owner_role: next.owner_role } : null };
};

/** Tick the journey DONE when every task is done (and back to ACTIVE if one is reopened). */
async function syncStatus(journeyId) {
    const j = await journeys.get(journeyId);
    if (j.status === 'CANCELLED') return j;
    const list = await tasks.list({ journey_id: journeyId });
    const allDone = list.length > 0 && list.every((x) => x.done);
    const want = allDone ? 'DONE' : 'ACTIVE';
    return want !== j.status ? journeys.update(journeyId, { status: want }) : j;
}

const canTouchTask = (req, task) => isHr(req.user) || (task.assignee_emp_id && task.assignee_emp_id === myEmpId(req));

// ── Handlers ────────────────────────────────────────────────────────────────
const listTemplates = handle('journeys.listTemplates', async (req) => templates.list(req.query.kind ? { kind: String(req.query.kind).toUpperCase() } : {}));

const createTemplate = handle('journeys.createTemplate', async (req) => {
    hrOnly(req);
    const b = req.body || {};
    return templates.insert({ name: b.name, kind: String(b.kind || '').toUpperCase(), tasks: cleanTemplateTasks(b.tasks), is_active: b.is_active ?? true }, userId(req));
});

const updateTemplate = handle('journeys.updateTemplate', async (req) => {
    hrOnly(req);
    const b = req.body || {};
    const patch = {};
    if (b.name !== undefined) patch.name = b.name;
    if (b.is_active !== undefined) patch.is_active = b.is_active;
    if (b.tasks !== undefined) patch.tasks = cleanTemplateTasks(b.tasks);
    return templates.update(req.params.tid, patch);
});

const deleteTemplate = handle('journeys.deleteTemplate', async (req) => {
    hrOnly(req);
    await templates.get(req.params.tid);
    await templates.remove(req.params.tid);
    return { deleted: true };
});

const listJourneys = handle('journeys.list', async (req) => {
    hrOnly(req);
    const where = {};
    if (req.query.kind) where.kind = String(req.query.kind).toUpperCase();
    if (req.query.emp_id) where.emp_id = Number(req.query.emp_id);
    const js = await journeys.list(where);
    if (!js.length) return [];
    const all = await tasks.list({ journey_id: js.map((j) => j.journey_id) });
    return js.map((j) => summarise(j, all.filter((t) => t.journey_id === j.journey_id)));
});

const startJourney = handle('journeys.start', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    const kind = String(b.kind || '').toUpperCase();
    if (!KINDS.includes(kind)) throw badRequest('Choose onboarding or exit.');
    const empId = Number(b.emp_id);
    if (!Number.isInteger(empId) || empId <= 0) throw badRequest('Choose an employee.');
    const start = toYmd(b.start_date, kind === 'EXIT' ? 'Last working day' : 'Joining date');
    if (!start) throw badRequest(kind === 'EXIT' ? 'Last working day is required.' : 'Joining date is required.');
    if (b.buddy_emp_id && Number(b.buddy_emp_id) === empId) throw badRequest('The buddy must be someone else.');

    const open = await journeys.list({ emp_id: empId, kind, status: 'ACTIVE' });
    if (open.length) { const e = badRequest(`This employee already has an open ${kind === 'EXIT' ? 'exit' : 'onboarding'} checklist.`); e.statusCode = 409; throw e; }

    const tpl = await templates.get(b.template_id);
    if (tpl.kind !== kind) throw badRequest('That template is for a different type of checklist.');

    const j = await journeys.insert({ emp_id: empId, kind, template_id: tpl.template_id, start_date: start, buddy_emp_id: b.buddy_emp_id || null, notes: b.notes || null, status: 'ACTIVE' }, userId(req));
    for (const t of tpl.tasks || []) {
        await tasks.insert({ journey_id: j.journey_id, title: t.title, category: t.category, owner_role: t.owner, due_date: addDays(start, Number(t.days) || 0), done: false }, userId(req));
    }
    res.status(201);
    return summarise(j, await tasks.list({ journey_id: j.journey_id }));
});

const getJourney = handle('journeys.get', async (req) => {
    hrOnly(req);
    const j = await journeys.get(req.params.id);
    const list = await tasks.list({ journey_id: j.journey_id });
    return { ...summarise(j, list), tasks: list };
});

const updateJourney = handle('journeys.update', async (req) => {
    hrOnly(req);
    const b = req.body || {};
    const j = await journeys.get(req.params.id);
    const patch = {};
    if (b.status !== undefined) patch.status = String(b.status).toUpperCase();
    if (b.buddy_emp_id !== undefined) {
        if (b.buddy_emp_id && Number(b.buddy_emp_id) === j.emp_id) throw badRequest('The buddy must be someone else.');
        patch.buddy_emp_id = b.buddy_emp_id || null;
    }
    if (b.notes !== undefined) patch.notes = b.notes;
    if (b.start_date !== undefined && b.start_date !== j.start_date) {
        // Move every open task by the same number of days
        const nd = toYmd(b.start_date, 'Date');
        if (!nd) throw badRequest('Date is required.');
        const shift = Math.round((new Date(nd) - new Date(j.start_date)) / 86400000);
        for (const t of await tasks.list({ journey_id: j.journey_id, done: false })) {
            if (t.due_date) await tasks.update(t.task_id, { due_date: addDays(t.due_date, shift) });
        }
        patch.start_date = nd;
    }
    const out = await journeys.update(j.journey_id, patch);
    return summarise(out, await tasks.list({ journey_id: j.journey_id }));
});

const deleteJourney = handle('journeys.delete', async (req) => {
    hrOnly(req);
    const j = await journeys.get(req.params.id);
    await tasks.remove({ journey_id: j.journey_id });
    await journeys.remove(j.journey_id);
    return { deleted: true };
});

const addTask = handle('journeys.addTask', async (req, res) => {
    hrOnly(req);
    const j = await journeys.get(req.params.id);
    const b = req.body || {};
    const t = await tasks.insert({
        journey_id: j.journey_id, title: b.title, category: b.category || 'Other', owner_role: String(b.owner_role || 'HR').toUpperCase(),
        assignee_emp_id: b.assignee_emp_id || null, due_date: b.due_date || j.start_date, done: false, note: b.note || null,
    }, userId(req));
    await syncStatus(j.journey_id);
    res.status(201);
    return t;
});

const updateTask = handle('journeys.updateTask', async (req) => {
    const t = await tasks.get(req.params.taskId);
    if (!canTouchTask(req, t)) throw forbidden('Only HR or the person this task is assigned to can change it.');
    const b = req.body || {};
    const patch = {};
    if (b.done !== undefined) {
        patch.done = !!b.done;
        patch.done_at = b.done ? new Date().toISOString() : null;
        patch.done_by = b.done ? userId(req) : null;
    }
    if (b.note !== undefined) patch.note = b.note;
    if (isHr(req.user)) {
        ['title', 'category', 'due_date', 'assignee_emp_id'].forEach((k) => { if (b[k] !== undefined) patch[k] = b[k]; });
        if (b.owner_role !== undefined) patch.owner_role = String(b.owner_role).toUpperCase();
    }
    const out = await tasks.update(t.task_id, patch);
    const j = await syncStatus(t.journey_id);
    return { task: out, journey_status: j.status };
});

const deleteTask = handle('journeys.deleteTask', async (req) => {
    hrOnly(req);
    const t = await tasks.get(req.params.taskId);
    await tasks.remove(t.task_id);
    await syncStatus(t.journey_id);
    return { deleted: true };
});

const myTasks = handle('journeys.mine', async (req) => {
    const me = myEmpId(req);
    if (!me) return [];
    const list = await tasks.list({ assignee_emp_id: me, done: false });
    return list;
});

module.exports = {
    listTemplates, createTemplate, updateTemplate, deleteTemplate,
    listJourneys, startJourney, getJourney, updateJourney, deleteJourney,
    addTask, updateTask, deleteTask, myTasks,
    _tables: { templates, journeys, tasks },
};
