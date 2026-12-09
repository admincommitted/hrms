/**
 * repo.js — small table helper for the newer HR modules
 * (onboarding, engage, performance, hiring, learning, roster, timesheets, rules).
 *
 * One table spec drives everything:
 *   - Live database: the table is created on first use (IF NOT EXISTS) and every
 *     query is parameterised. db/migrations/2026_10_24_hr_suite.sql holds the same
 *     CREATE statements for a DBA who prefers to run them by hand.
 *   - Demo mode (no SQL Server): rows live in demo/data/<table>.json, seeded with
 *     sample data the first time, so the screens work and changes survive a restart.
 *
 * Column types: int, str (len), text, date ('YYYY-MM-DD'), datetime (ISO), bit, num, json.
 * Every table gets <pk> INT IDENTITY, created_at, updated_at.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sql, query, DEMO_MODE } from '../config/db.js';

// backend/demo/data
const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'demo', 'data');

const SQL_TYPE = {
    int:      () => 'INT',
    str:      (c) => `NVARCHAR(${c.len || 200})`,
    text:     () => 'NVARCHAR(MAX)',
    json:     () => 'NVARCHAR(MAX)',
    date:     () => 'DATE',
    datetime: () => 'DATETIME2',
    bit:      () => 'BIT',
    num:      () => 'DECIMAL(14,2)',
};
const PARAM_TYPE = {
    int: () => sql.Int, str: (c) => sql.NVarChar(c.len || 200), text: () => sql.NVarChar(sql.MAX), json: () => sql.NVarChar(sql.MAX),
    date: () => sql.Date, datetime: () => sql.DateTime2, bit: () => sql.Bit, num: () => sql.Decimal(14, 2),
};

const pad = (n) => String(n).padStart(2, '0');
const ymdUTC = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const ymdLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** 'YYYY-MM-DD' or null; throws a 400 error for anything else. */
function toYmd(v, label) {
    if (v === undefined || v === null || v === '') return null;
    if (v instanceof Date) return ymdLocal(v);
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
    const d = m && new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (!m || d.getMonth() !== Number(m[2]) - 1) throw badRequest(`${label} must be a valid date (YYYY-MM-DD).`);
    return `${m[1]}-${m[2]}-${m[3]}`;
}

function badRequest(message) { const e = new Error(message); e.statusCode = 400; e.isOperational = true; return e; }
function notFound(message = 'Not found.') { const e = new Error(message); e.statusCode = 404; e.isOperational = true; return e; }

/** Clean one value for a column. Throws 400 on bad input. */
function coerce(c, v, name) {
    const label = c.label || name.replace(/_/g, ' ');
    if (v === undefined) return undefined;
    if (v === null || v === '') {
        if (c.required) throw badRequest(`${label[0].toUpperCase()}${label.slice(1)} is required.`);
        return c.type === 'bit' ? false : null;
    }
    switch (c.type) {
        case 'int': {
            const n = Number(v);
            if (!Number.isInteger(n)) throw badRequest(`${label} must be a whole number.`);
            if (c.min != null && n < c.min) throw badRequest(`${label} must be at least ${c.min}.`);
            if (c.max != null && n > c.max) throw badRequest(`${label} must be at most ${c.max}.`);
            return n;
        }
        case 'num': {
            const n = Number(v);
            if (!Number.isFinite(n)) throw badRequest(`${label} must be a number.`);
            if (c.min != null && n < c.min) throw badRequest(`${label} must be at least ${c.min}.`);
            if (c.max != null && n > c.max) throw badRequest(`${label} must be at most ${c.max}.`);
            return Math.round(n * 100) / 100;
        }
        case 'bit': return v === true || v === 1 || v === '1' || v === 'true';
        case 'date': return toYmd(v, label);
        case 'datetime': {
            const d = new Date(v);
            if (isNaN(d)) throw badRequest(`${label} must be a valid date and time.`);
            return d.toISOString();
        }
        case 'json': return typeof v === 'string' ? v : JSON.stringify(v);
        default: {
            const s = String(v).trim();
            if (!s && c.required) throw badRequest(`${label} is required.`);
            const max = c.type === 'text' ? (c.len || 8000) : (c.len || 200);
            if (s.length > max) throw badRequest(`${label} is too long (max ${max} characters).`);
            if (c.oneOf && !c.oneOf.includes(s)) throw badRequest(`${label} must be one of: ${c.oneOf.join(', ')}.`);
            return s;
        }
    }
}

/** DB/JSON row → API row (dates as strings, json parsed, bits as booleans). */
function outRow(spec, r) {
    if (!r) return r;
    const o = { ...r };
    for (const [k, c] of Object.entries(spec.columns)) {
        const v = o[k];
        if (v === undefined || v === null) continue;
        if (c.type === 'date') o[k] = v instanceof Date ? ymdUTC(v) : String(v).slice(0, 10);
        else if (c.type === 'datetime') o[k] = v instanceof Date ? v.toISOString() : v;
        else if (c.type === 'json') { try { o[k] = typeof v === 'string' ? JSON.parse(v) : v; } catch { o[k] = null; } }
        else if (c.type === 'bit') o[k] = !!v;
        else if (c.type === 'num') o[k] = Number(v);
    }
    for (const k of ['created_at', 'updated_at']) if (o[k] instanceof Date) o[k] = o[k].toISOString();
    return o;
}

