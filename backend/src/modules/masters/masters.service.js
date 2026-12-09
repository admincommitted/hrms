// Master / reference data: departments, designations, shifts, leave types, holidays, pay components, company profile,
// app settings, tax slabs and branches. Writes are HR / Admin only (checked in the routes).
import { sql, getPool } from '../../config/db.js';

/** An answer the controller sends as it is: `status` + { success: false, message, ...extra }. */
const failure = (status, message, extra = { data: null }) => Object.assign(new Error(message), { status, extra, isAnswer: true });
/** 400 with data: null */
const invalid = (message) => failure(400, message);
/** 404 '<entity> not found' with data: null */
const notFound = (entity) => failure(404, `${entity} not found`);

/** null / undefined stay null (= keep the stored value); anything else is 1 or 0. */
const flag = (value) => (value === undefined || value === null ? null : (value ? 1 : 0));

// ══════════════════════════════════════════════════════════════════════════════
// DEPARTMENTS
// ══════════════════════════════════════════════════════════════════════════════

/** GET /departments – every department (active or not), by name. */
export async function listDepartments() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT dept_id, dept_name, is_active FROM mst_departments
      ORDER BY dept_name
    `);
  return result.recordset;
}

/** POST /departments – body: { dept_name, dept_code, hod_emp_id }. Returns the new id. */
export async function createDepartment({ dept_name, dept_code, hod_emp_id }) {
  if (!dept_name || !dept_code) throw invalid('dept_name and dept_code are required');

  const pool = await getPool();

  // Duplicate code check (AND 1=0: it never finds one – kept as it was)
  const dup = await pool.request()
    .input('code', sql.NVarChar, dept_code.trim().toUpperCase())
    .query(`SELECT id FROM mst_departments WHERE dept_code = @code AND 1=0`);
  if (dup.recordset.length) throw invalid(`dept_code '${dept_code}' already exists`);

  const result = await pool.request()
    .input('deptName', sql.NVarChar(100), dept_name.trim())
    .input('deptCode', sql.NVarChar(20), dept_code.trim().toUpperCase())
    .input('hodEmpId', sql.NVarChar, hod_emp_id || null)
    .query(`
        INSERT INTO mst_departments (dept_name, dept_code, hod_emp_id, is_active, created_on)
        OUTPUT INSERTED.id
        VALUES (@deptName, @deptCode, @hodEmpId, 1, GETDATE())
      `);

  return result.recordset[0].id;
}

/** PUT /departments/:id – body: { dept_name, dept_code, hod_emp_id, is_active }. */
export async function updateDepartment(idParam, { dept_name, dept_code, hod_emp_id, is_active }) {
  const pool = await getPool();

  const existing = await pool.request().input('id', sql.Int, parseInt(idParam)).query(`SELECT id FROM mst_departments WHERE id = @id`);
  if (!existing.recordset.length) throw notFound('Department');

  await pool.request()
    .input('id', sql.Int, parseInt(idParam))
    .input('deptName', sql.NVarChar(100), dept_name)
    .input('deptCode', sql.NVarChar(20), dept_code?.trim().toUpperCase())
    .input('hodEmpId', sql.NVarChar, hod_emp_id || null)
    .input('isActive', sql.Bit, is_active !== undefined ? is_active : 1)
    .query(`
        UPDATE mst_departments
        SET dept_name = ISNULL(@deptName, dept_name),
            dept_code = ISNULL(@deptCode, dept_code),
            hod_emp_id = @hodEmpId,
            is_active = @isActive,
            updated_on = GETDATE()
        WHERE id = @id
      `);
}

// ══════════════════════════════════════════════════════════════════════════════
// DESIGNATIONS
// ══════════════════════════════════════════════════════════════════════════════

/** GET /designations – the active designations, by name. */
export async function listDesignations() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT desig_id, desig_name, is_active
      FROM mst_designations
      WHERE is_active = 1
      ORDER BY desig_name
    `);
  return result.recordset;
}

