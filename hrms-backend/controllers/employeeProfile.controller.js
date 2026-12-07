/**
 * Employee profile — family & nominees, KYC / identity documents, job history.
 *
 * Routes (mounted in routes/employee.routes.js):
 *   GET  /api/employees/:id/family            family members + nominees
 *   PUT  /api/employees/:id/family            replace the family member list           (HR)
 *   PUT  /api/employees/:id/nominees          replace nominees of one nomination type  (HR)
 *   GET  /api/employees/:id/kyc               PAN / Aadhaar (masked) / UAN / ESIC + ID documents
 *   PUT  /api/employees/:id/kyc               update them                              (HR)
 *   GET  /api/employees/:id/job-history       timeline, newest first
 *   POST /api/employees/:id/job-history       add an event                             (HR)
 *   DELETE /api/employees/:id/job-history/:hid                                         (HR)
 *
 * Tables: emp_family_members, emp_nominees, emp_id_documents, emp_job_history
 * (created on first use — see ensureTables — and in db/migrations/2026_10_23_employee_profile.sql).
 * PAN, Aadhaar, UAN and ESIC stay on emp_master.
 *
 * Demo mode (no database): an in-memory store with sample data, so the screens
 * can be tried; changes last until the server restarts.
 */

'use strict';

const fs   = require('fs');
const path = require('path');
const { sql, query, beginTransaction, DEMO_MODE } = require('../config/db');

// ─────────────────────────────────────────────────────────────────────────────
// Reference lists
// ─────────────────────────────────────────────────────────────────────────────
const RELATIONS        = ['SPOUSE', 'FATHER', 'MOTHER', 'SON', 'DAUGHTER', 'BROTHER', 'SISTER', 'FATHER_IN_LAW', 'MOTHER_IN_LAW', 'OTHER'];
const GENDERS          = ['MALE', 'FEMALE', 'OTHER'];
const NOMINATION_TYPES = ['PF', 'EPS', 'GRATUITY', 'ESIC', 'INSURANCE'];
const ID_TYPES         = ['PASSPORT', 'DRIVING_LICENCE', 'VOTER_ID'];
const EVENT_TYPES      = ['JOINING', 'CONFIRMATION', 'PROMOTION', 'TRANSFER', 'INCREMENT', 'REDESIGNATION', 'OTHER'];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const isHr = (user) => ['HR', 'SUPERADMIN', 'ADMIN'].includes(String(user?.role || '').toUpperCase());
const canAccess = (user, empId) => isHr(user) || String(user?.empId) === String(empId);

const bad = (res, message, details) => res.status(400).json({ success: false, message, ...(details ? { details } : {}) });
const fail = (res, where, err) => {
    console.error(`[employeeProfile] ${where}:`, err);
    return res.status(err.statusCode || 500).json({ success: false, message: err.isOperational ? err.message : 'Something went wrong. Please try again.' });
};

/** Parse :id and check access. Returns the numeric id, or null after sending the error. */
function empIdOr(res, req, { write = false } = {}) {
    const empId = parseInt(req.params.id, 10);
    if (!Number.isInteger(empId) || empId <= 0) { bad(res, 'Invalid employee ID.'); return null; }
    if (write ? !isHr(req.user) : !canAccess(req.user, empId)) {
        res.status(403).json({ success: false, message: 'Access denied.' });
        return null;
    }
    return empId;
}

const clean = (v, max) => {
    if (v === undefined || v === null) return null;
    const s = String(v).trim();
    return s ? s.slice(0, max) : null;
};
const upper = (v, max) => { const s = clean(v, max); return s ? s.toUpperCase() : null; };

/** 'YYYY-MM-DD' (or Date) → 'YYYY-MM-DD', null if empty, undefined if invalid. */
function ymd(v) {
    if (v === undefined || v === null || v === '') return null;
    if (v instanceof Date) return isNaN(v) ? undefined : `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, '0')}-${String(v.getDate()).padStart(2, '0')}`;
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
    if (!m) return undefined;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.getMonth() === Number(m[2]) - 1 ? `${m[1]}-${m[2]}-${m[3]}` : undefined;
}
const todayYmd = () => ymd(new Date());
const ageOn = (dob) => {
    if (!dob) return null;
    const [y, m, d] = dob.split('-').map(Number); const t = new Date();
    let a = t.getFullYear() - y; if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) a--;
    return a;
};