function createSql(spec) {
    const cols = Object.entries(spec.columns).map(([k, c]) =>
        `        ${k} ${SQL_TYPE[c.type](c)} ${c.required ? 'NOT NULL' : 'NULL'}${c.type === 'bit' ? ' DEFAULT 0' : ''}`);
    return `IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = '${spec.table}')
BEGIN
    CREATE TABLE ${spec.table} (
        ${spec.pk} INT IDENTITY(1,1) PRIMARY KEY,
${cols.join(',\n')},
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );${(spec.indexes || []).map((ix) => `
    CREATE INDEX IX_${spec.table}_${ix.join('_')} ON ${spec.table} (${ix.join(', ')});`).join('')}
END`;
}

const registry = [];
const byName = new Map();
/** Another module's table, by name (the module must have been loaded). */
const table = (name) => byName.get(name) || null;

function defineTable(spec) {
    registry.push(spec);
    const names = Object.keys(spec.columns);
    let ready = null;
    // Live insert without ensure() (used by ensure itself for the starter rows)
    const rawInsert = async (o, userId) => {
        const cols = Object.keys(o);
        const params = { created_by: { type: sql.Int, value: userId } };
        cols.forEach((k) => { params[k] = { type: PARAM_TYPE[spec.columns[k].type](spec.columns[k]), value: o[k] }; });
        const r = await query(
            `INSERT INTO ${spec.table} (${[...cols, 'created_by'].join(', ')}) OUTPUT INSERTED.${spec.pk} AS id VALUES (${[...cols, 'created_by'].map((k) => '@' + k).join(', ')})`,
            params);
        return r.recordset[0].id;
    };
    const ensure = () => {
        if (DEMO_MODE) return Promise.resolve();
        if (spec.demoOnly) return Promise.reject(new Error(`${spec.table} exists only in demo mode`));
        if (!ready) {
            ready = (async () => {
                await query(createSql(spec));
                // Starter rows (templates, skills, rules…) the first time the table is empty
                if (spec.liveSeed && spec.seed) {
                    const n = (await query(`SELECT COUNT(*) AS n FROM ${spec.table}`)).recordset[0].n;
                    if (!n) for (const r of spec.seed()) await rawInsert(clean({ ...r, ...(spec.liveSeedPatch || {}) }, { partial: false }), null);
                }
            })().catch((e) => { ready = null; throw e; });
        }
        return ready;
    };

    // ── Demo JSON store ────────────────────────────────────────────────────────
    const file = path.join(DATA_DIR, `${spec.table}.json`);
    let mem = null;
    const load = () => {
        if (mem) return mem;
        try { mem = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { mem = null; }
        if (!mem || !Array.isArray(mem.rows)) {
            const now = new Date().toISOString();
            const defaults = () => Object.fromEntries(Object.entries(spec.columns).filter(([, c]) => c.default !== undefined)
                .map(([k, c]) => [k, typeof c.default === 'function' ? c.default() : c.default]));
            const rows = (spec.seed ? spec.seed() : []).map((r, i) => ({ [spec.pk]: i + 1, created_at: now, updated_at: null, ...defaults(), ...r }));
            mem = { seq: rows.length, rows };
            persist();
        }
        return mem;
    };
    const persist = () => {
        try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(file, JSON.stringify(mem, null, 1)); }
        catch (e) { console.warn(`[repo] could not save ${file}:`, e.message); }
    };
    const matches = (r, where) => Object.entries(where || {}).every(([k, v]) =>
        (Array.isArray(v) ? v.map(String).includes(String(r[k])) : String(r[k] ?? '') === String(v ?? '')));

    const clean = (row, { partial }) => {
        const o = {};
        for (const k of names) {
            const c = spec.columns[k];
            if (row[k] === undefined) { if (!partial && c.required && c.default === undefined) throw badRequest(`${(c.label || k.replace(/_/g, ' '))} is required.`); continue; }
            o[k] = coerce(c, row[k], k);
        }
        if (!partial) for (const k of names) if (o[k] === undefined && spec.columns[k].default !== undefined) o[k] = typeof spec.columns[k].default === 'function' ? spec.columns[k].default() : spec.columns[k].default;
        return o;
    };

    const whereSql = (where, params) => {
        const parts = [];
        Object.entries(where || {}).forEach(([k, v], i) => {
            if (k !== spec.pk && !names.includes(k)) throw new Error(`Unknown column ${k}`);
            const c = spec.columns[k] || { type: 'int' };
            if (Array.isArray(v)) {
                if (!v.length) { parts.push('1 = 0'); return; }
                parts.push(`${k} IN (${v.map((x, j) => { params[`w${i}_${j}`] = { type: PARAM_TYPE[c.type](c), value: x }; return `@w${i}_${j}`; }).join(', ')})`);
            } else if (v === null) parts.push(`${k} IS NULL`);
            else { params[`w${i}`] = { type: PARAM_TYPE[c.type](c), value: v }; parts.push(`${k} = @w${i}`); }
        });
        return parts.length ? `WHERE ${parts.join(' AND ')}` : '';
    };

    const api = {
        spec,
        async list(where = {}, { orderBy = spec.orderBy || `${spec.pk} DESC` } = {}) {
            if (DEMO_MODE) {
                const rows = load().rows.filter((r) => matches(r, where));
                const [col, dir] = orderBy.split(/\s+/);
                const sgn = /desc/i.test(dir || '') ? -1 : 1;
                rows.sort((a, b) => (a[col] > b[col] ? sgn : a[col] < b[col] ? -sgn : 0));
                return rows.map((r) => outRow(spec, r));
            }
            await ensure();
            const params = {};
            const r = await query(`SELECT * FROM ${spec.table} ${whereSql(where, params)} ORDER BY ${orderBy}`, params);
            return r.recordset.map((x) => outRow(spec, x));
        },
        async get(id) {
            const rows = await api.list({ [spec.pk]: id });
            if (!rows.length) throw notFound(`${spec.label || 'Record'} not found.`);
            return rows[0];
        },
        async insert(row, userId = null) {
            const o = clean(row, { partial: false });
            if (DEMO_MODE) {
                const m = load();
                const rec = { [spec.pk]: ++m.seq, ...o, created_by: userId, created_at: new Date().toISOString(), updated_at: null };
                m.rows.push(rec); persist();
                return outRow(spec, rec);
            }
            await ensure();
            return api.get(await rawInsert(o, userId));
        },
        async update(id, patch) {
            const o = clean(patch, { partial: true });
            if (DEMO_MODE) {
                const m = load();
                const rec = m.rows.find((r) => String(r[spec.pk]) === String(id));
                if (!rec) throw notFound(`${spec.label || 'Record'} not found.`);
                Object.assign(rec, o, { updated_at: new Date().toISOString() }); persist();
                return outRow(spec, rec);
            }
            await ensure();
            const cols = Object.keys(o);
            if (!cols.length) return api.get(id);
            const params = { id: { type: sql.Int, value: Number(id) } };
            cols.forEach((k) => { params[k] = { type: PARAM_TYPE[spec.columns[k].type](spec.columns[k]), value: o[k] }; });
            const r = await query(`UPDATE ${spec.table} SET ${cols.map((k) => `${k} = @${k}`).join(', ')}, updated_at = SYSDATETIME() WHERE ${spec.pk} = @id`, params);
            if (!r.rowsAffected?.[0]) throw notFound(`${spec.label || 'Record'} not found.`);
            return api.get(id);
        },
        async remove(where) {
            if (typeof where !== 'object') where = { [spec.pk]: where };
            if (!Object.keys(where).length) throw new Error('remove() needs a filter');
            if (DEMO_MODE) {
                const m = load();
                const before = m.rows.length;
                m.rows = m.rows.filter((r) => !matches(r, where)); persist();
                return before - m.rows.length;
            }
            await ensure();
            const params = {};
            const r = await query(`DELETE FROM ${spec.table} ${whereSql(where, params)}`, params);
            return r.rowsAffected?.[0] || 0;
        },
    };
    byName.set(spec.table, api);
    return api;
}

