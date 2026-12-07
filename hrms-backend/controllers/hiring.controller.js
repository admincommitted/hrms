/**
 * Hiring — jobs, candidates on a stage board, interviews with feedback, offers.
 * Mounted at /api/hr/hiring (HR only, except interviewers giving feedback).
 *
 *   GET    /jobs                     jobs with candidate counts per stage
 *   POST   /jobs                     create        PUT /jobs/:id  edit / close       DELETE /jobs/:id (no candidates)
 *   GET    /candidates?job_id=       candidates (board)
 *   POST   /candidates               add           PUT /candidates/:id  edit         DELETE /candidates/:id
 *   POST   /candidates/:id/move      { stage, reason }   history is kept on the candidate
 *   GET    /candidates/:id           candidate + interviews
 *   POST   /candidates/:id/interviews        schedule a round
 *   PUT    /interviews/:iid                  reschedule / cancel / feedback (HR or the interviewer)
 *   DELETE /interviews/:iid
 *   PUT    /candidates/:id/offer     { offer_ctc, joining_date, offer_status }
 *   GET    /my-interviews            interviews where I am the interviewer
 */
'use strict';

const { defineTable, handle, isHr, hrOnly, forbidden, badRequest, userId, myEmpId, daysFromToday } = require('../utils/repo');

const STAGES = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'];
const SOURCES = ['Referral', 'Naukri', 'LinkedIn', 'Company website', 'Walk-in', 'Agency', 'Other'];
const isoIn = (days, hour = 11) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d.toISOString(); };
const hist = (...steps) => steps.map(([stage, daysAgo]) => ({ stage, at: new Date(Date.now() - daysAgo * 864e5).toISOString(), by: 'HR Team' }));

const jobs = defineTable({
    table: 'hr_jobs', pk: 'job_id', label: 'Job', orderBy: 'job_id DESC',
    columns: {
        title:          { type: 'str', len: 150, required: true, label: 'Job title' },
        department:     { type: 'str', len: 100 },
        location:       { type: 'str', len: 100 },
        employment_type:{ type: 'str', len: 20, oneOf: ['Full-time', 'Part-time', 'Contract', 'Intern'], default: 'Full-time' },
        openings:       { type: 'int', min: 1, max: 500, default: 1, label: 'Openings' },
        exp_min:        { type: 'num', min: 0, max: 50 },
        exp_max:        { type: 'num', min: 0, max: 50 },
        ctc_min:        { type: 'num', min: 0 },
        ctc_max:        { type: 'num', min: 0 },
        description:    { type: 'text', len: 8000 },
        hiring_manager_emp_id: { type: 'int' },
        target_date:    { type: 'date' },
        status:         { type: 'str', len: 10, oneOf: ['OPEN', 'ON_HOLD', 'CLOSED', 'FILLED'], default: 'OPEN' },
    },
    seed: () => [
        { title: 'Senior Operations Executive', department: 'Operations', location: 'Mumbai', employment_type: 'Full-time', openings: 2, exp_min: 3, exp_max: 6, ctc_min: 450000, ctc_max: 650000, hiring_manager_emp_id: 1, target_date: daysFromToday(30), status: 'OPEN', description: 'Handle import / export shipments end to end: booking, documentation, customs coordination and client updates.' },
        { title: 'Customs Documentation Executive', department: 'Customs Clearance', location: 'Mumbai', employment_type: 'Full-time', openings: 1, exp_min: 1, exp_max: 4, ctc_min: 300000, ctc_max: 420000, hiring_manager_emp_id: 3, target_date: daysFromToday(20), status: 'OPEN', description: 'Prepare and file bills of entry and shipping bills on ICEGATE.' },
        { title: 'Accounts Assistant', department: 'Accounts', location: 'Mumbai', employment_type: 'Full-time', openings: 1, exp_min: 0, exp_max: 2, ctc_min: 220000, ctc_max: 300000, hiring_manager_emp_id: 2, target_date: daysFromToday(45), status: 'ON_HOLD' },
    ],
});

