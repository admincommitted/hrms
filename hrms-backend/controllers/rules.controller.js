/**
 * Workflow rules — "when X happens, do Y", checked once a day (and on demand).
 * Mounted at /api/hr/rules (HR only).
 *
 *   GET    /meta              triggers and actions the UI can offer
 *   GET    /                  rules with last run
 *   POST   /                  create        PUT /:id  edit / on-off        DELETE /:id
 *   POST   /:id/preview       who would match today (nothing is changed)
 *   POST   /:id/run           run now
 *   GET    /log               recent runs
 *   GET    /alerts            alerts for HR (from NOTIFY actions)   PATCH /alerts/:id {is_read}   POST /alerts/read-all
 *
 * Triggers look at today's date: birthdays, work anniversaries, joiners in N days,
 * probation ending in N days, overdue training, missing timesheets, reviews due.
 * The same person is never actioned twice by the same rule for the same occasion.
 */
'use strict';

const { query, DEMO_MODE } = require('../config/db');
const repo = require('../utils/repo');
const { defineTable, handle, hrOnly, badRequest, userId, toYmd, daysFromToday } = repo;
// Load the modules whose tables the rules read and write
require('./journeys.controller'); require('./engage.controller'); require('./learning.controller');
require('./timesheets.controller'); require('./performance.controller');

const TRIGGERS = {
    BIRTHDAY:          { label: 'Birthday today', needsDays: false },
    ANNIVERSARY:       { label: 'Work anniversary today', needsDays: false },
    JOINING_SOON:      { label: 'Joins in N days', needsDays: true },
    PROBATION_ENDING:  { label: 'Probation ends in N days', needsDays: true },
    TRAINING_OVERDUE:  { label: 'Training overdue', needsDays: false },
    TIMESHEET_MISSING: { label: "Last week's timesheet not submitted", needsDays: false },
    REVIEW_DUE:        { label: 'Self review due in N days and not done', needsDays: true },
};
const ACTIONS = {
    NOTIFY_HR:        { label: 'Alert HR' },
    POST_FEED:        { label: 'Post on the Engage feed' },
    START_ONBOARDING: { label: 'Start onboarding checklist' },
    ASSIGN_COURSE:    { label: 'Assign a course' },
};

const rules = defineTable({
    table: 'hr_rules', liveSeed: true, liveSeedPatch: { is_active: false },   // live: starter rules arrive switched off
    pk: 'rule_id', label: 'Rule', orderBy: 'rule_id ASC',
    columns: {
        name: { type: 'str', len: 120, required: true, label: 'Rule name' },
        trigger_type: { type: 'str', len: 20, required: true, oneOf: Object.keys(TRIGGERS), label: 'When' },
        days: { type: 'int', min: 0, max: 365 },
        department: { type: 'str', len: 100 },
        actions: { type: 'json', required: true },
        is_active: { type: 'bit', default: true },
        last_run_at: { type: 'datetime' },
        last_matched: { type: 'int' },
    },
    seed: () => [
        { name: 'Birthday wishes on the feed', trigger_type: 'BIRTHDAY', actions: [{ type: 'POST_FEED', text: 'Happy birthday, {name}! 🎂 Have a wonderful year ahead.' }], is_active: true },
        { name: 'Work anniversary shout-out', trigger_type: 'ANNIVERSARY', actions: [{ type: 'POST_FEED', text: 'Congratulations {name} on completing {years} year(s) with us! 🎉' }], is_active: true },
        { name: 'Prepare for new joiners', trigger_type: 'JOINING_SOON', days: 7, actions: [{ type: 'START_ONBOARDING', template_id: 1 }, { type: 'NOTIFY_HR', text: '{name} joins on {date} — onboarding checklist started.' }], is_active: true },
        { name: 'Probation review reminder', trigger_type: 'PROBATION_ENDING', days: 15, actions: [{ type: 'NOTIFY_HR', text: "{name}'s probation ends on {date}. Get the manager's confirmation review." }], is_active: true },
        { name: 'Chase overdue training', trigger_type: 'TRAINING_OVERDUE', actions: [{ type: 'NOTIFY_HR', text: '{name} has overdue training: {detail}.' }], is_active: true },
        { name: 'Timesheet reminder', trigger_type: 'TIMESHEET_MISSING', actions: [{ type: 'NOTIFY_HR', text: "{name} hasn't submitted last week's timesheet." }], is_active: false },
    ],
});
const done = defineTable({   // what each rule already did, so it never repeats
    table: 'hr_rule_done', pk: 'done_id', label: 'Rule action', indexes: [['rule_id']],
    columns: { rule_id: { type: 'int', required: true }, emp_id: { type: 'int', required: true }, occasion: { type: 'str', len: 40, required: true } },
});
const log = defineTable({
    table: 'hr_rule_log', pk: 'log_id', label: 'Rule run', orderBy: 'log_id DESC',
    columns: { rule_id: { type: 'int', required: true }, rule_name: { type: 'str', len: 120 }, matched: { type: 'int', default: 0 }, actioned: { type: 'int', default: 0 }, details: { type: 'json' }, manual: { type: 'bit', default: false } },
});
const alerts = defineTable({
    table: 'hr_alerts', pk: 'alert_id', label: 'Alert', orderBy: 'alert_id DESC',
    columns: { title: { type: 'str', len: 200, required: true }, body: { type: 'str', len: 1000 }, emp_id: { type: 'int' }, rule_id: { type: 'int' }, link_tab: { type: 'str', len: 30 }, is_read: { type: 'bit', default: false } },
    seed: () => [{ title: 'Probation review reminder', body: "Ananya Reddy's probation ends in 12 days. Get the manager's confirmation review.", emp_id: 6, rule_id: 4, link_tab: 'employees', is_read: false }],
});