/** Express helpers shared by the module controllers. */
const isHr = (user) => ['HR', 'SUPERADMIN', 'ADMIN'].includes(String(user?.role || '').toUpperCase());
const userId = (req) => req.user?.userId || req.user?.id || null;
const myEmpId = (req) => Number(req.user?.empId ?? req.user?.emp_id) || null;

/** Wrap an async handler: operational errors → their status, others → 500. */
const handle = (where, fn) => async (req, res) => {
    try {
        const out = await fn(req, res);
        if (out !== undefined && !res.headersSent) res.json({ success: true, data: out });
    } catch (err) {
        if (!err.isOperational) console.error(`[${where}]`, err);
        if (!res.headersSent) res.status(err.statusCode || 500).json({ success: false, message: err.isOperational ? err.message : 'Something went wrong. Please try again.' });
    }
};
const hrOnly = (req) => { if (!isHr(req.user)) { const e = new Error('Only HR can do this.'); e.statusCode = 403; e.isOperational = true; throw e; } };
const forbidden = (msg = 'Access denied.') => { const e = new Error(msg); e.statusCode = 403; e.isOperational = true; return e; };

/** All CREATE statements (used to write the migration file). */
const migrationSql = () => registry.filter((s) => !s.demoOnly).map(createSql).join('\nGO\n\n') + '\nGO\n';

/** Demo helpers: dates relative to today, so sample data always looks current. */
const daysFromToday = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymdLocal(d); };

export { table, defineTable, handle, isHr, hrOnly, forbidden, badRequest, notFound, userId, myEmpId, toYmd, migrationSql, daysFromToday, DEMO_MODE };
