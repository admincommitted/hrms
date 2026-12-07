/**
 * Employee profile photo
 *   PUT    /api/employees/:id/photo   body: { image: "data:image/jpeg;base64,..." }
 *   DELETE /api/employees/:id/photo
 *
 * The browser crops and shrinks the picture (256×256 JPEG, ~20–40 KB) before
 * sending it, so no multipart / multer is needed. The file is written to
 * uploads/photos/ and its URL is stored in emp_master.profile_pic.
 *
 * Demo mode has no database, so the photo URLs are kept in
 * uploads/photos/demo-photos.json and laid over the mock rows.
 */
'use strict';

const fs   = require('fs');
const path = require('path');
const crypto = require('crypto');
const { sql, query, DEMO_MODE } = require('../config/db');

const DIR       = path.join(__dirname, '..', 'uploads', 'photos');
const DEMO_FILE = path.join(DIR, 'demo-photos.json');
const MAX_BYTES = 600 * 1024;                       // after decoding
const TYPES     = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const HR_ROLES  = ['HR', 'SUPERADMIN'];

const ensureDir = () => fs.mkdirSync(DIR, { recursive: true });

// ── Demo store ───────────────────────────────────────────────────────────────
const readDemo = () => {
    try { return JSON.parse(fs.readFileSync(DEMO_FILE, 'utf8')) || {}; } catch { return {}; }
};
const writeDemo = (map) => { ensureDir(); fs.writeFileSync(DEMO_FILE, JSON.stringify(map, null, 2)); };

/** Demo mode only: put saved photo URLs onto employee rows (by emp_id). */
const withDemoPhotos = (rows) => {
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

const currentUrl = async (empId) => {
    if (DEMO_MODE) return readDemo()[empId] || null;
    const r = await query('SELECT profile_pic FROM emp_master WHERE emp_id = @empId', { empId: { type: sql.Int, value: empId } });
    if (!r.recordset.length) return undefined;           // employee not found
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
        url:   { type: sql.VarChar(300), value: url },
        empId: { type: sql.Int, value: empId },
    });
};

// ── PUT /:id/photo ───────────────────────────────────────────────────────────
const setPhoto = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        if (!canEdit(req.user, empId)) return res.status(403).json({ success: false, message: 'Access denied.' });

        const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(req.body?.image || ''));
        if (!m) return res.status(400).json({ success: false, message: 'Send a JPG, PNG or WebP image.' });
        const buf = Buffer.from(m[2], 'base64');
        if (!buf.length) return res.status(400).json({ success: false, message: 'The image is empty.' });
        if (buf.length > MAX_BYTES) return res.status(413).json({ success: false, message: 'The photo is too large (max 600 KB after resizing).' });

        // Check the real file signature, not just the declared type
        const sig = buf.subarray(0, 12).toString('hex');
        const real = sig.startsWith('ffd8ff') ? 'image/jpeg'
            : sig.startsWith('89504e47') ? 'image/png'
            : (sig.startsWith('52494646') && buf.subarray(8, 12).toString() === 'WEBP') ? 'image/webp' : null;
        if (!real) return res.status(400).json({ success: false, message: 'That file is not a valid image.' });

        const old = await currentUrl(empId);
        if (old === undefined) return res.status(404).json({ success: false, message: 'Employee not found.' });

        ensureDir();
        const name = `emp_${empId}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}.${TYPES[real]}`;
        fs.writeFileSync(path.join(DIR, name), buf);
        const url = `/uploads/photos/${name}`;
        await saveUrl(empId, url);
        removeOldFile(old);

        return res.json({ success: true, message: 'Photo updated.', data: { emp_id: empId, profile_pic: url } });
    } catch (err) {
        console.error('[photo.controller] setPhoto:', err);
        return res.status(500).json({ success: false, message: 'Could not save the photo.', error: err.message });
    }
};

// ── DELETE /:id/photo ────────────────────────────────────────────────────────
const removePhoto = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        if (!canEdit(req.user, empId)) return res.status(403).json({ success: false, message: 'Access denied.' });
        const old = await currentUrl(empId);
        if (old === undefined) return res.status(404).json({ success: false, message: 'Employee not found.' });
        await saveUrl(empId, null);
        removeOldFile(old);
        return res.json({ success: true, message: 'Photo removed.', data: { emp_id: empId, profile_pic: null } });
    } catch (err) {
        console.error('[photo.controller] removePhoto:', err);
        return res.status(500).json({ success: false, message: 'Could not remove the photo.', error: err.message });
    }
};

module.exports = { setPhoto, removePhoto, withDemoPhotos };