const candidates = defineTable({
    table: 'hr_candidates', pk: 'candidate_id', label: 'Candidate', orderBy: 'candidate_id DESC', indexes: [['job_id']],
    columns: {
        job_id:          { type: 'int', required: true, label: 'Job' },
        name:            { type: 'str', len: 120, required: true, label: 'Name' },
        email:           { type: 'str', len: 150 },
        phone:           { type: 'str', len: 20 },
        source:          { type: 'str', len: 30, default: 'Other' },
        referred_by_emp_id: { type: 'int' },
        current_company: { type: 'str', len: 150 },
        experience_years:{ type: 'num', min: 0, max: 60 },
        current_ctc:     { type: 'num', min: 0 },
        expected_ctc:    { type: 'num', min: 0 },
        notice_days:     { type: 'int', min: 0, max: 365 },
        location:        { type: 'str', len: 100 },
        resume_link:     { type: 'str', len: 500 },
        stage:           { type: 'str', len: 10, oneOf: STAGES, default: 'APPLIED' },
        rating:          { type: 'int', min: 0, max: 5 },
        notes:           { type: 'text', len: 4000 },
        reject_reason:   { type: 'str', len: 300 },
        history:         { type: 'json' },
        offer_ctc:       { type: 'num', min: 0 },
        joining_date:    { type: 'date' },
        offer_status:    { type: 'str', len: 10, oneOf: ['DRAFT', 'SENT', 'ACCEPTED', 'DECLINED'] },
        hired_emp_id:    { type: 'int' },
    },
    seed: () => [
        { job_id: 1, name: 'Amit Deshmukh', email: 'amit.d@example.com', phone: '9820011223', source: 'Naukri', current_company: 'Blue Dart', experience_years: 4, current_ctc: 420000, expected_ctc: 540000, notice_days: 30, location: 'Thane', stage: 'APPLIED', rating: 0, history: hist(['APPLIED', 1]) },
        { job_id: 1, name: 'Farhan Shaikh', email: 'farhan.s@example.com', phone: '9867012345', source: 'Referral', referred_by_emp_id: 6, current_company: 'DHL Global Forwarding', experience_years: 5, current_ctc: 510000, expected_ctc: 620000, notice_days: 60, location: 'Mumbai', stage: 'SCREENING', rating: 4, history: hist(['APPLIED', 6], ['SCREENING', 3]) },
        { job_id: 1, name: 'Pooja Nair', email: 'pooja.n@example.com', phone: '9930099887', source: 'LinkedIn', current_company: 'Expeditors', experience_years: 3.5, current_ctc: 460000, expected_ctc: 560000, notice_days: 30, location: 'Navi Mumbai', stage: 'INTERVIEW', rating: 4, history: hist(['APPLIED', 10], ['SCREENING', 8], ['INTERVIEW', 4]) },
        { job_id: 1, name: 'Sandeep Yadav', email: 'sandeep.y@example.com', phone: '9819988776', source: 'Agency', current_company: 'Allcargo', experience_years: 6, current_ctc: 600000, expected_ctc: 680000, notice_days: 45, location: 'Mumbai', stage: 'OFFER', rating: 5, offer_ctc: 640000, joining_date: daysFromToday(25), offer_status: 'SENT', history: hist(['APPLIED', 21], ['SCREENING', 18], ['INTERVIEW', 12], ['OFFER', 2]) },
        { job_id: 2, name: 'Ritika Jain', email: 'ritika.j@example.com', phone: '9769011122', source: 'Company website', current_company: 'Freight Systems', experience_years: 2, current_ctc: 300000, expected_ctc: 360000, notice_days: 15, location: 'Mumbai', stage: 'INTERVIEW', rating: 3, history: hist(['APPLIED', 7], ['INTERVIEW', 2]) },
        { job_id: 2, name: 'Vivek Pawar', email: 'vivek.p@example.com', phone: '9004455667', source: 'Walk-in', experience_years: 1, current_ctc: 240000, expected_ctc: 300000, notice_days: 0, location: 'Panvel', stage: 'APPLIED', rating: 0, history: hist(['APPLIED', 2]) },
        { job_id: 2, name: 'Meera Kulkarni', email: 'meera.k@example.com', phone: '9821234500', source: 'Naukri', experience_years: 3, current_ctc: 330000, expected_ctc: 420000, notice_days: 30, location: 'Mumbai', stage: 'REJECTED', rating: 2, reject_reason: 'Expected CTC above the band', history: hist(['APPLIED', 14], ['SCREENING', 12], ['REJECTED', 11]) },
    ],
});

