/**
 * Employee Controller
 * Handles all HRMS employee-related business logic.
 *
 * Tables used:
 *  - emp_master            : core employee record
 *  - mst_departments       : department lookup
 *  - mst_designations      : designation lookup
 *  - mst_shifts            : shift lookup
 *  - emp_salary_structure  : salary components per employee
 *  - emp_bank              : employee bank accounts
 *  - emp_documents         : employee document attachments
 *
 * All SQL is fully parameterized – no string interpolation of user input.
 */

'use strict';

const { sql, query, DEMO_MODE } = require('../config/db');
const { withDemoPhotos } = require('./photo.controller');

// The reporting-manager column is named differently in db/schema.sql (reporting_to) and in
// older code (reporting_manager_id). Look up once which one the connected database has.
let mgrColCache = null;
const managerColumn = async () => {
    if (DEMO_MODE) return 'reporting_to';
    if (mgrColCache) return mgrColCache;
    try {
        const r = await query(
            `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
              WHERE TABLE_NAME = 'emp_master' AND COLUMN_NAME IN ('reporting_to', 'reporting_manager_id')`);
        const names = r.recordset.map((x) => String(x.COLUMN_NAME).toLowerCase());
        mgrColCache = names.includes('reporting_to') ? 'reporting_to' : names.includes('reporting_manager_id') ? 'reporting_manager_id' : 'reporting_to';
    } catch { return 'reporting_to'; }
    return mgrColCache;
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Parse and clamp pagination query params.
 * @param {object} queryObj  – req.query
 * @returns {{ page: number, limit: number, offset: number }}
 */
const parsePagination = (queryObj) => {
    const page   = Math.max(1, parseInt(queryObj.page,  10) || 1);
    const limit  = Math.min(100, Math.max(1, parseInt(queryObj.limit, 10) || 20));
    const offset = (page - 1) * limit;
    return { page, limit, offset };
};

/**
 * Verify the requesting user may access a particular employee's data.
 * HR and SUPERADMIN can access anyone; other users can only access themselves.
 *
 * @param {object} reqUser   – req.user (decoded JWT payload)
 * @param {number|string} targetEmpId
 * @returns {boolean}
 */
const canAccessEmployee = (reqUser, targetEmpId) => {
    const role = (reqUser.role || '').toUpperCase();
    if (role === 'HR' || role === 'SUPERADMIN') return true;
    // Compare as strings to handle both numeric IDs and emp codes
    return String(reqUser.empId) === String(targetEmpId);
};

// ─────────────────────────────────────────────────────────────────────────────
// 1. GET /api/employees  — List all employees
// ─────────────────────────────────────────────────────────────────────────────

/**
 * List employees with optional filters and pagination.
 *
 * Query params:
 *  - dept_id   {number}  filter by department
 *  - desig_id  {number}  filter by designation
 *  - status    {string}  'ACTIVE' | 'INACTIVE'
 *  - search    {string}  partial match on emp_name or emp_code
 *  - page      {number}  default 1
 *  - limit     {number}  default 20, max 100
 */
const getAllEmployees = async (req, res) => {
    try {
        const MGR_COL = await managerColumn();
        const { page, limit, offset } = parsePagination(req.query);
        const { dept_id, desig_id, status, search } = req.query;

        // Build WHERE clauses dynamically without concatenating raw user input
        const conditions = ['1 = 1'];
        const params     = {};

        if (dept_id) {
            conditions.push('e.dept_id = @dept_id');
            params.dept_id = { type: sql.Int, value: parseInt(dept_id, 10) };
        }
        if (desig_id) {
            conditions.push('e.desig_id = @desig_id');
            params.desig_id = { type: sql.Int, value: parseInt(desig_id, 10) };
        }
        if (status) {
            conditions.push('e.emp_status = @status');
            params.status = { type: sql.NVarChar(20), value: status.toUpperCase() };
        }
        if (search) {
            conditions.push('(e.full_name LIKE @search OR e.emp_code LIKE @search)');
            params.search = { type: sql.NVarChar(100), value: `%${search}%` };
        }

        const whereClause = conditions.join(' AND ');

        // Total count query
        const countResult = await query(
            `SELECT COUNT(*) AS total
             FROM   emp_master e
             WHERE  ${whereClause}`,
            params,
        );
        const total = countResult.recordset[0].total;

        // Data query with pagination
        const dataResult = await query(
            `SELECT
                e.emp_id,
                e.emp_code,
                e.full_name,
                e.gender,
                e.dob,
                e.doj,        -- date of joining
                e.official_email,
                e.phone,
                e.emp_status,
                e.dept_id,
                d.dept_name,
                e.desig_id,
                ds.desig_name,
                e.shift_id,
                sh.shift_name,
                e.${MGR_COL} AS reporting_to,
                e.profile_pic,
                e.dol,
                e.created_at,
                e.updated_at
             FROM   emp_master         e
             LEFT JOIN mst_departments  d  ON d.dept_id   = e.dept_id
             LEFT JOIN mst_designations ds ON ds.desig_id = e.desig_id
             LEFT JOIN mst_shifts       sh ON sh.shift_id  = e.shift_id
             WHERE  ${whereClause}
             ORDER BY e.full_name ASC
             OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`,
            {
                ...params,
                offset: { type: sql.Int, value: offset },
                limit:  { type: sql.Int, value: limit  },
            },
        );

        return res.status(200).json({
            success: true,
            data:    withDemoPhotos(dataResult.recordset),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        });
    } catch (err) {
        console.error('[employee.controller] getAllEmployees:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch employees.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. GET /api/employees/:id  — Get single employee
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetch a single employee by emp_id.
 * Access: the employee themselves OR HR/SUPERADMIN.
 */
const getEmployeeById = async (req, res) => {
    try {
        const MGR_COL = await managerColumn();
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        // Ownership / role check
        if (!canAccessEmployee(req.user, empId)) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        const result = await query(
            `SELECT
                e.emp_id,
                e.emp_code,
                e.full_name,
                e.father_name,
                e.mother_name,
                e.gender,
                e.dob,
                e.doj,
                e.dol,          -- date of leaving
                e.official_email,
                e.personal_email,
                e.phone,
                e.alternate_mobile,
                e.address,
                e.city,
                e.state,
                e.pincode,
                e.emp_status,
                e.dept_id,
                d.dept_name,
                e.desig_id,
                ds.desig_name,
                e.shift_id,
                sh.shift_name,
                e.${MGR_COL} AS reporting_to,
                e.profile_pic,
                rm.emp_name  AS reporting_manager_name,
                e.pan_number,
                e.aadhar_number,
                e.uan_number,  -- UAN for PF
                e.esic_number,
                e.created_at,
                e.updated_at
             FROM   emp_master         e
             LEFT JOIN mst_departments  d  ON d.dept_id   = e.dept_id
             LEFT JOIN mst_designations ds ON ds.desig_id = e.desig_id
             LEFT JOIN mst_shifts       sh ON sh.shift_id  = e.shift_id
             LEFT JOIN emp_master       rm ON rm.emp_id    = e.${MGR_COL}
             WHERE  e.emp_id = @empId`,
            { empId: { type: sql.Int, value: empId } },
        );

        if (!result.recordset.length) {
            return res.status(404).json({ success: false, message: 'Employee not found.' });
        }

        return res.status(200).json({ success: true, data: withDemoPhotos(result.recordset[0]) });
    } catch (err) {
        console.error('[employee.controller] getEmployeeById:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch employee.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. POST /api/employees  — Create employee
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Create a new employee record.
 *
 * Required body fields: emp_code, emp_name, gender, doj, email, mobile,
 *                       dept_id, desig_id
 * Optional: dob, father_name, mother_name, shift_id, reporting_manager_id (stored in emp_master.reporting_to),
 *           personal_email, alternate_mobile, address, city, state, pincode,
 *           pan_number, aadhar_number, uan_number, esic_number
 */
const createEmployee = async (req, res) => {
    try {
        const MGR_COL = await managerColumn();
        const {
            emp_code, emp_name, father_name, mother_name, gender,
            dob, doj, email, personal_email, mobile, alternate_mobile,
            address, city, state, pincode, dept_id, desig_id, shift_id,
            reporting_manager_id, pan_number, aadhar_number, uan_number,
            esic_number,
        } = req.body;

        // ── Required field validation ─────────────────────────────────────────
        const missing = [];
        if (!emp_code)  missing.push('emp_code');
        if (!emp_name)  missing.push('emp_name');
        if (!gender)    missing.push('gender');
        if (!doj)       missing.push('doj');
        if (!email)     missing.push('email');
        if (!mobile)    missing.push('mobile');
        if (!dept_id)   missing.push('dept_id');
        if (!desig_id)  missing.push('desig_id');

        if (missing.length) {
            return res.status(400).json({
                success: false,
                message: `Missing required fields: ${missing.join(', ')}`,
            });
        }

        // ── Duplicate emp_code check ──────────────────────────────────────────
        const dupCheck = await query(
            'SELECT emp_id FROM emp_master WHERE emp_code = @emp_code',
            { emp_code: { type: sql.NVarChar(20), value: emp_code } },
        );
        if (dupCheck.recordset.length) {
            return res.status(409).json({ success: false, message: `Employee code '${emp_code}' already exists.` });
        }

        // ── Insert ────────────────────────────────────────────────────────────
        const result = await query(
            `INSERT INTO emp_master (
                emp_code, emp_name, father_name, mother_name, gender,
                dob, doj, email, personal_email, mobile, alternate_mobile,
                address, city, state, pincode, dept_id, desig_id, shift_id,
                ${MGR_COL}, pan_number, aadhar_number, uan_number,
                esic_number, status, created_at, updated_at
             )
             OUTPUT INSERTED.emp_id
             VALUES (
                @emp_code, @emp_name, @father_name, @mother_name, @gender,
                @dob, @doj, @email, @personal_email, @mobile, @alternate_mobile,
                @address, @city, @state, @pincode, @dept_id, @desig_id, @shift_id,
                @reporting_manager_id, @pan_number, @aadhar_number, @uan_number,
                @esic_number, 'ACTIVE', GETDATE(), GETDATE()
             )`,
            {
                emp_code:             { type: sql.NVarChar(20),  value: emp_code },
                emp_name:             { type: sql.NVarChar(150), value: emp_name },
                father_name:          { type: sql.NVarChar(150), value: father_name          || null },
                mother_name:          { type: sql.NVarChar(150), value: mother_name          || null },
                gender:               { type: sql.NVarChar(10),  value: gender },
                dob:                  { type: sql.Date,          value: dob                  || null },
                doj:                  { type: sql.Date,          value: doj },
                email:                { type: sql.NVarChar(150), value: email },
                personal_email:       { type: sql.NVarChar(150), value: personal_email       || null },
                mobile:               { type: sql.NVarChar(15),  value: mobile },
                alternate_mobile:     { type: sql.NVarChar(15),  value: alternate_mobile     || null },
                address:              { type: sql.NVarChar(500), value: address              || null },
                city:                 { type: sql.NVarChar(100), value: city                 || null },
                state:                { type: sql.NVarChar(100), value: state                || null },
                pincode:              { type: sql.NVarChar(10),  value: pincode              || null },
                dept_id:              { type: sql.Int,           value: parseInt(dept_id, 10) },
                desig_id:             { type: sql.Int,           value: parseInt(desig_id, 10) },
                shift_id:             { type: sql.Int,           value: shift_id             ? parseInt(shift_id, 10) : null },
                reporting_manager_id: { type: sql.Int,           value: reporting_manager_id ? parseInt(reporting_manager_id, 10) : null },
                pan_number:           { type: sql.NVarChar(20),  value: pan_number           || null },
                aadhar_number:        { type: sql.NVarChar(20),  value: aadhar_number        || null },
                uan_number:           { type: sql.NVarChar(20),  value: uan_number           || null },
                esic_number:          { type: sql.NVarChar(30),  value: esic_number          || null },
            },
        );

        const newEmpId = result.recordset[0].emp_id;

        return res.status(201).json({
            success: true,
            message: 'Employee created successfully.',
            data:    { emp_id: newEmpId, emp_code, emp_name },
        });
    } catch (err) {
        console.error('[employee.controller] createEmployee:', err);
        return res.status(500).json({ success: false, message: 'Failed to create employee.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 4. PUT /api/employees/:id  — Update employee
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Full update of an employee record.
 * Only fields included in the request body are updated.
 */
const updateEmployee = async (req, res) => {
    try {
        const MGR_COL = await managerColumn();
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        // Existence check
        const existing = await query(
            'SELECT emp_id FROM emp_master WHERE emp_id = @empId',
            { empId: { type: sql.Int, value: empId } },
        );
        if (!existing.recordset.length) {
            return res.status(404).json({ success: false, message: 'Employee not found.' });
        }

        const {
            emp_name, father_name, mother_name, gender,
            dob, doj, dol, email, personal_email, mobile, alternate_mobile,
            address, city, state, pincode, dept_id, desig_id, shift_id,
            reporting_manager_id, pan_number, aadhar_number, uan_number,
            esic_number,
        } = req.body;

        await query(
            `UPDATE emp_master SET
                emp_name             = COALESCE(@emp_name,             emp_name),
                father_name          = COALESCE(@father_name,          father_name),
                mother_name          = COALESCE(@mother_name,          mother_name),
                gender               = COALESCE(@gender,               gender),
                dob                  = COALESCE(@dob,                  dob),
                doj                  = COALESCE(@doj,                  doj),
                dol                  = @dol,
                email                = COALESCE(@email,                email),
                personal_email       = COALESCE(@personal_email,       personal_email),
                mobile               = COALESCE(@mobile,               mobile),
                alternate_mobile     = COALESCE(@alternate_mobile,     alternate_mobile),
                address              = COALESCE(@address,              address),
                city                 = COALESCE(@city,                 city),
                state                = COALESCE(@state,                state),
                pincode              = COALESCE(@pincode,              pincode),
                dept_id              = COALESCE(@dept_id,              dept_id),
                desig_id             = COALESCE(@desig_id,             desig_id),
                shift_id             = COALESCE(@shift_id,             shift_id),
                ${MGR_COL} = COALESCE(@reporting_manager_id, ${MGR_COL}),
                pan_number           = COALESCE(@pan_number,           pan_number),
                aadhar_number        = COALESCE(@aadhar_number,        aadhar_number),
                uan_number           = COALESCE(@uan_number,           uan_number),
                esic_number          = COALESCE(@esic_number,          esic_number),
                updated_at           = GETDATE()
             WHERE emp_id = @empId`,
            {
                empId:                { type: sql.Int,           value: empId },
                emp_name:             { type: sql.NVarChar(150), value: emp_name             || null },
                father_name:          { type: sql.NVarChar(150), value: father_name          || null },
                mother_name:          { type: sql.NVarChar(150), value: mother_name          || null },
                gender:               { type: sql.NVarChar(10),  value: gender               || null },
                dob:                  { type: sql.Date,          value: dob                  || null },
                doj:                  { type: sql.Date,          value: doj                  || null },
                dol:                  { type: sql.Date,          value: dol                  || null },
                email:                { type: sql.NVarChar(150), value: email                || null },
                personal_email:       { type: sql.NVarChar(150), value: personal_email       || null },
                mobile:               { type: sql.NVarChar(15),  value: mobile               || null },
                alternate_mobile:     { type: sql.NVarChar(15),  value: alternate_mobile     || null },
                address:              { type: sql.NVarChar(500), value: address              || null },
                city:                 { type: sql.NVarChar(100), value: city                 || null },
                state:                { type: sql.NVarChar(100), value: state                || null },
                pincode:              { type: sql.NVarChar(10),  value: pincode              || null },
                dept_id:              { type: sql.Int,           value: dept_id              ? parseInt(dept_id, 10)              : null },
                desig_id:             { type: sql.Int,           value: desig_id             ? parseInt(desig_id, 10)             : null },
                shift_id:             { type: sql.Int,           value: shift_id             ? parseInt(shift_id, 10)             : null },
                reporting_manager_id: { type: sql.Int,           value: reporting_manager_id ? parseInt(reporting_manager_id, 10) : null },
                pan_number:           { type: sql.NVarChar(20),  value: pan_number           || null },
                aadhar_number:        { type: sql.NVarChar(20),  value: aadhar_number        || null },
                uan_number:           { type: sql.NVarChar(20),  value: uan_number           || null },
                esic_number:          { type: sql.NVarChar(30),  value: esic_number          || null },
            },
        );

        return res.status(200).json({ success: true, message: 'Employee updated successfully.' });
    } catch (err) {
        console.error('[employee.controller] updateEmployee:', err);
        return res.status(500).json({ success: false, message: 'Failed to update employee.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 5. PATCH /api/employees/:id/status  — Activate / deactivate
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Toggle employee status between ACTIVE and INACTIVE.
 * Body: { status: 'ACTIVE' | 'INACTIVE' }
 */
const updateEmployeeStatus = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        const { status } = req.body;
        const allowed = ['ACTIVE', 'INACTIVE'];
        if (!status || !allowed.includes(status.toUpperCase())) {
            return res.status(400).json({
                success: false,
                message: `Status must be one of: ${allowed.join(', ')}.`,
            });
        }

        const normalizedStatus = status.toUpperCase();

        // Set dol (date of leaving) when deactivating
        const dolValue = normalizedStatus === 'INACTIVE' ? new Date() : null;

        const result = await query(
            `UPDATE emp_master
             SET    status     = @status,
                    dol        = @dol,
                    updated_at = GETDATE()
             WHERE  emp_id = @empId`,
            {
                empId:  { type: sql.Int,         value: empId },
                status: { type: sql.NVarChar(20), value: normalizedStatus },
                dol:    { type: sql.Date,         value: dolValue },
            },
        );

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ success: false, message: 'Employee not found.' });
        }

        return res.status(200).json({
            success: true,
            message: `Employee ${normalizedStatus === 'ACTIVE' ? 'activated' : 'deactivated'} successfully.`,
        });
    } catch (err) {
        console.error('[employee.controller] updateEmployeeStatus:', err);
        return res.status(500).json({ success: false, message: 'Failed to update employee status.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 6. GET /api/employees/:id/documents  — List documents
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Retrieve all documents attached to an employee.
 * Access: self OR HR/SUPERADMIN.
 */
const getEmployeeDocuments = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        if (!canAccessEmployee(req.user, empId)) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        const result = await query(
            `SELECT
                doc_id,
                emp_id,
                doc_type,
                doc_name,
                doc_url,
                expiry_date,
                uploaded_by,
                created_at
             FROM emp_documents
             WHERE emp_id = @empId
             ORDER BY created_at DESC`,
            { empId: { type: sql.Int, value: empId } },
        );

        return res.status(200).json({
            success: true,
            data:    result.recordset,
            total:   result.recordset.length,
        });
    } catch (err) {
        console.error('[employee.controller] getEmployeeDocuments:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch documents.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 7. POST /api/employees/:id/documents  — Upload document
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Attach a document record to an employee.
 * (Actual file upload is handled upstream by a multer middleware;
 *  the file URL is passed in the body after upload.)
 *
 * Body: { doc_type, doc_name, doc_url, expiry_date? }
 */
const uploadEmployeeDocument = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        const { doc_type, doc_name, doc_url, expiry_date } = req.body;

        if (!doc_type || !doc_name || !doc_url) {
            return res.status(400).json({
                success: false,
                message: 'doc_type, doc_name, and doc_url are required.',
            });
        }

        // Verify employee exists
        const empCheck = await query(
            'SELECT emp_id FROM emp_master WHERE emp_id = @empId',
            { empId: { type: sql.Int, value: empId } },
        );
        if (!empCheck.recordset.length) {
            return res.status(404).json({ success: false, message: 'Employee not found.' });
        }

        const result = await query(
            `INSERT INTO emp_documents (emp_id, doc_type, doc_name, doc_url, expiry_date, uploaded_by, created_at)
             OUTPUT INSERTED.doc_id
             VALUES (@empId, @doc_type, @doc_name, @doc_url, @expiry_date, @uploaded_by, GETDATE())`,
            {
                empId:       { type: sql.Int,           value: empId },
                doc_type:    { type: sql.NVarChar(50),  value: doc_type },
                doc_name:    { type: sql.NVarChar(200), value: doc_name },
                doc_url:     { type: sql.NVarChar(500), value: doc_url },
                expiry_date: { type: sql.Date,          value: expiry_date || null },
                uploaded_by: { type: sql.Int,           value: req.user.userId || null },
            },
        );

        return res.status(201).json({
            success: true,
            message: 'Document uploaded successfully.',
            data:    { doc_id: result.recordset[0].doc_id, emp_id: empId, doc_name },
        });
    } catch (err) {
        console.error('[employee.controller] uploadEmployeeDocument:', err);
        return res.status(500).json({ success: false, message: 'Failed to upload document.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 8. GET /api/employees/:id/salary-structure  — Get salary info
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Retrieve the latest salary structure for an employee.
 * Access: self OR HR/SUPERADMIN.
 */
const getSalaryStructure = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        if (!canAccessEmployee(req.user, empId)) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        // Fetch all revisions, ordered newest first
        const result = await query(
            `SELECT
                ss.salary_id,
                ss.emp_id,
                ss.basic,
                ss.hra,
                ss.da,
                ss.ta,
                ss.other_allowances,
                ss.gross_salary,           -- computed column or stored
                ss.pf_employee,
                ss.pf_employer,
                ss.esi_employee,
                ss.esi_employer,
                ss.professional_tax,
                ss.total_deductions,       -- computed column or stored
                ss.net_salary,             -- computed column or stored
                ss.effective_from,
                ss.effective_to,
                ss.created_by,
                ss.created_at
             FROM emp_salary_structure ss
             WHERE ss.emp_id = @empId
             ORDER BY ss.effective_from DESC`,
            { empId: { type: sql.Int, value: empId } },
        );

        if (!result.recordset.length) {
            return res.status(404).json({ success: false, message: 'No salary structure found for this employee.' });
        }

        return res.status(200).json({
            success: true,
            data: {
                current:  result.recordset[0],            // latest revision
                history:  result.recordset.slice(1),      // prior revisions
            },
            total: result.recordset.length,
        });
    } catch (err) {
        console.error('[employee.controller] getSalaryStructure:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch salary structure.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 9. POST /api/employees/:id/salary-structure  — Create / update salary
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Insert a new salary revision. The previous revision's effective_to is
 * automatically set to (effective_from - 1 day) to maintain a gapless history.
 *
 * Body: { basic, hra, da, ta, other_allowances, pf_employee, pf_employer,
 *         esi_employee, esi_employer, professional_tax, effective_from }
 */
const upsertSalaryStructure = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        const {
            basic, hra, da, ta, other_allowances,
            pf_employee, pf_employer,
            esi_employee, esi_employer,
            professional_tax, effective_from,
        } = req.body;

        if (!basic || !effective_from) {
            return res.status(400).json({
                success: false,
                message: 'basic and effective_from are required.',
            });
        }

        const basicVal          = parseFloat(basic)             || 0;
        const hraVal            = parseFloat(hra)               || 0;
        const daVal             = parseFloat(da)                || 0;
        const taVal             = parseFloat(ta)                || 0;
        const otherAllow        = parseFloat(other_allowances)  || 0;
        const pfEmpVal          = parseFloat(pf_employee)       || 0;
        const pfEmpRVal         = parseFloat(pf_employer)       || 0;
        const esiEmpVal         = parseFloat(esi_employee)      || 0;
        const esiEmpRVal        = parseFloat(esi_employer)      || 0;
        const profTaxVal        = parseFloat(professional_tax)  || 0;

        const grossSalary       = basicVal + hraVal + daVal + taVal + otherAllow;
        const totalDeductions   = pfEmpVal + esiEmpVal + profTaxVal;
        const netSalary         = grossSalary - totalDeductions;

        // Verify employee exists
        const empCheck = await query(
            'SELECT emp_id FROM emp_master WHERE emp_id = @empId',
            { empId: { type: sql.Int, value: empId } },
        );
        if (!empCheck.recordset.length) {
            return res.status(404).json({ success: false, message: 'Employee not found.' });
        }

        // Close previous open revision's effective_to
        await query(
            `UPDATE emp_salary_structure
             SET    effective_to = DATEADD(DAY, -1, @effective_from)
             WHERE  emp_id = @empId
             AND    effective_to IS NULL`,
            {
                empId:          { type: sql.Int,  value: empId },
                effective_from: { type: sql.Date, value: effective_from },
            },
        );

        // Insert new revision
        const result = await query(
            `INSERT INTO emp_salary_structure (
                emp_id, basic, hra, da, ta, other_allowances,
                gross_salary, pf_employee, pf_employer,
                esi_employee, esi_employer, professional_tax,
                total_deductions, net_salary,
                effective_from, effective_to, created_by, created_at
             )
             OUTPUT INSERTED.salary_id
             VALUES (
                @empId, @basic, @hra, @da, @ta, @other_allowances,
                @gross_salary, @pf_employee, @pf_employer,
                @esi_employee, @esi_employer, @professional_tax,
                @total_deductions, @net_salary,
                @effective_from, NULL, @created_by, GETDATE()
             )`,
            {
                empId:            { type: sql.Int,     value: empId },
                basic:            { type: sql.Decimal(12, 2), value: basicVal },
                hra:              { type: sql.Decimal(12, 2), value: hraVal },
                da:               { type: sql.Decimal(12, 2), value: daVal },
                ta:               { type: sql.Decimal(12, 2), value: taVal },
                other_allowances: { type: sql.Decimal(12, 2), value: otherAllow },
                gross_salary:     { type: sql.Decimal(12, 2), value: grossSalary },
                pf_employee:      { type: sql.Decimal(12, 2), value: pfEmpVal },
                pf_employer:      { type: sql.Decimal(12, 2), value: pfEmpRVal },
                esi_employee:     { type: sql.Decimal(12, 2), value: esiEmpVal },
                esi_employer:     { type: sql.Decimal(12, 2), value: esiEmpRVal },
                professional_tax: { type: sql.Decimal(12, 2), value: profTaxVal },
                total_deductions: { type: sql.Decimal(12, 2), value: totalDeductions },
                net_salary:       { type: sql.Decimal(12, 2), value: netSalary },
                effective_from:   { type: sql.Date,           value: effective_from },
                created_by:       { type: sql.Int,            value: req.user.userId || null },
            },
        );

        return res.status(201).json({
            success: true,
            message: 'Salary structure saved successfully.',
            data: {
                salary_id:        result.recordset[0].salary_id,
                emp_id:           empId,
                gross_salary:     grossSalary,
                total_deductions: totalDeductions,
                net_salary:       netSalary,
                effective_from,
            },
        });
    } catch (err) {
        console.error('[employee.controller] upsertSalaryStructure:', err);
        return res.status(500).json({ success: false, message: 'Failed to save salary structure.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 10. GET /api/employees/:id/bank  — Get bank details
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Retrieve bank account(s) for an employee.
 * Access: self OR HR/SUPERADMIN.
 */
const getBankDetails = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        if (!canAccessEmployee(req.user, empId)) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        const result = await query(
            `SELECT
                bank_id,
                emp_id,
                bank_name,
                branch_name,
                -- Mask account number: show only last 4 digits for non-HR
                account_number,
                ifsc_code,
                account_type,
                is_primary,
                created_at,
                updated_at
             FROM emp_bank
             WHERE emp_id = @empId
             ORDER BY is_primary DESC, created_at DESC`,
            { empId: { type: sql.Int, value: empId } },
        );

        // Mask account numbers for non-HR/SUPERADMIN viewers
        const role = (req.user.role || '').toUpperCase();
        const maskAccounts = (role !== 'HR' && role !== 'SUPERADMIN');

        const data = result.recordset.map((row) => ({
            ...row,
            account_number: maskAccounts
                ? `${'*'.repeat(Math.max(0, row.account_number.length - 4))}${row.account_number.slice(-4)}`
                : row.account_number,
        }));

        return res.status(200).json({
            success: true,
            data,
            total: data.length,
        });
    } catch (err) {
        console.error('[employee.controller] getBankDetails:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch bank details.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 11. POST /api/employees/:id/bank  — Add bank account
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Add or update a bank account for an employee.
 * If is_primary is true, any existing primary accounts are demoted first.
 *
 * Body: { bank_name, branch_name, account_number, ifsc_code,
 *         account_type, is_primary }
 * Access: self OR HR/SUPERADMIN.
 */
const addBankDetails = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        if (!canAccessEmployee(req.user, empId)) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        const { bank_name, branch_name, account_number, ifsc_code, account_type, is_primary } = req.body;

        const missing = [];
        if (!bank_name)       missing.push('bank_name');
        if (!account_number)  missing.push('account_number');
        if (!ifsc_code)       missing.push('ifsc_code');
        if (!account_type)    missing.push('account_type');
        if (missing.length) {
            return res.status(400).json({
                success: false,
                message: `Missing required fields: ${missing.join(', ')}`,
            });
        }

        // Basic IFSC format validation (11 chars: 4 alpha + 0 + 6 alphanumeric)
        if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc_code.toUpperCase())) {
            return res.status(400).json({ success: false, message: 'Invalid IFSC code format.' });
        }

        // Verify employee exists
        const empCheck = await query(
            'SELECT emp_id FROM emp_master WHERE emp_id = @empId',
            { empId: { type: sql.Int, value: empId } },
        );
        if (!empCheck.recordset.length) {
            return res.status(404).json({ success: false, message: 'Employee not found.' });
        }

        const isPrimary = is_primary === true || is_primary === 1 || is_primary === '1';

        // Demote existing primary accounts if new one is primary
        if (isPrimary) {
            await query(
                `UPDATE emp_bank SET is_primary = 0, updated_at = GETDATE()
                 WHERE emp_id = @empId AND is_primary = 1`,
                { empId: { type: sql.Int, value: empId } },
            );
        }

        const result = await query(
            `INSERT INTO emp_bank (emp_id, bank_name, branch_name, account_number,
                                   ifsc_code, account_type, is_primary, created_at, updated_at)
             OUTPUT INSERTED.bank_id
             VALUES (@empId, @bank_name, @branch_name, @account_number,
                     @ifsc_code, @account_type, @is_primary, GETDATE(), GETDATE())`,
            {
                empId:          { type: sql.Int,          value: empId },
                bank_name:      { type: sql.NVarChar(150), value: bank_name },
                branch_name:    { type: sql.NVarChar(150), value: branch_name    || null },
                account_number: { type: sql.NVarChar(30),  value: account_number },
                ifsc_code:      { type: sql.NVarChar(11),  value: ifsc_code.toUpperCase() },
                account_type:   { type: sql.NVarChar(20),  value: account_type },
                is_primary:     { type: sql.Bit,           value: isPrimary ? 1 : 0 },
            },
        );

        return res.status(201).json({
            success: true,
            message: 'Bank account added successfully.',
            data:    { bank_id: result.recordset[0].bank_id, emp_id: empId, is_primary: isPrimary },
        });
    } catch (err) {
        console.error('[employee.controller] addBankDetails:', err);
        return res.status(500).json({ success: false, message: 'Failed to add bank details.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 12. GET /api/employees/stats/summary  — HR dashboard counts
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Return aggregate counts for the HR dashboard.
 *
 * Returns:
 *  - total_employees
 *  - active_employees
 *  - inactive_employees
 *  - new_this_month        (joined in the current calendar month)
 *  - separations_this_month (left in the current calendar month)
 *  - by_department         (array of { dept_name, count })
 *  - by_designation        (array of { desig_name, count })
 *  - by_gender             (array of { gender, count })
 */
const getStatsSummary = async (req, res) => {
    try {
        // ── Core counts ───────────────────────────────────────────────────────
        const coreResult = await query(
            `SELECT
                COUNT(*)                                                        AS total_employees,
                SUM(CASE WHEN emp_status = 'A'   THEN 1 ELSE 0 END)           AS active_employees,
                SUM(CASE WHEN emp_status = 'I' THEN 1 ELSE 0 END)           AS inactive_employees,
                SUM(CASE WHEN MONTH(doj) = MONTH(GETDATE())
                         AND  YEAR(doj)  = YEAR(GETDATE())  THEN 1 ELSE 0 END) AS new_this_month,
                SUM(CASE WHEN dol IS NOT NULL
                         AND  MONTH(dol) = MONTH(GETDATE())
                         AND  YEAR(dol)  = YEAR(GETDATE())  THEN 1 ELSE 0 END) AS separations_this_month
             FROM emp_master`,
            {},
        );

        // ── By department ─────────────────────────────────────────────────────
        const deptResult = await query(
            `SELECT
                COALESCE(d.dept_name, 'Unassigned') AS dept_name,
                COUNT(e.emp_id)                      AS employee_count
             FROM      emp_master         e
             LEFT JOIN mst_departments    d ON d.dept_id = e.dept_id
             WHERE     e.emp_status = 'ACTIVE'
             GROUP BY  d.dept_name
             ORDER BY  employee_count DESC`,
            {},
        );

        // ── By designation ────────────────────────────────────────────────────
        const desigResult = await query(
            `SELECT
                COALESCE(ds.desig_name, 'Unassigned') AS desig_name,
                COUNT(e.emp_id)                        AS employee_count
             FROM      emp_master          e
             LEFT JOIN mst_designations    ds ON ds.desig_id = e.desig_id
             WHERE     e.emp_status = 'ACTIVE'
             GROUP BY  ds.desig_name
             ORDER BY  employee_count DESC`,
            {},
        );

        // ── By gender ─────────────────────────────────────────────────────────
        const genderResult = await query(
            `SELECT
                gender,
                COUNT(*) AS count
             FROM  emp_master
             WHERE emp_status = 'A'
             GROUP BY gender`,
            {},
        );

        const summary = coreResult.recordset[0];

        return res.status(200).json({
            success: true,
            data: {
                total_employees:         summary.total_employees,
                active_employees:        summary.active_employees,
                inactive_employees:      summary.inactive_employees,
                new_this_month:          summary.new_this_month,
                separations_this_month:  summary.separations_this_month,
                by_department:           deptResult.recordset,
                by_designation:          desigResult.recordset,
                by_gender:               genderResult.recordset,
            },
        });
    } catch (err) {
        console.error('[employee.controller] getStatsSummary:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch stats summary.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 13. GET /api/employees/:id/loans  — Get loans
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get loans and advances for an employee.
 */
const getEmployeeLoans = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        if (!canAccessEmployee(req.user, empId)) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        const result = await query(
            `SELECT
                loan_id,
                emp_id,
                loan_type,
                total_amount,
                monthly_emi,
                disbursement_date,
                months_left,
                status,
                created_at
             FROM emp_loans
             WHERE emp_id = @empId
             ORDER BY created_at DESC`,
            { empId: { type: sql.Int, value: empId } },
        );

        let total_advance_granted = 0;
        let total_amount_recovered = 0;
        let pending_balance = 0;

        const loans = result.recordset.map(loan => {
            const amount_recovered = loan.total_amount - (loan.monthly_emi * loan.months_left);
            const balance = loan.total_amount - amount_recovered;
            
            if (loan.status.toUpperCase() === 'ACTIVE') {
                total_advance_granted += Number(loan.total_amount);
                total_amount_recovered += Number(amount_recovered);
                pending_balance += Number(balance);
            }

            return {
                ...loan,
                amount_recovered,
                pending_balance: balance
            };
        });

        return res.status(200).json({
            success: true,
            data: loans,
            summary: {
                total_advance_granted,
                total_amount_recovered,
                pending_balance
            }
        });
    } catch (err) {
        console.error('[employee.controller] getEmployeeLoans:', err);
        return res.status(500).json({ success: false, message: 'Failed to fetch loans.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// 14. POST /api/employees/:id/loans  — Add loan
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Add a new loan for an employee.
 */
const addEmployeeLoan = async (req, res) => {
    try {
        const empId = parseInt(req.params.id, 10);
        if (isNaN(empId)) {
            return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
        }

        const { loan_type, total_amount, monthly_emi, disbursement_date, months_left, status } = req.body;

        if (!loan_type || !total_amount || !monthly_emi || !disbursement_date || !months_left) {
            return res.status(400).json({
                success: false,
                message: 'loan_type, total_amount, monthly_emi, disbursement_date, and months_left are required.',
            });
        }

        // Verify employee exists
        const empCheck = await query(
            'SELECT emp_id FROM emp_master WHERE emp_id = @empId',
            { empId: { type: sql.Int, value: empId } },
        );
        if (!empCheck.recordset.length) {
            return res.status(404).json({ success: false, message: 'Employee not found.' });
        }

        const result = await query(
            `INSERT INTO emp_loans (emp_id, loan_type, total_amount, monthly_emi, disbursement_date, months_left, status, created_at, updated_at)
             OUTPUT INSERTED.loan_id
             VALUES (@empId, @loan_type, @total_amount, @monthly_emi, @disbursement_date, @months_left, @status, GETDATE(), GETDATE())`,
            {
                empId:             { type: sql.Int,          value: empId },
                loan_type:         { type: sql.NVarChar(100), value: loan_type },
                total_amount:      { type: sql.Decimal(12, 2), value: parseFloat(total_amount) },
                monthly_emi:       { type: sql.Decimal(12, 2), value: parseFloat(monthly_emi) },
                disbursement_date: { type: sql.Date,          value: disbursement_date },
                months_left:       { type: sql.Int,          value: parseInt(months_left, 10) },
                status:            { type: sql.NVarChar(50),  value: status || 'ACTIVE' }
            },
        );

        return res.status(201).json({
            success: true,
            message: 'Loan added successfully.',
            data: { loan_id: result.recordset[0].loan_id, emp_id: empId },
        });
    } catch (err) {
        console.error('[employee.controller] addEmployeeLoan:', err);
        return res.status(500).json({ success: false, message: 'Failed to add loan.', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// LEAVE BALANCE
// ─────────────────────────────────────────────────────────────────────────────

const upsertLeaveBalance = async (req, res) => {
    try {
        const { id } = req.params;
        const { cl = 0, sl = 0, el = 0, ml = 0 } = req.body;
        const year = new Date().getFullYear();

        const leaves = [
            { typeId: 1, val: parseFloat(cl) || 0 }, // CL
            { typeId: 2, val: parseFloat(sl) || 0 }, // SL
            { typeId: 3, val: parseFloat(el) || 0 }, // EL
            { typeId: 4, val: parseFloat(ml) || 0 }  // ML
        ];

        for (const leave of leaves) {
            await query(`
                MERGE leave_balance AS target
                USING (SELECT @empId AS emp_id, @typeId AS leave_type_id, @year AS year) AS src
                  ON target.emp_id = src.emp_id AND target.leave_type_id = src.leave_type_id AND target.year = src.year
                WHEN MATCHED THEN
                  UPDATE SET opening_bal = @val,
                             closing_bal = (@val + ISNULL(credited, 0) - ISNULL(availed, 0) - ISNULL(encashed, 0) - ISNULL(lapsed, 0)),
                             updated_at = GETDATE()
                WHEN NOT MATCHED THEN
                  INSERT (emp_id, leave_type_id, year, opening_bal, credited, availed, encashed, lapsed, closing_bal, updated_at)
                  VALUES (@empId, @typeId, @year, @val, 0, 0, 0, 0, @val, GETDATE());
            `, {
                empId: { type: sql.NVarChar, value: id },
                typeId: { type: sql.Int, value: leave.typeId },
                year: { type: sql.Int, value: year },
                val: { type: sql.Decimal(5, 1), value: leave.val }
            });
        }
        
        return res.json({ success: true, message: 'Leave balance updated successfully' });
    } catch (err) {
        console.error('[upsertLeaveBalance]', err);
        return res.status(500).json({ success: false, message: 'Failed to update leave balance', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────────────────────────────────────

// =============================================================================
// ASSETS, TDS & FNF
// =============================================================================

const getEmployeeAssets = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await query(
            'SELECT * FROM emp_assets WHERE emp_id = @empId',
            { empId: { type: sql.Int, value: parseInt(id, 10) } }
        );
        return res.json({ success: true, data: result.recordset });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

const addEmployeeAsset = async (req, res) => {
    try {
        const { id } = req.params;
        const { type, model, serial, assignedOn, status } = req.body;
        await query(
            `INSERT INTO emp_assets (emp_id, type, model, serial, assigned_on, status)
             VALUES (@empId, @type, @model, @serial, @assignedOn, @status)`,
            {
                empId: { type: sql.Int, value: parseInt(id, 10) },
                type: { type: sql.NVarChar, value: type },
                model: { type: sql.NVarChar, value: model || '' },
                serial: { type: sql.NVarChar, value: serial || '' },
                assignedOn: { type: sql.Date, value: assignedOn || new Date() },
                status: { type: sql.NVarChar, value: status || 'Active' }
            }
        );
        return res.json({ success: true, message: 'Asset assigned successfully' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

const getEmployeeTds = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await query(
            'SELECT * FROM emp_tds WHERE emp_id = @empId',
            { empId: { type: sql.Int, value: parseInt(id, 10) } }
        );
        return res.json({ success: true, data: result.recordset[0] || null });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

const upsertEmployeeTds = async (req, res) => {
    try {
        const { id } = req.params;
        const { fy, sec_80c, sec_80d, hra_rent, landlord_pan, prev_income, status } = req.body;
        
        await query(`
            MERGE emp_tds AS target
            USING (SELECT @empId AS emp_id) AS src ON target.emp_id = src.emp_id
            WHEN MATCHED THEN
                UPDATE SET fy = @fy, sec_80c = @sec_80c, sec_80d = @sec_80d, hra_rent = @hra_rent,
                           landlord_pan = @landlord_pan, prev_income = @prev_income, status = @status
            WHEN NOT MATCHED THEN
                INSERT (emp_id, fy, sec_80c, sec_80d, hra_rent, landlord_pan, prev_income, status)
                VALUES (@empId, @fy, @sec_80c, @sec_80d, @hra_rent, @landlord_pan, @prev_income, @status);
        `, {
            empId: { type: sql.Int, value: parseInt(id, 10) },
            fy: { type: sql.NVarChar, value: fy || '2026-27' },
            sec_80c: { type: sql.Decimal(12,2), value: sec_80c || 0 },
            sec_80d: { type: sql.Decimal(12,2), value: sec_80d || 0 },
            hra_rent: { type: sql.Decimal(12,2), value: hra_rent || 0 },
            landlord_pan: { type: sql.NVarChar, value: landlord_pan || '' },
            prev_income: { type: sql.Decimal(12,2), value: prev_income || 0 },
            status: { type: sql.NVarChar, value: status || 'Pending' }
        });
        return res.json({ success: true, message: 'TDS declarations updated' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

const getEmployeeFnf = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await query(
            'SELECT * FROM emp_fnf WHERE emp_id = @empId',
            { empId: { type: sql.Int, value: parseInt(id, 10) } }
        );
        return res.json({ success: true, data: result.recordset[0] || null });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

const upsertEmployeeFnf = async (req, res) => {
    try {
        const { id } = req.params;
        const { resignation_date, last_working_day, reason, leave_encashment, gratuity, loan_deduction, notice_recovery, net_payable, status } = req.body;
        
        await query(`
            MERGE emp_fnf AS target
            USING (SELECT @empId AS emp_id) AS src ON target.emp_id = src.emp_id
            WHEN MATCHED THEN
                UPDATE SET resignation_date = @resignation_date, last_working_day = @last_working_day, reason = @reason,
                           leave_encashment = @leave_encashment, gratuity = @gratuity, loan_deduction = @loan_deduction,
                           notice_recovery = @notice_recovery, net_payable = @net_payable, status = @status
            WHEN NOT MATCHED THEN
                INSERT (emp_id, resignation_date, last_working_day, reason, leave_encashment, gratuity, loan_deduction, notice_recovery, net_payable, status)
                VALUES (@empId, @resignation_date, @last_working_day, @reason, @leave_encashment, @gratuity, @loan_deduction, @notice_recovery, @net_payable, @status);
        `, {
            empId: { type: sql.Int, value: parseInt(id, 10) },
            resignation_date: { type: sql.Date, value: resignation_date || null },
            last_working_day: { type: sql.Date, value: last_working_day || null },
            reason: { type: sql.NVarChar, value: reason || '' },
            leave_encashment: { type: sql.Decimal(12,2), value: leave_encashment || 0 },
            gratuity: { type: sql.Decimal(12,2), value: gratuity || 0 },
            loan_deduction: { type: sql.Decimal(12,2), value: loan_deduction || 0 },
            notice_recovery: { type: sql.Decimal(12,2), value: notice_recovery || 0 },
            net_payable: { type: sql.Decimal(12,2), value: net_payable || 0 },
            status: { type: sql.NVarChar, value: status || 'Pending' }
        });
        return res.json({ success: true, message: 'F&F settlement updated' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = {
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    updateEmployeeStatus,
    getEmployeeDocuments,
    uploadEmployeeDocument,
    getSalaryStructure,
    upsertSalaryStructure,
    getBankDetails,
    addBankDetails,
    getStatsSummary,
    getEmployeeLoans,
    addEmployeeLoan,
    upsertLeaveBalance,
    getEmployeeAssets,
    addEmployeeAsset,
    getEmployeeTds,
    upsertEmployeeTds,
    getEmployeeFnf,
    upsertEmployeeFnf
};