// Aadhaar check digit (Verhoeff)
const VD = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
const VP = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];
const verhoeffOk = (num) => { let c = 0; [...num].reverse().forEach((ch, i) => { c = VD[c][VP[i % 8][Number(ch)]]; }); return c === 0; };

const maskAadhaar = (a) => (a ? `XXXX XXXX ${String(a).replace(/\D/g, '').slice(-4)}` : null);

/** Validate one statutory number. Returns an error message or null. */
function checkStatutory(field, value) {
    if (!value) return null;
    switch (field) {
        case 'pan_number':    return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value) ? null : 'PAN must look like ABCDE1234F.';
        case 'aadhar_number': return /^[2-9][0-9]{11}$/.test(value) && verhoeffOk(value) ? null : 'Aadhaar number is not valid (12 digits, check digit failed).';
        case 'uan_number':    return /^[0-9]{12}$/.test(value) ? null : 'UAN must be 12 digits.';
        case 'esic_number':   return /^([0-9]{10}|[0-9]{17})$/.test(value) ? null : 'ESIC IP number must be 10 or 17 digits.';
        default: return null;
    }
}
function checkIdDoc(type, number) {
    if (type === 'PASSPORT' && !/^[A-Z][0-9]{7}$/.test(number)) return 'Passport number must be a letter followed by 7 digits (e.g. K1234567).';
    if (type === 'VOTER_ID' && !/^[A-Z]{3}[0-9]{7}$/.test(number)) return 'Voter ID (EPIC) must be 3 letters and 7 digits.';
    if (type === 'DRIVING_LICENCE' && !/^[A-Z0-9-]{8,20}$/.test(number)) return 'Driving licence number should be 8–20 letters/digits.';
    return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Tables: created the first time they are needed (live database only)
// ─────────────────────────────────────────────────────────────────────────────
let tablesReady = null;
function ensureTables() {
    if (DEMO_MODE) return Promise.resolve();
    if (!tablesReady) {
        const file = path.join(__dirname, '..', 'db', 'migrations', '2026_10_23_employee_profile.sql');
        const batches = fs.readFileSync(file, 'utf8').split(/^\s*GO\s*$/m).map((b) => b.trim()).filter((b) => /CREATE TABLE/i.test(b));
        tablesReady = (async () => { for (const b of batches) await query(b); })()
            .catch((err) => { tablesReady = null; throw err; });   // try again next request
    }
    return tablesReady;
}

async function audit(req, empId, action, module, details) {
    if (DEMO_MODE) return;
    try {
        await query(
            `INSERT INTO sys_audit_log (user_id, emp_id, action, module, new_values, ip_address, created_at)
             VALUES (@uid, @empId, @action, @module, @details, @ip, GETDATE())`,
            {
                uid:     { type: sql.Int,            value: req.user?.userId || req.user?.id || null },
                empId:   { type: sql.Int,            value: empId },
                action:  { type: sql.VarChar(20),    value: action },
                module:  { type: sql.VarChar(30),    value: module },
                details: { type: sql.NVarChar(sql.MAX), value: JSON.stringify(details).slice(0, 4000) },
                ip:      { type: sql.VarChar(20),    value: String(req.ip || '').slice(0, 20) },
            },
        );
    } catch (_) { /* audit table missing or different — never block the main action */ }
}

// ─────────────────────────────────────────────────────────────────────────────
// Demo store (no database)
// ─────────────────────────────────────────────────────────────────────────────
const demo = new Map();
const DEMO_SURNAMES = ['Sharma', 'Verma', 'Gupta', 'Iyer', 'Patel', 'Reddy', 'Singh', 'Nair'];
function demoFor(empId) {
    if (!demo.has(empId)) {
        const s = DEMO_SURNAMES[(empId - 1) % DEMO_SURNAMES.length];
        const y = new Date().getFullYear();
        let id = empId * 100;
        demo.set(empId, {
            family: [
                { member_id: ++id, member_name: `Meera ${s}`,  relation: 'SPOUSE',   gender: 'FEMALE', dob: '1991-04-12', phone: '9810011122', occupation: 'Teacher', is_dependent: true },
                { member_id: ++id, member_name: `Ishaan ${s}`, relation: 'SON',      gender: 'MALE',   dob: `${y - 9}-08-03`, phone: null, occupation: 'Student', is_dependent: true },
                { member_id: ++id, member_name: `Rajesh ${s}`, relation: 'FATHER',   gender: 'MALE',   dob: '1958-01-25', phone: '9810033344', occupation: 'Retired', is_dependent: false },
            ],
            nominees: [
                { nominee_id: ++id, nomination_type: 'PF',       nominee_name: `Meera ${s}`,  relation: 'SPOUSE', dob: '1991-04-12', share_pct: 100, guardian_name: null, address: null },
                { nominee_id: ++id, nomination_type: 'GRATUITY', nominee_name: `Meera ${s}`,  relation: 'SPOUSE', dob: '1991-04-12', share_pct: 60,  guardian_name: null, address: null },
                { nominee_id: ++id, nomination_type: 'GRATUITY', nominee_name: `Ishaan ${s}`, relation: 'SON',    dob: `${y - 9}-08-03`, share_pct: 40, guardian_name: `Meera ${s}`, address: null },
            ],
            kyc: { pan_number: 'ABCPS1234K', aadhar_number: '234123412346', uan_number: '100123456789', esic_number: null },
            ids: [
                { id_doc_id: ++id, id_type: 'PASSPORT', id_number: 'K1234567', issue_date: '2019-06-10', expiry_date: '2029-06-09', issue_place: 'Delhi', is_verified: true },
            ],
            history: [
                { history_id: ++id, effective_date: '2018-01-01', event_type: 'JOINING',      to_department: 'Operations', to_designation: 'Executive', to_location: 'Mumbai HO', new_ctc: 360000, remarks: 'Joined on probation' },
                { history_id: ++id, effective_date: '2018-07-01', event_type: 'CONFIRMATION', remarks: 'Confirmed after 6 months probation', letter_ref: 'HR/CNF/2018/014' },
                { history_id: ++id, effective_date: '2020-04-01', event_type: 'INCREMENT',    old_ctc: 360000, new_ctc: 420000, remarks: 'Annual increment FY 2020-21' },
                { history_id: ++id, effective_date: '2022-04-01', event_type: 'PROMOTION',    from_designation: 'Executive', to_designation: 'Senior Executive', old_ctc: 420000, new_ctc: 540000, letter_ref: 'HR/PRM/2022/031' },
                { history_id: ++id, effective_date: '2024-10-15', event_type: 'TRANSFER',     from_location: 'Mumbai HO', to_location: 'Delhi Branch', remarks: 'Air export desk' },
            ],
            seq: id,
        });
    }
    return demo.get(empId);
}

// ─────────────────────────────────────────────────────────────────────────────
// Family & nominees
// ─────────────────────────────────────────────────────────────────────────────
function validateMembers(list) {
    if (!Array.isArray(list)) return { error: 'members must be a list.' };
    if (list.length > 30) return { error: 'At most 30 family members.' };
    const out = []; const errors = [];
    list.forEach((m, i) => {
        const row = {
            member_name:  clean(m.member_name, 100),
            relation:     upper(m.relation, 20),
            gender:       upper(m.gender, 10),
            dob:          ymd(m.dob),
            phone:        clean(m.phone, 15),
            occupation:   clean(m.occupation, 60),
            is_dependent: !!m.is_dependent,
        };
        const n = i + 1;
        if (!row.member_name) errors.push(`Row ${n}: name is required.`);
        if (!RELATIONS.includes(row.relation)) errors.push(`Row ${n}: choose a relation.`);
        if (row.gender && !GENDERS.includes(row.gender)) errors.push(`Row ${n}: gender is not valid.`);
        if (row.dob === undefined) errors.push(`Row ${n}: date of birth is not a valid date.`);
        else if (row.dob && row.dob > todayYmd()) errors.push(`Row ${n}: date of birth cannot be in the future.`);
        if (row.phone && !/^[0-9+\- ]{7,15}$/.test(row.phone)) errors.push(`Row ${n}: phone number is not valid.`);
        out.push(row);
    });
    const spouses = out.filter((r) => r.relation === 'SPOUSE').length;
    if (spouses > 1) errors.push('Only one spouse can be added.');
    return errors.length ? { error: errors[0], details: errors } : { rows: out };
}

function validateNominees(type, list) {
    if (!NOMINATION_TYPES.includes(type)) return { error: 'Choose a nomination type.' };
    if (!Array.isArray(list)) return { error: 'nominees must be a list.' };
    if (list.length > 10) return { error: 'At most 10 nominees per nomination.' };
    const out = []; const errors = [];
    list.forEach((m, i) => {
        const row = {
            nominee_name:  clean(m.nominee_name, 100),
            relation:      upper(m.relation, 20),
            dob:           ymd(m.dob),
            share_pct:     Math.round(Number(m.share_pct) * 100) / 100,
            guardian_name: clean(m.guardian_name, 100),
            address:       clean(m.address, 250),
        };
        const n = i + 1;
        if (!row.nominee_name) errors.push(`Nominee ${n}: name is required.`);
        if (!RELATIONS.includes(row.relation)) errors.push(`Nominee ${n}: choose a relation.`);
        if (row.dob === undefined) errors.push(`Nominee ${n}: date of birth is not a valid date.`);
        if (!(row.share_pct > 0 && row.share_pct <= 100)) errors.push(`Nominee ${n}: share must be between 1 and 100%.`);
        const age = ageOn(row.dob || null);
        if (age !== null && age < 18 && !row.guardian_name) errors.push(`Nominee ${n} is a minor: add a guardian.`);
        out.push(row);
    });
    const total = Math.round(out.reduce((s, r) => s + (r.share_pct || 0), 0) * 100) / 100;
    if (out.length && total !== 100) errors.push(`Shares add up to ${total}%. They must add up to exactly 100%.`);
    return errors.length ? { error: errors[0], details: errors } : { rows: out, total };
}

const getFamily = async (req, res) => {
    const empId = empIdOr(res, req); if (!empId) return;
    try {
        if (DEMO_MODE) { const d = demoFor(empId); return res.json({ success: true, data: { members: d.family, nominees: d.nominees } }); }
        await ensureTables();
        const p = { empId: { type: sql.Int, value: empId } };
        const [m, n] = await Promise.all([
            query(`SELECT member_id, member_name, relation, gender, CONVERT(char(10), dob, 23) AS dob, phone, occupation, is_dependent
                   FROM emp_family_members WHERE emp_id = @empId ORDER BY member_id`, p),
            query(`SELECT nominee_id, nomination_type, nominee_name, relation, CONVERT(char(10), dob, 23) AS dob, share_pct, guardian_name, address
                   FROM emp_nominees WHERE emp_id = @empId ORDER BY nomination_type, nominee_id`, p),
        ]);
        return res.json({ success: true, data: { members: m.recordset, nominees: n.recordset.map((r) => ({ ...r, share_pct: Number(r.share_pct) })) } });
    } catch (err) { return fail(res, 'getFamily', err); }
};

const saveFamily = async (req, res) => {
    const empId = empIdOr(res, req, { write: true }); if (!empId) return;
    const v = validateMembers(req.body?.members);
    if (v.error) return bad(res, v.error, v.details);
    try {
        if (DEMO_MODE) {
            const d = demoFor(empId);
            d.family = v.rows.map((r) => ({ member_id: ++d.seq, ...r }));
            return res.json({ success: true, message: 'Family details saved.', data: { members: d.family } });
        }
        await ensureTables();
        const tx = await beginTransaction();
        try {
            await new sql.Request(tx).input('empId', sql.Int, empId).query('DELETE FROM emp_family_members WHERE emp_id = @empId');
            for (const r of v.rows) {
                await new sql.Request(tx)
                    .input('empId', sql.Int, empId).input('name', sql.NVarChar(100), r.member_name).input('rel', sql.VarChar(20), r.relation)
                    .input('gender', sql.VarChar(10), r.gender).input('dob', sql.Date, r.dob).input('phone', sql.VarChar(15), r.phone)
                    .input('occ', sql.NVarChar(60), r.occupation).input('dep', sql.Bit, r.is_dependent ? 1 : 0).input('by', sql.Int, req.user?.userId || null)
                    .query(`INSERT INTO emp_family_members (emp_id, member_name, relation, gender, dob, phone, occupation, is_dependent, created_by)
                            VALUES (@empId, @name, @rel, @gender, @dob, @phone, @occ, @dep, @by)`);
            }
            await tx.commit();
        } catch (e) { await tx.rollback().catch(() => {}); throw e; }
        await audit(req, empId, 'UPDATE', 'EMP_FAMILY', { members: v.rows.length });
        req.params.id = String(empId);
        return getFamily(req, res);
    } catch (err) { return fail(res, 'saveFamily', err); }
};

const saveNominees = async (req, res) => {
    const empId = empIdOr(res, req, { write: true }); if (!empId) return;
    const type = upper(req.body?.nomination_type, 15);
    const v = validateNominees(type, req.body?.nominees);
    if (v.error) return bad(res, v.error, v.details);
    try {
        if (DEMO_MODE) {
            const d = demoFor(empId);
            d.nominees = d.nominees.filter((n) => n.nomination_type !== type).concat(v.rows.map((r) => ({ nominee_id: ++d.seq, nomination_type: type, ...r })));
            return res.json({ success: true, message: `${type} nominees saved.`, data: { nominees: d.nominees } });
        }
        await ensureTables();
        const tx = await beginTransaction();
        try {
            await new sql.Request(tx).input('empId', sql.Int, empId).input('type', sql.VarChar(15), type)
                .query('DELETE FROM emp_nominees WHERE emp_id = @empId AND nomination_type = @type');
            for (const r of v.rows) {
                await new sql.Request(tx)
                    .input('empId', sql.Int, empId).input('type', sql.VarChar(15), type).input('name', sql.NVarChar(100), r.nominee_name)
                    .input('rel', sql.VarChar(20), r.relation).input('dob', sql.Date, r.dob).input('share', sql.Decimal(5, 2), r.share_pct)
                    .input('guardian', sql.NVarChar(100), r.guardian_name).input('addr', sql.NVarChar(250), r.address).input('by', sql.Int, req.user?.userId || null)
                    .query(`INSERT INTO emp_nominees (emp_id, nomination_type, nominee_name, relation, dob, share_pct, guardian_name, address, created_by)
                            VALUES (@empId, @type, @name, @rel, @dob, @share, @guardian, @addr, @by)`);
            }
            await tx.commit();
        } catch (e) { await tx.rollback().catch(() => {}); throw e; }
        await audit(req, empId, 'UPDATE', 'EMP_NOMINEES', { type, nominees: v.rows.length });
        req.params.id = String(empId);
        return getFamily(req, res);
    } catch (err) { return fail(res, 'saveNominees', err); }
};

// ─────────────────────────────────────────────────────────────────────────────
// KYC
// ─────────────────────────────────────────────────────────────────────────────
const shapeKyc = (k, ids, reveal) => ({
    pan_number:    k.pan_number || null,
    aadhar_number: reveal ? (k.aadhar_number || null) : maskAadhaar(k.aadhar_number),
    aadhar_masked: !reveal && !!k.aadhar_number,
    uan_number:    k.uan_number || null,
    esic_number:   k.esic_number || null,
    documents:     ids.map((r) => ({ ...r, is_verified: !!r.is_verified })),
});

const getKyc = async (req, res) => {
    const empId = empIdOr(res, req); if (!empId) return;
    // Full Aadhaar only for HR, only when asked for, and the request is logged
    const reveal = req.query.reveal === '1' && isHr(req.user);
    try {
        if (DEMO_MODE) { const d = demoFor(empId); return res.json({ success: true, data: shapeKyc(d.kyc, d.ids, reveal) }); }
        await ensureTables();
        const p = { empId: { type: sql.Int, value: empId } };
        const [k, ids] = await Promise.all([
            query('SELECT pan_number, aadhar_number, uan_number, esic_number FROM emp_master WHERE emp_id = @empId', p),
            query(`SELECT id_doc_id, id_type, id_number, CONVERT(char(10), issue_date, 23) AS issue_date, CONVERT(char(10), expiry_date, 23) AS expiry_date,
                          issue_place, is_verified FROM emp_id_documents WHERE emp_id = @empId ORDER BY id_type`, p),
        ]);
        if (!k.recordset.length) return res.status(404).json({ success: false, message: 'Employee not found.' });
        if (reveal) await audit(req, empId, 'VIEW', 'EMP_AADHAAR', { revealed: true });
        return res.json({ success: true, data: shapeKyc(k.recordset[0], ids.recordset, reveal) });
    } catch (err) { return fail(res, 'getKyc', err); }
};

const saveKyc = async (req, res) => {
    const empId = empIdOr(res, req, { write: true }); if (!empId) return;
    const b = req.body || {};
    const fields = {
        pan_number:    upper(b.pan_number, 10),
        uan_number:    clean(b.uan_number, 12)?.replace(/\s/g, '') || null,
        esic_number:   clean(b.esic_number, 17)?.replace(/\s/g, '') || null,
    };
    // A masked Aadhaar coming back unchanged means "keep the stored one"
    const aRaw = clean(b.aadhar_number, 20);
    const keepAadhaar = !!aRaw && /X/i.test(aRaw);
    if (!keepAadhaar) fields.aadhar_number = aRaw ? aRaw.replace(/\s/g, '') : null;

    const errors = Object.entries(fields).map(([f, v]) => checkStatutory(f, v)).filter(Boolean);

    const docs = Array.isArray(b.documents) ? b.documents : [];
    if (docs.length > 10) errors.push('At most 10 identity documents.');
    const seen = new Set();
    const rows = docs.map((d, i) => {
        const r = {
            id_type: upper(d.id_type, 20), id_number: upper(d.id_number, 30)?.replace(/\s/g, '') || null,
            issue_date: ymd(d.issue_date), expiry_date: ymd(d.expiry_date), issue_place: clean(d.issue_place, 60), is_verified: !!d.is_verified,
        };
        const n = i + 1;
        if (!ID_TYPES.includes(r.id_type)) errors.push(`Document ${n}: choose a document type.`);
        else if (seen.has(r.id_type)) errors.push(`Document ${n}: ${r.id_type.replace('_', ' ').toLowerCase()} is listed twice.`);
        seen.add(r.id_type);
        if (!r.id_number) errors.push(`Document ${n}: number is required.`);
        else { const e = checkIdDoc(r.id_type, r.id_number); if (e) errors.push(`Document ${n}: ${e}`); }
        if (r.issue_date === undefined || r.expiry_date === undefined) errors.push(`Document ${n}: a date is not valid.`);
        else if (r.issue_date && r.expiry_date && r.expiry_date <= r.issue_date) errors.push(`Document ${n}: expiry must be after the issue date.`);
        return r;
    });
    if (errors.length) return bad(res, errors[0], errors);

    try {
        if (DEMO_MODE) {
            const d = demoFor(empId);
            Object.assign(d.kyc, fields);
            d.ids = rows.map((r) => ({ id_doc_id: ++d.seq, ...r }));
            return res.json({ success: true, message: 'KYC details saved.', data: shapeKyc(d.kyc, d.ids, false) });
        }
        await ensureTables();
        const tx = await beginTransaction();
        try {
            const upd = new sql.Request(tx).input('empId', sql.Int, empId)
                .input('pan', sql.NVarChar(20), fields.pan_number).input('uan', sql.NVarChar(20), fields.uan_number).input('esic', sql.NVarChar(20), fields.esic_number)
                .input('aad', sql.NVarChar(20), keepAadhaar ? null : fields.aadhar_number).input('keepAad', sql.Bit, keepAadhaar ? 1 : 0);
            const r = await upd.query(`UPDATE emp_master
                SET pan_number = @pan, uan_number = @uan, esic_number = @esic,
                    aadhar_number = CASE WHEN @keepAad = 1 THEN aadhar_number ELSE @aad END,
                    updated_at = GETDATE()
                WHERE emp_id = @empId`);
            if (!r.rowsAffected[0]) { const e = new Error('Employee not found.'); e.statusCode = 404; e.isOperational = true; throw e; }
            await new sql.Request(tx).input('empId', sql.Int, empId).query('DELETE FROM emp_id_documents WHERE emp_id = @empId');
            for (const d of rows) {
                await new sql.Request(tx).input('empId', sql.Int, empId).input('type', sql.VarChar(20), d.id_type).input('num', sql.VarChar(30), d.id_number)
                    .input('iss', sql.Date, d.issue_date).input('exp', sql.Date, d.expiry_date).input('place', sql.NVarChar(60), d.issue_place)
                    .input('ver', sql.Bit, d.is_verified ? 1 : 0).input('by', sql.Int, d.is_verified ? (req.user?.userId || null) : null)
                    .query(`INSERT INTO emp_id_documents (emp_id, id_type, id_number, issue_date, expiry_date, issue_place, is_verified, verified_by, verified_at)
                            VALUES (@empId, @type, @num, @iss, @exp, @place, @ver, @by, CASE WHEN @ver = 1 THEN GETDATE() END)`);
            }
            await tx.commit();
        } catch (e) { await tx.rollback().catch(() => {}); throw e; }
        await audit(req, empId, 'UPDATE', 'EMP_KYC', { fields: Object.keys(fields), documents: rows.map((d) => d.id_type) });
        req.params.id = String(empId); req.query = {};
        return getKyc(req, res);
    } catch (err) { return fail(res, 'saveKyc', err); }
};

// ─────────────────────────────────────────────────────────────────────────────
// Job history
// ─────────────────────────────────────────────────────────────────────────────
const getJobHistory = async (req, res) => {
    const empId = empIdOr(res, req); if (!empId) return;
    try {
        if (DEMO_MODE) {
            const d = demoFor(empId);
            return res.json({ success: true, data: [...d.history].sort((a, b) => (a.effective_date < b.effective_date ? 1 : -1)) });
        }
        await ensureTables();
        const r = await query(`SELECT history_id, CONVERT(char(10), effective_date, 23) AS effective_date, event_type,
                                      from_department, to_department, from_designation, to_designation, from_location, to_location,
                                      old_ctc, new_ctc, letter_ref, remarks
                               FROM emp_job_history WHERE emp_id = @empId ORDER BY effective_date DESC, history_id DESC`,
                               { empId: { type: sql.Int, value: empId } });
        const rows = r.recordset.map((x) => ({ ...x, old_ctc: x.old_ctc == null ? null : Number(x.old_ctc), new_ctc: x.new_ctc == null ? null : Number(x.new_ctc) }));
        // Older employees have no history rows yet: show their joining from emp_master
        if (!rows.some((x) => x.event_type === 'JOINING')) {
            const j = await query('SELECT CONVERT(char(10), doj, 23) AS doj FROM emp_master WHERE emp_id = @empId', { empId: { type: sql.Int, value: empId } });
            if (j.recordset[0]?.doj) rows.push({ history_id: null, effective_date: j.recordset[0].doj, event_type: 'JOINING', remarks: 'From the joining date on the employee record', derived: true });
        }
        return res.json({ success: true, data: rows });
    } catch (err) { return fail(res, 'getJobHistory', err); }
};

const addJobHistory = async (req, res) => {
    const empId = empIdOr(res, req, { write: true }); if (!empId) return;
    const b = req.body || {};
    const row = {
        effective_date: ymd(b.effective_date), event_type: upper(b.event_type, 20),
        from_department: clean(b.from_department, 100), to_department: clean(b.to_department, 100),
        from_designation: clean(b.from_designation, 100), to_designation: clean(b.to_designation, 100),
        from_location: clean(b.from_location, 100), to_location: clean(b.to_location, 100),
        old_ctc: b.old_ctc === '' || b.old_ctc == null ? null : Number(b.old_ctc),
        new_ctc: b.new_ctc === '' || b.new_ctc == null ? null : Number(b.new_ctc),
        letter_ref: clean(b.letter_ref, 60), remarks: clean(b.remarks, 500),
    };
    const errors = [];
    if (!row.effective_date) errors.push('Effective date is required.');
    if (!EVENT_TYPES.includes(row.event_type)) errors.push('Choose what happened (promotion, transfer, …).');
    for (const k of ['old_ctc', 'new_ctc']) if (row[k] !== null && !(Number.isFinite(row[k]) && row[k] >= 0 && row[k] < 1e11)) errors.push('CTC must be a positive amount.');
    if (row.event_type === 'PROMOTION' || row.event_type === 'REDESIGNATION') { if (!row.to_designation) errors.push('Add the new designation.'); }
    if (row.event_type === 'TRANSFER' && !row.to_department && !row.to_location) errors.push('Add the new department or location.');
    if (row.event_type === 'INCREMENT' && row.new_ctc === null) errors.push('Add the new CTC.');
    if (errors.length) return bad(res, errors[0], errors);
    try {
        if (DEMO_MODE) {
            const d = demoFor(empId); const rec = { history_id: ++d.seq, ...row }; d.history.push(rec);
            return res.status(201).json({ success: true, message: 'Added to job history.', data: rec });
        }
        await ensureTables();
        const r = await query(`INSERT INTO emp_job_history (emp_id, effective_date, event_type, from_department, to_department, from_designation, to_designation,
                                                            from_location, to_location, old_ctc, new_ctc, letter_ref, remarks, created_by)
                               OUTPUT INSERTED.history_id
                               VALUES (@empId, @eff, @type, @fd, @td, @fg, @tg, @fl, @tl, @oc, @nc, @ref, @rem, @by)`, {
            empId: { type: sql.Int, value: empId }, eff: { type: sql.Date, value: row.effective_date }, type: { type: sql.VarChar(20), value: row.event_type },
            fd: { type: sql.NVarChar(100), value: row.from_department }, td: { type: sql.NVarChar(100), value: row.to_department },
            fg: { type: sql.NVarChar(100), value: row.from_designation }, tg: { type: sql.NVarChar(100), value: row.to_designation },
            fl: { type: sql.NVarChar(100), value: row.from_location }, tl: { type: sql.NVarChar(100), value: row.to_location },
            oc: { type: sql.Decimal(14, 2), value: row.old_ctc }, nc: { type: sql.Decimal(14, 2), value: row.new_ctc },
            ref: { type: sql.NVarChar(60), value: row.letter_ref }, rem: { type: sql.NVarChar(500), value: row.remarks },
            by: { type: sql.Int, value: req.user?.userId || null },
        });
        await audit(req, empId, 'CREATE', 'EMP_JOB_HISTORY', row);
        return res.status(201).json({ success: true, message: 'Added to job history.', data: { history_id: r.recordset[0].history_id, ...row } });
    } catch (err) { return fail(res, 'addJobHistory', err); }
};

const deleteJobHistory = async (req, res) => {
    const empId = empIdOr(res, req, { write: true }); if (!empId) return;
    const hid = parseInt(req.params.hid, 10);
    if (!Number.isInteger(hid) || hid <= 0) return bad(res, 'Invalid history entry.');
    try {
        if (DEMO_MODE) {
            const d = demoFor(empId); const before = d.history.length;
            d.history = d.history.filter((h) => h.history_id !== hid);
            if (d.history.length === before) return res.status(404).json({ success: false, message: 'Entry not found.' });
            return res.json({ success: true, message: 'Entry removed.' });
        }
        await ensureTables();
        const r = await query('DELETE FROM emp_job_history WHERE history_id = @hid AND emp_id = @empId',
            { hid: { type: sql.Int, value: hid }, empId: { type: sql.Int, value: empId } });
        if (!r.rowsAffected[0]) return res.status(404).json({ success: false, message: 'Entry not found.' });
        await audit(req, empId, 'DELETE', 'EMP_JOB_HISTORY', { history_id: hid });
        return res.json({ success: true, message: 'Entry removed.' });
    } catch (err) { return fail(res, 'deleteJobHistory', err); }
};

module.exports = {
    getFamily, saveFamily, saveNominees,
    getKyc, saveKyc,
    getJobHistory, addJobHistory, deleteJobHistory,
    // exported for tests
    _validate: { validateMembers, validateNominees, checkStatutory, checkIdDoc, verhoeffOk },
};
