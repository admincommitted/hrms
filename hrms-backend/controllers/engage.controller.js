/**
 * Engage — company feed: announcements, praise, polls, likes and comments.
 * Mounted at /api/hr/engage (any signed-in user; HR-only actions say so).
 *
 *   GET    /feed                        announcements + posts, newest first (pinned on top)
 *   POST   /announcements               HR: { title, body, category, is_pinned, valid_to }
 *   PATCH  /announcements/:id           HR: { is_pinned }
 *   DELETE /announcements/:id           HR
 *   POST   /posts                       { kind: PRAISE|POLL|POST, body, to_emp_ids, badge, options, closes_on }
 *   DELETE /posts/:id                   author or HR
 *   POST   /react                       { key: 'A:5' | 'P:12', emoji }  (toggle)
 *   GET    /comments/:key               comments of one item
 *   POST   /comments                    { key, body }
 *   DELETE /comments/:id                author or HR
 *   POST   /polls/:id/vote              { option_id }
 *   GET    /praise?emp_id=              praise one person received (profile timeline)
 *   GET    /praise/leaders?days=30      most praised people
 *
 * Announcements stay in ess_announcements so the employee portal keeps showing them.
 * In demo mode they live in the demo JSON store instead.
 */
'use strict';

const { sql, query } = require('../config/db');
const { defineTable, handle, isHr, hrOnly, forbidden, badRequest, notFound, userId, myEmpId, DEMO_MODE } = require('../utils/repo');

const BADGES = ['Team player', 'Customer hero', 'Problem solver', 'Extra mile', 'Leadership', 'Innovation', 'Thank you'];
const CATEGORIES = ['GENERAL', 'POLICY', 'EVENT', 'URGENT', 'HOLIDAY'];
const EMOJIS = ['like', 'clap', 'heart', 'celebrate'];
const isoAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();