// ── Data ────────────────────────────────────────────────────────────────────
const ymdOf = (v) => {
    if (!v) return null;
    if (v instanceof Date) return isNaN(v) ? null : toYmd(v);
    return /^\d{4}-\d{2}-\d{2}/.test(String(v)) ? toYmd(new Date(v)) : null;
};
async function employees() {
    const r = await query(`SELECT e.emp_id, e.full_name, e.dob, e.doj, e.probation_end, e.emp_status, d.dept_name
                           FROM emp_master e LEFT JOIN mst_departments d ON d.dept_id = e.dept_id`);
    return r.recordset
        .filter((e) => !/^(I|X|R|INACTIVE|RESIGNED|TERMINATED)$/i.test(String(e.emp_status || '')))
        .map((e) => ({ emp_id: e.emp_id, name: e.full_name || `Employee #${e.emp_id}`, dob: ymdOf(e.dob), doj: ymdOf(e.doj), probation_end: ymdOf(e.probation_end), dept: e.dept_name || null }));
}
const mmdd = (ymd) => ymd ? ymd.slice(5) : null;
const fmt = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };

/** People matching a rule today: [{ emp_id, name, occasion, vars }] */
async function matchesFor(rule) {
    const today = toYmd(new Date());
    const year = today.slice(0, 4);
    const inN = daysFromToday(rule.days || 0);
    let people = await employees();
    if (rule.department) people = people.filter((p) => (p.dept || '').toLowerCase() === rule.department.toLowerCase());
    const byId = new Map(people.map((p) => [p.emp_id, p]));
    const out = [];
    switch (rule.trigger_type) {
        case 'BIRTHDAY':
            people.filter((p) => mmdd(p.dob) === mmdd(today)).forEach((p) => out.push({ ...p, occasion: `bday-${year}`, vars: {} }));
            break;
        case 'ANNIVERSARY':
            people.filter((p) => p.doj && mmdd(p.doj) === mmdd(today) && p.doj.slice(0, 4) < year)
                .forEach((p) => out.push({ ...p, occasion: `anniv-${year}`, vars: { years: Number(year) - Number(p.doj.slice(0, 4)) } }));
            break;
        case 'JOINING_SOON':
            people.filter((p) => p.doj && p.doj > today && p.doj <= inN).forEach((p) => out.push({ ...p, occasion: `join-${p.doj}`, vars: { date: fmt(p.doj) } }));
            break;
        case 'PROBATION_ENDING':
            people.filter((p) => p.probation_end && p.probation_end >= today && p.probation_end <= inN).forEach((p) => out.push({ ...p, occasion: `prob-${p.probation_end}`, vars: { date: fmt(p.probation_end) } }));
            break;
        case 'TRAINING_OVERDUE': {
            const as = (await repo.table('hr_course_assignments').list()).filter((a) => a.status !== 'COMPLETED' && a.due_date && a.due_date < today);
            const cs = await repo.table('hr_courses').list();
            const grouped = {};
            as.forEach((a) => { (grouped[a.emp_id] = grouped[a.emp_id] || []).push(cs.find((c) => c.course_id === a.course_id)?.title || 'a course'); });
            Object.entries(grouped).forEach(([id, titles]) => { const p = byId.get(Number(id)); if (p) out.push({ ...p, occasion: `train-${today}`, vars: { detail: titles.join(', ') } }); });
            break;
        }
        case 'TIMESHEET_MISSING': {
            const lm = new Date(); lm.setHours(0, 0, 0, 0); lm.setDate(lm.getDate() - ((lm.getDay() + 6) % 7) - 7);
            const last = toYmd(lm);
            const ws = await repo.table('hr_timesheet_weeks').list({ week_start: last });
            const ok = new Set(ws.filter((w) => w.status === 'SUBMITTED' || w.status === 'APPROVED').map((w) => w.emp_id));
            people.filter((p) => !ok.has(p.emp_id)).forEach((p) => out.push({ ...p, occasion: `ts-${last}`, vars: { date: fmt(last) } }));
            break;
        }
        case 'REVIEW_DUE': {
            const cyc = (await repo.table('hr_review_cycles').list({ status: 'ACTIVE' })).filter((c) => c.self_due && c.self_due >= today && c.self_due <= inN);
            for (const c of cyc) {
                const rs = await repo.table('hr_reviews').list({ cycle_id: c.cycle_id, status: 'NOT_STARTED' });
                rs.forEach((r) => { const p = byId.get(r.emp_id); if (p) out.push({ ...p, occasion: `review-${c.cycle_id}`, vars: { date: fmt(c.self_due), detail: c.name } }); });
            }
            break;
        }
        default: break;
    }
    return out;
}

