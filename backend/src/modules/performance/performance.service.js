// Performance — goals / OKRs with check-ins, review cycles with self, manager and peer (360°) feedback, final
// ratings, increments and a 9-box view. The tables are repo.js tables.
// actor (from the controller): { isHr, empId, userId, name }
import { repo } from '../../utils/index.js';

const { defineTable, forbidden, badRequest, daysFromToday } = repo;

const COMPETENCIES = [
  { id: 1, name: 'Job knowledge', description: 'Knows the work, rules and systems well' },
  { id: 2, name: 'Quality of work', description: 'Accurate, complete, few rework' },
  { id: 3, name: 'Ownership', description: 'Takes responsibility and follows through' },
  { id: 4, name: 'Teamwork', description: 'Helps others, shares information' },
  { id: 5, name: 'Customer focus', description: 'Understands and serves internal / external customers' },
];
const RATING_LABEL = { 1: 'Needs improvement', 2: 'Below expectations', 3: 'Meets expectations', 4: 'Exceeds expectations', 5: 'Outstanding' };

// ── Tables ──────────────────────────────────────────────────────────────────
const goals = defineTable({
  table: 'hr_goals', pk: 'goal_id', label: 'Goal', orderBy: 'goal_id ASC', indexes: [['emp_id']],
  columns: {
    level: { type: 'str', len: 12, oneOf: ['COMPANY', 'TEAM', 'INDIVIDUAL'], default: 'INDIVIDUAL' },
    emp_id: { type: 'int' },
    team: { type: 'str', len: 100 },
    parent_goal_id: { type: 'int' },
    cycle_id: { type: 'int' },
    title: { type: 'str', len: 200, required: true, label: 'Goal' },
    description: { type: 'str', len: 1000 },
    metric: { type: 'str', len: 10, oneOf: ['PERCENT', 'NUMBER', 'CURRENCY', 'DONE'], default: 'PERCENT' },
    start_value: { type: 'num', default: 0 },
    target_value: { type: 'num', default: 100, label: 'Target' },
    current_value: { type: 'num', default: 0 },
    unit: { type: 'str', len: 20 },
    weight: { type: 'int', min: 0, max: 100, default: 0, label: 'Weight' },
    due_date: { type: 'date', label: 'Due date' },
    status: { type: 'str', len: 10, oneOf: ['ON_TRACK', 'AT_RISK', 'BEHIND', 'DONE', 'DROPPED'], default: 'ON_TRACK' },
  },
  seed: () => {
    const q = daysFromToday(68);
    return [
      { level: 'COMPANY', title: 'Grow air export volume by 20% this year', metric: 'PERCENT', start_value: 0, target_value: 20, current_value: 13, unit: '%', due_date: q, status: 'ON_TRACK' },
      { level: 'COMPANY', title: 'Clear 95% of shipments within 24 hours', metric: 'PERCENT', start_value: 82, target_value: 95, current_value: 89, unit: '%', due_date: q, status: 'AT_RISK' },
      { level: 'TEAM', team: 'Air Export', parent_goal_id: 1, title: 'Sign 6 new forwarding clients', metric: 'NUMBER', start_value: 0, target_value: 6, current_value: 4, due_date: q, status: 'ON_TRACK' },
      { level: 'TEAM', team: 'Customs Clearance', parent_goal_id: 2, title: 'Cut average clearance time to 18 hours', metric: 'NUMBER', start_value: 26, target_value: 18, current_value: 21, unit: 'h', due_date: q, status: 'AT_RISK' },
      { level: 'INDIVIDUAL', emp_id: 3, parent_goal_id: 4, title: 'File 100% of bills of entry error-free', metric: 'PERCENT', start_value: 0, target_value: 100, current_value: 92, unit: '%', weight: 40, due_date: q, status: 'ON_TRACK' },
      { level: 'INDIVIDUAL', emp_id: 3, title: 'Train two juniors on ICEGATE filing', metric: 'NUMBER', start_value: 0, target_value: 2, current_value: 2, weight: 20, due_date: q, status: 'DONE' },
      { level: 'INDIVIDUAL', emp_id: 4, parent_goal_id: 3, title: 'Bring in 3 new air export accounts', metric: 'NUMBER', start_value: 0, target_value: 3, current_value: 1, weight: 50, due_date: q, status: 'BEHIND' },
      { level: 'INDIVIDUAL', emp_id: 2, title: 'Close monthly books by the 5th', metric: 'DONE', start_value: 0, target_value: 1, current_value: 0, weight: 30, due_date: q, status: 'ON_TRACK' },
      { level: 'INDIVIDUAL', emp_id: 6, parent_goal_id: 1, title: 'Win ₹40 lakh of new business', metric: 'CURRENCY', start_value: 0, target_value: 4000000, current_value: 2600000, unit: '₹', weight: 60, due_date: q, status: 'ON_TRACK' },
    ];
  },
});
const checkins = defineTable({
  table: 'hr_goal_checkins', pk: 'checkin_id', label: 'Check-in', orderBy: 'checkin_id DESC', indexes: [['goal_id']],
  columns: {
    goal_id: { type: 'int', required: true },
    value: { type: 'num' },
    status: { type: 'str', len: 10 },
    note: { type: 'str', len: 1000 },
    by_name: { type: 'str', len: 120 },
  },
  seed: () => [
    { goal_id: 5, value: 88, status: 'ON_TRACK', note: 'Two amendments last month, both due to client data.', by_name: 'Rohan Gupta', created_at: new Date(Date.now() - 30 * 864e5).toISOString() },
    { goal_id: 5, value: 92, status: 'ON_TRACK', note: 'No errors in October so far.', by_name: 'Rohan Gupta', created_at: new Date(Date.now() - 3 * 864e5).toISOString() },
    { goal_id: 7, value: 1, status: 'BEHIND', note: 'Two prospects pushed to next quarter.', by_name: 'Neha Iyer', created_at: new Date(Date.now() - 6 * 864e5).toISOString() },
  ],
});
export const cycles = defineTable({
  table: 'hr_review_cycles', pk: 'cycle_id', label: 'Review cycle', orderBy: 'cycle_id DESC',
  columns: {
    name: { type: 'str', len: 120, required: true, label: 'Cycle name' },
    period_start: { type: 'date', required: true, label: 'Period start' },
    period_end: { type: 'date', required: true, label: 'Period end' },
    self_due: { type: 'date', label: 'Self review due' },
    manager_due: { type: 'date', label: 'Manager review due' },
    competencies: { type: 'json' },
    goal_weight: { type: 'int', min: 0, max: 100, default: 50 },
    status: { type: 'str', len: 10, oneOf: ['DRAFT', 'ACTIVE', 'CLOSED'], default: 'ACTIVE' },
  },
  seed: () => [{ name: 'Mid-year review 2026-27', period_start: '2026-04-01', period_end: '2026-09-30', self_due: daysFromToday(4), manager_due: daysFromToday(14), competencies: COMPETENCIES, goal_weight: 50, status: 'ACTIVE' }],
});
export const reviews = defineTable({
  table: 'hr_reviews', pk: 'review_id', label: 'Review', orderBy: 'review_id ASC', indexes: [['cycle_id'], ['emp_id']],
  columns: {
    cycle_id: { type: 'int', required: true },
    emp_id: { type: 'int', required: true },
    manager_emp_id: { type: 'int' },
    status: { type: 'str', len: 12, oneOf: ['NOT_STARTED', 'SELF_DONE', 'MANAGER_DONE', 'FINALISED'], default: 'NOT_STARTED' },
    self_ratings: { type: 'json' },
    self_comment: { type: 'text', len: 4000 },
    self_at: { type: 'datetime' },
    manager_ratings: { type: 'json' },
    manager_comment: { type: 'text', len: 4000 },
    manager_at: { type: 'datetime' },
    final_rating: { type: 'num', min: 1, max: 5 },
    potential: { type: 'int', min: 1, max: 3 },
    increment_pct: { type: 'num', min: 0, max: 100 },
    promotion: { type: 'bit', default: false },
    hr_note: { type: 'text', len: 2000 },
  },
  seed: () => {
    const r = (ids) => Object.fromEntries(ids.map((v, i) => [i + 1, v]));
    const now = new Date().toISOString();
    return [
      { cycle_id: 1, emp_id: 2, manager_emp_id: 1, status: 'FINALISED', self_ratings: r([4, 4, 4, 3, 4]), self_comment: 'Closed books on time every month; automated the GST reconciliation.', self_at: now, manager_ratings: r([4, 5, 4, 4, 4]), manager_comment: 'Very reliable. Should mentor the new accounts executive.', manager_at: now, final_rating: 4.2, potential: 2, increment_pct: 10, promotion: false },
      { cycle_id: 1, emp_id: 3, manager_emp_id: 1, status: 'MANAGER_DONE', self_ratings: r([5, 4, 4, 4, 4]), self_comment: 'Zero penalties this half. Trained two juniors on ICEGATE.', self_at: now, manager_ratings: r([5, 5, 5, 4, 4]), manager_comment: 'Our strongest customs person. Ready for a lead role.', manager_at: now },
      { cycle_id: 1, emp_id: 4, manager_emp_id: 1, status: 'SELF_DONE', self_ratings: r([3, 4, 3, 4, 4]), self_comment: 'New accounts slower than planned; existing clients grew.', self_at: now },
      { cycle_id: 1, emp_id: 5, manager_emp_id: 2, status: 'NOT_STARTED' },
      { cycle_id: 1, emp_id: 6, manager_emp_id: 2, status: 'FINALISED', self_ratings: r([3, 3, 4, 3, 5]), self_at: now, manager_ratings: r([3, 3, 3, 3, 4]), manager_at: now, final_rating: 3.2, potential: 3, increment_pct: 8, promotion: false },
      { cycle_id: 1, emp_id: 7, manager_emp_id: 3, status: 'NOT_STARTED' },
      { cycle_id: 1, emp_id: 8, manager_emp_id: 5, status: 'FINALISED', self_ratings: r([3, 2, 3, 3, 3]), self_at: now, manager_ratings: r([2, 2, 3, 2, 3]), manager_at: now, final_rating: 2.4, potential: 1, increment_pct: 3, promotion: false },
    ];
  },
});
const feedback = defineTable({
  table: 'hr_review_feedback', pk: 'feedback_id', label: 'Feedback request', orderBy: 'feedback_id ASC', indexes: [['review_id']],
  columns: {
    review_id: { type: 'int', required: true },
    reviewer_emp_id: { type: 'int', required: true },
    status: { type: 'str', len: 10, oneOf: ['REQUESTED', 'SUBMITTED', 'DECLINED'], default: 'REQUESTED' },
    ratings: { type: 'json' },
    strengths: { type: 'str', len: 2000 },
    improve: { type: 'str', len: 2000 },
    submitted_at: { type: 'datetime' },
  },
  seed: () => [
    { review_id: 2, reviewer_emp_id: 6, status: 'SUBMITTED', ratings: { 1: 5, 2: 4, 3: 5, 4: 5, 5: 4 }, strengths: 'Always explains the why behind a rule.', improve: 'Could delegate more during peak season.', submitted_at: new Date().toISOString() },
    { review_id: 2, reviewer_emp_id: 7, status: 'SUBMITTED', ratings: { 1: 5, 2: 5, 3: 4, 4: 5, 5: 4 }, strengths: 'Patient trainer.', improve: 'Share checklists in writing.', submitted_at: new Date().toISOString() },
    { review_id: 3, reviewer_emp_id: 2, status: 'REQUESTED' },
  ],
});

