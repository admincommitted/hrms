/**
 * Timesheets — hours per project / client, weekly submit & approve.
 * Mounted at /api/hr/timesheets.
 *
 *   GET/POST /projects            PUT /projects/:id        (write: HR)
 *   GET      /week?emp_id=&week=YYYY-MM-DD(Monday)   entries + week status   (self or HR)
 *   PUT      /week                 { emp_id, week, rows: [{ project_id, task, billable, hours: [7 numbers] }] }  save draft (self or HR)
 *   POST     /week/submit          { emp_id, week }        (self or HR)
 *   GET      /approvals?status=SUBMITTED                    (HR)
 *   POST     /approvals/:id        { decision: APPROVED | REJECTED, comment }   (HR)
 *   GET      /summary?from=&to=    hours by project and person (HR)
 */
'use strict';

const { defineTable, handle, isHr, hrOnly, forbidden, badRequest, userId, myEmpId, toYmd } = require('../utils/repo');

const projects = defineTable({
    table: 'hr_projects', pk: 'project_id', label: 'Project', orderBy: 'name ASC',
    columns: {
        name: { type: 'str', len: 120, required: true, label: 'Project name' }, code: { type: 'str', len: 20 }, client: { type: 'str', len: 120 },
        billable: { type: 'bit', default: true }, budget_hours: { type: 'num', min: 0 }, status: { type: 'str', len: 10, oneOf: ['ACTIVE', 'CLOSED'], default: 'ACTIVE' },
        color: { type: 'str', len: 9 },
    },
    seed: () => [
        { code: 'TATA', name: 'Tata Motors — CKD imports', client: 'Tata Motors', billable: true, budget_hours: 320, color: '#2563eb' },
        { code: 'ASPL', name: 'Asian Paints — export consolidation', client: 'Asian Paints', billable: true, budget_hours: 180, color: '#0e9384' },
        { code: 'CIPL', name: 'Cipla — pharma air exports', client: 'Cipla', billable: true, budget_hours: 240, color: '#dc6803' },
        { code: 'INT', name: 'Internal — admin & training', client: null, billable: false, color: '#7a5af8' },
        { code: 'SALES', name: 'New business / pre-sales', client: null, billable: false, color: '#c11574' },
    ],
});
const entries = defineTable({
    table: 'hr_timesheet_entries', pk: 'entry_id', label: 'Time entry', orderBy: 'work_date ASC', indexes: [['emp_id', 'work_date']],
    columns: {
        emp_id: { type: 'int', required: true }, project_id: { type: 'int', required: true }, work_date: { type: 'date', required: true },
        hours: { type: 'num', min: 0, max: 24, required: true }, task: { type: 'str', len: 200 }, billable: { type: 'bit', default: true },
    },
    seed: () => {
        const out = [];
        const mon = mondayOf(new Date());
        const add = (weekOffset, emp, pid, hours, task, billable = true) => hours.forEach((h, i) => { if (h) out.push({ emp_id: emp, project_id: pid, work_date: plus(mon, weekOffset * 7 + i), hours: h, task, billable }); });
        // last week (submitted / approved) and this week (draft)
        add(-1, 3, 1, [5, 6, 4, 6, 5, 0, 0], 'Bills of entry & duty payment'); add(-1, 3, 4, [2, 2, 3, 2, 2, 0, 0], 'Training juniors', false);
        add(-1, 4, 3, [6, 5, 6, 5, 4, 2, 0], 'Air export bookings'); add(-1, 4, 5, [2, 3, 2, 3, 4, 0, 0], 'Client visits', false);
        add(-1, 6, 2, [7, 7, 6, 7, 6, 0, 0], 'Consolidation planning'); add(-1, 6, 4, [1, 1, 2, 1, 1, 0, 0], 'Team meeting', false);
        add(-1, 7, 1, [8, 8, 8, 7, 8, 0, 0], 'Shipment tracking');
        add(0, 3, 1, [6, 5, 0, 0, 0, 0, 0], 'Bills of entry'); add(0, 3, 4, [2, 3, 0, 0, 0, 0, 0], 'Training', false);
        add(0, 4, 3, [7, 6, 0, 0, 0, 0, 0], 'Air export bookings');
        return out;
    },
});
const weeks = defineTable({
    table: 'hr_timesheet_weeks', pk: 'week_id', label: 'Timesheet week', orderBy: 'week_start DESC', indexes: [['emp_id', 'week_start']],
    columns: {
        emp_id: { type: 'int', required: true }, week_start: { type: 'date', required: true },
        status: { type: 'str', len: 10, oneOf: ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'], default: 'DRAFT' },
        total_hours: { type: 'num', default: 0 }, submitted_at: { type: 'datetime' }, decided_at: { type: 'datetime' }, decided_by: { type: 'str', len: 60 }, comment: { type: 'str', len: 500 },
    },
    seed: () => {
        const w = plus(mondayOf(new Date()), -7);
        return [
            { emp_id: 3, week_start: w, status: 'SUBMITTED', total_hours: 37, submitted_at: new Date(Date.now() - 2 * 864e5).toISOString() },
            { emp_id: 4, week_start: w, status: 'SUBMITTED', total_hours: 42, submitted_at: new Date(Date.now() - 1 * 864e5).toISOString() },
            { emp_id: 6, week_start: w, status: 'APPROVED', total_hours: 39, submitted_at: new Date(Date.now() - 3 * 864e5).toISOString(), decided_at: new Date(Date.now() - 2 * 864e5).toISOString(), decided_by: 'HR Team' },
            { emp_id: 7, week_start: w, status: 'REJECTED', total_hours: 39, submitted_at: new Date(Date.now() - 3 * 864e5).toISOString(), decided_at: new Date(Date.now() - 2 * 864e5).toISOString(), decided_by: 'HR Team', comment: 'Please split the hours by client — all of it is not Tata.' },
        ];
    },
});

// ── Helpers ─────────────────────────────────────────────────────────────────
function mondayOf(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return toYmd(x); }
function plus(ymd, n) { const [y, m, d] = ymd.split('-').map(Number); return toYmd(new Date(y, m - 1, d + n)); }
const weekDays = (w) => Array.from({ length: 7 }, (_, i) => plus(w, i));

function who(req, empId) {
    const id = Number(empId) || myEmpId(req);
    if (!id) throw badRequest('Choose an employee.');
    if (!isHr(req.user) && id !== myEmpId(req)) throw forbidden('You can only see your own timesheet.');
    return id;
}
function weekOf(v) {
    const w = toYmd(v, 'Week');
    if (!w) throw badRequest('Choose a week.');
    const [y, m, d] = w.split('-').map(Number);
    if (new Date(y, m - 1, d).getDay() !== 1) throw badRequest('A week starts on Monday.');
    return w;
}
async function weekRow(empId, w) { return (await weeks.list({ emp_id: empId, week_start: w }))[0] || null; }

// ── Projects ────────────────────────────────────────────────────────────────
const listProjects = handle('ts.projects', async (req) => {
    const ps = await projects.list();
    if (!isHr(req.user)) return ps.filter((p) => p.status === 'ACTIVE');
    const es = await entries.list();
    return ps.map((p) => {
        const mine = es.filter((e) => e.project_id === p.project_id);
        const hours = mine.reduce((s, e) => s + Number(e.hours), 0);
        return { ...p, hours_logged: Math.round(hours * 100) / 100, people: new Set(mine.map((e) => e.emp_id)).size };
    });
});
const saveProject = (isNew) => handle('ts.saveProject', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    const row = {};
    ['name', 'code', 'client', 'billable', 'budget_hours', 'status', 'color'].forEach((k) => { if (b[k] !== undefined) row[k] = b[k] === '' ? null : b[k]; });
    if (row.color && !/^#[0-9a-f]{6}$/i.test(row.color)) throw badRequest('Colour must look like #2563eb.');
    if (row.code) row.code = String(row.code).toUpperCase();
    if (isNew) { res.status(201); return projects.insert(row, userId(req)); }
    return projects.update(req.params.id, row);
});

// ── Week ────────────────────────────────────────────────────────────────────
const getWeek = handle('ts.getWeek', async (req) => {
    const empId = who(req, req.query.emp_id);
    const w = weekOf(req.query.week || mondayOf(new Date()));
    const days = weekDays(w);
    const es = (await entries.list({ emp_id: empId })).filter((e) => e.work_date >= days[0] && e.work_date <= days[6]);
    // Group into rows: project + task + billable
    const rows = [];
    es.forEach((e) => {
        let r = rows.find((x) => x.project_id === e.project_id && (x.task || '') === (e.task || '') && x.billable === e.billable);
        if (!r) { r = { project_id: e.project_id, task: e.task || '', billable: e.billable, hours: [0, 0, 0, 0, 0, 0, 0] }; rows.push(r); }
        r.hours[days.indexOf(e.work_date)] += Number(e.hours);
    });
    const wk = await weekRow(empId, w);
    return { emp_id: empId, week: w, days, rows, status: wk?.status || 'DRAFT', comment: wk?.comment || null, decided_by: wk?.decided_by || null };
});

const saveWeek = handle('ts.saveWeek', async (req) => {
    const b = req.body || {};
    const empId = who(req, b.emp_id);
    const w = weekOf(b.week);
    const wk = await weekRow(empId, w);
    if (wk && (wk.status === 'SUBMITTED' || wk.status === 'APPROVED') && !isHr(req.user)) throw badRequest(`This week is ${wk.status.toLowerCase()} — it can no longer be changed.`);
    const rows = Array.isArray(b.rows) ? b.rows : [];
    const valid = new Map((await projects.list()).map((p) => [p.project_id, p]));
    const days = weekDays(w);
    const perDay = [0, 0, 0, 0, 0, 0, 0];
    const clean = rows.map((r, i) => {
        const p = valid.get(Number(r.project_id));
        if (!p) throw badRequest(`Row ${i + 1}: choose a project.`);
        const hrs = (Array.isArray(r.hours) ? r.hours : []).slice(0, 7).map((h) => { const n = Number(h || 0); if (!(n >= 0 && n <= 24)) throw badRequest(`Row ${i + 1}: hours must be between 0 and 24.`); return Math.round(n * 4) / 4; });
        hrs.forEach((h, d) => { perDay[d] += h; });
        return { project_id: p.project_id, task: String(r.task || '').trim().slice(0, 200) || null, billable: p.billable ? r.billable !== false : false, hours: hrs };
    });
    const over = perDay.findIndex((h) => h > 24);
    if (over >= 0) throw badRequest(`${days[over]} adds up to ${perDay[over]} hours — more than a day.`);
    // Replace the week's entries
    const old = (await entries.list({ emp_id: empId })).filter((e) => e.work_date >= days[0] && e.work_date <= days[6]);
    for (const e of old) await entries.remove(e.entry_id);
    for (const r of clean) for (let d = 0; d < 7; d++) if (r.hours[d] > 0) await entries.insert({ emp_id: empId, project_id: r.project_id, work_date: days[d], hours: r.hours[d], task: r.task, billable: r.billable }, userId(req));
    const total = Math.round(perDay.reduce((a, b2) => a + b2, 0) * 100) / 100;
    if (wk) await weeks.update(wk.week_id, { total_hours: total, status: wk.status === 'REJECTED' ? 'DRAFT' : wk.status });
    else await weeks.insert({ emp_id: empId, week_start: w, status: 'DRAFT', total_hours: total }, userId(req));
    return { saved: true, total_hours: total };
});

const submitWeek = handle('ts.submit', async (req) => {
    const b = req.body || {};
    const empId = who(req, b.emp_id);
    const w = weekOf(b.week);
    const wk = await weekRow(empId, w);
    if (!wk || !Number(wk.total_hours)) throw badRequest('Log some hours before submitting.');
    if (wk.status === 'SUBMITTED' || wk.status === 'APPROVED') throw badRequest(`Already ${wk.status.toLowerCase()}.`);
    return weeks.update(wk.week_id, { status: 'SUBMITTED', submitted_at: new Date().toISOString(), comment: null });
});

// ── Approvals ───────────────────────────────────────────────────────────────
const listApprovals = handle('ts.approvals', async (req) => {
    hrOnly(req);
    const st = String(req.query.status || 'SUBMITTED').toUpperCase();
    const ws = st === 'ALL' ? await weeks.list() : await weeks.list({ status: st });
    if (!ws.length) return [];
    const es = await entries.list({ emp_id: [...new Set(ws.map((w) => w.emp_id))] });
    return ws.map((w) => {
        const days = weekDays(w.week_start);
        const mine = es.filter((e) => e.emp_id === w.emp_id && e.work_date >= days[0] && e.work_date <= days[6]);
        const billable = mine.filter((e) => e.billable).reduce((s, e) => s + Number(e.hours), 0);
        const byProject = {};
        mine.forEach((e) => { byProject[e.project_id] = (byProject[e.project_id] || 0) + Number(e.hours); });
        return { ...w, billable_hours: billable, by_project: byProject };
    });
});
const decide = handle('ts.decide', async (req) => {
    hrOnly(req);
    const wk = await weeks.get(req.params.id);
    const d = String(req.body?.decision || '').toUpperCase();
    if (!['APPROVED', 'REJECTED'].includes(d)) throw badRequest('Approve or reject.');
    if (wk.status !== 'SUBMITTED') throw badRequest('Only submitted weeks can be approved or rejected.');
    const comment = String(req.body?.comment || '').trim();
    if (d === 'REJECTED' && comment.length < 5) throw badRequest('Say what needs fixing.');
    return weeks.update(wk.week_id, { status: d, decided_at: new Date().toISOString(), decided_by: String(req.user?.fullName || req.user?.username || 'HR').slice(0, 60), comment: comment || null });
});

const summary = handle('ts.summary', async (req) => {
    hrOnly(req);
    const from = toYmd(req.query.from, 'From'); const to = toYmd(req.query.to, 'To');
    if (!from || !to) throw badRequest('from and to are required.');
    const es = (await entries.list()).filter((e) => e.work_date >= from && e.work_date <= to);
    const total = es.reduce((s, e) => s + Number(e.hours), 0);
    const billable = es.filter((e) => e.billable).reduce((s, e) => s + Number(e.hours), 0);
    const byProject = {}; const byPerson = {};
    es.forEach((e) => {
        byProject[e.project_id] = (byProject[e.project_id] || 0) + Number(e.hours);
        const p = byPerson[e.emp_id] || (byPerson[e.emp_id] = { emp_id: e.emp_id, hours: 0, billable: 0 });
        p.hours += Number(e.hours); if (e.billable) p.billable += Number(e.hours);
    });
    return { from, to, total, billable, by_project: byProject, by_person: Object.values(byPerson).sort((a, b) => b.hours - a.hours) };
});

module.exports = { listProjects, createProject: saveProject(true), updateProject: saveProject(false), getWeek, saveWeek, submitWeek, listApprovals, decide, summary };