const interviews = defineTable({
    table: 'hr_interviews', pk: 'interview_id', label: 'Interview', orderBy: 'scheduled_at ASC', indexes: [['candidate_id']],
    columns: {
        candidate_id:       { type: 'int', required: true },
        round_name:         { type: 'str', len: 80, required: true, label: 'Round' },
        scheduled_at:       { type: 'datetime', required: true, label: 'Date and time' },
        duration_min:       { type: 'int', min: 10, max: 480, default: 45 },
        mode:               { type: 'str', len: 12, oneOf: ['In person', 'Video', 'Phone'], default: 'In person' },
        location_or_link:   { type: 'str', len: 300 },
        interviewer_emp_id: { type: 'int', label: 'Interviewer' },
        status:             { type: 'str', len: 10, oneOf: ['SCHEDULED', 'DONE', 'CANCELLED', 'NO_SHOW'], default: 'SCHEDULED' },
        rating:             { type: 'int', min: 1, max: 5 },
        recommendation:     { type: 'str', len: 10, oneOf: ['STRONG_YES', 'YES', 'NO', 'STRONG_NO'] },
        feedback:           { type: 'text', len: 4000 },
    },
    seed: () => [
        { candidate_id: 3, round_name: 'Technical round', scheduled_at: isoIn(-3, 11), duration_min: 45, mode: 'In person', location_or_link: 'Andheri office, 3rd floor', interviewer_emp_id: 1, status: 'DONE', rating: 4, recommendation: 'YES', feedback: 'Strong on documentation and air export process. Needs to grow on client communication.' },
        { candidate_id: 3, round_name: 'HR round', scheduled_at: isoIn(1, 15), duration_min: 30, mode: 'Video', location_or_link: 'Google Meet', interviewer_emp_id: 5, status: 'SCHEDULED' },
        { candidate_id: 5, round_name: 'Technical round', scheduled_at: isoIn(2, 12), duration_min: 45, mode: 'In person', location_or_link: 'Andheri office', interviewer_emp_id: 3, status: 'SCHEDULED' },
        { candidate_id: 4, round_name: 'Technical round', scheduled_at: isoIn(-12, 11), mode: 'In person', interviewer_emp_id: 1, status: 'DONE', rating: 5, recommendation: 'STRONG_YES', feedback: 'Excellent. Has handled 40+ shipments a month.' },
    ],
});