// ── Tables ──────────────────────────────────────────────────────────────────
const posts = defineTable({
    table: 'hr_posts', pk: 'post_id', label: 'Post', orderBy: 'post_id DESC',
    columns: {
        kind:           { type: 'str', len: 10, required: true, oneOf: ['PRAISE', 'POLL', 'POST'] },
        body:           { type: 'text', len: 3000, label: 'Message' },
        badge:          { type: 'str', len: 40 },
        to_emp_ids:     { type: 'json' },
        options:        { type: 'json' },
        closes_on:      { type: 'date', label: 'Closing date' },
        author_user_id: { type: 'int' },
        author_emp_id:  { type: 'int' },
        author_name:    { type: 'str', len: 120 },
    },
    seed: () => [
        { kind: 'PRAISE', body: 'Cleared 14 shipping bills before the cut-off on Friday night. The client noticed — thank you!', badge: 'Extra mile', to_emp_ids: [3], author_emp_id: 1, author_name: 'Aarav Sharma', created_at: isoAgo(5) },
        { kind: 'POLL', body: 'Where should we go for the Diwali team lunch?', options: [{ id: 1, text: 'Barbeque Nation' }, { id: 2, text: 'Haldiram\'s' }, { id: 3, text: 'Office party with catering' }], closes_on: null, author_emp_id: 5, author_name: 'Vikram Patel', created_at: isoAgo(28) },
        { kind: 'PRAISE', body: 'Patiently trained two new joiners on customs documentation this week.', badge: 'Team player', to_emp_ids: [6, 7], author_emp_id: 3, author_name: 'Rohan Gupta', created_at: isoAgo(52) },
        { kind: 'PRAISE', body: 'Solved the duplicate e-way bill issue that had been open for a month.', badge: 'Problem solver', to_emp_ids: [2], author_emp_id: 5, author_name: 'Vikram Patel', created_at: isoAgo(120) },
    ],
});
// Demo-only stand-in for ess_announcements
const demoAnn = defineTable({
    table: 'demo_announcements', demoOnly: true, pk: 'ann_id', label: 'Announcement',
    columns: {
        title: { type: 'str', len: 200, required: true }, body: { type: 'text', len: 5000, required: true },
        ann_type: { type: 'str', len: 20, default: 'GENERAL' }, is_pinned: { type: 'bit', default: false },
        valid_to: { type: 'date' }, is_active: { type: 'bit', default: true }, author_name: { type: 'str', len: 120 },
    },
    seed: () => [
        { title: 'Office closed for Diwali', body: 'The office will stay closed from 8 to 10 November. Shipments booked for those days will be handled by the on-call team. Wishing everyone a happy and safe Diwali!', ann_type: 'HOLIDAY', is_pinned: true, is_active: true, author_name: 'HR Team', created_at: isoAgo(20) },
        { title: 'New leave policy from 1 November', body: 'Casual leave can now be taken in half days. The updated policy is in Settings › Leave policies and in your employee portal.', ann_type: 'POLICY', is_pinned: false, is_active: true, author_name: 'HR Team', created_at: isoAgo(70) },
    ],
});
const reactions = defineTable({
    table: 'hr_post_reactions', pk: 'reaction_id', label: 'Reaction', indexes: [['post_key']],
    columns: { post_key: { type: 'str', len: 20, required: true }, user_id: { type: 'int', required: true }, emoji: { type: 'str', len: 12, default: 'like' } },
    seed: () => [
        { post_key: 'P:1', user_id: 101, emoji: 'clap' }, { post_key: 'P:1', user_id: 102, emoji: 'like' }, { post_key: 'P:1', user_id: 103, emoji: 'clap' },
        { post_key: 'A:1', user_id: 101, emoji: 'celebrate' }, { post_key: 'A:1', user_id: 104, emoji: 'celebrate' },
        { post_key: 'P:3', user_id: 105, emoji: 'heart' },
    ],
});
const comments = defineTable({
    table: 'hr_post_comments', pk: 'comment_id', label: 'Comment', orderBy: 'comment_id ASC', indexes: [['post_key']],
    columns: {
        post_key: { type: 'str', len: 20, required: true }, body: { type: 'str', len: 1000, required: true, label: 'Comment' },
        user_id: { type: 'int' }, emp_id: { type: 'int' }, author_name: { type: 'str', len: 120 },
    },
    seed: () => [
        { post_key: 'P:1', body: 'Well deserved, Rohan!', user_id: 102, emp_id: 2, author_name: 'Priya Verma', created_at: isoAgo(4) },
        { post_key: 'P:2', body: 'Office party please — everyone can come.', user_id: 104, emp_id: 4, author_name: 'Neha Iyer', created_at: isoAgo(26) },
    ],
});
const votes = defineTable({
    table: 'hr_poll_votes', pk: 'vote_id', label: 'Vote', indexes: [['post_id']],
    columns: { post_id: { type: 'int', required: true }, user_id: { type: 'int', required: true }, option_id: { type: 'int', required: true } },
    seed: () => [
        { post_id: 2, user_id: 101, option_id: 3 }, { post_id: 2, user_id: 102, option_id: 3 }, { post_id: 2, user_id: 103, option_id: 1 },
        { post_id: 2, user_id: 104, option_id: 3 }, { post_id: 2, user_id: 105, option_id: 2 },
    ],
});