// ── Helpers ─────────────────────────────────────────────────────────────────
/** Average of the 1–5 ratings of an object, one decimal (null when there are none). */
function avg(o) {
  const v = Object.values(o || {}).map(Number).filter((x) => x >= 1 && x <= 5);
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null;
}

/** Progress 0–100 from start → target (works for "lower is better" too). */
function progressOf(g) {
  if (g.metric === 'DONE') return Number(g.current_value) >= 1 ? 100 : 0;
  const s = Number(g.start_value || 0);
  const t = Number(g.target_value);
  const c = Number(g.current_value || 0);
  if (t === s) return c === t ? 100 : 0;
  return Math.max(0, Math.min(100, Math.round(((c - s) / (t - s)) * 100)));
}
const withProgress = (g) => ({ ...g, progress: progressOf(g) });

/** Weighted progress of a person's goals (plain average when no weights are set). */
const goalScore = (gs, wsum) => Math.round(wsum
  ? gs.reduce((s, g) => s + g.progress * Number(g.weight || 0), 0) / wsum
  : gs.reduce((s, g) => s + g.progress, 0) / gs.length);

function cleanRatings(raw, comps) {
  const ids = (comps || COMPETENCIES).map((c) => c.id);
  const out = {};
  for (const id of ids) {
    const v = Number(raw?.[id] ?? raw?.[String(id)]);
    if (!Number.isInteger(v) || v < 1 || v > 5) throw badRequest('Rate every competency from 1 to 5.');
    out[id] = v;
  }
  return out;
}

