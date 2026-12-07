/**
 * demo/mockDb.js — DEVELOPMENT-ONLY demo mode (no SQL Server needed).
 *
 * Turned on only by starting the server with the `--demo` flag
 * (`npm run dev:demo` / START_HRMS_DEMO.bat) and never when NODE_ENV=production.
 *
 * It patches the `mssql` library so every query is answered with generated
 * sample rows instead of going to the database:
 *   - SELECT  → rows built from the column names / aliases in the query
 *   - INSERT / UPDATE / DELETE → "success" (rowsAffected 1), nothing is stored
 *   - Login works for ANY username with the password DEMO_PASSWORD below.
 */
const sql = require('mssql');
const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = 'demo123';
const DEMO_HASH = bcrypt.hashSync(DEMO_PASSWORD, 8);

// ── Sample vocab ─────────────────────────────────────────────────────────────
const FIRST = ['Aarav', 'Priya', 'Rohan', 'Neha', 'Vikram', 'Ananya', 'Karan', 'Sneha', 'Arjun', 'Pooja', 'Rahul', 'Isha'];
const LAST  = ['Sharma', 'Verma', 'Gupta', 'Iyer', 'Patel', 'Reddy', 'Singh', 'Nair', 'Mehta', 'Khan', 'Das', 'Joshi'];
const DEPTS = ['Operations', 'Accounts', 'Customs Clearance', 'Air Export', 'Human Resources', 'Sales'];
const DESIG = ['Executive', 'Senior Executive', 'Manager', 'Assistant Manager', 'Team Lead', 'Officer'];
const BRANCH = ['Mumbai HO', 'Delhi', 'Chennai', 'Ahmedabad'];
const LEAVES = [['CL', 'Casual Leave'], ['SL', 'Sick Leave'], ['EL', 'Earned Leave'], ['LOP', 'Loss of Pay']];
const SHIFTS = ['General Shift', 'Morning Shift', 'Night Shift'];
const ROWS = 8;

const pick = (arr, i) => arr[i % arr.length];
const day = (offset) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + offset); return d; };

// Which days an attendance query asks for: one day (@attDate) or a month (@fromDate / @month+@year).
// Months after the current one have no rows yet; the current month only has rows up to today.
// 'YYYY-MM-DD' strings are read as local dates (new Date('2026-11-01') would be UTC midnight)
const asLocalDate = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)
  ? new Date(Number(v.slice(0, 4)), Number(v.slice(5, 7)) - 1, Number(v.slice(8, 10))) : new Date(v));

function attPeriod(p) {
  const now = new Date();
  if (p.attdate) { const d = asLocalDate(p.attdate); return { y: d.getFullYear(), m: d.getMonth() + 1, days: [d.getDate()] }; }
  const ref = p.fromdate ? asLocalDate(p.fromdate) : (p.year && p.month ? new Date(Number(p.year), Number(p.month) - 1, 1) : now);
  const y = ref.getFullYear(), m = ref.getMonth() + 1;
  const sel = y * 12 + m - 1, cur = now.getFullYear() * 12 + now.getMonth();
  const last = sel > cur ? 0 : sel === cur ? now.getDate() : new Date(y, m, 0).getDate();
  return { y, m, days: Array.from({ length: last }, (_, i) => i + 1) };
}