// ── Announcements adapter (live table or demo store) ────────────────────────
const ann = {
    async list() {
        if (DEMO_MODE) return (await demoAnn.list({ is_active: true })).filter((a) => !a.valid_to || a.valid_to >= new Date().toISOString().slice(0, 10));
        // is_pinned / created_by exist in ess_announcements (schema.sql); author name comes from sys_users if present
        const r = await query(`
            SELECT a.ann_id, a.title, a.body, a.ann_type, a.is_pinned, CONVERT(char(10), a.valid_to, 23) AS valid_to, a.created_at, a.created_by,
                   u.username AS author_name
            FROM ess_announcements a
            LEFT JOIN sys_users u ON u.user_id = a.created_by
            WHERE a.is_active = 1 AND (a.valid_to IS NULL OR a.valid_to >= CAST(GETDATE() AS DATE))
            ORDER BY a.created_at DESC`);
        return r.recordset.map((x) => ({ ...x, is_pinned: !!x.is_pinned, created_at: x.created_at instanceof Date ? x.created_at.toISOString() : x.created_at }));
    },
    async insert(row, req) {
        if (DEMO_MODE) return demoAnn.insert({ ...row, is_active: true, author_name: authorName(req) }, userId(req));
        const r = await query(`
            INSERT INTO ess_announcements (title, body, ann_type, is_pinned, valid_to, created_by, created_at, is_active)
            OUTPUT INSERTED.ann_id AS id
            VALUES (@title, @body, @type, @pinned, @valid_to, @by, GETDATE(), 1)`, {
            title: { type: sql.NVarChar(200), value: row.title }, body: { type: sql.NVarChar(sql.MAX), value: row.body },
            type: { type: sql.VarChar(20), value: row.ann_type }, pinned: { type: sql.Bit, value: row.is_pinned ? 1 : 0 },
            valid_to: { type: sql.Date, value: row.valid_to || null }, by: { type: sql.Int, value: userId(req) || 0 },
        });
        return { ann_id: r.recordset[0].id };
    },
    async update(id, patch) {
        if (DEMO_MODE) return demoAnn.update(id, patch);
        const r = await query('UPDATE ess_announcements SET is_pinned = @p WHERE ann_id = @id AND is_active = 1',
            { p: { type: sql.Bit, value: patch.is_pinned ? 1 : 0 }, id: { type: sql.Int, value: Number(id) } });
        if (!r.rowsAffected?.[0]) throw notFound('Announcement not found.');
        return { ann_id: Number(id), ...patch };
    },
    async remove(id) {
        if (DEMO_MODE) return demoAnn.update(id, { is_active: false });
        const r = await query('UPDATE ess_announcements SET is_active = 0 WHERE ann_id = @id', { id: { type: sql.Int, value: Number(id) } });
        if (!r.rowsAffected?.[0]) throw notFound('Announcement not found.');
        return true;
    },
};

// ── Helpers ─────────────────────────────────────────────────────────────────
function authorName(req) {
    const u = req.user || {};
    return String(u.fullName || u.full_name || u.name || u.username || 'HR').slice(0, 120);
}
const KEY = /^(A|P):(\d+)$/;
async function assertKey(key) {
    const m = KEY.exec(String(key || ''));
    if (!m) throw badRequest('Unknown item.');
    if (m[1] === 'P') await posts.get(m[2]);
    else if (!(await ann.list()).some((a) => String(a.ann_id) === m[2])) throw notFound('Announcement not found.');
    return key;
}

// ── Handlers ────────────────────────────────────────────────────────────────
const feed = handle('engage.feed', async (req) => {
    const me = userId(req);
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const [a, p] = await Promise.all([ann.list(), posts.list()]);
    const items = [
        ...a.map((x) => ({ key: `A:${x.ann_id}`, type: 'ANNOUNCEMENT', id: x.ann_id, title: x.title, body: x.body, category: x.ann_type || 'GENERAL', is_pinned: !!x.is_pinned, valid_to: x.valid_to || null, author_name: x.author_name || 'HR Team', created_at: x.created_at })),
        ...p.map((x) => ({ key: `P:${x.post_id}`, type: x.kind, id: x.post_id, body: x.body, badge: x.badge, to_emp_ids: x.to_emp_ids || [], options: x.options || null, closes_on: x.closes_on, author_emp_id: x.author_emp_id, author_user_id: x.author_user_id, author_name: x.author_name, created_at: x.created_at })),
    ].sort((x, y) => (y.is_pinned ? 1 : 0) - (x.is_pinned ? 1 : 0) || String(y.created_at).localeCompare(String(x.created_at))).slice(0, limit);

    const keys = items.map((i) => i.key);
    const [rs, cs, vs] = await Promise.all([
        keys.length ? reactions.list({ post_key: keys }) : [],
        keys.length ? comments.list({ post_key: keys }) : [],
        votes.list({ post_id: items.filter((i) => i.type === 'POLL').map((i) => i.id) }),
    ]);
    return items.map((i) => {
        const r = rs.filter((x) => x.post_key === i.key);
        const counts = {}; r.forEach((x) => { counts[x.emoji] = (counts[x.emoji] || 0) + 1; });
        const out = { ...i, reactions: counts, reaction_total: r.length, my_reaction: r.find((x) => x.user_id === me)?.emoji || null, comment_count: cs.filter((x) => x.post_key === i.key).length,
            can_delete: isHr(req.user) || (i.type !== 'ANNOUNCEMENT' && i.author_user_id && i.author_user_id === me) };
        if (i.type === 'POLL') {
            const v = vs.filter((x) => x.post_id === i.id);
            out.options = (i.options || []).map((o) => ({ ...o, votes: v.filter((x) => x.option_id === o.id).length }));
            out.total_votes = v.length;
            out.my_vote = v.find((x) => x.user_id === me)?.option_id || null;
            out.is_closed = !!(i.closes_on && i.closes_on < new Date().toISOString().slice(0, 10));
        }
        return out;
    });
});