const canEditGoal = (actor, g) => actor.isHr || (g.level === 'INDIVIDUAL' && g.emp_id === actor.empId);

// Goal weights of one person must not pass 100
async function checkWeights(empId, weight, exceptId) {
  if (!empId || !weight) return;
  const own = (await goals.list({ emp_id: empId, level: 'INDIVIDUAL' })).filter((g) => g.goal_id !== Number(exceptId) && g.status !== 'DROPPED');
  const total = own.reduce((s, g) => s + Number(g.weight || 0), 0) + Number(weight);
  if (total > 100) throw badRequest(`Goal weights for this person would add up to ${total}%. Keep the total at 100% or less.`);
}

/** A review with its cycle, competencies, goals, peer feedback and the suggested final rating. */
async function reviewFull(r) {
  const c = await cycles.get(r.cycle_id);
  const comps = c.competencies || COMPETENCIES;
  const fb = await feedback.list({ review_id: r.review_id });
  const gs = (await goals.list({ emp_id: r.emp_id, level: 'INDIVIDUAL' })).filter((g) => g.status !== 'DROPPED').map(withProgress);
  const wsum = gs.reduce((s, g) => s + Number(g.weight || 0), 0);
  const goal_score = gs.length ? goalScore(gs, wsum) : null;
  const peerSubmitted = fb.filter((f) => f.status === 'SUBMITTED');
  const peer_avg = peerSubmitted.length ? Math.round((peerSubmitted.reduce((s, f) => s + (avg(f.ratings) || 0), 0) / peerSubmitted.length) * 10) / 10 : null;
  // Suggested final rating: competencies (manager, else self) blended with goal score (0–100 → 1–5)
  const compScore = avg(r.manager_ratings) ?? avg(r.self_ratings);
  const goalAs5 = goal_score == null ? null : 1 + (goal_score / 100) * 4;
  const gw = (c.goal_weight ?? 50) / 100;
  const suggested = compScore == null ? null : Math.round(((goalAs5 == null ? compScore : compScore * (1 - gw) + goalAs5 * gw)) * 10) / 10;
  return {
    ...r, cycle: { cycle_id: c.cycle_id, name: c.name, status: c.status, goal_weight: c.goal_weight }, competencies: comps,
    self_avg: avg(r.self_ratings), manager_avg: avg(r.manager_ratings), peer_avg, goals: gs, goal_score, suggested_rating: suggested,
    feedback: fb, rating_labels: RATING_LABEL,
  };
}