/** POST /designations – body: { designation_name, grade, department_id }. Returns the new id. */
export async function createDesignation({ designation_name, grade, department_id }) {
  if (!designation_name) throw invalid('designation_name is required');

  const pool = await getPool();
  const result = await pool.request()
    .input('name', sql.NVarChar(100), designation_name.trim())
    .input('grade', sql.NVarChar(20), grade || null)
    .input('deptId', sql.Int, department_id || null)
    .query(`
        INSERT INTO mst_designations (designation_name, grade, department_id, is_active, created_on)
        OUTPUT INSERTED.id
        VALUES (@name, @grade, @deptId, 1, GETDATE())
      `);

  return result.recordset[0].id;
}

/** PUT /designations/:id – body: { designation_name, grade, department_id, is_active }. */
export async function updateDesignation(idParam, { designation_name, grade, department_id, is_active }) {
  const pool = await getPool();

  const existing = await pool.request().input('id', sql.Int, parseInt(idParam)).query(`SELECT id FROM mst_designations WHERE id = @id`);
  if (!existing.recordset.length) throw notFound('Designation');

  await pool.request()
    .input('id', sql.Int, parseInt(idParam))
    .input('name', sql.NVarChar(100), designation_name)
    .input('grade', sql.NVarChar(20), grade || null)
    .input('deptId', sql.Int, department_id || null)
    .input('isActive', sql.Bit, is_active !== undefined ? is_active : 1)
    .query(`
        UPDATE designations
        SET designation_name = ISNULL(@name, designation_name),
            grade      = @grade,
            department_id = @deptId,
            is_active  = @isActive,
            updated_on = GETDATE()
        WHERE id = @id
      `);
}

// ══════════════════════════════════════════════════════════════════════════════
// SHIFTS
// ══════════════════════════════════════════════════════════════════════════════

/** GET /shifts – the active shifts, by name. */
export async function listShifts() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT shift_id, shift_code, shift_name, in_time, out_time, shift_hours,
             grace_in_mins, is_night_shift, is_active
      FROM mst_shifts
      WHERE is_active = 1
      ORDER BY shift_name
    `);
  return result.recordset;
}

/**
 * POST /shifts – body: { shift_name, shift_code, start_time, end_time, shift_hours (default 8),
 * grace_time_minutes (default 10), is_night_shift }. Returns the new id.
 */
export async function createShift({ shift_name, shift_code, start_time, end_time, shift_hours, grace_time_minutes = 10, is_night_shift = 0 }) {
  if (!shift_name || !start_time || !end_time) throw invalid('shift_name, start_time and end_time are required');

  const pool = await getPool();
  const result = await pool.request()
    .input('name', sql.NVarChar(100), shift_name.trim())
    .input('code', sql.NVarChar(20), shift_code?.trim() || null)
    .input('startTime', sql.NVarChar(10), start_time)
    .input('endTime', sql.NVarChar(10), end_time)
    .input('shiftHours', sql.Decimal(4, 2), parseFloat(shift_hours) || 8)
    .input('graceMinutes', sql.Int, parseInt(grace_time_minutes))
    .input('isNight', sql.Bit, is_night_shift ? 1 : 0)
    .query(`
        INSERT INTO mst_shifts (shift_name, shift_code, start_time, end_time, shift_hours, grace_time_minutes, is_night_shift, is_active, created_on)
        OUTPUT INSERTED.id
        VALUES (@name, @code, @startTime, @endTime, @shiftHours, @graceMinutes, @isNight, 1, GETDATE())
      `);

  return result.recordset[0].id;
}

/** PUT /shifts/:id – body: the fields of createShift + is_active. */
export async function updateShift(idParam, body) {
  const { shift_name, shift_code, start_time, end_time, shift_hours, grace_time_minutes, is_night_shift, is_active } = body;
  const pool = await getPool();

  const existing = await pool.request().input('id', sql.Int, parseInt(idParam)).query(`SELECT id FROM mst_shifts WHERE id = @id`);
  if (!existing.recordset.length) throw notFound('Shift');

  await pool.request()
    .input('id', sql.Int, parseInt(idParam))
    .input('name', sql.NVarChar(100), shift_name)
    .input('code', sql.NVarChar(20), shift_code || null)
    .input('startTime', sql.NVarChar(10), start_time)
    .input('endTime', sql.NVarChar(10), end_time)
    .input('shiftHours', sql.Decimal(4, 2), parseFloat(shift_hours) || null)
    .input('graceMinutes', sql.Int, parseInt(grace_time_minutes) || null)
    .input('isNight', sql.Bit, is_night_shift ? 1 : 0)
    .input('isActive', sql.Bit, is_active !== undefined ? is_active : 1)
    .query(`
        UPDATE shifts
        SET shift_name   = ISNULL(@name, shift_name),
            shift_code   = ISNULL(@code, shift_code),
            start_time   = ISNULL(@startTime, start_time),
            end_time     = ISNULL(@endTime, end_time),
            shift_hours  = ISNULL(@shiftHours, shift_hours),
            grace_time_minutes = ISNULL(@graceMinutes, grace_time_minutes),
            is_night_shift = @isNight,
            is_active    = @isActive,
            updated_on   = GETDATE()
        WHERE id = @id
      `);
}

// ══════════════════════════════════════════════════════════════════════════════
// LEAVE TYPES
// ══════════════════════════════════════════════════════════════════════════════

/** GET /leave-types – the active leave types, by name. */
export async function listLeaveTypes() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT leave_type_id, leave_code, leave_name, max_annual_days,
             carry_forward, max_carry_days, applicable_to,
             allow_half_day, is_paid, is_active
      FROM mst_leave_types
      WHERE is_active = 1
      ORDER BY leave_name
    `);
  return result.recordset;
}

