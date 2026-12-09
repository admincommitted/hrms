/**
 * setup-env.js — creates hrms-backend/.env on first run (run by START_HRMS.bat).
 *
 * - Copies the DB settings from the old ../backend/.env
 * - Sets PORT=5100 and FRONTEND_URL=http://localhost:5174
 * - Generates NEW JWT secrets, so HRMS logins are separate from EDI logins
 *
 * Does nothing if .env already exists.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const target = path.join(__dirname, '.env');
// the old EDI backend's .env (EDI_AUTOMATION/backend/.env): HRMS now sits in EDI_AUTOMATION/hrms/backend
const source = path.join(__dirname, '..', '..', 'backend', '.env');

if (fs.existsSync(target)) {
  console.log('[setup-env] hrms-backend/.env already exists - leaving it as is.');
  process.exit(0);
}
if (!fs.existsSync(source)) {
  console.error('[setup-env] ../backend/.env not found. Copy .env.example to .env and fill in the DB settings.');
  process.exit(1);
}

let text = fs.readFileSync(source, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');

const set = (key, value) => {
  const re = new RegExp(`^${key}=.*$`, 'm');
  text = re.test(text) ? text.replace(re, `${key}=${value}`) : `${text.trimEnd()}\n${key}=${value}\n`;
};

set('PORT', '5100');
set('FRONTEND_URL', 'http://localhost:5174');
for (const key of ['JWT_SECRET', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']) {
  set(key, crypto.randomBytes(48).toString('base64url'));
}

text = '# HRMS backend (separated from EDI on 22-Oct-2026). JWT secrets are NEW and different from EDI.\n' + text;
fs.writeFileSync(target, text.replace(/\n/g, '\r\n'), 'utf8');
console.log('[setup-env] Created hrms-backend/.env (PORT 5100, new JWT secrets).');
