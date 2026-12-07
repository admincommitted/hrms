/**
 * Pulse surveys, polls and eNPS — /api/hr/surveys
 *
 *   GET    /                 surveys (HR: all; others: open ones) + response counts + whether I answered
 *   POST   /                 HR: create  { title, description, kind, questions, anonymous, closes_on, status }
 *   PUT    /:id              HR: edit (questions only while DRAFT) / open / close
 *   DELETE /:id              HR
 *   GET    /:id              one survey to answer
 *   POST   /:id/respond      { answers: { [questionId]: value } }  — once per person
 *   GET    /:id/results      HR: averages, distributions, eNPS, comments
 *
 * Question types: rating (1–5), enps (0–10), choice (one of options), text.
 * Anonymous surveys never store who answered: a one-way hash blocks a second
 * answer, and results stay hidden until at least 3 people have answered.
 */
'use strict';

const crypto = require('crypto');
const { defineTable, handle, isHr, hrOnly, badRequest, userId, myEmpId, daysFromToday } = require('../utils/repo');

const TYPES = ['rating', 'enps', 'choice', 'text'];
const MIN_ANON = 3;
const SALT = process.env.SURVEY_SALT || process.env.JWT_SECRET || 'hrms-survey';

const ENPS_Q = { id: 1, type: 'enps', text: 'How likely are you to recommend Committed Cargo Care as a place to work to a friend?', required: true };
const seedAnswers = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

const surveys = defineTable({
    table: 'hr_surveys', pk: 'survey_id', label: 'Survey', orderBy: 'survey_id DESC',
    columns: {
        title:       { type: 'str', len: 200, required: true, label: 'Title' },
        description: { type: 'str', len: 1000 },
        kind:        { type: 'str', len: 10, oneOf: ['PULSE', 'ENPS', 'CUSTOM'], default: 'CUSTOM' },
        questions:   { type: 'json', required: true },
        anonymous:   { type: 'bit', default: true },
        status:      { type: 'str', len: 10, oneOf: ['DRAFT', 'OPEN', 'CLOSED'], default: 'DRAFT' },
        closes_on:   { type: 'date', label: 'Closing date' },
    },
    seed: () => [
        { title: 'Quarterly eNPS — Oct 2026', description: 'Two quick questions. Your answers are anonymous.', kind: 'ENPS', anonymous: true, status: 'OPEN', closes_on: daysFromToday(9),
          questions: [ENPS_Q, { id: 2, type: 'text', text: 'What is one thing we should change?', required: false }] },
        { title: 'Monthly pulse — September', description: 'How did September feel?', kind: 'PULSE', anonymous: true, status: 'CLOSED', closes_on: daysFromToday(-20),
          questions: [
              { id: 1, type: 'rating', text: 'I have what I need to do my job well.', required: true },
              { id: 2, type: 'rating', text: 'My manager gives me useful feedback.', required: true },
              { id: 3, type: 'rating', text: 'My workload is manageable.', required: true },
              { id: 4, type: 'choice', text: 'Which benefit would you value most?', options: ['Health insurance top-up', 'Flexible hours', 'Learning budget', 'Transport allowance'], required: true },
              { id: 5, type: 'text', text: 'Anything else on your mind?', required: false },
          ] },
    ],
});

const responses = defineTable({
    table: 'hr_survey_responses', pk: 'response_id', label: 'Response', indexes: [['survey_id']],
    columns: {
        survey_id:       { type: 'int', required: true },
        respondent_hash: { type: 'str', len: 64, required: true },
        emp_id:          { type: 'int' },
        answers:         { type: 'json', required: true },
    },
    seed: () => {
        const enps = [10, 9, 9, 8, 7, 10, 6, 9, 8, 4, 9, 10];
        const texts = ['Faster approvals for reimbursements', 'More training on the new customs portal', '', 'Better coffee machine :)', 'Clear career paths for executives', ''];
        const r = [];
        seedAnswers(enps.length, (i) => r.push({ survey_id: 1, respondent_hash: `seed-${i}`, answers: { 1: enps[i], 2: texts[i % texts.length] } }));
        const rate = [[4, 3, 3], [5, 4, 2], [4, 4, 3], [3, 2, 2], [5, 5, 4], [4, 3, 3], [4, 4, 2], [2, 3, 3], [5, 4, 4]];
        const ch = ['Flexible hours', 'Health insurance top-up', 'Flexible hours', 'Learning budget', 'Flexible hours', 'Transport allowance', 'Health insurance top-up', 'Flexible hours', 'Learning budget'];
        rate.forEach((x, i) => r.push({ survey_id: 2, respondent_hash: `seed2-${i}`, answers: { 1: x[0], 2: x[1], 3: x[2], 4: ch[i], 5: i % 3 === 0 ? 'Peak season overtime was tough.' : '' } }));
        return r;
    },
});