// mst_leave_types keeps ALL / MALE / FEMALE in applicable_to; the API also takes All / Male / Female
const applicableTo = (gender) => (gender ? String(gender).trim().toUpperCase() : null);

/**
 * POST /leave-types – body: { leave_type_name | leave_name, leave_type_code | leave_code, days_entitled | max_annual_days,
 * carry_forward_allowed, max_carry_forward_days, applicable_gender, is_paid, allow_half_day, min_notice_days }.
 * Returns the new id.
 */
export async function createLeaveType(b) {
  const name = b.leave_type_name || b.leave_name;
  const code = b.leave_type_code || b.leave_code;
  const days = b.days_entitled ?? b.max_annual_days;
  if (!name || !code || days === undefined || days === null || days === '') {
    throw invalid('leave_type_name, leave_type_code and days_entitled are required');
  }

  const pool = await getPool();
  const dup = await pool.request().input('code', sql.VarChar(10), String(code).trim().toUpperCase())
    .query('SELECT leave_type_id FROM mst_leave_types WHERE leave_code = @code');
  if (dup.recordset.length) throw invalid(`leave code '${code}' already exists`);

  const result = await pool.request()
    .input('name', sql.NVarChar(100), String(name).trim())
    .input('code', sql.VarChar(10), String(code).trim().toUpperCase())
    .input('days', sql.Int, parseInt(days, 10) || 0)
    .input('carryForward', sql.Bit, b.carry_forward_allowed ? 1 : 0)
    .input('maxCarry', sql.Int, parseInt(b.max_carry_forward_days, 10) || 0)
    .input('applicableTo', sql.VarChar(10), applicableTo(b.applicable_gender) || 'ALL')
    .input('isPaid', sql.Bit, b.is_paid === undefined ? 1 : (b.is_paid ? 1 : 0))
    .input('halfDay', sql.Bit, b.allow_half_day === undefined ? 1 : (b.allow_half_day ? 1 : 0))
    .input('noticeDays', sql.Int, parseInt(b.min_notice_days, 10) || 0)
    .query(`
        INSERT INTO mst_leave_types (leave_code, leave_name, is_paid, carry_forward, max_carry_days, max_annual_days,
                                     min_notice_days, allow_half_day, applicable_to, is_active, created_at)
        OUTPUT INSERTED.leave_type_id
        VALUES (@code, @name, @isPaid, @carryForward, @maxCarry, @days, @noticeDays, @halfDay, @applicableTo, 1, GETDATE())
      `);

  return result.recordset[0].leave_type_id;
}