/** The review, if this person may see it (as: 'self' = the employee, 'manager' = the manager or HR). */
async function reviewFor(id, actor, as) {
  const r = await reviews.get(id);
  const me = actor.empId;
  if (as === 'self' && r.emp_id !== me) throw forbidden('Only the employee can write their self review.');
  if (as === 'manager' && !actor.isHr && r.manager_emp_id !== me) throw forbidden('Only the reporting manager or HR can write the manager review.');
  if (!as && !actor.isHr && r.emp_id !== me && r.manager_emp_id !== me) throw forbidden();
  return r;
}

/** The cycle of a review, which must still be open for writing. */
async function activeCycleOf(r) {
  const c = await cycles.get(r.cycle_id);
  if (c.status !== 'ACTIVE') throw badRequest('This review cycle is closed.');
  return c;
}

// ── Goals ───────────────────────────────────────────────────────────────────
/** HR: all goals; others: their own + company / team goals. */
export async function listGoals({ level, empId }, actor) {
  const where = {};
  if (level) where.level = String(level).toUpperCase();
  if (empId) where.emp_id = Number(empId);
  let list = await goals.list(where);
  if (!actor.isHr) list = list.filter((g) => g.level !== 'INDIVIDUAL' || g.emp_id === actor.empId);
  return list.map(withProgress);
}