const createAnnouncement = handle('engage.createAnnouncement', async (req, res) => {
    hrOnly(req);
    const b = req.body || {};
    const title = String(b.title || '').trim(); const body = String(b.body || '').trim();
    if (!title) throw badRequest('Title is required.');
    if (title.length > 200) throw badRequest('Title is too long (max 200 characters).');
    if (!body) throw badRequest('Write the announcement.');
    if (body.length > 5000) throw badRequest('The announcement is too long (max 5000 characters).');
    const type = String(b.category || 'GENERAL').toUpperCase();
    if (!CATEGORIES.includes(type)) throw badRequest(`Category must be one of ${CATEGORIES.join(', ')}.`);
    let validTo = null;
    if (b.valid_to) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(b.valid_to)) throw badRequest('Show-until date is not valid.');
        if (b.valid_to < new Date().toISOString().slice(0, 10)) throw badRequest('Show-until date is in the past.');
        validTo = b.valid_to;
    }
    res.status(201);
    return ann.insert({ title, body, ann_type: type, is_pinned: !!b.is_pinned, valid_to: validTo }, req);
});
const updateAnnouncement = handle('engage.updateAnnouncement', async (req) => { hrOnly(req); return ann.update(req.params.id, { is_pinned: !!req.body?.is_pinned }); });
const deleteAnnouncement = handle('engage.deleteAnnouncement', async (req) => { hrOnly(req); await ann.remove(req.params.id); return { deleted: true }; });

const createPost = handle('engage.createPost', async (req, res) => {
    const b = req.body || {};
    const kind = String(b.kind || '').toUpperCase();
    const body = String(b.body || '').trim();
    const row = { kind, body, author_user_id: userId(req), author_emp_id: myEmpId(req), author_name: authorName(req) };
    if (kind === 'PRAISE') {
        const to = [...new Set((Array.isArray(b.to_emp_ids) ? b.to_emp_ids : []).map(Number).filter((n) => Number.isInteger(n) && n > 0))];
        if (!to.length) throw badRequest('Choose who you are praising.');
        if (to.length > 10) throw badRequest('Praise at most 10 people at once.');
        if (row.author_emp_id && to.includes(row.author_emp_id)) throw badRequest('You cannot praise yourself.');
        if (!BADGES.includes(b.badge)) throw badRequest('Pick a badge.');
        if (body.length < 5) throw badRequest('Say what they did (at least a few words).');
        Object.assign(row, { to_emp_ids: to, badge: b.badge });
    } else if (kind === 'POLL') {
        if (!body) throw badRequest('Write the question.');
        const opts = (Array.isArray(b.options) ? b.options : []).map((o) => String(typeof o === 'string' ? o : o?.text || '').trim()).filter(Boolean);
        if (opts.length < 2) throw badRequest('A poll needs at least two options.');
        if (opts.length > 6) throw badRequest('A poll can have at most six options.');
        if (new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) throw badRequest('Two options are the same.');
        if (opts.some((o) => o.length > 120)) throw badRequest('An option is too long (max 120 characters).');
        if (b.closes_on && b.closes_on < new Date().toISOString().slice(0, 10)) throw badRequest('Closing date is in the past.');
        Object.assign(row, { options: opts.map((text, i) => ({ id: i + 1, text })), closes_on: b.closes_on || null });
    } else if (kind === 'POST') {
        if (!body) throw badRequest('Write something first.');
    } else throw badRequest('Unknown post type.');
    if (body.length > 3000) throw badRequest('The message is too long (max 3000 characters).');
    res.status(201);
    return posts.insert(row, userId(req));
});

const deletePost = handle('engage.deletePost', async (req) => {
    const p = await posts.get(req.params.id);
    if (!isHr(req.user) && p.author_user_id !== userId(req)) throw forbidden('You can only delete your own posts.');
    const key = `P:${p.post_id}`;
    await Promise.all([reactions.remove({ post_key: key }), comments.remove({ post_key: key }), votes.remove({ post_id: p.post_id })]);
    await posts.remove(p.post_id);
    return { deleted: true };
});