/** PUT /leave-types/:id – the fields of createLeaveType (except the code) + is_active; empty ones keep the stored value. */
export async function updateLeaveType(id, b) {
  const pool = await getPool();

  const existing = await pool.request().input('id', sql.Int, id).query('SELECT leave_type_id FROM mst_leave_types WHERE leave_type_id = @id');
  if (!existing.recordset.length) throw notFound('Leave Type');

  const days = b.days_entitled ?? b.max_annual_days;
  await pool.request()
    .input('id', sql.Int, id)
    .input('name', sql.NVarChar(100), b.leave_type_name || b.leave_name || null)
    .input('days', sql.Int, days === undefined || days === null || days === '' ? null : parseInt(days, 10))
    .input('carryForward', sql.Bit, flag(b.carry_forward_allowed))
    .input('maxCarry', sql.Int, b.max_carry_forward_days === undefined ? null : parseInt(b.max_carry_forward_days, 10) || 0)
    .input('applicableTo', sql.VarChar(10), applicableTo(b.applicable_gender))
    .input('isPaid', sql.Bit, flag(b.is_paid))
    .input('isActive', sql.Bit, flag(b.is_active))
    .query(`
        UPDATE mst_leave_types
        SET leave_name      = ISNULL(@name, leave_name),
            max_annual_days = ISNULL(@days, max_annual_days),
            carry_forward   = ISNULL(@carryForward, carry_forward),
            max_carry_days  = ISNULL(@maxCarry, max_carry_days),
            applicable_to   = ISNULL(@applicableTo, applicable_to),
            is_paid         = ISNULL(@isPaid, is_paid),
            is_active       = ISNULL(@isActive, is_active)
        WHERE leave_type_id = @id
      `);
}

// ══════════════════════════════════════════════════════════════════════════════
// HOLIDAYS
// ══════════════════════════════════════════════════════════════════════════════

/** GET /holidays?year= (default: this year) – the holidays of the year by date. */
export async function listHolidays({ year = new Date().getFullYear() }) {
  const pool = await getPool();
  const result = await pool.request()
    .input('year', sql.Int, parseInt(year))
    .query(`
        SELECT holiday_id, holiday_name, holiday_date, holiday_type, year, is_active
        FROM mst_holidays
        WHERE year = @year
        ORDER BY holiday_date
      `);
  return result.recordset;
}

/** POST /holidays – body: { holiday_name, holiday_date, holiday_type (default National) }; one holiday per date. */
export async function createHoliday({ holiday_name, holiday_date, holiday_type = 'National' }) {
  if (!holiday_name || !holiday_date) throw invalid('holiday_name and holiday_date are required');

  const pool = await getPool();

  const dup = await pool.request()
    .input('date', sql.Date, new Date(holiday_date))
    .query(`SELECT holiday_id FROM mst_holidays WHERE holiday_date = @date`);
  if (dup.recordset.length) throw invalid('A holiday already exists on this date');

  const result = await pool.request()
    .input('name', sql.NVarChar(100), holiday_name.trim())
    .input('date', sql.Date, new Date(holiday_date))
    .input('type', sql.NVarChar(50), holiday_type)
    .input('year', sql.Int, new Date(holiday_date).getFullYear())
    .query(`
        INSERT INTO mst_holidays (holiday_name, holiday_date, holiday_type, year, is_active, created_at)
        OUTPUT INSERTED.holiday_id
        VALUES (@name, @date, @type, @year, 1, GETDATE())
      `);

  return result.recordset[0].holiday_id;
}

/** PUT /holidays/:id – body: { holiday_name, holiday_date, holiday_type, is_active }; empty ones keep the stored value. */
export async function updateHoliday(idParam, { holiday_name, holiday_date, holiday_type, is_active }) {
  const pool = await getPool();

  const existing = await pool.request().input('id', sql.Int, parseInt(idParam)).query(`SELECT holiday_id FROM mst_holidays WHERE holiday_id = @id`);
  if (!existing.recordset.length) throw notFound('Holiday');

  await pool.request()
    .input('id', sql.Int, parseInt(idParam))
    .input('name', sql.NVarChar(100), holiday_name || null)
    .input('date', sql.Date, holiday_date ? new Date(holiday_date) : null)
    .input('type', sql.NVarChar(50), holiday_type || null)
    .input('year', sql.Int, holiday_date ? new Date(holiday_date).getFullYear() : null)
    .input('isActive', sql.Bit, is_active !== undefined ? (is_active ? 1 : 0) : null)
    .query(`
        UPDATE mst_holidays
        SET holiday_name = ISNULL(@name, holiday_name),
            holiday_date = ISNULL(@date, holiday_date),
            year         = ISNULL(@year, year),
            holiday_type = ISNULL(@type, holiday_type),
            is_active    = ISNULL(@isActive, is_active)
        WHERE holiday_id = @id
      `);
}

