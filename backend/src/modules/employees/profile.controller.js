// HTTP handlers of the employee profile (mounted in employees.routes.js):
//   GET  /:id/family            family members + nominees
//   PUT  /:id/family            replace the family member list           (HR)
//   PUT  /:id/nominees          replace nominees of one nomination type  (HR)
//   GET  /:id/kyc               PAN / Aadhaar (masked) / UAN / ESIC + ID documents
//   PUT  /:id/kyc               update them                              (HR)
//   GET  /:id/job-history       timeline, newest first
//   POST /:id/job-history       add an event                             (HR)
//   DELETE /:id/job-history/:hid                                         (HR)
// Reads: self or HR. Writes: HR only.
import * as profileService from './profile.service.js';

const { isHr, canAccess, upper } = profileService;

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

/** Who does it: created_by / verified_by, the audit user and the IP. */
const actorOf = (req) => ({
  userId: req.user?.userId || null,
  auditUserId: req.user?.userId || req.user?.id || null,
  ip: req.ip,
});

// ── Family & nominees ────────────────────────────────────────────────────────
async function sendFamily(res, empId) {
  try {
    const data = await profileService.getFamily(empId);
    return res.json({ success: true, data });
  } catch (err) { return fail(res, 'getFamily', err); }
}

export async function getFamily(req, res) {
  const empId = empIdOr(res, req); if (!empId) return;
  return sendFamily(res, empId);
}

export async function saveFamily(req, res) {
  const empId = empIdOr(res, req, { write: true }); if (!empId) return;
  const v = profileService.validateMembers(req.body?.members);
  if (v.error) return bad(res, v.error, v.details);
  try {
    const demoAnswer = await profileService.saveFamily(empId, v.rows, actorOf(req));
    if (demoAnswer) return res.json({ success: true, ...demoAnswer });
    // live database: answer with the family as it is stored now
    return sendFamily(res, empId);
  } catch (err) { return fail(res, 'saveFamily', err); }
}

export async function saveNominees(req, res) {
  const empId = empIdOr(res, req, { write: true }); if (!empId) return;
  const type = upper(req.body?.nomination_type, 15);
  const v = profileService.validateNominees(type, req.body?.nominees);
  if (v.error) return bad(res, v.error, v.details);
  try {
    const demoAnswer = await profileService.saveNominees(empId, type, v.rows, actorOf(req));
    if (demoAnswer) return res.json({ success: true, ...demoAnswer });
    return sendFamily(res, empId);
  } catch (err) { return fail(res, 'saveNominees', err); }
}

// ── KYC ──────────────────────────────────────────────────────────────────────
async function sendKyc(res, req, empId, reveal) {
  try {
    const data = await profileService.getKyc(empId, reveal, actorOf(req));
    if (!data) return res.status(404).json({ success: false, message: 'Employee not found.' });
    return res.json({ success: true, data });
  } catch (err) { return fail(res, 'getKyc', err); }
}

export async function getKyc(req, res) {
  const empId = empIdOr(res, req); if (!empId) return;
  // Full Aadhaar only for HR, only when asked for, and the request is logged
  const reveal = req.query.reveal === '1' && isHr(req.user);
  return sendKyc(res, req, empId, reveal);
}

export async function saveKyc(req, res) {
  const empId = empIdOr(res, req, { write: true }); if (!empId) return;
  const kyc = profileService.parseKyc(req.body || {});
  if (kyc.errors.length) return bad(res, kyc.errors[0], kyc.errors);
  try {
    const demoAnswer = await profileService.saveKyc(empId, kyc, actorOf(req));
    if (demoAnswer) return res.json({ success: true, ...demoAnswer });
    // live database: answer with the stored KYC, Aadhaar masked
    return sendKyc(res, req, empId, false);
  } catch (err) { return fail(res, 'saveKyc', err); }
}

// ── Job history ──────────────────────────────────────────────────────────────
export async function getJobHistory(req, res) {
  const empId = empIdOr(res, req); if (!empId) return;
  try {
    const data = await profileService.getJobHistory(empId);
    return res.json({ success: true, data });
  } catch (err) { return fail(res, 'getJobHistory', err); }
}

export async function addJobHistory(req, res) {
  const empId = empIdOr(res, req, { write: true }); if (!empId) return;
  const { row, errors } = profileService.parseJobHistory(req.body || {});
  if (errors.length) return bad(res, errors[0], errors);
  try {
    const data = await profileService.addJobHistory(empId, row, actorOf(req));
    return res.status(201).json({ success: true, message: 'Added to job history.', data });
  } catch (err) { return fail(res, 'addJobHistory', err); }
}

export async function deleteJobHistory(req, res) {
  const empId = empIdOr(res, req, { write: true }); if (!empId) return;
  const hid = parseInt(req.params.hid, 10);
  if (!Number.isInteger(hid) || hid <= 0) return bad(res, 'Invalid history entry.');
  try {
    const removed = await profileService.deleteJobHistory(empId, hid, actorOf(req));
    if (!removed) return res.status(404).json({ success: false, message: 'Entry not found.' });
    return res.json({ success: true, message: 'Entry removed.' });
  } catch (err) { return fail(res, 'deleteJobHistory', err); }
}