// ── Helpers ─────────────────────────────────────────────────────────────────
const hashFor = (surveyId, uid) => crypto.createHash('sha256').update(`${SALT}:${surveyId}:${uid}`).digest('hex');
const today = () => new Date().toISOString().slice(0, 10);
const isOpen = (s) => s.status === 'OPEN' && (!s.closes_on || s.closes_on >= today());

function cleanQuestions(list) {
    if (!Array.isArray(list) || !list.length) throw badRequest('Add at least one question.');
    if (list.length > 30) throw badRequest('A survey can have at most 30 questions.');
    return list.map((q, i) => {
        const n = i + 1;
        const text = String(q?.text || '').trim();
        if (!text) throw badRequest(`Question ${n} is empty.`);
        if (text.length > 300) throw badRequest(`Question ${n} is too long (max 300 characters).`);
        const type = String(q.type || 'rating');
        if (!TYPES.includes(type)) throw badRequest(`Question ${n}: unknown type.`);
        const out = { id: n, type, text, required: q.required !== false && type !== 'text' };
        if (type === 'choice') {
            const opts = (Array.isArray(q.options) ? q.options : []).map((o) => String(o || '').trim()).filter(Boolean);
            if (opts.length < 2) throw badRequest(`Question ${n} needs at least two options.`);
            if (opts.length > 10) throw badRequest(`Question ${n} can have at most ten options.`);
            if (new Set(opts).size !== opts.length) throw badRequest(`Question ${n} has the same option twice.`);
            out.options = opts;
        }
        return out;
    });
}

function cleanAnswers(s, raw) {
    const a = raw && typeof raw === 'object' ? raw : {};
    const out = {};
    for (const q of s.questions) {
        const v = a[q.id] ?? a[String(q.id)];
        const empty = v === undefined || v === null || v === '';
        if (empty) { if (q.required) throw badRequest(`Please answer: “${q.text}”`); continue; }
        if (q.type === 'rating' || q.type === 'enps') {
            const n = Number(v); const max = q.type === 'rating' ? 5 : 10; const min = q.type === 'rating' ? 1 : 0;
            if (!Number.isInteger(n) || n < min || n > max) throw badRequest(`“${q.text}” needs a score from ${min} to ${max}.`);
            out[q.id] = n;
        } else if (q.type === 'choice') {
            if (!q.options.includes(String(v))) throw badRequest(`Pick one of the options for “${q.text}”.`);
            out[q.id] = String(v);
        } else {
            const t = String(v).trim().slice(0, 2000);
            if (t) out[q.id] = t;
        }
    }
    return out;
}

/** eNPS from 0–10 scores: % promoters (9–10) minus % detractors (0–6). */
const enps = (scores) => {
    if (!scores.length) return null;
    const pro = scores.filter((x) => x >= 9).length, det = scores.filter((x) => x <= 6).length;
    return { score: Math.round(((pro - det) / scores.length) * 100), promoters: pro, passives: scores.length - pro - det, detractors: det, n: scores.length };
};

// ── Handlers ────────────────────────────────────────────────────────────────
const list = handle('surveys.list', async (req) => {
    const hr = isHr(req.user);
    const all = await surveys.list(hr ? {} : { status: 'OPEN' });
    if (!all.length) return [];
    const rs = await responses.list({ survey_id: all.map((s) => s.survey_id) });
    const me = userId(req);
    return all.filter((s) => hr || isOpen(s)).map((s) => {
        const mine = rs.filter((r) => r.survey_id === s.survey_id);
        const out = { ...s, response_count: mine.length, answered: !!me && mine.some((r) => r.respondent_hash === hashFor(s.survey_id, me)), is_open: isOpen(s) };
        const q = s.questions.find((x) => x.type === 'enps');
        if (hr && q && (!s.anonymous || mine.length >= MIN_ANON)) out.enps = enps(mine.map((r) => r.answers?.[q.id]).filter((x) => Number.isInteger(x)));
        return out;
    });
});

const create = handle('surveys.create', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    const status = String(b.status || 'DRAFT').toUpperCase();
    if (!['DRAFT', 'OPEN'].includes(status)) throw badRequest('A new survey is either a draft or open.');
    if (b.closes_on && b.closes_on < today()) throw badRequest('Closing date is in the past.');
    res.status(201);
    return surveys.insert({ title: b.title, description: b.description || null, kind: String(b.kind || 'CUSTOM').toUpperCase(), questions: cleanQuestions(b.questions), anonymous: b.anonymous !== false, status, closes_on: b.closes_on || null }, userId(req));
});