// ── Helpers ─────────────────────────────────────────────────────────────────
const emailOk = (e) => !e || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const phoneOk = (p) => !p || /^[+0-9][0-9 -]{7,18}$/.test(p);
function cleanCandidate(b, partial) {
    const out = {};
    ['job_id', 'name', 'email', 'phone', 'source', 'referred_by_emp_id', 'current_company', 'experience_years', 'current_ctc', 'expected_ctc', 'notice_days', 'location', 'resume_link', 'rating', 'notes']
        .forEach((k) => { if (b[k] !== undefined) out[k] = b[k] === '' ? null : b[k]; });
    if (!partial && !String(out.name || '').trim()) throw badRequest('Name is required.');
    if (out.email) out.email = String(out.email).trim().toLowerCase();
    if (!emailOk(out.email)) throw badRequest('Email address does not look right.');
    if (!phoneOk(out.phone)) throw badRequest('Phone number does not look right.');
    if (out.source && !SOURCES.includes(out.source)) throw badRequest('Choose a source from the list.');
    if (out.resume_link && !/^https?:\/\//i.test(out.resume_link)) throw badRequest('Resume link must start with http:// or https://');
    if (out.source !== 'Referral' && out.source !== undefined) out.referred_by_emp_id = null;
    return out;
}
const canFeedback = (req, iv) => isHr(req.user) || (iv.interviewer_emp_id && iv.interviewer_emp_id === myEmpId(req));
const actor = (req) => String(req.user?.fullName || req.user?.username || 'HR').slice(0, 60);

// ── Jobs ────────────────────────────────────────────────────────────────────
const listJobs = handle('hiring.listJobs', async (req) => {
    hrOnly(req);
    const [js, cs] = await Promise.all([jobs.list(), candidates.list()]);
    return js.map((j) => {
        const mine = cs.filter((c) => c.job_id === j.job_id);
        const by = Object.fromEntries(STAGES.map((s) => [s, mine.filter((c) => c.stage === s).length]));
        return { ...j, candidates: mine.length, by_stage: by, hired: by.HIRED };
    });
});
const createJob = handle('hiring.createJob', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    if (b.exp_min != null && b.exp_max != null && b.exp_min !== '' && b.exp_max !== '' && Number(b.exp_max) < Number(b.exp_min)) throw badRequest('Maximum experience is less than minimum.');
    if (b.ctc_min && b.ctc_max && Number(b.ctc_max) < Number(b.ctc_min)) throw badRequest('Maximum CTC is less than minimum.');
    res.status(201);
    const row = {};
    ['title', 'department', 'location', 'employment_type', 'openings', 'exp_min', 'exp_max', 'ctc_min', 'ctc_max', 'description', 'hiring_manager_emp_id', 'target_date'].forEach((k) => { if (b[k] !== undefined && b[k] !== '') row[k] = b[k]; });
    return jobs.insert({ ...row, status: 'OPEN' }, userId(req));
});
const updateJob = handle('hiring.updateJob', async (req) => {
    hrOnly(req);
    const b = req.body || {};
    const patch = {};
    ['title', 'department', 'location', 'employment_type', 'openings', 'exp_min', 'exp_max', 'ctc_min', 'ctc_max', 'description', 'hiring_manager_emp_id', 'target_date', 'status'].forEach((k) => { if (b[k] !== undefined) patch[k] = b[k] === '' ? null : b[k]; });
    if (patch.status) patch.status = String(patch.status).toUpperCase();
    return jobs.update(req.params.id, patch);
});
const deleteJob = handle('hiring.deleteJob', async (req) => {
    hrOnly(req);
    const j = await jobs.get(req.params.id);
    if ((await candidates.list({ job_id: j.job_id })).length) throw badRequest('This job has candidates. Close it instead of deleting it.');
    await jobs.remove(j.job_id);
    return { deleted: true };
});

