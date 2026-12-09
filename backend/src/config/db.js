// The MS SQL connection pool (or the demo-mode fake pool): one pool for the whole backend.
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sql from 'mssql';
import { install as installDemoDb } from '../demo/mockDb.js';

const BACKEND_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const dbConfig = {
  server: process.env.DB_SERVER || 'localhost',
  port: parseInt(process.env.DB_PORT) || 1433,
  database: process.env.DB_DATABASE || 'HRMS_DB',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_CERT !== 'false',
    enableArithAbort: true,
  },
  connectionTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 30000,
  requestTimeout: parseInt(process.env.DB_REQUEST_TIMEOUT) || 30000,
  pool: {
    max: 10,
    min: 2,
    idleTimeoutMillis: 30000,
  },
};

// ── DEMO MODE (development only) → no SQL Server needed ─────────────────────
// On with `npm run dev:demo` (--demo flag) or while the file backend/DEMO_MODE.flag exists.
// Never on when NODE_ENV=production. Delete the flag file to go back to the real database.
const DEMO_FLAG_FILE = path.join(BACKEND_DIR, 'DEMO_MODE.flag');
export const DEMO_MODE = (process.argv.includes('--demo') || fs.existsSync(DEMO_FLAG_FILE))
  && process.env.NODE_ENV !== 'production';
const demoPool = DEMO_MODE ? installDemoDb().fakePool : null;

let pool = null;
let lastFailureAt = 0;
let lastFailureMsg = '';
const RETRY_AFTER_MS = 15000; // while the DB is down, fail fast instead of waiting 30s per request

const dbUnavailable = (msg) => {
  const e = new Error(`Database not reachable (${dbConfig.server}:${dbConfig.port}). ${msg}`);
  e.status = 503;
  e.code = 'DB_UNAVAILABLE';
  e.isOperational = true; // the error handler then answers 503 with this message
  return e;
};

/** The connection pool (connects on first use). */
export async function getPool() {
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
    try { await sql.close(); } catch { /* ignore */ }
    pool = null;
    console.error('❌ DB Connection failed:', err.message);
    throw dbUnavailable(err.message);
  }
}

export const isConnected = () => DEMO_MODE || !!(pool && pool.connected);

/**
 * A parameterised query.
 * @param {string} queryStr SQL with @param placeholders
 * @param {object} params { name: { type: sql.VarChar, value: 'xyz' } }
 */
export async function query(queryStr, params = {}) {
  const p = await getPool();
  const req = p.request();
  for (const [key, { type, value }] of Object.entries(params)) {
    req.input(key, type, value);
  }
  return req.query(queryStr);
}

/** Runs a stored procedure (dir: 'out' marks an output parameter). */
export async function execProc(procName, params = {}) {
  const p = await getPool();
  const req = p.request();
  for (const [key, { type, value, dir }] of Object.entries(params)) {
    if (dir === 'out') req.output(key, type);
    else req.input(key, type, value);
  }
  return req.execute(procName);
}

/** Starts a transaction. */
export async function beginTransaction() {
  const p = await getPool();
  const tx = new sql.Transaction(p);
  await tx.begin();
  return tx;
}

// Some modules (appraisals) do `await poolPromise`: a thenable that asks getPool() on every await,
// so it never rejects in the background at load time.
export const poolPromise = { then: (onOk, onErr) => getPool().then(onOk, onErr) };

export { sql };
export default { sql, getPool, isConnected, query, execProc, beginTransaction, DEMO_MODE, poolPromise };