const update = handle('surveys.update', async (req) => {
    hrOnly(req);
    const s = await surveys.get(req.params.id);
    const b = req.body || {};
    const patch = {};
    const answered = (await responses.list({ survey_id: s.survey_id })).length;
    if (b.questions !== undefined || b.anonymous !== undefined) {
        if (answered) throw badRequest('People have already answered — questions and anonymity can no longer change. Close it and start a new survey instead.');
        if (b.questions !== undefined) patch.questions = cleanQuestions(b.questions);
        if (b.anonymous !== undefined) patch.anonymous = !!b.anonymous;
    }
    ['title', 'description'].forEach((k) => { if (b[k] !== undefined) patch[k] = b[k]; });
    if (b.closes_on !== undefined) { if (b.closes_on && b.closes_on < today() && String(b.status || s.status).toUpperCase() === 'OPEN') throw badRequest('Closing date is in the past.'); patch.closes_on = b.closes_on || null; }
    if (b.status !== undefined) {
        const st = String(b.status).toUpperCase();
        if (!['DRAFT', 'OPEN', 'CLOSED'].includes(st)) throw badRequest('Unknown status.');
        if (st === 'DRAFT' && answered) throw badRequest('A survey with answers cannot go back to draft.');
        patch.status = st;
    }
    return surveys.update(s.survey_id, patch);
});

const remove = handle('surveys.remove', async (req) => {
    hrOnly(req);
    const s = await surveys.get(req.params.id);
    await responses.remove({ survey_id: s.survey_id });
    await surveys.remove(s.survey_id);
    return { deleted: true };
});

const getOne = handle('surveys.get', async (req) => {
    const s = await surveys.get(req.params.id);
    if (!isHr(req.user) && !isOpen(s)) throw badRequest('This survey is not open.');
    const me = userId(req);
    const answered = !!me && (await responses.list({ survey_id: s.survey_id, respondent_hash: hashFor(s.survey_id, me) })).length > 0;
    return { ...s, answered, is_open: isOpen(s) };
});

const respond = handle('surveys.respond', async (req, res) => {
    const s = await surveys.get(req.params.id);
    if (!isOpen(s)) throw badRequest('This survey is closed.');
    const me = userId(req);
    if (!me) throw badRequest('Sign in again to answer.');
    const h = hashFor(s.survey_id, me);
    if ((await responses.list({ survey_id: s.survey_id, respondent_hash: h })).length) { const e = badRequest('You have already answered this survey. Thank you!'); e.statusCode = 409; throw e; }
    const answers = cleanAnswers(s, req.body?.answers);
    await responses.insert({ survey_id: s.survey_id, respondent_hash: h, emp_id: s.anonymous ? null : myEmpId(req), answers }, s.anonymous ? null : me);
    res.status(201);
    return { thanks: true };
});

const results = handle('surveys.results', async (req) => {
    hrOnly(req);
    const s = await surveys.get(req.params.id);
    const rs = await responses.list({ survey_id: s.survey_id });
    const base = { survey_id: s.survey_id, title: s.title, anonymous: s.anonymous, status: s.status, closes_on: s.closes_on, response_count: rs.length };
    if (s.anonymous && rs.length < MIN_ANON) return { ...base, hidden: true, min: MIN_ANON, questions: [] };
    const questions = s.questions.map((q) => {
        const vals = rs.map((r) => r.answers?.[q.id]).filter((v) => v !== undefined && v !== null && v !== '');
        if (q.type === 'rating' || q.type === 'enps') {
            const max = q.type === 'rating' ? 5 : 10; const min = q.type === 'rating' ? 1 : 0;
            const dist = []; for (let i = min; i <= max; i++) dist.push({ value: i, count: vals.filter((v) => v === i).length });
            const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
            return { ...q, answered: vals.length, average: avg, distribution: dist, ...(q.type === 'enps' ? { enps: enps(vals) } : {}) };
        }
        if (q.type === 'choice') return { ...q, answered: vals.length, counts: q.options.map((o) => ({ option: o, count: vals.filter((v) => v === o).length })) };
        return { ...q, answered: vals.length, answers: vals.slice().reverse().slice(0, 200) };
    });
    return { ...base, questions };
});

module.exports = { list, create, update, remove, getOne, respond, results };