// ── Candidates ──────────────────────────────────────────────────────────────
const listCandidates = handle('hiring.listCandidates', async (req) => {
    hrOnly(req);
    const where = req.query.job_id ? { job_id: Number(req.query.job_id) } : {};
    const [cs, ivs] = await Promise.all([candidates.list(where), interviews.list()]);
    const now = new Date().toISOString();
    return cs.map((c) => {
        const mine = ivs.filter((i) => i.candidate_id === c.candidate_id);
        const next = mine.filter((i) => i.status === 'SCHEDULED' && i.scheduled_at >= now).sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))[0];
        const done = mine.filter((i) => i.status === 'DONE' && i.rating);
        return { ...c, next_interview: next ? { round_name: next.round_name, scheduled_at: next.scheduled_at } : null,
            interview_avg: done.length ? Math.round((done.reduce((s, i) => s + i.rating, 0) / done.length) * 10) / 10 : null,
            days_in_stage: Math.floor((Date.now() - new Date((c.history || []).slice(-1)[0]?.at || c.created_at).getTime()) / 864e5) };
    });
});
const getCandidate = handle('hiring.getCandidate', async (req) => {
    hrOnly(req);
    const c = await candidates.get(req.params.id);
    return { ...c, interviews: await interviews.list({ candidate_id: c.candidate_id }), job: await jobs.get(c.job_id).catch(() => null) };
});
const createCandidate = handle('hiring.createCandidate', async (req, res) => {
    hrOnly(req);
    const row = cleanCandidate(req.body || {}, false);
    const j = await jobs.get(row.job_id);
    if (j.status === 'CLOSED' || j.status === 'FILLED') throw badRequest('This job is closed.');
    if (row.email && (await candidates.list({ job_id: j.job_id, email: row.email })).length) throw badRequest('A candidate with this email already applied for this job.');
    res.status(201);
    return candidates.insert({ ...row, stage: 'APPLIED', history: [{ stage: 'APPLIED', at: new Date().toISOString(), by: actor(req) }] }, userId(req));
});
const updateCandidate = handle('hiring.updateCandidate', async (req) => {
    hrOnly(req);
    await candidates.get(req.params.id);
    return candidates.update(req.params.id, cleanCandidate(req.body || {}, true));
});
const deleteCandidate = handle('hiring.deleteCandidate', async (req) => {
    hrOnly(req);
    const c = await candidates.get(req.params.id);
    await interviews.remove({ candidate_id: c.candidate_id });
    await candidates.remove(c.candidate_id);
    return { deleted: true };
});
const moveCandidate = handle('hiring.move', async (req) => {
    hrOnly(req);
    const c = await candidates.get(req.params.id);
    const stage = String(req.body?.stage || '').toUpperCase();
    if (!STAGES.includes(stage)) throw badRequest('Unknown stage.');
    if (stage === c.stage) return c;
    const patch = { stage, history: [...(c.history || []), { stage, at: new Date().toISOString(), by: actor(req) }] };
    if (stage === 'REJECTED') {
        const reason = String(req.body?.reason || '').trim();
        if (!reason) throw badRequest('Give a reason for rejecting — it helps when you look back later.');
        patch.reject_reason = reason.slice(0, 300);
    } else patch.reject_reason = null;
    if (stage === 'HIRED') {
        if (c.offer_status !== 'ACCEPTED') throw badRequest('Mark the offer as accepted before moving to Hired.');
        if (!c.joining_date) throw badRequest('Add the joining date in the offer first.');
    }
    return candidates.update(c.candidate_id, patch);
});
const saveOffer = handle('hiring.offer', async (req) => {
    hrOnly(req);
    const c = await candidates.get(req.params.id);
    const b = req.body || {};
    const patch = {};
    if (b.offer_ctc !== undefined) { if (!(Number(b.offer_ctc) > 0)) throw badRequest('Enter the offered CTC.'); patch.offer_ctc = b.offer_ctc; }
    if (b.joining_date !== undefined) patch.joining_date = b.joining_date || null;
    if (b.offer_status !== undefined) {
        const s = String(b.offer_status).toUpperCase();
        if (!['DRAFT', 'SENT', 'ACCEPTED', 'DECLINED'].includes(s)) throw badRequest('Unknown offer status.');
        patch.offer_status = s;
    }
    if (c.stage !== 'OFFER' && c.stage !== 'HIRED') {
        patch.stage = 'OFFER';
        patch.history = [...(c.history || []), { stage: 'OFFER', at: new Date().toISOString(), by: actor(req) }];
    }
    return candidates.update(c.candidate_id, patch);
});
const markHired = handle('hiring.markHired', async (req) => {
    hrOnly(req);
    const c = await candidates.get(req.params.id);
    const empId = Number(req.body?.emp_id);
    if (!Number.isInteger(empId) || empId <= 0) throw badRequest('emp_id is required.');
    return candidates.update(c.candidate_id, { hired_emp_id: empId });
});

