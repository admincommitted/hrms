// Employee profile photo.
// The browser crops and shrinks the picture (256×256 JPEG, ~20–40 KB) before sending it as a data URL, so no
// multipart / multer is needed. The file is written to uploads/photos/ and its URL is stored in emp_master.profile_pic.
// Demo mode has no database, so the photo URLs are kept in uploads/photos/demo-photos.json and laid over the mock rows.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { sql, query, DEMO_MODE } from '../../config/db.js';

const BACKEND_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const DIR = path.join(BACKEND_DIR, 'uploads', 'photos');
const DEMO_FILE = path.join(DIR, 'demo-photos.json');
const MAX_BYTES = 600 * 1024; // after decoding
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const HR_ROLES = ['HR', 'SUPERADMIN'];

/** An answer the controller sends as it is: `status` + { success: false, message }. */
const failure = (status, message) => Object.assign(new Error(message), { status, isAnswer: true });

const ensureDir = () => fs.mkdirSync(DIR, { recursive: true });

// ── Demo store ───────────────────────────────────────────────────────────────
const readDemo = () => {
  try { return JSON.parse(fs.readFileSync(DEMO_FILE, 'utf8')) || {}; } catch { return {}; }
};
const writeDemo = (map) => { ensureDir(); fs.writeFileSync(DEMO_FILE, JSON.stringify(map, null, 2)); };

/** Demo mode only: put saved photo URLs onto employee rows (by emp_id). */
export const withDemoPhotos = (rows) => {
  if (!DEMO_MODE) return rows;
  const map = readDemo();
  const one = (r) => (r && map[r.emp_id] ? { ...r, profile_pic: map[r.emp_id] } : r);
  return Array.isArray(rows) ? rows.map(one) : one(rows);
};

// Only delete files we created ourselves (uploads/photos/emp_*)
const removeOldFile = (url) => {
  const m = /^\/uploads\/photos\/(emp_[\w-]+\.(?:jpg|png|webp))$/.exec(String(url || ''));
  if (m) fs.unlink(path.join(DIR, m[1]), () => {});
};

const canEdit = (user, empId) =>
  HR_ROLES.includes(String(user?.role || '').toUpperCase()) || Number(user?.empId ?? user?.emp_id) === empId;

/** The stored photo URL, null when there is none, undefined when the employee does not exist. */
const currentUrl = async (empId) => {
  if (DEMO_MODE) return readDemo()[empId] || null;
  const r = await query('SELECT profile_pic FROM emp_master WHERE emp_id = @empId', { empId: { type: sql.Int, value: empId } });
  if (!r.recordset.length) return undefined; // employee not found
  return r.recordset[0].profile_pic || null;
};

const saveUrl = async (empId, url) => {
  if (DEMO_MODE) {
    const map = readDemo();
    if (url) map[empId] = url; else delete map[empId];
    writeDemo(map);
    return;
  }
  await query('UPDATE emp_master SET profile_pic = @url, updated_at = GETDATE() WHERE emp_id = @empId', {
    url: { type: sql.VarChar(300), value: url },
    empId: { type: sql.Int, value: empId },
  });
};

/** The numeric :id of an employee the user may change (self or HR), else a 400 / 403 answer. */
function editableEmployeeId(idParam, user) {
  const empId = parseInt(idParam, 10);
  if (isNaN(empId)) throw failure(400, 'Invalid employee ID.');
  if (!canEdit(user, empId)) throw failure(403, 'Access denied.');
  return empId;
}

/** The image type from the file signature (not the declared type), or null. */
function realImageType(buf) {
  const sig = buf.subarray(0, 12).toString('hex');
  if (sig.startsWith('ffd8ff')) return 'image/jpeg';
  if (sig.startsWith('89504e47')) return 'image/png';
  return (sig.startsWith('52494646') && buf.subarray(8, 12).toString() === 'WEBP') ? 'image/webp' : null;
}

/** PUT /:id/photo – stores the data-URL image as the employee's photo; the old file is removed. */
export async function setPhoto(idParam, user, image) {
  const empId = editableEmployeeId(idParam, user);

  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(image || ''));
  if (!m) throw failure(400, 'Send a JPG, PNG or WebP image.');
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length) throw failure(400, 'The image is empty.');
  if (buf.length > MAX_BYTES) throw failure(413, 'The photo is too large (max 600 KB after resizing).');

  const real = realImageType(buf);
  if (!real) throw failure(400, 'That file is not a valid image.');

  const old = await currentUrl(empId);
  if (old === undefined) throw failure(404, 'Employee not found.');

  ensureDir();
  const name = `emp_${empId}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}.${TYPES[real]}`;
  fs.writeFileSync(path.join(DIR, name), buf);
  const url = `/uploads/photos/${name}`;
  await saveUrl(empId, url);
  removeOldFile(old);

  return { emp_id: empId, profile_pic: url };
}

/** DELETE /:id/photo – clears the employee's photo and removes its file. */
export async function removePhoto(idParam, user) {
  const empId = editableEmployeeId(idParam, user);
  const old = await currentUrl(empId);
  if (old === undefined) throw failure(404, 'Employee not found.');
  await saveUrl(empId, null);
  removeOldFile(old);
  return { emp_id: empId, profile_pic: null };
}