// ══════════════════════════════════════════════════════════════════════════════
// COMPANY PROFILE
// ══════════════════════════════════════════════════════════════════════════════

/** GET /company-profile – name and logo from AppSettings, address of the default branch (with fallbacks). */
export async function getCompanyProfile() {
  const pool = await getPool();
  const nameRes = await pool.request().query("SELECT value FROM AppSettings WHERE [key] = 'COMPANY_NAME'");
  const addrRes = await pool.request().query("SELECT address FROM CompanyBranches WHERE isDefault = 1");
  const logoRes = await pool.request().query("SELECT value FROM AppSettings WHERE [key] = 'COMPANY_LOGO'");

  return {
    company_name: nameRes.recordset.length ? nameRes.recordset[0].value : 'GLOBAL TECH PVT LTD',
    address: addrRes.recordset.length ? addrRes.recordset[0].address : '123, BUSINESS PARK, MUMBAI',
    logo_url: logoRes.recordset.length ? logoRes.recordset[0].value : null,
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// PAY COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════

/** GET /pay-components – every pay component, in display order. */
export async function listPayComponents() {
  const pool = await getPool();
  const result = await pool.request().query(`
      SELECT comp_id, comp_code, comp_name, comp_type, calc_type,
             calc_value, is_taxable, is_pf_applicable, is_esi_applicable,
             display_order, is_active
      FROM mst_pay_components
      ORDER BY display_order, comp_name
    `);
  return result.recordset;
}

// mst_pay_components keeps EARNING / DEDUCTION and FIXED / PERCENT / FORMULA; the API also takes Earning / Fixed ...
const upper = (value) => (value ? String(value).trim().toUpperCase() : null);
const calcTypeOf = (value) => { const t = upper(value); return t === 'PERCENTAGE' ? 'PERCENT' : t; };
const calcValueOf = (value) => (value === undefined || value === '' ? null : parseFloat(value));

/**
 * POST /pay-components – body: { component_name | comp_name, component_code | comp_code, component_type | comp_type,
 * calculation_type | calc_type, calc_value, percentage_of | calc_on_comp, is_taxable, is_pf_applicable,
 * is_esi_applicable, display_order }. Returns the new id.
 */
export async function createPayComponent(b) {
  const name = b.component_name || b.comp_name;
  const code = upper(b.component_code || b.comp_code);
  const type = upper(b.component_type || b.comp_type);
  if (!name || !code || !type) throw invalid('component_name, component_code and component_type are required');
  if (!['EARNING', 'DEDUCTION'].includes(type)) throw invalid("component_type must be 'Earning' or 'Deduction'");

  const pool = await getPool();
  const dup = await pool.request().input('code', sql.VarChar(20), code)
    .query('SELECT comp_id FROM mst_pay_components WHERE comp_code = @code');
  if (dup.recordset.length) throw invalid(`component_code '${code}' already exists`);

  const result = await pool.request()
    .input('name', sql.NVarChar(100), String(name).trim())
    .input('code', sql.VarChar(20), code)
    .input('type', sql.VarChar(20), type)
    .input('calcType', sql.VarChar(20), calcTypeOf(b.calculation_type || b.calc_type) || 'FIXED')
    .input('calcValue', sql.Decimal(10, 4), calcValueOf(b.calc_value))
    .input('calcOn', sql.VarChar(20), upper(b.percentage_of || b.calc_on_comp))
    .input('isTaxable', sql.Bit, b.is_taxable === undefined ? 1 : (b.is_taxable ? 1 : 0))
    .input('isPf', sql.Bit, b.is_pf_applicable ? 1 : 0)
    .input('isEsi', sql.Bit, b.is_esi_applicable ? 1 : 0)
    .input('order', sql.Int, parseInt(b.display_order, 10) || 99)
    .query(`
        INSERT INTO mst_pay_components (comp_code, comp_name, comp_type, calc_type, calc_value, calc_on_comp, is_taxable,
                                        is_pf_applicable, is_esi_applicable, display_order, is_active, created_at)
        OUTPUT INSERTED.comp_id
        VALUES (@code, @name, @type, @calcType, @calcValue, @calcOn, @isTaxable, @isPf, @isEsi, @order, 1, GETDATE())
      `);

  return result.recordset[0].comp_id;
}

/** PUT /pay-components/:id – the fields of createPayComponent (except code / pf / esi / order) + is_active. */
export async function updatePayComponent(id, b) {
  const pool = await getPool();

  const existing = await pool.request().input('id', sql.Int, id).query('SELECT comp_id FROM mst_pay_components WHERE comp_id = @id');
  if (!existing.recordset.length) throw notFound('Pay Component');

  const type = upper(b.component_type || b.comp_type);
  if (type && !['EARNING', 'DEDUCTION'].includes(type)) throw invalid("component_type must be 'Earning' or 'Deduction'");

  await pool.request()
    .input('id', sql.Int, id)
    .input('name', sql.NVarChar(100), b.component_name || b.comp_name || null)
    .input('type', sql.VarChar(20), type)
    .input('calcType', sql.VarChar(20), calcTypeOf(b.calculation_type || b.calc_type))
    .input('calcValue', sql.Decimal(10, 4), calcValueOf(b.calc_value))
    .input('calcOn', sql.VarChar(20), upper(b.percentage_of || b.calc_on_comp))
    .input('isTaxable', sql.Bit, flag(b.is_taxable))
    .input('isActive', sql.Bit, flag(b.is_active))
    .query(`
        UPDATE mst_pay_components
        SET comp_name    = ISNULL(@name, comp_name),
            comp_type    = ISNULL(@type, comp_type),
            calc_type    = ISNULL(@calcType, calc_type),
            calc_value   = ISNULL(@calcValue, calc_value),
            calc_on_comp = ISNULL(@calcOn, calc_on_comp),
            is_taxable   = ISNULL(@isTaxable, is_taxable),
            is_active    = ISNULL(@isActive, is_active)
        WHERE comp_id = @id
      `);
}

// ══════════════════════════════════════════════════════════════════════════════
// APP SETTINGS, TAX SLABS, BRANCHES
// ══════════════════════════════════════════════════════════════════════════════

/** GET /app-settings – the payslip / biometrics / statutory / policies settings as { key: value }. */
export async function getAppSettings() {
  const pool = await getPool();
  const result = await pool.request().query("SELECT [key], value, [group] FROM AppSettings WHERE [group] IN ('payslip', 'biometrics', 'statutory', 'policies')");
  const settings = {};
  result.recordset.forEach((r) => { settings[r.key] = r.value; });
  return settings;
}

/** PUT /app-settings – body: { KEY: value, … } (e.g. { PS_SHOW_LOGO: '1' }); only existing keys are updated. */
export async function updateAppSettings(settings) {
  const pool = await getPool();
  for (const [key, val] of Object.entries(settings)) {
    await pool.request()
      .input('key', sql.VarChar, key)
      .input('val', sql.VarChar, String(val))
      .query("UPDATE AppSettings SET value = @val, updatedAt = GETDATE() WHERE [key] = @key");
  }
}

/** GET /tax-slabs */
export async function listTaxSlabs() {
  const pool = await getPool();
  const result = await pool.request().query("SELECT * FROM mst_tax_slabs ORDER BY min_amount");
  return result.recordset;
}

/** GET /branches – the active branches, default first. */
export async function listBranches() {
  const pool = await getPool();
  const result = await pool.request()
    .query("SELECT id as branch_id, branchCode as branch_code, branchName as branch_name, address, status, isDefault as is_default FROM CompanyBranches WHERE status = 'Active' ORDER BY isDefault DESC, branchName ASC");
  return result.recordset;
}

/** POST /branches – body: { branch_name, branch_code (default: first 3 letters of the name), address }. */
export async function createBranch({ branch_name, branch_code, address }) {
  if (!branch_name) throw failure(400, 'Branch name required', {});
  const pool = await getPool();
  await pool.request()
    .input('name', sql.NVarChar, branch_name)
    .input('code', sql.NVarChar, branch_code || branch_name.substring(0, 3).toUpperCase())
    .input('address', sql.NVarChar, address || '')
    .query("INSERT INTO CompanyBranches (branchCode, branchName, address, status, isDefault, createdAt, updatedAt) VALUES (@code, @name, @address, 'Active', 0, GETDATE(), GETDATE())");
}