const react = handle('engage.react', async (req) => {
    const key = await assertKey(req.body?.key);
    const emoji = String(req.body?.emoji || 'like');
    if (!EMOJIS.includes(emoji)) throw badRequest('Unknown reaction.');
    const me = userId(req);
    if (!me) throw forbidden();
    const mine = await reactions.list({ post_key: key, user_id: me });
    await reactions.remove({ post_key: key, user_id: me });
    if (!mine.length || mine[0].emoji !== emoji) await reactions.insert({ post_key: key, user_id: me, emoji }, me);
    const all = await reactions.list({ post_key: key });
    const counts = {}; all.forEach((x) => { counts[x.emoji] = (counts[x.emoji] || 0) + 1; });
    return { key, reactions: counts, reaction_total: all.length, my_reaction: all.find((x) => x.user_id === me)?.emoji || null };
});

const listComments = handle('engage.listComments', async (req) => {
    const key = await assertKey(req.params.key);
    const me = userId(req);
    return (await comments.list({ post_key: key })).map((c) => ({ ...c, can_delete: isHr(req.user) || c.user_id === me }));
});
const addComment = handle('engage.addComment', async (req, res) => {
    const key = await assertKey(req.body?.key);
    const body = String(req.body?.body || '').trim();
    if (!body) throw badRequest('Write a comment first.');
    res.status(201);
    const c = await comments.insert({ post_key: key, body, user_id: userId(req), emp_id: myEmpId(req), author_name: authorName(req) }, userId(req));
    return { ...c, can_delete: true };
});
const deleteComment = handle('engage.deleteComment', async (req) => {
    const c = await comments.get(req.params.id);
    if (!isHr(req.user) && c.user_id !== userId(req)) throw forbidden('You can only delete your own comments.');
    await comments.remove(c.comment_id);
    return { deleted: true };
});

const vote = handle('engage.vote', async (req) => {
    const p = await posts.get(req.params.id);
    if (p.kind !== 'POLL') throw badRequest('That is not a poll.');
    if (p.closes_on && p.closes_on < new Date().toISOString().slice(0, 10)) throw badRequest('This poll has closed.');
    const opt = Number(req.body?.option_id);
    if (!(p.options || []).some((o) => o.id === opt)) throw badRequest('Pick one of the options.');
    const me = userId(req);
    if (!me) throw forbidden();
    await votes.remove({ post_id: p.post_id, user_id: me });
    await votes.insert({ post_id: p.post_id, user_id: me, option_id: opt }, me);
    const v = await votes.list({ post_id: p.post_id });
    return { options: p.options.map((o) => ({ ...o, votes: v.filter((x) => x.option_id === o.id).length })), total_votes: v.length, my_vote: opt };
});

const praiseFor = handle('engage.praiseFor', async (req) => {
    const id = Number(req.query.emp_id);
    if (!Number.isInteger(id) || id <= 0) throw badRequest('emp_id is required.');
    const list = await posts.list({ kind: 'PRAISE' });
    return list.filter((p) => (p.to_emp_ids || []).map(Number).includes(id))
        .map((p) => ({ post_id: p.post_id, emp_id: id, badge: p.badge, body: p.body, author_name: p.author_name, created_at: p.created_at }));
});

const leaders = handle('engage.leaders', async (req) => {
    const days = Math.min(Math.max(Number(req.query.days) || 30, 1), 365);
    const since = new Date(Date.now() - days * 86400e3).toISOString();
    const list = (await posts.list({ kind: 'PRAISE' })).filter((p) => p.created_at >= since);
    const m = new Map();
    list.forEach((p) => (p.to_emp_ids || []).forEach((id) => {
        const r = m.get(id) || { emp_id: Number(id), count: 0, badges: {} };
        r.count += 1; r.badges[p.badge] = (r.badges[p.badge] || 0) + 1; m.set(id, r);
    }));
    return [...m.values()].sort((a, b) => b.count - a.count).slice(0, 10);
});

const meta = handle('engage.meta', async () => ({ badges: BADGES, categories: CATEGORIES, emojis: EMOJIS }));

module.exports = {
    feed, meta, createAnnouncement, updateAnnouncement, deleteAnnouncement, createPost, deletePost,
    react, listComments, addComment, deleteComment, vote, praiseFor, leaders,
};