const fill = (text, p) => String(text || '').replace(/\{(\w+)\}/g, (_, k) => (k === 'name' ? p.name : p.vars?.[k] ?? `{${k}}`));

async function runRule(rule, { dryRun = false, manual = false, uid = null } = {}) {
    const matches = await matchesFor(rule);
    const already = await done.list({ rule_id: rule.rule_id });
    const fresh = matches.filter((m) => !already.some((d) => d.emp_id === m.emp_id && d.occasion === m.occasion));
    if (dryRun) return { matched: matches.length, would_action: fresh.length, people: matches.map((m) => ({ emp_id: m.emp_id, name: m.name, done_before: !fresh.includes(m), detail: fill('{date}{detail}', m).replace(/\{\w+\}/g, '') })) };
    const details = [];
    for (const p of fresh) {
        const did = [];
        for (const a of rule.actions || []) {
            try {
                if (a.type === 'NOTIFY_HR') {
                    await alerts.insert({ title: rule.name, body: fill(a.text || '{name}', p), emp_id: p.emp_id, rule_id: rule.rule_id, link_tab: 'employees', is_read: false }, uid);
                    did.push('alert');
                } else if (a.type === 'POST_FEED') {
                    await repo.table('hr_posts').insert({ kind: 'POST', body: fill(a.text || 'Congratulations {name}!', p), author_name: 'HR Team', author_user_id: null, author_emp_id: null }, uid);
                    did.push('feed post');
                } else if (a.type === 'START_ONBOARDING') {
                    const journeys = repo.table('hr_journeys');
                    const open = await journeys.list({ emp_id: p.emp_id, kind: 'ONBOARDING', status: 'ACTIVE' });
                    if (open.length) { did.push('onboarding already running'); continue; }
                    const tpl = (await repo.table('hr_checklist_templates').list({ kind: 'ONBOARDING' })).find((t) => t.template_id === Number(a.template_id)) || (await repo.table('hr_checklist_templates').list({ kind: 'ONBOARDING', is_active: true }))[0];
                    if (!tpl) { did.push('no onboarding template'); continue; }
                    const j = await journeys.insert({ emp_id: p.emp_id, kind: 'ONBOARDING', template_id: tpl.template_id, start_date: p.doj || toYmd(new Date()), status: 'ACTIVE' }, uid);
                    const [y, m, d] = (p.doj || toYmd(new Date())).split('-').map(Number);
                    for (const t of tpl.tasks || []) await repo.table('hr_journey_tasks').insert({ journey_id: j.journey_id, title: t.title, category: t.category, owner_role: t.owner, due_date: toYmd(new Date(y, m - 1, d + (Number(t.days) || 0))), done: false }, uid);
                    did.push('onboarding started');
                } else if (a.type === 'ASSIGN_COURSE') {
                    const as = repo.table('hr_course_assignments');
                    const open = (await as.list({ course_id: Number(a.course_id), emp_id: p.emp_id })).some((x) => x.status !== 'COMPLETED');
                    if (!open) await as.insert({ course_id: Number(a.course_id), emp_id: p.emp_id, due_date: daysFromToday(Number(a.due_in_days) || 30), status: 'ASSIGNED', progress: 0 }, uid);
                    did.push(open ? 'course already assigned' : 'course assigned');
                }
            } catch (e) { did.push(`failed: ${e.message}`); }
        }
        await done.insert({ rule_id: rule.rule_id, emp_id: p.emp_id, occasion: p.occasion }, uid);
        details.push({ emp_id: p.emp_id, name: p.name, did });
    }
    await rules.update(rule.rule_id, { last_run_at: new Date().toISOString(), last_matched: matches.length });
    if (details.length || manual) await log.insert({ rule_id: rule.rule_id, rule_name: rule.name, matched: matches.length, actioned: details.length, details, manual }, uid);
    return { matched: matches.length, actioned: details.length, details };
}

