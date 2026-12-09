// Employee records: list, one employee, create / update / status, documents, salary structure, bank accounts,
// HR summary counts, loans, leave balance, assets, TDS declarations and F&F settlement.
//
// Tables used:
//  - emp_master            : core employee record
//  - mst_departments       : department lookup
//  - mst_designations      : designation lookup
//  - mst_shifts            : shift lookup
//  - emp_salary_structure  : salary components per employee
//  - emp_bank              : employee bank accounts
//  - emp_documents         : employee document attachments
//  - emp_loans, leave_balance, emp_assets, emp_tds, emp_fnf
//
// All SQL is fully parameterized – no string interpolation of user input.
import { sql, query, DEMO_MODE } from '../../config/db.js';
import { withDemoPhotos } from './photo.service.js';

/** An answer the controller sends as it is: `status` + { success: false, message }. */
const failure = (status, message) => Object.assign(new Error(message), { status, isAnswer: true });

// The reporting-manager column is named differently in db/schema.sql (reporting_to) and in
// older code (reporting_manager_id). Look up once which one the connected database has.
let mgrColCache = null;
async function managerColumn() {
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
}

// emp_master keeps a status letter (A = active, I = inactive, N = notice ...); the API also takes ACTIVE / INACTIVE
const STATUS_LETTER = { ACTIVE: 'A', INACTIVE: 'I' };
const statusLetter = (status) => STATUS_LETTER[String(status || '').toUpperCase()] || String(status || '').toUpperCase();

// emp_master keeps M / F / O (the screen sends Male / Female / Other)
const genderLetter = (gender) => {
  const text = String(gender || '').trim().toUpperCase();
  return text ? (['M', 'F', 'O'].includes(text[0]) ? text[0] : text.slice(0, 10)) : null;
};
// the screen shows Male / Female / Other
const GENDER_WORD_SQL = (column) =>
  `CASE ${column} WHEN 'M' THEN 'Male' WHEN 'F' THEN 'Female' WHEN 'O' THEN 'Other' ELSE ${column} END`;

// emp_master has first_name + last_name (full_name is computed from them); the API has one emp_name
const splitName = (fullName) => {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return { first: null, last: null };
  return { first: parts[0].slice(0, 100), last: parts.slice(1).join(' ').slice(0, 100) };
};

// shift_id is required in emp_master: an employee saved without one gets the first shift
async function defaultShiftId() {
  const r = await query('SELECT TOP 1 shift_id FROM mst_shifts ORDER BY shift_id');
  return r.recordset.length ? r.recordset[0].shift_id : null;
}

/** page / limit / offset from the query string: page >= 1, limit 1..100 (default 20). */
const parsePagination = (queryObj) => {
  const page = Math.max(1, parseInt(queryObj.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(queryObj.limit, 10) || 20));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

const isHrOrAdmin = (user) => {
  const role = (user.role || '').toUpperCase();
  return role === 'HR' || role === 'SUPERADMIN';
};

/** HR and SUPERADMIN can access anyone; other users only themselves. */
const canAccessEmployee = (reqUser, targetEmpId) => {
  if (isHrOrAdmin(reqUser)) return true;
  // Compare as strings to handle both numeric IDs and emp codes
  return String(reqUser.empId) === String(targetEmpId);
};

/** The numeric :id, or a 400 answer. */
function employeeIdOf(idParam) {
  const empId = parseInt(idParam, 10);
  if (isNaN(empId)) throw failure(400, 'Invalid employee ID.');
  return empId;
}

/** The numeric :id of an employee the user may see (self or HR), else a 400 / 403 answer. */
function accessibleEmployeeId(idParam, user) {
  const empId = employeeIdOf(idParam);
  if (!canAccessEmployee(user, empId)) throw failure(403, 'Access denied.');
  return empId;
}

async function assertEmployeeExists(empId) {
  const empCheck = await query(
    'SELECT emp_id FROM emp_master WHERE emp_id = @empId',
    { empId: { type: sql.Int, value: empId } },
  );
  if (!empCheck.recordset.length) throw failure(404, 'Employee not found.');
}

/**
 * GET / – employees with optional filters and pagination.
 * Query: dept_id, desig_id, status ('ACTIVE' | 'INACTIVE' or a status letter), search (name / code), page, limit.
 */
export async function listEmployees(queryParams) {
  const MGR_COL = await managerColumn();
  const { page, limit, offset } = parsePagination(queryParams);
  const { dept_id, desig_id, status, search } = queryParams;

  // Build WHERE clauses dynamically without concatenating raw user input
  const conditions = ['1 = 1'];
  const params = {};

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
    params.status = { type: sql.NVarChar(20), value: statusLetter(status) };
  }
  if (search) {
    conditions.push('(e.full_name LIKE @search OR e.emp_code LIKE @search)');
    params.search = { type: sql.NVarChar(100), value: `%${search}%` };
  }

  const whereClause = conditions.join(' AND ');

  const countResult = await query(
    `SELECT COUNT(*) AS total
             FROM   emp_master e
             WHERE  ${whereClause}`,
    params,
  );
  const total = countResult.recordset[0].total;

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
      limit: { type: sql.Int, value: limit },
    },
  );

  return { rows: withDemoPhotos(dataResult.recordset), total, page, limit, totalPages: Math.ceil(total / limit) };
}

