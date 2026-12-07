// config/db.js — MS SQL Connection Pool
const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
    server:   process.env.DB_SERVER || 'localhost',
    port:     parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_DATABASE || 'HRMS_DB',
    user:     process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt:              process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_CERT !== 'false',
        enableArithAbort:     true,
    },
    connectionTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 30000,
    requestTimeout:    parseInt(process.env.DB_REQUEST_TIMEOUT)    || 30000,
    pool: {
        max:               10,
        min:               2,
        idleTimeoutMillis: 30000,
    },
};

// ── DEMO MODE (development only) → no SQL Server needed ─────────────────────
// On with `npm run dev:demo` (--demo flag) or while the file hrms-backend/DEMO_MODE.flag exists.
// Never on when NODE_ENV=production. Delete the flag file to go back to the real database.
const DEMO_FLAG_FILE = require('path').join(__dirname, '..', 'DEMO_MODE.flag');
const DEMO_MODE = (process.argv.includes('--demo') || require('fs').existsSync(DEMO_FLAG_FILE))
    && process.env.NODE_ENV !== 'production';
let demoPool = null;
if (DEMO_MODE) {
    demoPool = require('../demo/mockDb').install().fakePool;
}

let pool = null;
let lastFailureAt = 0;
let lastFailureMsg = '';
const RETRY_AFTER_MS = 15000; // while the DB is down, fail fast instead of waiting 30s per request

const dbUnavailable = (msg) => {
    const e = new Error(`Database not reachable (${dbConfig.server}:${dbConfig.port}). ${msg}`);
    e.status = 503;
    e.code = 'DB_UNAVAILABLE';
    e.isOperational = true;  // errorHandler then returns 503 with this message
    return e;
};

/**
 * Get (or initialize) the connection pool
 */
async function getPool() {
    if (DEMO_MODE) return demoPool;
    if (pool && pool.connected) return pool;
    if (lastFailureAt && Date.now() - lastFailureAt < RETRY_AFTER_MS) {
        throw dbUnavailable(lastFailureMsg);
    }
    try {
        pool = await sql.connect(dbConfig);
        lastFailureAt = 0;
        console.log(`✅ MS SQL connected → ${dbConfig.server}/${dbConfig.database}`);
        return pool;
    } catch (err) {
        lastFailureAt = Date.now();
        lastFailureMsg = err.message;
        try { await sql.close(); } catch (e) { /* ignore */ }
        pool = null;
        console.error('❌ DB Connection failed:', err.message);
        throw dbUnavailable(err.message);
    }
}

const isConnected = () => DEMO_MODE || !!(pool && pool.connected);

/**
 * Execute a parameterized query
 * @param {string} query  — SQL string with @param placeholders
 * @param {object} params — { name: { type: sql.VarChar, value: 'xyz' } }
 */
async function query(queryStr, params = {}) {
    const p = await getPool();
    const req = p.request();
    for (const [key, { type, value }] of Object.entries(params)) {
        req.input(key, type, value);
    }
    return req.query(queryStr);
}

/**
 * Execute a stored procedure
 */
async function execProc(procName, params = {}) {
    const p = await getPool();
    const req = p.request();
    for (const [key, { type, value, dir }] of Object.entries(params)) {
        if (dir === 'out') req.output(key, type);
        else req.input(key, type, value);
    }
    return req.execute(procName);
}

/**
 * Begin a transaction
 */
async function beginTransaction() {
    const p = await getPool();
    const tx = new sql.Transaction(p);
    await tx.begin();
    return tx;
}

module.exports = { sql, getPool, isConnected, query, execProc, beginTransaction, DEMO_MODE };
// Some controllers (appraisals) do `await poolPromise`. A thenable that asks
// getPool() on every await — so it never rejects in the background at load time.
module.exports.poolPromise = { then: (onOk, onErr) => getPool().then(onOk, onErr) };