/** HR, or an employee for themself (individual goals only). */
export async function createGoal(body, actor) {
  const b = { ...body };
  const level = String(b.level || 'INDIVIDUAL').toUpperCase();
  if (!actor.isHr) {
    if (level !== 'INDIVIDUAL') throw forbidden('Only HR can add company or team goals.');
    b.emp_id = actor.empId;
  }
  if (level === 'INDIVIDUAL' && !b.emp_id) throw badRequest('Choose whose goal this is.');
  if (level === 'TEAM' && !String(b.team || '').trim()) throw badRequest('Name the team.');
  if (b.metric !== 'DONE' && (b.target_value === undefined || b.target_value === '' || Number(b.target_value) === Number(b.start_value || 0))) {
    throw badRequest('Target must be different from the starting value.');
  }
  if (b.parent_goal_id) await goals.get(b.parent_goal_id);
  if (level === 'INDIVIDUAL') await checkWeights(Number(b.emp_id), Number(b.weight || 0));
  const g = await goals.insert({
    level, emp_id: level === 'INDIVIDUAL' ? b.emp_id : null, team: level === 'TEAM' ? b.team : null, parent_goal_id: b.parent_goal_id || null,
    cycle_id: b.cycle_id || null, title: b.title, description: b.description || null, metric: b.metric || 'PERCENT',
    start_value: b.metric === 'DONE' ? 0 : (b.start_value ?? 0), target_value: b.metric === 'DONE' ? 1 : b.target_value,
    current_value: b.metric === 'DONE' ? 0 : (b.current_value ?? b.start_value ?? 0), unit: b.unit || null,
    weight: level === 'INDIVIDUAL' ? (b.weight || 0) : 0, due_date: b.due_date || null, status: 'ON_TRACK',
  }, actor.userId);
  return withProgress(g);
}

export async function updateGoal(id, b, actor) {
  const g = await goals.get(id);
  if (!canEditGoal(actor, g)) throw forbidden('You can only edit your own goals.');
  const patch = {};
  ['title', 'description', 'start_value', 'target_value', 'current_value', 'unit', 'due_date', 'status', 'parent_goal_id', 'team']
    .forEach((k) => { if (b[k] !== undefined) patch[k] = b[k]; });
  if (b.status) patch.status = String(b.status).toUpperCase();
  if (b.weight !== undefined) {
    await checkWeights(g.emp_id, Number(b.weight || 0), g.goal_id);
    patch.weight = b.weight;
  }
  if (patch.parent_goal_id && Number(patch.parent_goal_id) === g.goal_id) throw badRequest('A goal cannot be its own parent.');
  return withProgress(await goals.update(g.goal_id, patch));
}

/** Its child goals lose the link; its check-ins go with it. */
export async function deleteGoal(id, actor) {
  const g = await goals.get(id);
  if (!canEditGoal(actor, g)) throw forbidden('You can only delete your own goals.');
  const children = await goals.list({ parent_goal_id: g.goal_id });
  for (const c of children) await goals.update(c.goal_id, { parent_goal_id: null });
  await checkins.remove({ goal_id: g.goal_id });
  await goals.remove(g.goal_id);
  return { deleted: true, unlinked: children.length };
}

/** A progress update { value, note, status }; the goal takes the new value and status. */
export async function addCheckin(id, b, actor) {
  const g = await goals.get(id);
  if (!canEditGoal(actor, g) && !(g.level !== 'INDIVIDUAL' && actor.isHr)) throw forbidden('You can only update your own goals.');
  const value = g.metric === 'DONE' ? (b.value ? 1 : 0) : Number(b.value);
  if (!Number.isFinite(value)) throw badRequest('Enter the current value.');
  const status = b.status ? String(b.status).toUpperCase() : (g.metric === 'DONE' && value === 1 ? 'DONE' : g.status);
  await checkins.insert({ goal_id: g.goal_id, value, status, note: b.note || null, by_name: actor.name }, actor.userId);
  return withProgress(await goals.update(g.goal_id, { current_value: value, status }));
}

export async function listCheckins(id) {
  await goals.get(id);
  return checkins.list({ goal_id: Number(id) });
}

// ── Cycles ──────────────────────────────────────────────────────────────────
/** Cycles with the number of reviews in each status. */
export async function listCycles() {
  const cs = await cycles.list();
  if (!cs.length) return [];
  const rs = await reviews.list({ cycle_id: cs.map((c) => c.cycle_id) });
  return cs.map((c) => {
    const mine = rs.filter((r) => r.cycle_id === c.cycle_id);
    const n = (s) => mine.filter((r) => r.status === s).length;
    return { ...c, total: mine.length, not_started: n('NOT_STARTED'), self_done: n('SELF_DONE'), manager_done: n('MANAGER_DONE'), finalised: n('FINALISED') };
  });
}