/** GET /:id – one employee (self or HR). */
export async function getEmployee(idParam, user) {
  const MGR_COL = await managerColumn();
  const empId = accessibleEmployeeId(idParam, user);

  const result = await query(
    `SELECT
                e.emp_id,
                e.emp_code,
                e.full_name,
                e.full_name AS emp_name,
                e.first_name,
                e.last_name,
                e.father_name,
                e.mother_name,
                ${GENDER_WORD_SQL('e.gender')} AS gender,
                e.dob,
                e.doj,
                e.dol,          -- date of leaving
                e.official_email,
                e.official_email AS email,
                e.personal_email,
                e.phone,
                e.phone AS mobile,
                e.alternate_phone AS alternate_mobile,
                LTRIM(CONCAT(e.address_line1, CASE WHEN e.address_line2 IS NULL OR e.address_line2 = '' THEN '' ELSE ', ' + e.address_line2 END)) AS address,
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
                rm.full_name AS reporting_manager_name,
                e.pan_no    AS pan_number,
                e.aadhar_no AS aadhar_number,
                e.uan_no    AS uan_number,  -- UAN for PF
                e.esic_no   AS esic_number,
                e.employment_type,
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

  if (!result.recordset.length) throw failure(404, 'Employee not found.');
  return withDemoPhotos(result.recordset[0]);
}

/** The required fields of a new employee that are missing, in the order of the message. */
function missingEmployeeFields({ emp_code, emp_name, gender, doj, email, mobile, dept_id, desig_id }) {
  const missing = [];
  if (!emp_code) missing.push('emp_code');
  if (!emp_name) missing.push('emp_name');
  if (!gender) missing.push('gender');
  if (!doj) missing.push('doj');
  if (!email) missing.push('email');
  if (!mobile) missing.push('mobile');
  if (!dept_id) missing.push('dept_id');
  if (!desig_id) missing.push('desig_id');
  return missing;
}

/**
 * POST / – a new employee (status A).
 * Required: emp_code, emp_name, gender, doj, email, mobile, dept_id, desig_id.
 * Optional: dob, father_name, mother_name, shift_id (default: the first shift), reporting_manager_id (stored in the
 * manager column), personal_email, alternate_mobile, address, city, state, pincode, pan / aadhar / uan / esic numbers.
 */
export async function createEmployee(body, user) {
  const MGR_COL = await managerColumn();
  const {
    emp_code, emp_name, father_name, mother_name, gender,
    dob, doj, email, personal_email, mobile, alternate_mobile,
    address, city, state, pincode, dept_id, desig_id, shift_id,
    reporting_manager_id, pan_number, aadhar_number, uan_number,
    esic_number,
  } = body;

  const missing = missingEmployeeFields(body);
  if (missing.length) throw failure(400, `Missing required fields: ${missing.join(', ')}`);

  const dupCheck = await query(
    'SELECT emp_id FROM emp_master WHERE emp_code = @emp_code',
    { emp_code: { type: sql.NVarChar(20), value: emp_code } },
  );
  if (dupCheck.recordset.length) throw failure(409, `Employee code '${emp_code}' already exists.`);

  const name = splitName(emp_name);
  const shiftId = shift_id ? parseInt(shift_id, 10) : await defaultShiftId();
  const result = await query(
    `INSERT INTO emp_master (
                emp_code, first_name, last_name, father_name, mother_name, gender,
                dob, doj, official_email, personal_email, phone, alternate_phone,
                address_line1, city, state, pincode, dept_id, desig_id, shift_id,
                ${MGR_COL}, pan_no, aadhar_no, uan_no,
                esic_no, emp_status, created_by, created_at, updated_at
             )
             OUTPUT INSERTED.emp_id
             VALUES (
                @emp_code, @first_name, @last_name, @father_name, @mother_name, @gender,
                @dob, @doj, @email, @personal_email, @mobile, @alternate_mobile,
                @address, @city, @state, @pincode, @dept_id, @desig_id, @shift_id,
                @reporting_manager_id, @pan_number, @aadhar_number, @uan_number,
                @esic_number, 'A', @created_by, GETDATE(), GETDATE()
             )`,
    {
      emp_code: { type: sql.NVarChar(20), value: emp_code },
      first_name: { type: sql.NVarChar(100), value: name.first },
      last_name: { type: sql.NVarChar(100), value: name.last || '' },
      created_by: { type: sql.Int, value: user.userId || null },
      father_name: { type: sql.NVarChar(150), value: father_name || null },
      mother_name: { type: sql.NVarChar(150), value: mother_name || null },
      gender: { type: sql.NVarChar(10), value: genderLetter(gender) },
      dob: { type: sql.Date, value: dob || null },
      doj: { type: sql.Date, value: doj },
      email: { type: sql.NVarChar(150), value: email },
      personal_email: { type: sql.NVarChar(150), value: personal_email || null },
      mobile: { type: sql.NVarChar(15), value: mobile },
      alternate_mobile: { type: sql.NVarChar(15), value: alternate_mobile || null },
      address: { type: sql.NVarChar(400), value: address ? String(address).slice(0, 400) : null },
      city: { type: sql.NVarChar(100), value: city || null },
      state: { type: sql.NVarChar(100), value: state || null },
      pincode: { type: sql.NVarChar(10), value: pincode || null },
      dept_id: { type: sql.Int, value: parseInt(dept_id, 10) },
      desig_id: { type: sql.Int, value: parseInt(desig_id, 10) },
      shift_id: { type: sql.Int, value: shiftId },
      reporting_manager_id: { type: sql.Int, value: reporting_manager_id ? parseInt(reporting_manager_id, 10) : null },
      pan_number: { type: sql.NVarChar(20), value: pan_number || null },
      aadhar_number: { type: sql.NVarChar(20), value: aadhar_number || null },
      uan_number: { type: sql.NVarChar(20), value: uan_number || null },
      esic_number: { type: sql.NVarChar(30), value: esic_number || null },
    },
  );

  return { emp_id: result.recordset[0].emp_id, emp_code, emp_name };
}

/**
 * PUT /:id – updates the fields sent; an empty field keeps the stored value.
 * dol is the exception: it is always written (left out = cleared).
 */
export async function updateEmployee(idParam, body) {
  const MGR_COL = await managerColumn();
  const empId = employeeIdOf(idParam);

  const existing = await query(
    'SELECT emp_id FROM emp_master WHERE emp_id = @empId',
    { empId: { type: sql.Int, value: empId } },
  );
  if (!existing.recordset.length) throw failure(404, 'Employee not found.');

  const {
    emp_name, father_name, mother_name, gender,
    dob, doj, dol, email, personal_email, mobile, alternate_mobile,
    address, city, state, pincode, dept_id, desig_id, shift_id,
    reporting_manager_id, pan_number, aadhar_number, uan_number,
    esic_number,
  } = body;

  const name = splitName(emp_name);
  await query(
    `UPDATE emp_master SET
                first_name           = COALESCE(@first_name,           first_name),
                last_name            = CASE WHEN @first_name IS NULL THEN last_name ELSE @last_name END,
                father_name          = COALESCE(@father_name,          father_name),
                mother_name          = COALESCE(@mother_name,          mother_name),
                gender               = COALESCE(@gender,               gender),
                dob                  = COALESCE(@dob,                  dob),
                doj                  = COALESCE(@doj,                  doj),
                dol                  = @dol,
                official_email       = COALESCE(@email,                official_email),
                personal_email       = COALESCE(@personal_email,       personal_email),
                phone                = COALESCE(@mobile,               phone),
                alternate_phone      = COALESCE(@alternate_mobile,     alternate_phone),
                address_line1        = COALESCE(@address,              address_line1),
                city                 = COALESCE(@city,                 city),
                state                = COALESCE(@state,                state),
                pincode              = COALESCE(@pincode,              pincode),
                dept_id              = COALESCE(@dept_id,              dept_id),
                desig_id             = COALESCE(@desig_id,             desig_id),
                shift_id             = COALESCE(@shift_id,             shift_id),
                ${MGR_COL} = COALESCE(@reporting_manager_id, ${MGR_COL}),
                pan_no               = COALESCE(@pan_number,           pan_no),
                aadhar_no            = COALESCE(@aadhar_number,        aadhar_no),
                uan_no               = COALESCE(@uan_number,           uan_no),
                esic_no              = COALESCE(@esic_number,          esic_no),
                updated_at           = GETDATE()
             WHERE emp_id = @empId`,
    {
      empId: { type: sql.Int, value: empId },
      first_name: { type: sql.NVarChar(100), value: name.first },
      last_name: { type: sql.NVarChar(100), value: name.last || '' },
      father_name: { type: sql.NVarChar(150), value: father_name || null },
      mother_name: { type: sql.NVarChar(150), value: mother_name || null },
      gender: { type: sql.NVarChar(10), value: genderLetter(gender) },
      dob: { type: sql.Date, value: dob || null },
      doj: { type: sql.Date, value: doj || null },
      dol: { type: sql.Date, value: dol || null },
      email: { type: sql.NVarChar(150), value: email || null },
      personal_email: { type: sql.NVarChar(150), value: personal_email || null },
      mobile: { type: sql.NVarChar(15), value: mobile || null },
      alternate_mobile: { type: sql.NVarChar(15), value: alternate_mobile || null },
      address: { type: sql.NVarChar(400), value: address ? String(address).slice(0, 400) : null },
      city: { type: sql.NVarChar(100), value: city || null },
      state: { type: sql.NVarChar(100), value: state || null },
      pincode: { type: sql.NVarChar(10), value: pincode || null },
      dept_id: { type: sql.Int, value: dept_id ? parseInt(dept_id, 10) : null },
      desig_id: { type: sql.Int, value: desig_id ? parseInt(desig_id, 10) : null },
      shift_id: { type: sql.Int, value: shift_id ? parseInt(shift_id, 10) : null },
      reporting_manager_id: { type: sql.Int, value: reporting_manager_id ? parseInt(reporting_manager_id, 10) : null },
      pan_number: { type: sql.NVarChar(20), value: pan_number || null },
      aadhar_number: { type: sql.NVarChar(20), value: aadhar_number || null },
      uan_number: { type: sql.NVarChar(20), value: uan_number || null },
      esic_number: { type: sql.NVarChar(30), value: esic_number || null },
    },
  );
}

/** PATCH /:id/status – ACTIVE / INACTIVE (deactivating sets dol to today). Returns the upper-case status. */
export async function setEmployeeStatus(idParam, { status }) {
  const empId = employeeIdOf(idParam);

  const allowed = ['ACTIVE', 'INACTIVE'];
  if (!status || !allowed.includes(status.toUpperCase())) {
    throw failure(400, `Status must be one of: ${allowed.join(', ')}.`);
  }

  const normalizedStatus = status.toUpperCase();
  // Set dol (date of leaving) when deactivating
  const dolValue = normalizedStatus === 'INACTIVE' ? new Date() : null;

  const result = await query(
    `UPDATE emp_master
             SET    emp_status = @status,
                    dol        = @dol,
                    updated_at = GETDATE()
             WHERE  emp_id = @empId`,
    {
      empId: { type: sql.Int, value: empId },
      status: { type: sql.NVarChar(20), value: STATUS_LETTER[normalizedStatus] },
      dol: { type: sql.Date, value: dolValue },
    },
  );

  if (result.rowsAffected[0] === 0) throw failure(404, 'Employee not found.');
  return normalizedStatus;
}

/** GET /:id/documents – the documents of an employee (self or HR), newest first. */
export async function listDocuments(idParam, user) {
  const empId = accessibleEmployeeId(idParam, user);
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
  return result.recordset;
}

/**
 * POST /:id/documents – attaches a document record (the file itself was uploaded before; its URL comes in the body).
 * Body: { doc_type, doc_name, doc_url, expiry_date? }
 */
export async function addDocument(idParam, { doc_type, doc_name, doc_url, expiry_date }, user) {
  const empId = employeeIdOf(idParam);
  if (!doc_type || !doc_name || !doc_url) throw failure(400, 'doc_type, doc_name, and doc_url are required.');

  await assertEmployeeExists(empId);

  const result = await query(
    `INSERT INTO emp_documents (emp_id, doc_type, doc_name, doc_url, expiry_date, uploaded_by, created_at)
             OUTPUT INSERTED.doc_id
             VALUES (@empId, @doc_type, @doc_name, @doc_url, @expiry_date, @uploaded_by, GETDATE())`,
    {
      empId: { type: sql.Int, value: empId },
      doc_type: { type: sql.NVarChar(50), value: doc_type },
      doc_name: { type: sql.NVarChar(200), value: doc_name },
      doc_url: { type: sql.NVarChar(500), value: doc_url },
      expiry_date: { type: sql.Date, value: expiry_date || null },
      uploaded_by: { type: sql.Int, value: user.userId || null },
    },
  );

  return { doc_id: result.recordset[0].doc_id, emp_id: empId, doc_name };
}

/** GET /:id/salary-structure – every revision, newest first (self or HR); 404 when there is none. */
export async function listSalaryRevisions(idParam, user) {
  const empId = accessibleEmployeeId(idParam, user);
  const result = await query(
    `SELECT
                ss.sal_id                AS salary_id,
                ss.emp_id,
                ss.basic,
                ss.hra,
                ss.special_allow         AS da,
                ss.conveyance            AS ta,
                ss.other_allow           AS other_allowances,
                ss.medical,
                ss.gross_monthly         AS gross_salary,
                ss.pf_employee,
                ss.pf_employer,
                ss.esi_employee,
                ss.esi_employer,
                ss.professional_tax,
                ss.pf_employee + ss.esi_employee + ss.professional_tax                    AS total_deductions,
                ss.gross_monthly - (ss.pf_employee + ss.esi_employee + ss.professional_tax) AS net_salary,
                ss.ctc_annual,
                ss.effective_from,
                ss.effective_to,
                ss.revised_by            AS created_by,
                ss.created_at
             FROM emp_salary_structure ss
             WHERE ss.emp_id = @empId
             ORDER BY ss.effective_from DESC`,
    { empId: { type: sql.Int, value: empId } },
  );
  if (!result.recordset.length) throw failure(404, 'No salary structure found for this employee.');
  return result.recordset;
}

/**
 * POST /:id/salary-structure – a new salary revision. The open revision is closed the day before effective_from,
 * so the history has no gaps.
 * Body: { basic, hra, da, ta, other_allowances, pf_employee, pf_employer, esi_employee, esi_employer,
 *         professional_tax, effective_from }
 */
export async function addSalaryRevision(idParam, body, user) {
  const empId = employeeIdOf(idParam);
  const {
    basic, hra, da, ta, other_allowances,
    pf_employee, pf_employer,
    esi_employee, esi_employer,
    professional_tax, effective_from,
  } = body;

  if (!basic || !effective_from) throw failure(400, 'basic and effective_from are required.');

  const basicVal = parseFloat(basic) || 0;
  const hraVal = parseFloat(hra) || 0;
  const daVal = parseFloat(da) || 0;
  const taVal = parseFloat(ta) || 0;
  const otherAllow = parseFloat(other_allowances) || 0;
  const pfEmpVal = parseFloat(pf_employee) || 0;
  const pfEmpRVal = parseFloat(pf_employer) || 0;
  const esiEmpVal = parseFloat(esi_employee) || 0;
  const esiEmpRVal = parseFloat(esi_employer) || 0;
  const profTaxVal = parseFloat(professional_tax) || 0;

  const grossSalary = basicVal + hraVal + daVal + taVal + otherAllow;
  const totalDeductions = pfEmpVal + esiEmpVal + profTaxVal;
  const netSalary = grossSalary - totalDeductions;

  await assertEmployeeExists(empId);

  // Close previous open revision's effective_to
  await query(
    `UPDATE emp_salary_structure
             SET    effective_to = DATEADD(DAY, -1, @effective_from),
                    is_active    = 0
             WHERE  emp_id = @empId
             AND    effective_to IS NULL`,
    {
      empId: { type: sql.Int, value: empId },
      effective_from: { type: sql.Date, value: effective_from },
    },
  );

  const result = await query(
    `INSERT INTO emp_salary_structure (
                emp_id, basic, hra, special_allow, conveyance, other_allow,
                gross_monthly, ctc_annual, pf_employee, pf_employer,
                esi_employee, esi_employer, professional_tax,
                effective_from, effective_to, is_active, revised_by, created_at
             )
             OUTPUT INSERTED.sal_id AS salary_id
             VALUES (
                @empId, @basic, @hra, @da, @ta, @other_allowances,
                @gross_salary, @ctc_annual, @pf_employee, @pf_employer,
                @esi_employee, @esi_employer, @professional_tax,
                @effective_from, NULL, 1, @created_by, GETDATE()
             )`,
    {
      empId: { type: sql.Int, value: empId },
      basic: { type: sql.Decimal(12, 2), value: basicVal },
      hra: { type: sql.Decimal(12, 2), value: hraVal },
      da: { type: sql.Decimal(12, 2), value: daVal },
      ta: { type: sql.Decimal(12, 2), value: taVal },
      other_allowances: { type: sql.Decimal(12, 2), value: otherAllow },
      gross_salary: { type: sql.Decimal(12, 2), value: grossSalary },
      pf_employee: { type: sql.Decimal(12, 2), value: pfEmpVal },
      pf_employer: { type: sql.Decimal(12, 2), value: pfEmpRVal },
      esi_employee: { type: sql.Decimal(12, 2), value: esiEmpVal },
      esi_employer: { type: sql.Decimal(12, 2), value: esiEmpRVal },
      professional_tax: { type: sql.Decimal(12, 2), value: profTaxVal },
      ctc_annual: { type: sql.Decimal(12, 2), value: (grossSalary + pfEmpRVal + esiEmpRVal) * 12 },
      effective_from: { type: sql.Date, value: effective_from },
      created_by: { type: sql.Int, value: user.userId || null },
    },
  );

  return {
    salary_id: result.recordset[0].salary_id,
    emp_id: empId,
    gross_salary: grossSalary,
    total_deductions: totalDeductions,
    net_salary: netSalary,
    effective_from,
  };
}

/** GET /:id/bank – the bank accounts (self or HR); the account number is masked for anyone but HR. */
export async function listBankAccounts(idParam, user) {
  const empId = accessibleEmployeeId(idParam, user);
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

  const maskAccounts = !isHrOrAdmin(user);
  return result.recordset.map((row) => ({
    ...row,
    account_number: maskAccounts
      ? `${'*'.repeat(Math.max(0, row.account_number.length - 4))}${row.account_number.slice(-4)}`
      : row.account_number,
  }));
}

/** The required bank fields that are missing, in the order of the message. */
function missingBankFields({ bank_name, account_number, ifsc_code, account_type }) {
  const missing = [];
  if (!bank_name) missing.push('bank_name');
  if (!account_number) missing.push('account_number');
  if (!ifsc_code) missing.push('ifsc_code');
  if (!account_type) missing.push('account_type');
  return missing;
}

/**
 * POST /:id/bank – adds a bank account (self or HR). A new primary account demotes the old primary first.
 * Body: { bank_name, branch_name, account_number, ifsc_code, account_type, is_primary }
 */
export async function addBankAccount(idParam, body, user) {
  const empId = accessibleEmployeeId(idParam, user);
  const { bank_name, branch_name, account_number, ifsc_code, account_type, is_primary } = body;

  const missing = missingBankFields(body);
  if (missing.length) throw failure(400, `Missing required fields: ${missing.join(', ')}`);

  // Basic IFSC format validation (11 chars: 4 alpha + 0 + 6 alphanumeric)
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc_code.toUpperCase())) throw failure(400, 'Invalid IFSC code format.');

  await assertEmployeeExists(empId);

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
      empId: { type: sql.Int, value: empId },
      bank_name: { type: sql.NVarChar(150), value: bank_name },
      branch_name: { type: sql.NVarChar(150), value: branch_name || null },
      account_number: { type: sql.NVarChar(30), value: account_number },
      ifsc_code: { type: sql.NVarChar(11), value: ifsc_code.toUpperCase() },
      account_type: { type: sql.NVarChar(20), value: account_type },
      is_primary: { type: sql.Bit, value: isPrimary ? 1 : 0 },
    },
  );

  return { bank_id: result.recordset[0].bank_id, emp_id: empId, is_primary: isPrimary };
}

/**
 * GET /stats/summary – HR dashboard counts: totals, joined / left this month, active employees by department,
 * designation and gender.
 */
export async function getStatsSummary() {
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

  // emp_status holds letters (A / I ...): 'ACTIVE' here matches no row (kept as it was)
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
  return {
    total_employees: summary.total_employees,
    active_employees: summary.active_employees,
    inactive_employees: summary.inactive_employees,
    new_this_month: summary.new_this_month,
    separations_this_month: summary.separations_this_month,
    by_department: deptResult.recordset,
    by_designation: desigResult.recordset,
    by_gender: genderResult.recordset,
  };
}

/** GET /:id/loans – loans and advances (self or HR) with recovered / pending amounts; the summary counts ACTIVE ones. */
export async function listLoans(idParam, user) {
  const empId = accessibleEmployeeId(idParam, user);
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

  const loans = result.recordset.map((loan) => {
    const amount_recovered = loan.total_amount - (loan.monthly_emi * loan.months_left);
    const balance = loan.total_amount - amount_recovered;

    if (loan.status.toUpperCase() === 'ACTIVE') {
      total_advance_granted += Number(loan.total_amount);
      total_amount_recovered += Number(amount_recovered);
      pending_balance += Number(balance);
    }

    return { ...loan, amount_recovered, pending_balance: balance };
  });

  return { loans, summary: { total_advance_granted, total_amount_recovered, pending_balance } };
}

/** POST /:id/loans – a new loan / advance. */
export async function addLoan(idParam, { loan_type, total_amount, monthly_emi, disbursement_date, months_left, status }) {
  const empId = employeeIdOf(idParam);

  if (!loan_type || !total_amount || !monthly_emi || !disbursement_date || !months_left) {
    throw failure(400, 'loan_type, total_amount, monthly_emi, disbursement_date, and months_left are required.');
  }

  await assertEmployeeExists(empId);

  const result = await query(
    `INSERT INTO emp_loans (emp_id, loan_type, total_amount, monthly_emi, disbursement_date, months_left, status, created_at, updated_at)
             OUTPUT INSERTED.loan_id
             VALUES (@empId, @loan_type, @total_amount, @monthly_emi, @disbursement_date, @months_left, @status, GETDATE(), GETDATE())`,
    {
      empId: { type: sql.Int, value: empId },
      loan_type: { type: sql.NVarChar(100), value: loan_type },
      total_amount: { type: sql.Decimal(12, 2), value: parseFloat(total_amount) },
      monthly_emi: { type: sql.Decimal(12, 2), value: parseFloat(monthly_emi) },
      disbursement_date: { type: sql.Date, value: disbursement_date },
      months_left: { type: sql.Int, value: parseInt(months_left, 10) },
      status: { type: sql.NVarChar(50), value: status || 'ACTIVE' },
    },
  );

  return { loan_id: result.recordset[0].loan_id, emp_id: empId };
}

/** POST /:id/leave-balance – opening balances of this year for CL / SL / EL / ML (leave types 1–4). */
export async function setLeaveBalance(idParam, { cl = 0, sl = 0, el = 0, ml = 0 }) {
  const year = new Date().getFullYear();

  const leaves = [
    { typeId: 1, val: parseFloat(cl) || 0 }, // CL
    { typeId: 2, val: parseFloat(sl) || 0 }, // SL
    { typeId: 3, val: parseFloat(el) || 0 }, // EL
    { typeId: 4, val: parseFloat(ml) || 0 }, // ML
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
      empId: { type: sql.NVarChar, value: idParam },
      typeId: { type: sql.Int, value: leave.typeId },
      year: { type: sql.Int, value: year },
      val: { type: sql.Decimal(5, 1), value: leave.val },
    });
  }
}

/** GET /:id/assets */
export async function listAssets(idParam) {
  const result = await query(
    'SELECT * FROM emp_assets WHERE emp_id = @empId',
    { empId: { type: sql.Int, value: parseInt(idParam, 10) } },
  );
  return result.recordset;
}

/** POST /:id/assets – assigns an asset (assigned today and Active unless given). */
export async function addAsset(idParam, { type, model, serial, assignedOn, status }) {
  await query(
    `INSERT INTO emp_assets (emp_id, type, model, serial, assigned_on, status)
             VALUES (@empId, @type, @model, @serial, @assignedOn, @status)`,
    {
      empId: { type: sql.Int, value: parseInt(idParam, 10) },
      type: { type: sql.NVarChar, value: type },
      model: { type: sql.NVarChar, value: model || '' },
      serial: { type: sql.NVarChar, value: serial || '' },
      assignedOn: { type: sql.Date, value: assignedOn || new Date() },
      status: { type: sql.NVarChar, value: status || 'Active' },
    },
  );
}

/** GET /:id/tds – the TDS declaration row, or null. */
export async function getTds(idParam) {
  const result = await query(
    'SELECT * FROM emp_tds WHERE emp_id = @empId',
    { empId: { type: sql.Int, value: parseInt(idParam, 10) } },
  );
  return result.recordset[0] || null;
}

/** POST /:id/tds – inserts or replaces the TDS declaration (one row per employee). */
export async function saveTds(idParam, { fy, sec_80c, sec_80d, hra_rent, landlord_pan, prev_income, status }) {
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
    empId: { type: sql.Int, value: parseInt(idParam, 10) },
    fy: { type: sql.NVarChar, value: fy || '2026-27' },
    sec_80c: { type: sql.Decimal(12, 2), value: sec_80c || 0 },
    sec_80d: { type: sql.Decimal(12, 2), value: sec_80d || 0 },
    hra_rent: { type: sql.Decimal(12, 2), value: hra_rent || 0 },
    landlord_pan: { type: sql.NVarChar, value: landlord_pan || '' },
    prev_income: { type: sql.Decimal(12, 2), value: prev_income || 0 },
    status: { type: sql.NVarChar, value: status || 'Pending' },
  });
}

/** GET /:id/fnf – the full & final settlement row, or null. */
export async function getFnf(idParam) {
  const result = await query(
    'SELECT * FROM emp_fnf WHERE emp_id = @empId',
    { empId: { type: sql.Int, value: parseInt(idParam, 10) } },
  );
  return result.recordset[0] || null;
}

/** POST /:id/fnf – inserts or replaces the full & final settlement (one row per employee). */
export async function saveFnf(idParam, body) {
  const { resignation_date, last_working_day, reason, leave_encashment, gratuity, loan_deduction, notice_recovery, net_payable, status } = body;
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
    empId: { type: sql.Int, value: parseInt(idParam, 10) },
    resignation_date: { type: sql.Date, value: resignation_date || null },
    last_working_day: { type: sql.Date, value: last_working_day || null },
    reason: { type: sql.NVarChar, value: reason || '' },
    leave_encashment: { type: sql.Decimal(12, 2), value: leave_encashment || 0 },
    gratuity: { type: sql.Decimal(12, 2), value: gratuity || 0 },
    loan_deduction: { type: sql.Decimal(12, 2), value: loan_deduction || 0 },
    notice_recovery: { type: sql.Decimal(12, 2), value: notice_recovery || 0 },
    net_payable: { type: sql.Decimal(12, 2), value: net_payable || 0 },
    status: { type: sql.NVarChar, value: status || 'Pending' },
  });
}