// ── Value for one column, from its name ──────────────────────────────────────
function valueFor(col, i, ctx) {
  const c = col.toLowerCase();
  const p = ctx.params;

  // Attendance rows are employees × days: row i = employee (i % 8) on day (i / 8)
  if (ctx.att) {
    const per = ctx.per;
    const e = i % ROWS, d = per.days[Math.floor(i / ROWS)];
    const k = e + 1, ms = per.y * 12 + per.m;            // month seed: every month looks different
    const sunday = new Date(per.y, per.m - 1, d).getDay() === 0;
    const code = sunday ? 'WO' : (k + d + ms) % 9 === 0 ? 'A' : (k * d + ms) % 11 === 0 ? 'L' : (k * d + ms) % 5 === 0 ? 'LT' : 'P';
    if (c === 'day' || /^day_?(no|num|of_month)?$/.test(c)) return d;
    if (/att_date|^date$|punch_date|work_date/.test(c)) return new Date(per.y, per.m - 1, d);
    if (c === 'att_status' || c === 'status') return code;
    if (/emp_id|^id$/.test(c)) return e + 1;
    if (/late_?min/.test(c)) return code === 'LT' ? 12 + e : 0;
    if (/ot_?min|overtime/.test(c)) return e % 3 === 0 ? 45 : 0;
    if (/work(ed)?_?min|total_?min|duration/.test(c)) return code === 'A' || code === 'L' || code === 'WO' ? 0 : 520 - e * 3;
    // SQL TIME/DATETIME columns arrive as Date objects (UTC clock = stored time)
    if (/punch_in|in_time|first_in/.test(c)) return code === 'A' || code === 'L' || code === 'WO' ? null : new Date(Date.UTC(1970, 0, 1, 9, code === 'LT' ? 42 : 5 + e * 3));
    if (/punch_out|out_time|last_out/.test(c)) return code === 'A' || code === 'L' || code === 'WO' ? null : new Date(Date.UTC(1970, 0, 1, 18, 35 + e));
    i = e;
  }

  // Bank accounts (emp_bank)
  if (c === 'account_number' || c === 'account_no') return `50100${String(123456789 + i * 7919).padStart(9, '0')}`;
  if (c === 'account_type') return 'SAVINGS';
  if (c === 'bank_name') return ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'][i % 4];
  if (c === 'ifsc_code') return ['HDFC0001234', 'ICIC0000456', 'SBIN0001789', 'UTIB0000321'][i % 4];
  if (p[c] !== undefined && p[c] !== null && !/date|^from|^to/.test(c)) return p[c];         // echo WHERE @col
  if (c === 'password_hash' || c === 'password') return DEMO_HASH;
  if (c === 'username' || c === 'user_name') return p.username || `demo${i + 1}`;
  // Demo roles: usernames containing "admin" or "hr" are the HR team (SUPERADMIN passes every
  // authorize() check); any other username is an ordinary employee (ESS only).
  if (c === 'role' || c === 'user_role') return /admin|hr/i.test(String(p.username || 'admin')) ? 'SUPERADMIN' : 'EMPLOYEE';
  if (/^is_(locked|deleted|blocked)$|locked$/.test(c)) return false;
  if (c === 'is_active' || c === 'active') return true;
  if (/^is_|^has_|^allow/.test(c)) return i % 3 === 0;
  if (c === 'login_attempts' || /attempts$/.test(c)) return 0;

  // Company holidays: a believable calendar around today (8 rows: 2 past, 6 upcoming)
  if (ctx.table === 'mst_holidays') {
    const H = [['Dussehra', -10, 'National'], ['Gandhi Jayanti', -21, 'National'], ['Diwali', 16, 'Festival'], ['Bhai Dooj', 18, 'Festival'],
      ['Guru Nanak Jayanti', 32, 'Festival'], ['Christmas', 63, 'National'], ["New Year's Day", 70, 'Optional'], ['Republic Day', 95, 'National']];
    const h = H[i % H.length];
    if (c === 'holiday_name') return h[0];
    if (c === 'holiday_date') return day(h[1]);
    if (c === 'holiday_type') return h[2];
    if (c === 'year') return day(h[1]).getFullYear();
  }

  // Dashboard 'pending approvals' uses short aliases: emp (name), type (leave type), role, reason
  if (c === 'emp') return `${pick(FIRST, i + 1)} ${pick(LAST, i + 1)}`;
  if (c === 'role' && /leave/.test(ctx.table || '')) return pick(DESIG, i + 1);
  if (c === 'type' && /leave/.test(ctx.table || '')) return pick(LEAVES, i)[1];
  if (c === 'reason' && /leave/.test(ctx.table || '')) return pick(['Family function at native place', 'Not feeling well, doctor advised rest', 'Personal work at bank', 'Child school annual day', 'Travelling for a wedding'], i);

  // Reporting lines for the org chart: 1 heads the company; 2–4 report to 1; 5–6 to 2; 7 to 3; 8 to 5
  if (c === 'reporting_to' || c === 'reporting_manager_id') return [null, 1, 1, 1, 2, 2, 3, 5][i % 8];

  // Loans & advances: believable rows (amount = 10 × monthly deduction, some months already recovered)
  if (ctx.table === 'emp_loans') {
    const emi = 2500 + (i % 3) * 1000;
    if (c === 'loan_type') return pick(['Salary Advance', 'Festival Advance', 'Medical Emergency', 'Personal Loan'], i);
    if (c === 'monthly_emi') return emi;
    if (c === 'total_amount') return emi * 10;
    if (c === 'months_left') return 3 + (i % 6);
    if (c === 'status') return i % 4 === 3 ? 'CLOSED' : 'ACTIVE';
    if (c === 'disbursement_date') return day(-30 * (4 + (i % 6)));
  }

  if (c === 'emp_status') return 'A';
  if (c === 'att_status') return pick(['P', 'P', 'P', 'LT', 'A', 'L'], i);
  if (/status$/.test(c)) return ctx.table && /leave|regulari|claim|advance|overtime|ticket|helpdesk|expense/.test(ctx.table)
    ? pick(['Pending', 'Approved', 'Pending', 'Rejected'], i) : 'Active';

  if (c === 'emp_code' || c === 'employee_code' || c === 'code' && ctx.table === 'emp_master') return `EMP-${String(1001 + i)}`;
  if (c === 'first_name' || c === 'firstname') return pick(FIRST, i);
  if (c === 'last_name' || c === 'lastname') return pick(LAST, i);
  if (c === 'middle_name') return '';
  if (/(^|_)(full_?name|emp_name|employee_name|name_full|employee)$/.test(c) || c === 'name' && /emp|user/.test(ctx.table || ''))
    return `${pick(FIRST, i)} ${pick(LAST, i)}`;
  if (/rating|score/.test(c)) return 3 + (i % 3);
  if (/cycle/.test(c) && !/_id$/.test(c)) return `FY ${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(2)} Annual`;
  if (/reporting|manager|approver|approved_by|created_by/.test(c) && !/_id$/.test(c)) return `${pick(FIRST, i + 5)} ${pick(LAST, i + 3)}`;
  if (/dept|department/.test(c) && !/_id$/.test(c)) return pick(DEPTS, i);
  if (/desig/.test(c) && !/_id$/.test(c)) return pick(DESIG, i);
  if (/branch|location|city/.test(c) && !/_id$/.test(c)) return pick(BRANCH, i);
  if (/leave_code|leave_type_code/.test(c)) return pick(LEAVES, i)[0];
  if (/leave_type|leave_name/.test(c) && !/_id$/.test(c)) return pick(LEAVES, i)[1];
  if (/shift/.test(c) && !/_id$|time|start|end/.test(c)) return pick(SHIFTS, i);
  if (/gender/.test(c)) return i % 2 ? 'Female' : 'Male';
  if (/email/.test(c)) return `${pick(FIRST, i).toLowerCase()}.${pick(LAST, i).toLowerCase()}@demo.local`;
  if (/phone|mobile|contact/.test(c)) return `98${String(10000000 + i * 1234567).slice(0, 8)}`;
  if (/pan/.test(c)) return `ABCDE${1000 + i}F`;
  if (/aadhar|aadhaar|uan|esic|pf_no|account_no|acc_no/.test(c)) return String(100000000000 + i * 7919);
  if (/ifsc/.test(c)) return 'HDFC0001234';
  if (/bank/.test(c) && !/_id$/.test(c)) return 'HDFC Bank';
  if (/photo|image|avatar|url|path|file/.test(c)) return null;
  if (c === 'dol' || /leaving|relieving/.test(c)) return null;   // nobody has left in the demo

  if (/(^|_)id$|_id$|^id_/.test(c)) return i + 1;
  if (/month$/.test(c)) return new Date().getMonth() + 1;
  if (/year$/.test(c)) return new Date().getFullYear();
  if (/punch_in|in_time|check_in|first_in/.test(c)) return new Date(Date.UTC(1970, 0, 1, 9, 5 + (i * 7) % 40));
  if (/punch_out|out_time|check_out|last_out/.test(c)) return new Date(Date.UTC(1970, 0, 1, 18, 2 + (i * 11) % 45));
  if (/start_time|from_time/.test(c)) return '09:30';
  if (/end_time|to_time/.test(c)) return '18:30';
  if (/^dob$|birth/.test(c)) return new Date(1985 + (i * 3) % 15, (i * 5) % 12, 1 + (i * 7) % 27);
  if (/doj|joining|join_date/.test(c)) {
    // two recent joiners so analytics and the joiners widget have something to show
    if (i === 6) { const d = new Date(); d.setMonth(d.getMonth() - 4); d.setDate(12); return d; }
    if (i === 5) { const d = new Date(); d.setMonth(d.getMonth() - 9); d.setDate(3); return d; }
    return new Date(2018 + i % 7, (i * 4) % 12, 1 + (i * 3) % 27);
  }
  if (/to_date|end_date|due_date|expiry|valid_to/.test(c)) return day(2 + i);
  if (/date|_at$|_on$|time$|timestamp/.test(c)) return day(-(i % 10));

  if (c === 'day' || /^day_?(no|num)$/.test(c)) return (i % 28) + 1;
  if (/missing|late_?min|ot_?min/.test(c)) return (i % 3) * 10;
  if (/mins?$|minutes|secs?$|seconds/.test(c)) return 480 + i * 7;
  if (/hours|hrs/.test(c)) return 8 + (i % 3) * 0.5;
  if (/days|qty|quantity|balance|^cnt$|count|total|^present$|on_leave|absent|late|^new_|_month$|^hp$|due|pending|approved|rejected|opening|closing|availed|used|credited|accrued|remaining|^no_of|notice_period|^in_|vacanc/.test(c))
    return /amount|amt|salary|pay/.test(c) ? 25000 + i * 1500 : (i % 4) + 2;
  if (/amount|amt|salary|pay|basic|gross|net|ctc|hra|allowance|deduction|tds|pf|esi|bonus|loan|advance|emi|outstanding|tax|rate|value|price|cost/.test(c))
    return 25000 + i * 1750;
  if (/percent|pct|_per$/.test(c)) return 10 + i;
  if (/(^|_)(remarks?|reason|notes?|description|comment|message|details?)$/.test(c)) return 'Demo data';
  if (/title|subject|heading/.test(c)) return `Demo ${col.replace(/_/g, ' ')} ${i + 1}`;
  if (/type|category|mode/.test(c)) return pick(['Regular', 'Standard', 'General'], i);
  return `${col.replace(/_/g, ' ')} ${i + 1}`;
}