/** A new cycle with one review per chosen employee: { name, period_start, period_end, self_due, manager_due, competencies, employees }. */
export async function createCycle(b, userId) {
  if (b.period_start && b.period_end && b.period_end < b.period_start) throw badRequest('Period end is before period start.');
  if (b.self_due && b.manager_due && b.manager_due < b.self_due) throw badRequest('Manager reviews should be due after self reviews.');
  const people = (Array.isArray(b.employees) ? b.employees : []).filter((e) => Number(e?.emp_id) > 0);
  if (!people.length) throw badRequest('Choose at least one employee.');
  const comps = Array.isArray(b.competencies) && b.competencies.length
    ? b.competencies.map((c, i) => ({ id: i + 1, name: String(c.name || '').trim().slice(0, 80), description: String(c.description || '').trim().slice(0, 200) })).filter((c) => c.name)
    : COMPETENCIES;
  if (!comps.length) throw badRequest('Add at least one competency.');
  const c = await cycles.insert({
    name: b.name, period_start: b.period_start, period_end: b.period_end, self_due: b.self_due || null, manager_due: b.manager_due || null,
    competencies: comps, goal_weight: b.goal_weight ?? 50, status: 'ACTIVE',
  }, userId);
  for (const p of people) {
    await reviews.insert({ cycle_id: c.cycle_id, emp_id: Number(p.emp_id), manager_emp_id: Number(p.manager_emp_id) || null, status: 'NOT_STARTED' }, userId);
  }
  return { ...c, total: people.length };
}

export function updateCycle(id, b) {
  const patch = {};
  ['name', 'self_due', 'manager_due', 'goal_weight'].forEach((k) => { if (b[k] !== undefined) patch[k] = b[k]; });
  if (b.status) patch.status = String(b.status).toUpperCase();
  return cycles.update(id, patch);
}

/** Only while nothing has been submitted. */
export async function deleteCycle(id) {
  const c = await cycles.get(id);
  const rs = await reviews.list({ cycle_id: c.cycle_id });
  if (rs.some((r) => r.status !== 'NOT_STARTED')) throw badRequest('Reviews in this cycle have already started. Close the cycle instead of deleting it.');
  for (const r of rs) await feedback.remove({ review_id: r.review_id });
  await reviews.remove({ cycle_id: c.cycle_id });
  await cycles.remove(c.cycle_id);
  return { deleted: true };
}

/** One row per employee of the cycle (for the HR table and the 9-box). */
export async function cycleReviews(id) {
  const c = await cycles.get(id);
  const rs = await reviews.list({ cycle_id: c.cycle_id });
  const fb = rs.length ? await feedback.list({ review_id: rs.map((r) => r.review_id) }) : [];
  const gs = await goals.list({ level: 'INDIVIDUAL' });
  return rs.map((r) => {
    const mineG = gs.filter((g) => g.emp_id === r.emp_id && g.status !== 'DROPPED').map(withProgress);
    const w = mineG.reduce((s, g) => s + Number(g.weight || 0), 0);
    const gscore = mineG.length ? goalScore(mineG, w) : null;
    const f = fb.filter((x) => x.review_id === r.review_id);
    return {
      review_id: r.review_id, emp_id: r.emp_id, manager_emp_id: r.manager_emp_id, status: r.status,
      self_avg: avg(r.self_ratings), manager_avg: avg(r.manager_ratings), final_rating: r.final_rating, potential: r.potential,
      increment_pct: r.increment_pct, promotion: r.promotion, goal_score: gscore, peers_asked: f.length, peers_done: f.filter((x) => x.status === 'SUBMITTED').length,
    };
  });
}

// ── Reviews ─────────────────────────────────────────────────────────────────
export async function getReview(id, actor) {
  const r = await reviewFor(id, actor);
  const full = await reviewFull(r);
  // The employee sees peer feedback only as an average, never who said what
  if (!actor.isHr && r.manager_emp_id !== actor.empId) full.feedback = full.feedback.map((f) => ({ status: f.status, strengths: f.strengths, improve: f.improve }));
  return full;
}

/** The employee: { ratings, comment }. */
export async function saveSelf(id, b, actor) {
  const r = await reviewFor(id, actor, 'self');
  const c = await activeCycleOf(r);
  if (r.status === 'FINALISED') throw badRequest('This review is already finalised.');
  const ratings = cleanRatings(b?.ratings, c.competencies);
  const out = await reviews.update(r.review_id, {
    self_ratings: ratings, self_comment: b?.comment || null, self_at: new Date().toISOString(), status: r.status === 'NOT_STARTED' ? 'SELF_DONE' : r.status,
  });
  return reviewFull(out);
}