function cleanActions(list) {
    if (!Array.isArray(list) || !list.length) throw badRequest('Add at least one action.');
    return list.map((a, i) => {
        if (!ACTIONS[a?.type]) throw badRequest(`Action ${i + 1}: choose what to do.`);
        const out = { type: a.type };
        if (a.type === 'NOTIFY_HR' || a.type === 'POST_FEED') {
            const t = String(a.text || '').trim();
            if (!t) throw badRequest(`Action ${i + 1}: write the message.`);
            if (t.length > 500) throw badRequest(`Action ${i + 1}: message is too long.`);
            out.text = t;
        }
        if (a.type === 'START_ONBOARDING') out.template_id = Number(a.template_id) || null;
        if (a.type === 'ASSIGN_COURSE') { if (!Number(a.course_id)) throw badRequest(`Action ${i + 1}: choose the course.`); out.course_id = Number(a.course_id); out.due_in_days = Number(a.due_in_days) || 30; }
        return out;
    });
}

// ── Handlers ────────────────────────────────────────────────────────────────
const meta = handle('rules.meta', async (req) => { hrOnly(req); return { triggers: TRIGGERS, actions: ACTIONS }; });
const list = handle('rules.list', async (req) => { hrOnly(req); return rules.list(); });
const create = handle('rules.create', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    if (TRIGGERS[b.trigger_type]?.needsDays && !(Number(b.days) > 0)) throw badRequest('Say how many days ahead.');
    res.status(201);
    return rules.insert({ name: b.name, trigger_type: b.trigger_type, days: b.days || null, department: b.department || null, actions: cleanActions(b.actions), is_active: b.is_active !== false }, userId(req));
});
const update = handle('rules.update', async (req) => {
    hrOnly(req);
    const b = req.body || {};
    const patch = {};
    ['name', 'trigger_type', 'days', 'department', 'is_active'].forEach((k) => { if (b[k] !== undefined) patch[k] = b[k] === '' ? null : b[k]; });
    if (b.actions !== undefined) patch.actions = cleanActions(b.actions);
    return rules.update(req.params.id, patch);
});
const remove = handle('rules.remove', async (req) => { hrOnly(req); const r = await rules.get(req.params.id); await done.remove({ rule_id: r.rule_id }); await rules.remove(r.rule_id); return { deleted: true }; });
const preview = handle('rules.preview', async (req) => { hrOnly(req); return runRule(await rules.get(req.params.id), { dryRun: true }); });
const runNow = handle('rules.run', async (req) => { hrOnly(req); return runRule(await rules.get(req.params.id), { manual: true, uid: userId(req) }); });
const getLog = handle('rules.log', async (req) => { hrOnly(req); return (await log.list()).slice(0, 50); });
const listAlerts = handle('rules.alerts', async (req) => { hrOnly(req); return (await alerts.list()).slice(0, 100); });
const readAlert = handle('rules.readAlert', async (req) => { hrOnly(req); return alerts.update(req.params.id, { is_read: req.body?.is_read !== false }); });
const readAll = handle('rules.readAll', async (req) => { hrOnly(req); for (const a of await alerts.list({ is_read: false })) await alerts.update(a.alert_id, { is_read: true }); return { ok: true }; });

// ── Daily scheduler: once a day after 9 am, every active rule ───────────────
let lastDay = null;
async function tick() {
    const now = new Date();
    const day = toYmd(now);
    if (now.getHours() < 9 || lastDay === day) return;
    lastDay = day;
    try {
        for (const r of await rules.list({ is_active: true })) {
            if (r.last_run_at && toYmd(new Date(r.last_run_at)) === day) continue;
            const out = await runRule(r);
            if (out.actioned) console.log(`[rules] ${r.name}: ${out.actioned} actioned`);
        }
    } catch (e) { lastDay = null; console.warn('[rules] daily run failed:', e.message); }
}
if (process.env.NODE_ENV !== 'test') { setTimeout(tick, 15e3).unref?.(); setInterval(tick, 30 * 60e3).unref?.(); }

module.exports = { meta, list, create, update, remove, preview, runNow, getLog, listAlerts, readAlert, readAll, _DEMO: DEMO_MODE };
