// HTTP handlers of /api/masters (and the alias /api/hr-masters): read the request, call masters.service, send the answer.
import * as mastersService from './masters.service.js';

/** A refused request (400 / 404) is answered as it is; any other error is logged and answered 500. */
function sendError(res, err, where) {
  if (err.isAnswer) return res.status(err.status).json({ success: false, message: err.message, ...err.extra });
  console.error(`[${where}]`, err);
  return res.status(500).json({ success: false, message: 'Internal server error', data: null });
}

/** GET handlers of the plain lists: { success, message, data: rows }. */
const listHandler = (load, message, where) => async (req, res) => {
  try {
    const data = await load(req);
    return res.json({ success: true, message, data });
  } catch (err) {
    return sendError(res, err, where);
  }
};

/** POST handlers: 201 { success, message, data: { id } }. */
const createHandler = (create, message, where) => async (req, res) => {
  try {
    const id = await create(req.body);
    return res.status(201).json({ success: true, message, data: { id } });
  } catch (err) {
    return sendError(res, err, where);
  }
};

/** PUT /:id handlers that get the numeric id: { success, message, data: { id } }. */
const updateHandler = (update, message, where) => async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await update(id, req.body);
    return res.json({ success: true, message, data: { id } });
  } catch (err) {
    return sendError(res, err, where);
  }
};

/** PUT /:id handlers that get :id as it came: { success, message, data: { id: parseInt(id) } }. */
const updateByParamHandler = (update, message, where) => async (req, res) => {
  try {
    const { id } = req.params;
    await update(id, req.body);
    return res.json({ success: true, message, data: { id: parseInt(id) } });
  } catch (err) {
    return sendError(res, err, where);
  }
};

// ── Departments ──────────────────────────────────────────────────────────────
export const getDepartments = listHandler(() => mastersService.listDepartments(), 'Departments fetched', 'getDepartments');
export const createDepartment = createHandler(mastersService.createDepartment, 'Department created', 'createDepartment');
export const updateDepartment = updateByParamHandler(mastersService.updateDepartment, 'Department updated', 'updateDepartment');

// ── Designations ─────────────────────────────────────────────────────────────
export const getDesignations = listHandler(() => mastersService.listDesignations(), 'Designations fetched', 'getDesignations');
export const createDesignation = createHandler(mastersService.createDesignation, 'Designation created', 'createDesignation');
export const updateDesignation = updateByParamHandler(mastersService.updateDesignation, 'Designation updated', 'updateDesignation');

// ── Shifts ───────────────────────────────────────────────────────────────────
export const getShifts = listHandler(() => mastersService.listShifts(), 'Shifts fetched', 'getShifts');
export const createShift = createHandler(mastersService.createShift, 'Shift created', 'createShift');
export const updateShift = updateByParamHandler(mastersService.updateShift, 'Shift updated', 'updateShift');

// ── Leave types ──────────────────────────────────────────────────────────────
export const getLeaveTypes = listHandler(() => mastersService.listLeaveTypes(), 'Leave types fetched', 'getLeaveTypes');
export const createLeaveType = createHandler(mastersService.createLeaveType, 'Leave type created', 'createLeaveType');
export const updateLeaveType = updateHandler(mastersService.updateLeaveType, 'Leave type updated', 'updateLeaveType');

// ── Holidays ─────────────────────────────────────────────────────────────────
export const getHolidays = listHandler((req) => mastersService.listHolidays(req.query), 'Holidays fetched', 'getHolidays');
export const createHoliday = createHandler(mastersService.createHoliday, 'Holiday created', 'createHoliday');
export const updateHoliday = updateByParamHandler(mastersService.updateHoliday, 'Holiday updated', 'updateHoliday');

// ── Company profile ──────────────────────────────────────────────────────────
export async function getCompanyProfile(req, res) {
  try {
    const data = await mastersService.getCompanyProfile();
    return res.json({ success: true, data });
  } catch (err) {
    console.error('[getCompanyProfile]', err);
    return res.status(500).json({ success: false, data: null });
  }
}

// ── Pay components ───────────────────────────────────────────────────────────
export const getPayComponents = listHandler(() => mastersService.listPayComponents(), 'Pay components fetched', 'getPayComponents');
export const createPayComponent = createHandler(mastersService.createPayComponent, 'Pay component created', 'createPayComponent');
export const updatePayComponent = updateHandler(mastersService.updatePayComponent, 'Pay component updated', 'updatePayComponent');

// ── App settings (payslip, biometrics, statutory, policies) and tax slabs: an error answers 500 without a log ──
export async function getAppSettings(req, res) {
  try {
    const data = await mastersService.getAppSettings();
    return res.json({ success: true, data });
  } catch (err) { return res.status(500).json({ success: false, data: null }); }
}

export async function updateAppSettings(req, res) {
  try {
    await mastersService.updateAppSettings(req.body);
    return res.json({ success: true, message: 'Settings updated' });
  } catch (err) { return res.status(500).json({ success: false, data: null }); }
}

export async function getTaxSlabs(req, res) {
  try {
    const data = await mastersService.listTaxSlabs();
    return res.json({ success: true, data });
  } catch (err) { return res.status(500).json({ success: false, data: null }); }
}

// ── Branches ─────────────────────────────────────────────────────────────────
export async function getBranches(req, res) {
  try {
    const data = await mastersService.listBranches();
    return res.json({ success: true, data });
  } catch (err) {
    console.error('[getBranches]', err.message);
    return res.status(500).json({ success: false, data: [] });
  }
}

export async function createBranch(req, res) {
  try {
    await mastersService.createBranch(req.body);
    return res.json({ success: true, message: 'Branch created successfully' });
  } catch (err) {
    if (err.isAnswer) return res.status(err.status).json({ success: false, message: err.message, ...err.extra });
    console.error('[createBranch]', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
}