// ── Interviews ──────────────────────────────────────────────────────────────
const addInterview = handle('hiring.addInterview', async (req, res) => {
    hrOnly(req);
    const c = await candidates.get(req.params.id);
    if (c.stage === 'REJECTED' || c.stage === 'HIRED') throw badRequest(`The candidate is already ${c.stage.toLowerCase()}.`);
    const b = req.body || {};
    if (!b.scheduled_at) throw badRequest('Pick the date and time.');
    if (!b.interviewer_emp_id) throw badRequest('Choose the interviewer.');
    const iv = await interviews.insert({ candidate_id: c.candidate_id, round_name: b.round_name, scheduled_at: b.scheduled_at, duration_min: b.duration_min || 45, mode: b.mode || 'In person', location_or_link: b.location_or_link || null, interviewer_emp_id: b.interviewer_emp_id, status: 'SCHEDULED' }, userId(req));
    if (['APPLIED', 'SCREENING'].includes(c.stage)) await candidates.update(c.candidate_id, { stage: 'INTERVIEW', history: [...(c.history || []), { stage: 'INTERVIEW', at: new Date().toISOString(), by: actor(req) }] });
    res.status(201);
    return iv;
});
const updateInterview = handle('hiring.updateInterview', async (req) => {
    const iv = await interviews.get(req.params.iid);
    if (!canFeedback(req, iv)) throw forbidden('Only HR or the interviewer can change this.');
    const b = req.body || {};
    const patch = {};
    if (isHr(req.user)) ['round_name', 'scheduled_at', 'duration_min', 'mode', 'location_or_link', 'interviewer_emp_id'].forEach((k) => { if (b[k] !== undefined) patch[k] = b[k]; });
    if (b.status !== undefined) patch.status = String(b.status).toUpperCase();
    if (b.rating !== undefined || b.recommendation !== undefined || b.feedback !== undefined) {
        if (!b.rating || !b.recommendation) throw badRequest('Give a rating and a recommendation.');
        if (String(b.feedback || '').trim().length < 10) throw badRequest('Write a few lines of feedback.');
        Object.assign(patch, { rating: b.rating, recommendation: String(b.recommendation).toUpperCase(), feedback: b.feedback, status: 'DONE' });
    }
    return interviews.update(iv.interview_id, patch);
});
const deleteInterview = handle('hiring.deleteInterview', async (req) => {
    hrOnly(req);
    await interviews.get(req.params.iid);
    await interviews.remove(Number(req.params.iid));
    return { deleted: true };
});
const myInterviews = handle('hiring.myInterviews', async (req) => {
    const me = myEmpId(req);
    if (!me) return [];
    const list = await interviews.list({ interviewer_emp_id: me });
    const cs = list.length ? await candidates.list({ candidate_id: [...new Set(list.map((i) => i.candidate_id))] }) : [];
    return list.map((i) => ({ ...i, candidate_name: cs.find((c) => c.candidate_id === i.candidate_id)?.name || '' }));
});
const upcoming = handle('hiring.upcoming', async (req) => {
    hrOnly(req);
    const now = new Date().toISOString();
    const list = (await interviews.list({ status: 'SCHEDULED' })).filter((i) => i.scheduled_at >= now).slice(0, 20);
    const cs = list.length ? await candidates.list({ candidate_id: [...new Set(list.map((i) => i.candidate_id))] }) : [];
    return list.map((i) => { const c = cs.find((x) => x.candidate_id === i.candidate_id); return { ...i, candidate_name: c?.name || '', job_id: c?.job_id }; });
});
const meta = handle('hiring.meta', async () => ({ stages: STAGES, sources: SOURCES }));

module.exports = {
    listJobs, createJob, updateJob, deleteJob,
    listCandidates, getCandidate, createCandidate, updateCandidate, deleteCandidate, moveCandidate, saveOffer, markHired,
    addInterview, updateInterview, deleteInterview, myInterviews, upcoming, meta,
};