/** The manager or HR: { ratings, comment }. */
export async function saveManager(id, b, actor) {
  const r = await reviewFor(id, actor, 'manager');
  const c = await activeCycleOf(r);
  if (r.status === 'FINALISED') throw badRequest('This review is already finalised.');
  const ratings = cleanRatings(b?.ratings, c.competencies);
  const comment = String(b?.comment || '').trim();
  if (comment.length < 10) throw badRequest('Add a short comment for the employee (at least 10 characters).');
  const out = await reviews.update(r.review_id, { manager_ratings: ratings, manager_comment: comment, manager_at: new Date().toISOString(), status: 'MANAGER_DONE' });
  return reviewFull(out);
}

/** HR or the manager: ask colleagues { emp_ids } for feedback (at most 8 per review). */
export async function askPeers(id, rawIds, actor) {
  const r = await reviewFor(id, actor, 'manager');
  const ids = [...new Set((Array.isArray(rawIds) ? rawIds : []).map(Number).filter((n) => n > 0))];
  if (!ids.length) throw badRequest('Choose at least one colleague.');
  if (ids.includes(r.emp_id)) throw badRequest('The employee cannot review themself here — that is the self review.');
  const have = await feedback.list({ review_id: r.review_id });
  if (have.length + ids.filter((i) => !have.some((h) => h.reviewer_emp_id === i)).length > 8) throw badRequest('Ask at most 8 colleagues per review.');
  for (const empId of ids) {
    if (!have.some((h) => h.reviewer_emp_id === empId)) await feedback.insert({ review_id: r.review_id, reviewer_emp_id: empId, status: 'REQUESTED' }, actor.userId);
  }
  return reviewFull(await reviews.get(r.review_id));
}

/** The colleague who was asked: { ratings, strengths, improve }. */
export async function saveFeedback(feedbackId, b, actor) {
  const f = await feedback.get(feedbackId);
  if (f.reviewer_emp_id !== actor.empId) throw forbidden('Only the colleague who was asked can answer.');
  const r = await reviews.get(f.review_id);
  const c = await activeCycleOf(r);
  const ratings = cleanRatings(b?.ratings, c.competencies);
  return feedback.update(f.feedback_id, {
    ratings, strengths: b?.strengths || null, improve: b?.improve || null, status: 'SUBMITTED', submitted_at: new Date().toISOString(),
  });
}

/** HR: { final_rating, potential, increment_pct, promotion, hr_note, force }. */
export async function finalise(id, b) {
  const r = await reviews.get(id);
  const fr = Number(b.final_rating);
  if (!(fr >= 1 && fr <= 5)) throw badRequest('Final rating must be between 1 and 5.');
  const pot = Number(b.potential);
  if (![1, 2, 3].includes(pot)) throw badRequest('Choose the potential: low, medium or high.');
  const inc = b.increment_pct === '' || b.increment_pct == null ? null : Number(b.increment_pct);
  if (inc != null && !(inc >= 0 && inc <= 100)) throw badRequest('Increment must be between 0 and 100%.');
  if (r.status === 'NOT_STARTED' && !b.force) throw badRequest('Neither the employee nor the manager has reviewed yet.');
  const out = await reviews.update(r.review_id, {
    final_rating: Math.round(fr * 10) / 10, potential: pot, increment_pct: inc, promotion: !!b.promotion, hr_note: b.hr_note || null, status: 'FINALISED',
  });
  return reviewFull(out);
}

/** HR: back to the last step that was done. */
export async function reopen(id) {
  const r = await reviews.get(id);
  const status = r.manager_ratings ? 'MANAGER_DONE' : r.self_ratings ? 'SELF_DONE' : 'NOT_STARTED';
  return reviewFull(await reviews.update(r.review_id, { status }));
}

/** My reviews, the reviews I have to write as manager and my open feedback requests (employee portal). */
export async function mine(empId) {
  if (!empId) return { reviews: [], to_review: [], feedback_requests: [] };
  const [own, team, fb] = await Promise.all([
    reviews.list({ emp_id: empId }), reviews.list({ manager_emp_id: empId }), feedback.list({ reviewer_emp_id: empId, status: 'REQUESTED' }),
  ]);
  return { reviews: own, to_review: team.filter((r) => r.status !== 'FINALISED'), feedback_requests: fb };
}
