/**
 * Masters Controller
 * CRUD operations for all master/reference data tables.
 * All write operations are HR/Admin only (enforced in routes).
 */

const sql = require('mssql');
const db = require('../config/db');

// ─── Generic Helpers ──────────────────────────────────────────────────────────

/** Standard not-found response */
const notFound = (res, entity) =>
  res.status(404).json({ success: false, message: `${entity} not found`, data: null });

/** Standard validation error response */
const validationError = (res, message) =>
  res.status(400).json({ success: false, message, data: null });

// ══════════════════════════════════════════════════════════════════════════════
// DEPARTMENTS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/masters/departments
 * Returns all active departments.
 */
exports.getDepartments = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT dept_id, dept_name, is_active FROM mst_departments
      ORDER BY dept_name
    `);
    return res.json({ success: true, message: 'Departments fetched', data: result.recordset });
  } catch (err) {
    console.error('[getDepartments]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * POST /api/masters/departments
 * Body: { dept_name, dept_code, hod_emp_id }
 */
exports.createDepartment = async (req, res) => {
  try {
    const { dept_name, dept_code, hod_emp_id } = req.body;
    if (!dept_name || !dept_code) return validationError(res, 'dept_name and dept_code are required');

    const pool = await db.getPool();

    // Duplicate code check
    const dup = await pool.request()
      .input('code', sql.NVarChar, dept_code.trim().toUpperCase())
      .query(`SELECT id FROM mst_departments WHERE dept_code = @code AND 1=0`);
    if (dup.recordset.length) return validationError(res, `dept_code '${dept_code}' already exists`);

    const result = await pool.request()
      .input('deptName', sql.NVarChar(100), dept_name.trim())
      .input('deptCode', sql.NVarChar(20),  dept_code.trim().toUpperCase())
      .input('hodEmpId', sql.NVarChar,      hod_emp_id || null)
      .query(`
        INSERT INTO mst_departments (dept_name, dept_code, hod_emp_id, is_active, created_on)
        OUTPUT INSERTED.id
        VALUES (@deptName, @deptCode, @hodEmpId, 1, GETDATE())
      `);

    return res.status(201).json({ success: true, message: 'Department created', data: { id: result.recordset[0].id } });
  } catch (err) {
    console.error('[createDepartment]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

/**
 * PUT /api/masters/departments/:id
 * Body: { dept_name, dept_code, hod_emp_id, is_active }
 */
exports.updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { dept_name, dept_code, hod_emp_id, is_active } = req.body;
    const pool = await db.getPool();

    const existing = await pool.request().input('id', sql.Int, parseInt(id)).query(`SELECT id FROM mst_departments WHERE id = @id`);
    if (!existing.recordset.length) return notFound(res, 'Department');

    await pool.request()
      .input('id',       sql.Int,       parseInt(id))
      .input('deptName', sql.NVarChar(100), dept_name)
      .input('deptCode', sql.NVarChar(20),  dept_code?.trim().toUpperCase())
      .input('hodEmpId', sql.NVarChar,      hod_emp_id || null)
      .input('isActive', sql.Bit,           is_active !== undefined ? is_active : 1)
      .query(`
        UPDATE mst_departments
        SET dept_name = ISNULL(@deptName, dept_name),
            dept_code = ISNULL(@deptCode, dept_code),
            hod_emp_id = @hodEmpId,
            is_active = @isActive,
            updated_on = GETDATE()
        WHERE id = @id
      `);

    return res.json({ success: true, message: 'Department updated', data: { id: parseInt(id) } });
  } catch (err) {
    console.error('[updateDepartment]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// DESIGNATIONS
// ══════════════════════════════════════════════════════════════════════════════

exports.getDesignations = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT desig_id, desig_name, is_active
      FROM mst_designations
      WHERE is_active = 1
      ORDER BY desig_name
    `);
    return res.json({ success: true, message: 'Designations fetched', data: result.recordset });
  } catch (err) {
    console.error('[getDesignations]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.createDesignation = async (req, res) => {
  try {
    const { designation_name, grade, department_id } = req.body;
    if (!designation_name) return validationError(res, 'designation_name is required');

    const pool = await db.getPool();
    const result = await pool.request()
      .input('name',   sql.NVarChar(100), designation_name.trim())
      .input('grade',  sql.NVarChar(20),  grade || null)
      .input('deptId', sql.Int,           department_id || null)
      .query(`
        INSERT INTO mst_designations (designation_name, grade, department_id, is_active, created_on)
        OUTPUT INSERTED.id
        VALUES (@name, @grade, @deptId, 1, GETDATE())
      `);

    return res.status(201).json({ success: true, message: 'Designation created', data: { id: result.recordset[0].id } });
  } catch (err) {
    console.error('[createDesignation]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.updateDesignation = async (req, res) => {
  try {
    const { id } = req.params;
    const { designation_name, grade, department_id, is_active } = req.body;
    const pool = await db.getPool();

    const existing = await pool.request().input('id', sql.Int, parseInt(id)).query(`SELECT id FROM mst_designations WHERE id = @id`);
    if (!existing.recordset.length) return notFound(res, 'Designation');

    await pool.request()
      .input('id',       sql.Int,          parseInt(id))
      .input('name',     sql.NVarChar(100), designation_name)
      .input('grade',    sql.NVarChar(20),  grade || null)
      .input('deptId',   sql.Int,           department_id || null)
      .input('isActive', sql.Bit,           is_active !== undefined ? is_active : 1)
      .query(`
        UPDATE designations
        SET designation_name = ISNULL(@name, designation_name),
            grade      = @grade,
            department_id = @deptId,
            is_active  = @isActive,
            updated_on = GETDATE()
        WHERE id = @id
      `);

    return res.json({ success: true, message: 'Designation updated', data: { id: parseInt(id) } });
  } catch (err) {
    console.error('[updateDesignation]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// SHIFTS
// ══════════════════════════════════════════════════════════════════════════════

exports.getShifts = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT shift_id, shift_code, shift_name, in_time, out_time, shift_hours,
             grace_in_mins, is_night_shift, is_active
      FROM mst_shifts
      WHERE is_active = 1
      ORDER BY shift_name
    `);
    return res.json({ success: true, message: 'Shifts fetched', data: result.recordset });
  } catch (err) {
    console.error('[getShifts]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.createShift = async (req, res) => {
  try {
    const { shift_name, shift_code, start_time, end_time, shift_hours, grace_time_minutes = 10, is_night_shift = 0 } = req.body;
    if (!shift_name || !start_time || !end_time) return validationError(res, 'shift_name, start_time and end_time are required');

    const pool = await db.getPool();
    const result = await pool.request()
      .input('name',        sql.NVarChar(100), shift_name.trim())
      .input('code',        sql.NVarChar(20),  shift_code?.trim() || null)
      .input('startTime',   sql.NVarChar(10),  start_time)
      .input('endTime',     sql.NVarChar(10),  end_time)
      .input('shiftHours',  sql.Decimal(4,2),  parseFloat(shift_hours) || 8)
      .input('graceMinutes',sql.Int,            parseInt(grace_time_minutes))
      .input('isNight',     sql.Bit,            is_night_shift ? 1 : 0)
      .query(`
        INSERT INTO mst_shifts (shift_name, shift_code, start_time, end_time, shift_hours, grace_time_minutes, is_night_shift, is_active, created_on)
        OUTPUT INSERTED.id
        VALUES (@name, @code, @startTime, @endTime, @shiftHours, @graceMinutes, @isNight, 1, GETDATE())
      `);

    return res.status(201).json({ success: true, message: 'Shift created', data: { id: result.recordset[0].id } });
  } catch (err) {
    console.error('[createShift]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.updateShift = async (req, res) => {
  try {
    const { id } = req.params;
    const { shift_name, shift_code, start_time, end_time, shift_hours, grace_time_minutes, is_night_shift, is_active } = req.body;
    const pool = await db.getPool();

    const existing = await pool.request().input('id', sql.Int, parseInt(id)).query(`SELECT id FROM mst_shifts WHERE id = @id`);
    if (!existing.recordset.length) return notFound(res, 'Shift');

    await pool.request()
      .input('id',          sql.Int,           parseInt(id))
      .input('name',        sql.NVarChar(100),  shift_name)
      .input('code',        sql.NVarChar(20),   shift_code || null)
      .input('startTime',   sql.NVarChar(10),   start_time)
      .input('endTime',     sql.NVarChar(10),   end_time)
      .input('shiftHours',  sql.Decimal(4,2),   parseFloat(shift_hours) || null)
      .input('graceMinutes',sql.Int,             parseInt(grace_time_minutes) || null)
      .input('isNight',     sql.Bit,             is_night_shift ? 1 : 0)
      .input('isActive',    sql.Bit,             is_active !== undefined ? is_active : 1)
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

    return res.json({ success: true, message: 'Shift updated', data: { id: parseInt(id) } });
  } catch (err) {
    console.error('[updateShift]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// LEAVE TYPES
// ══════════════════════════════════════════════════════════════════════════════

exports.getLeaveTypes = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT leave_type_id, leave_code, leave_name, max_annual_days,
             carry_forward, max_carry_days, applicable_to,
             allow_half_day, is_paid, is_active
      FROM mst_leave_types
      WHERE is_active = 1
      ORDER BY leave_name
    `);
    return res.json({ success: true, message: 'Leave types fetched', data: result.recordset });
  } catch (err) {
    console.error('[getLeaveTypes]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.createLeaveType = async (req, res) => {
  try {
    const { leave_type_name, leave_type_code, days_entitled, carry_forward_allowed = 0, max_carry_forward_days = 0, applicable_gender = 'All', is_paid = 1 } = req.body;
    if (!leave_type_name || !leave_type_code || !days_entitled) {
      return validationError(res, 'leave_type_name, leave_type_code and days_entitled are required');
    }

    const pool = await db.getPool();
    const result = await pool.request()
      .input('name',             sql.NVarChar(100), leave_type_name.trim())
      .input('code',             sql.NVarChar(20),  leave_type_code.trim().toUpperCase())
      .input('daysEntitled',     sql.Decimal(5,1),  parseFloat(days_entitled))
      .input('carryForward',     sql.Bit,            carry_forward_allowed ? 1 : 0)
      .input('maxCarryForward',  sql.Decimal(5,1),  parseFloat(max_carry_forward_days))
      .input('gender',           sql.NVarChar(10),  applicable_gender)
      .input('isPaid',           sql.Bit,            is_paid ? 1 : 0)
      .query(`
        INSERT INTO mst_leave_types (leave_type_name, leave_type_code, days_entitled, carry_forward_allowed, max_carry_forward_days, applicable_gender, is_paid, is_active, created_on)
        OUTPUT INSERTED.id
        VALUES (@name, @code, @daysEntitled, @carryForward, @maxCarryForward, @gender, @isPaid, 1, GETDATE())
      `);

    return res.status(201).json({ success: true, message: 'Leave type created', data: { id: result.recordset[0].id } });
  } catch (err) {
    console.error('[createLeaveType]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.updateLeaveType = async (req, res) => {
  try {
    const { id } = req.params;
    const { leave_type_name, days_entitled, carry_forward_allowed, max_carry_forward_days, applicable_gender, is_paid, is_active } = req.body;
    const pool = await db.getPool();

    const existing = await pool.request().input('id', sql.Int, parseInt(id)).query(`SELECT id FROM mst_leave_types WHERE id = @id`);
    if (!existing.recordset.length) return notFound(res, 'Leave Type');

    await pool.request()
      .input('id',             sql.Int,          parseInt(id))
      .input('name',           sql.NVarChar(100), leave_type_name)
      .input('daysEntitled',   sql.Decimal(5,1),  parseFloat(days_entitled) || null)
      .input('carryForward',   sql.Bit,            carry_forward_allowed !== undefined ? (carry_forward_allowed ? 1 : 0) : null)
      .input('maxCarryForward',sql.Decimal(5,1),  parseFloat(max_carry_forward_days) || 0)
      .input('gender',         sql.NVarChar(10),  applicable_gender || 'All')
      .input('isPaid',         sql.Bit,            is_paid !== undefined ? (is_paid ? 1 : 0) : 1)
      .input('isActive',       sql.Bit,            is_active !== undefined ? is_active : 1)
      .query(`
        UPDATE leave_types
        SET leave_type_name        = ISNULL(@name, leave_type_name),
            days_entitled          = ISNULL(@daysEntitled, days_entitled),
            carry_forward_allowed  = ISNULL(@carryForward, carry_forward_allowed),
            max_carry_forward_days = @maxCarryForward,
            applicable_gender      = @gender,
            is_paid                = @isPaid,
            is_active              = @isActive,
            updated_on             = GETDATE()
        WHERE id = @id
      `);

    return res.json({ success: true, message: 'Leave type updated', data: { id: parseInt(id) } });
  } catch (err) {
    console.error('[updateLeaveType]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// HOLIDAYS
// ══════════════════════════════════════════════════════════════════════════════

exports.getHolidays = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const pool = await db.getPool();
    const result = await pool.request()
      .input('year', sql.Int, parseInt(year))
      .query(`
        SELECT holiday_id, holiday_name, holiday_date, holiday_type, year, is_active
        FROM mst_holidays
        WHERE year = @year
        ORDER BY holiday_date
      `);
    return res.json({ success: true, message: 'Holidays fetched', data: result.recordset });
  } catch (err) {
    console.error('[getHolidays]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.createHoliday = async (req, res) => {
  try {
    const { holiday_name, holiday_date, holiday_type = 'National' } = req.body;
    if (!holiday_name || !holiday_date) return validationError(res, 'holiday_name and holiday_date are required');

    const pool = await db.getPool();

    // Duplicate date check
    const dup = await pool.request()
      .input('date', sql.Date, new Date(holiday_date))
      .query(`SELECT holiday_id FROM mst_holidays WHERE holiday_date = @date`);
    if (dup.recordset.length) return validationError(res, 'A holiday already exists on this date');

    const result = await pool.request()
      .input('name',       sql.NVarChar(100), holiday_name.trim())
      .input('date',       sql.Date,          new Date(holiday_date))
      .input('type',       sql.NVarChar(50),  holiday_type)
      .input('year',       sql.Int,           new Date(holiday_date).getFullYear())
      .query(`
        INSERT INTO mst_holidays (holiday_name, holiday_date, holiday_type, year, is_active, created_at)
        OUTPUT INSERTED.holiday_id
        VALUES (@name, @date, @type, @year, 1, GETDATE())
      `);

    return res.status(201).json({ success: true, message: 'Holiday created', data: { id: result.recordset[0].holiday_id } });
  } catch (err) {
    console.error('[createHoliday]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.updateHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    const { holiday_name, holiday_date, holiday_type, is_active } = req.body;
    const pool = await db.getPool();

    const existing = await pool.request().input('id', sql.Int, parseInt(id)).query(`SELECT holiday_id FROM mst_holidays WHERE holiday_id = @id`);
    if (!existing.recordset.length) return notFound(res, 'Holiday');

    await pool.request()
      .input('id',         sql.Int,          parseInt(id))
      .input('name',       sql.NVarChar(100), holiday_name || null)
      .input('date',       sql.Date,          holiday_date ? new Date(holiday_date) : null)
      .input('type',       sql.NVarChar(50),  holiday_type || null)
      .input('year',       sql.Int,           holiday_date ? new Date(holiday_date).getFullYear() : null)
      .input('isActive',   sql.Bit,           is_active !== undefined ? (is_active ? 1 : 0) : null)
      .query(`
        UPDATE mst_holidays
        SET holiday_name = ISNULL(@name, holiday_name),
            holiday_date = ISNULL(@date, holiday_date),
            year         = ISNULL(@year, year),
            holiday_type = ISNULL(@type, holiday_type),
            is_active    = ISNULL(@isActive, is_active)
        WHERE holiday_id = @id
      `);

    return res.json({ success: true, message: 'Holiday updated', data: { id: parseInt(id) } });
  } catch (err) {
    console.error('[updateHoliday]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.getCompanyProfile = async (req, res) => {
  try {
    const pool = await db.getPool();
    // Get Name from AppSettings, Address from CompanyBranches
    const nameRes = await pool.request().query("SELECT value FROM AppSettings WHERE [key] = 'COMPANY_NAME'");
    const addrRes = await pool.request().query("SELECT address FROM CompanyBranches WHERE isDefault = 1");
    const logoRes = await pool.request().query("SELECT value FROM AppSettings WHERE [key] = 'COMPANY_LOGO'");
    
    return res.json({ 
      success: true, 
      data: {
        company_name: nameRes.recordset.length ? nameRes.recordset[0].value : 'GLOBAL TECH PVT LTD',
        address: addrRes.recordset.length ? addrRes.recordset[0].address : '123, BUSINESS PARK, MUMBAI',
        logo_url: logoRes.recordset.length ? logoRes.recordset[0].value : null
      } 
    });
  } catch (err) {
    console.error('[getCompanyProfile]', err);
    return res.status(500).json({ success: false, data: null });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// PAY COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════

exports.getPayComponents = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query(`
      SELECT comp_id, comp_code, comp_name, comp_type, calc_type,
             calc_value, is_taxable, is_pf_applicable, is_esi_applicable,
             display_order, is_active
      FROM mst_pay_components
      ORDER BY display_order, comp_name
    `);
    return res.json({ success: true, message: 'Pay components fetched', data: result.recordset });
  } catch (err) {
    console.error('[getPayComponents]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.createPayComponent = async (req, res) => {
  try {
    const { component_name, component_code, component_type, calculation_type = 'Fixed', percentage_of, is_taxable = 1 } = req.body;
    if (!component_name || !component_code || !component_type) {
      return validationError(res, 'component_name, component_code and component_type are required');
    }
    if (!['Earning', 'Deduction'].includes(component_type)) {
      return validationError(res, "component_type must be 'Earning' or 'Deduction'");
    }

    const pool = await db.getPool();

    const dup = await pool.request()
      .input('code', sql.NVarChar, component_code.trim().toUpperCase())
      .query(`SELECT id FROM mst_pay_components WHERE component_code = @code`);
    if (dup.recordset.length) return validationError(res, `component_code '${component_code}' already exists`);

    const result = await pool.request()
      .input('name',        sql.NVarChar(100), component_name.trim())
      .input('code',        sql.NVarChar(20),  component_code.trim().toUpperCase())
      .input('type',        sql.NVarChar(20),  component_type)
      .input('calcType',    sql.NVarChar(20),  calculation_type)
      .input('pctOf',       sql.NVarChar(50),  percentage_of || null)
      .input('isTaxable',   sql.Bit,            is_taxable ? 1 : 0)
      .query(`
        INSERT INTO mst_pay_components (component_name, component_code, component_type, calculation_type, percentage_of, is_taxable, is_active, created_on)
        OUTPUT INSERTED.id
        VALUES (@name, @code, @type, @calcType, @pctOf, @isTaxable, 1, GETDATE())
      `);

    return res.status(201).json({ success: true, message: 'Pay component created', data: { id: result.recordset[0].id } });
  } catch (err) {
    console.error('[createPayComponent]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.updatePayComponent = async (req, res) => {
  try {
    const { id } = req.params;
    const { component_name, component_type, calculation_type, percentage_of, is_taxable, is_active } = req.body;
    const pool = await db.getPool();

    const existing = await pool.request().input('id', sql.Int, parseInt(id)).query(`SELECT id FROM mst_pay_components WHERE id = @id`);
    if (!existing.recordset.length) return notFound(res, 'Pay Component');

    await pool.request()
      .input('id',        sql.Int,          parseInt(id))
      .input('name',      sql.NVarChar(100), component_name)
      .input('type',      sql.NVarChar(20),  component_type || null)
      .input('calcType',  sql.NVarChar(20),  calculation_type || null)
      .input('pctOf',     sql.NVarChar(50),  percentage_of || null)
      .input('isTaxable', sql.Bit,            is_taxable !== undefined ? (is_taxable ? 1 : 0) : 1)
      .input('isActive',  sql.Bit,            is_active !== undefined ? is_active : 1)
      .query(`
        UPDATE pay_components
        SET component_name  = ISNULL(@name, component_name),
            component_type  = ISNULL(@type, component_type),
            calculation_type= ISNULL(@calcType, calculation_type),
            percentage_of   = @pctOf,
            is_taxable      = @isTaxable,
            is_active       = @isActive,
            updated_on      = GETDATE()
        WHERE id = @id
      `);

    return res.json({ success: true, message: 'Pay component updated', data: { id: parseInt(id) } });
  } catch (err) {
    console.error('[updatePayComponent]', err);
    return res.status(500).json({ success: false, message: 'Internal server error', data: null });
  }
};

exports.getAppSettings = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query("SELECT [key], value, [group] FROM AppSettings WHERE [group] IN ('payslip', 'biometrics', 'statutory', 'policies')");
    // Convert array to key-value object
    const settings = {};
    result.recordset.forEach(r => { settings[r.key] = r.value; });
    return res.json({ success: true, data: settings });
  } catch (err) { return res.status(500).json({ success: false, data: null }); }
};

exports.updateAppSettings = async (req, res) => {
  try {
    const settings = req.body; // e.g. { 'PS_SHOW_LOGO': '1' }
    const pool = await db.getPool();
    for (const [key, val] of Object.entries(settings)) {
      await pool.request()
        .input('key', sql.VarChar, key)
        .input('val', sql.VarChar, String(val))
        .query("UPDATE AppSettings SET value = @val, updatedAt = GETDATE() WHERE [key] = @key");
    }
    return res.json({ success: true, message: 'Settings updated' });
  } catch (err) { return res.status(500).json({ success: false, data: null }); }
};

exports.getTaxSlabs = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request().query("SELECT * FROM mst_tax_slabs ORDER BY min_amount");
    return res.json({ success: true, data: result.recordset });
  } catch (err) { return res.status(500).json({ success: false, data: null }); }
};




exports.getBranches = async (req, res) => {
  try {
    const pool = await db.getPool();
    const result = await pool.request()
      .query("SELECT id as branch_id, branchCode as branch_code, branchName as branch_name, address, status, isDefault as is_default FROM CompanyBranches WHERE status = 'Active' ORDER BY isDefault DESC, branchName ASC");
    return res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error('[getBranches]', err.message);
    return res.status(500).json({ success: false, data: [] });
  }
};

exports.createBranch = async (req, res) => {
  try {
    const { branch_name, branch_code, address } = req.body;
    if (!branch_name) return res.status(400).json({ success: false, message: 'Branch name required' });
    const pool = await db.getPool();
    await pool.request()
      .input('name', sql.NVarChar, branch_name)
      .input('code', sql.NVarChar, branch_code || branch_name.substring(0,3).toUpperCase())
      .input('address', sql.NVarChar, address || '')
      .query("INSERT INTO CompanyBranches (branchCode, branchName, address, status, isDefault, createdAt, updatedAt) VALUES (@code, @name, @address, 'Active', 0, GETDATE(), GETDATE())");
    return res.json({ success: true, message: 'Branch created successfully' });
  } catch (err) {
    console.error('[createBranch]', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};