// Default columns when a query uses SELECT *
const STAR_COLS = {
  emp_master: ['emp_id', 'emp_code', 'first_name', 'last_name', 'official_email', 'mobile', 'dept_id', 'dept_name', 'desig_id', 'desig_name', 'branch_name', 'doj', 'dob', 'gender', 'emp_status', 'shift_id', 'reporting_to'],
  mst_departments: ['dept_id', 'dept_code', 'dept_name', 'is_active'],
  mst_designations: ['desig_id', 'desig_code', 'desig_name', 'is_active'],
  mst_leave_types: ['leave_type_id', 'leave_code', 'leave_name', 'days_per_year', 'is_active'],
  mst_shifts: ['shift_id', 'shift_name', 'start_time', 'end_time', 'is_active'],
  mst_holidays: ['holiday_id', 'holiday_name', 'holiday_date', 'is_active'],
  sys_users: ['user_id', 'username', 'password_hash', 'role', 'is_active', 'is_locked', 'login_attempts', 'emp_id'],
};
const GENERIC_STAR = ['id', 'name', 'code', 'status', 'created_at'];

// ── Tiny SQL reader ──────────────────────────────────────────────────────────
function splitTop(text, sep) {
  const out = []; let depth = 0, q = false, cur = '';
  for (let k = 0; k < text.length; k++) {
    const ch = text[k];
    if (ch === "'") q = !q;
    if (!q) { if (ch === '(') depth++; else if (ch === ')') depth--; }
    if (!q && depth === 0 && ch === sep) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
function indexTop(text, re) {
  let depth = 0, q = false;
  for (let k = 0; k < text.length; k++) {
    const ch = text[k];
    if (ch === "'") q = !q;
    if (!q) { if (ch === '(') depth++; else if (ch === ')') depth--; }
    if (!q && depth === 0) { const m = re.exec(text.slice(k)); if (m && m.index === 0) return k; }
  }
  return -1;
}
const stripComments = (s) => s.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

function selectColumns(stmt) {
  const start = stmt.search(/\bSELECT\b/i);
  let body = stmt.slice(start + 6).replace(/^\s*(DISTINCT\s+)?(TOP\s*\(?\s*[\w@]+\s*\)?\s*(PERCENT\s+)?)?/i, '');
  const fromAt = indexTop(body, /^\s*FROM\b/i);
  const list = fromAt >= 0 ? body.slice(0, fromAt) : body.split(/\b(WHERE|ORDER|GROUP|UNION)\b/i)[0];
  const tableM = /\bFROM\s+(?:dbo\.)?\[?(\w+)\]?/i.exec(fromAt >= 0 ? body.slice(fromAt) : '');
  const table = tableM ? tableM[1].toLowerCase() : null;
  const cols = []; let aggOnly = true;
  for (let item of splitTop(list, ',')) {
    item = item.trim(); if (!item) continue;
    const isAgg = /^(ISNULL|COALESCE)?\s*\(?\s*(COUNT|SUM|AVG|MAX|MIN)\s*\(/i.test(item) || /^\d+(\.\d+)?(\s+AS\s+\w+)?$/i.test(item);
    if (!isAgg) aggOnly = false;
    if (/^(\w+\.)?\*$/.test(item)) { cols.push(...(STAR_COLS[table] || GENERIC_STAR)); continue; }
    let m = /\bAS\s+\[?([\w ]+?)\]?\s*$/i.exec(item) || /^\[?(\w+)\]?\s*=/.exec(item) || /[\s)\]]\[?([A-Za-z_]\w*)\]?$/.exec(item) || /(?:^|\.)\[?([A-Za-z_]\w*)\]?$/.exec(item);
    cols.push(m ? m[1].trim() : `col${cols.length + 1}`);
  }
  const grouped = /\bGROUP\s+BY\b/i.test(body);
  return { cols, table, single: (aggOnly && !grouped) || /\bTOP\s*\(?\s*1\b/i.test(stmt) };
}

const DEMO_SETTINGS = { COMPANY_NAME: 'Committed Cargo Care Limited', COMPANY_LOGO: null };

function rowsFor(stmt, params) {
  const { cols, table, single } = selectColumns(stmt);
  if (table === 'appsettings') {
    const keys = Object.keys(DEMO_SETTINGS).filter((k) => stmt.includes(`'${k}'`));
    return keys.map((k) => { const r = {}; cols.forEach((c) => { r[c] = /^\[?key\]?$/i.test(c) ? k : DEMO_SETTINGS[k]; }); return r; });
  }
  if (table === 'companybranches' && cols.includes('address')) {
    return [{ address: 'Unit 4, Cargo Complex, Sahar Road, Andheri East, Mumbai 400099' }];
  }
  const att = !!table && /^att_(daily|raw_punches)$/.test(table) && !single && !/\bGROUP\s+BY\b/i.test(stmt);
  const ctx = { table, params, att, per: att ? attPeriod(params) : null };
  const byKey = /\bWHERE\b[\s\S]*\b\w*(?:_id|id|username|emp_code)\s*=\s*@/i.test(stmt) && !/\bIN\s*\(/i.test(stmt);
  const today = new Date().getDate();
  const n = att ? ROWS * ctx.per.days.length : single ? 1 : byKey && /\b(user_id|username|token_hash|emp_code)\s*=\s*@/i.test(stmt) ? 1 : ROWS;
  const rows = [];
  for (let i = 0; i < n; i++) {
    const r = {};
    for (const c of cols) r[c] = valueFor(c, i, ctx);
    rows.push(r);
  }
  return rows;
}

function runSql(text, params) {
  const src = stripComments(String(text || ''));
  const recordsets = []; const rowsAffected = [];
  for (const raw of splitTop(src, ';')) {
    // A few multi-statement queries have no ';' between SELECTs: split at top-level line-start SELECTs
    const parts = raw.split(/\n(?=\s*SELECT\b)/i).reduce((acc, p) => {
      if (acc.length && /\b(UNION(\s+ALL)?|INSERT\s+INTO[\s\S]*|EXISTS\s*\(|\()\s*$/i.test(acc[acc.length - 1])) acc[acc.length - 1] += '\n' + p;
      else acc.push(p);
      return acc;
    }, []);
    for (let stmt of parts) {
      stmt = stmt.trim(); if (!stmt) continue;
      const kw = (/^\s*(\w+)/.exec(stmt) || [])[1]?.toUpperCase();
      if (kw === 'SELECT' || kw === 'WITH') {
        const finalSel = kw === 'WITH' ? stmt.slice(stmt.search(/\)\s*SELECT\b/i) + 1) : stmt;
        if (/\bINTO\s+#/i.test(finalSel)) { rowsAffected.push(ROWS); continue; }
        const rows = rowsFor(finalSel, params); recordsets.push(rows); rowsAffected.push(rows.length);
      } else if (kw === 'INSERT' || kw === 'UPDATE' || kw === 'DELETE' || kw === 'MERGE') {
        const out = /\bOUTPUT\s+([\s\S]+?)\s+(VALUES|SELECT|WHERE|FROM)\b/i.exec(stmt);
        if (out) {
          const cols = splitTop(out[1], ',').map((c) => (/(\w+)\s*$/.exec(c.trim()) || [])[1]).filter(Boolean);
          const r = {}; cols.forEach((c) => { r[c] = valueFor(c, 900, { params }); }); recordsets.push([r]);
        }
        rowsAffected.push(1);
      } else if (kw === 'IF' && /\bSELECT\b[\s\S]*\bSCOPE_IDENTITY|\bSELECT\s+1\b/i.test(stmt) === false) {
        rowsAffected.push(0);
      } else {
        rowsAffected.push(0);
      }
    }
  }
  return { recordsets, recordset: recordsets[0] || [], rowsAffected, output: {} };
}

// ── Patch mssql ──────────────────────────────────────────────────────────────
function paramsOf(req) {
  const out = {};
  for (const [k, v] of Object.entries(req.parameters || {})) out[k.toLowerCase()] = v && 'value' in v ? v.value : v;
  return out;
}

function install() {
  sql.Request.prototype.query = async function (text) {
    if (Array.isArray(text)) text = text.join('?');
    return runSql(text, paramsOf(this));
  };
  sql.Request.prototype.batch = sql.Request.prototype.query;
  sql.Request.prototype.execute = async function (proc) {
    return { recordsets: [], recordset: [], rowsAffected: [1], output: {}, returnValue: 0, procedure: proc };
  };
  sql.Transaction.prototype.begin = async function () { return this; };
  sql.Transaction.prototype.commit = async function () {};
  sql.Transaction.prototype.rollback = async function () {};

  const fakePool = {
    connected: true,
    request: () => new sql.Request(),
    transaction: () => new sql.Transaction(fakePool),
    close: async () => {},
    on: () => fakePool,
  };
  sql.connect = async () => fakePool;
  return { fakePool, DEMO_PASSWORD };
}

module.exports = { install, runSql, DEMO_PASSWORD };
