-- ═══════════════════════════════════════════════════════════════════════════════
-- HRMS & ESS — Complete MS SQL Database Schema
-- Database: EagleViewDB
-- Created:  2026-09-28
-- Sections: Masters | Employees | Attendance | Leave | Payroll | Overtime | Auth
-- ═══════════════════════════════════════════════════════════════════════════════

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'EagleViewDB')
    CREATE DATABASE EagleViewDB;
GO
USE EagleViewDB;
GO

-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 1: MASTER TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1.1 Departments
IF OBJECT_ID('mst_departments', 'U') IS NULL
CREATE TABLE mst_departments (
    dept_id         INT IDENTITY(1,1) PRIMARY KEY,
    dept_code       VARCHAR(10)  NOT NULL UNIQUE,
    dept_name       NVARCHAR(100) NOT NULL,
    head_emp_id     INT          NULL,  -- FK to emp_master (set later)
    cost_center     VARCHAR(20)  NULL,
    is_active       BIT          NOT NULL DEFAULT 1,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    updated_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- 1.2 Designations
IF OBJECT_ID('mst_designations', 'U') IS NULL
CREATE TABLE mst_designations (
    desig_id        INT IDENTITY(1,1) PRIMARY KEY,
    desig_code      VARCHAR(10)  NOT NULL UNIQUE,
    desig_name      NVARCHAR(100) NOT NULL,
    dept_id         INT          NULL REFERENCES mst_departments(dept_id),
    grade           VARCHAR(10)  NULL,   -- e.g. L1, L2, M1, M2
    is_active       BIT          NOT NULL DEFAULT 1,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- 1.3 Shifts
IF OBJECT_ID('mst_shifts', 'U') IS NULL
CREATE TABLE mst_shifts (
    shift_id        INT IDENTITY(1,1) PRIMARY KEY,
    shift_code      VARCHAR(10)  NOT NULL UNIQUE,
    shift_name      NVARCHAR(50) NOT NULL,  -- GENERAL, NIGHT, MORNING, etc.
    in_time         TIME         NOT NULL,  -- e.g. 09:30
    out_time        TIME         NOT NULL,  -- e.g. 18:30
    shift_hours     DECIMAL(4,2) NOT NULL,  -- e.g. 9.0
    grace_in_mins   INT          NOT NULL DEFAULT 10,
    grace_out_mins  INT          NOT NULL DEFAULT 10,
    is_night_shift  BIT          NOT NULL DEFAULT 0,
    half_day_mins   INT          NULL,      -- minutes for half day
    is_active       BIT          NOT NULL DEFAULT 1,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- 1.4 Leave Types
IF OBJECT_ID('mst_leave_types', 'U') IS NULL
CREATE TABLE mst_leave_types (
    leave_type_id   INT IDENTITY(1,1) PRIMARY KEY,
    leave_code      VARCHAR(10)  NOT NULL UNIQUE,  -- CL, SL, EL, ML, etc.
    leave_name      NVARCHAR(100) NOT NULL,
    is_paid         BIT          NOT NULL DEFAULT 1,
    carry_forward   BIT          NOT NULL DEFAULT 0,
    max_carry_days  INT          NOT NULL DEFAULT 0,
    max_annual_days INT          NOT NULL DEFAULT 12,
    min_notice_days INT          NOT NULL DEFAULT 0,
    allow_half_day  BIT          NOT NULL DEFAULT 1,
    require_doc     BIT          NOT NULL DEFAULT 0,  -- medical cert etc.
    applicable_to   VARCHAR(10)  NOT NULL DEFAULT 'ALL', -- ALL/MALE/FEMALE
    is_active       BIT          NOT NULL DEFAULT 1,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- 1.5 Holidays
IF OBJECT_ID('mst_holidays', 'U') IS NULL
CREATE TABLE mst_holidays (
    holiday_id      INT IDENTITY(1,1) PRIMARY KEY,
    holiday_date    DATE         NOT NULL,
    holiday_name    NVARCHAR(100) NOT NULL,
    holiday_type    VARCHAR(15)  NOT NULL DEFAULT 'MANDATORY', -- MANDATORY/OPTIONAL
    applicable_to   NVARCHAR(200) NULL,  -- NULL = all, else dept_ids csv
    year            INT          NOT NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT uq_holiday_date UNIQUE(holiday_date)
);
GO

-- 1.6 Salary Components / Pay Elements
IF OBJECT_ID('mst_pay_components', 'U') IS NULL
CREATE TABLE mst_pay_components (
    comp_id         INT IDENTITY(1,1) PRIMARY KEY,
    comp_code       VARCHAR(20)  NOT NULL UNIQUE,  -- BASIC, HRA, CONV, PF, ESI
    comp_name       NVARCHAR(100) NOT NULL,
    comp_type       VARCHAR(15)  NOT NULL,  -- EARNING / DEDUCTION
    calc_type       VARCHAR(15)  NOT NULL DEFAULT 'FIXED', -- FIXED/PERCENT/FORMULA
    calc_value      DECIMAL(10,4) NULL,  -- % value or formula result
    calc_on_comp    VARCHAR(20)  NULL,   -- % of which component (BASIC etc.)
    is_taxable      BIT          NOT NULL DEFAULT 0,
    is_pf_applicable BIT         NOT NULL DEFAULT 0,
    is_esi_applicable BIT        NOT NULL DEFAULT 0,
    display_order   INT          NOT NULL DEFAULT 0,
    is_active       BIT          NOT NULL DEFAULT 1,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- 1.7 Biometric Devices
IF OBJECT_ID('mst_devices', 'U') IS NULL
CREATE TABLE mst_devices (
    device_id       INT IDENTITY(1,1) PRIMARY KEY,
    device_code     VARCHAR(20)  NOT NULL UNIQUE,
    device_name     NVARCHAR(100) NOT NULL,
    location        NVARCHAR(100) NULL,
    ip_address      VARCHAR(20)  NULL,
    is_active       BIT          NOT NULL DEFAULT 1,
    last_sync       DATETIME     NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 2: EMPLOYEE TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- 2.1 Employee Master
IF OBJECT_ID('emp_master', 'U') IS NULL
CREATE TABLE emp_master (
    emp_id          INT IDENTITY(1,1) PRIMARY KEY,
    emp_code        VARCHAR(20)  NOT NULL UNIQUE,  -- EMP-001
    first_name      NVARCHAR(50) NOT NULL,
    last_name       NVARCHAR(50) NOT NULL,
    full_name       AS (first_name + ' ' + last_name) PERSISTED,
    dept_id         INT          NOT NULL REFERENCES mst_departments(dept_id),
    desig_id        INT          NOT NULL REFERENCES mst_designations(desig_id),
    shift_id        INT          NOT NULL REFERENCES mst_shifts(shift_id),
    reporting_to    INT          NULL REFERENCES emp_master(emp_id),
    dob             DATE         NULL,
    gender          VARCHAR(10)  NOT NULL DEFAULT 'MALE', -- MALE/FEMALE/OTHER
    marital_status  VARCHAR(15)  NULL,
    blood_group     VARCHAR(5)   NULL,
    personal_email  VARCHAR(100) NULL,
    official_email  VARCHAR(100) NULL,
    phone           VARCHAR(15)  NOT NULL,
    alternate_phone VARCHAR(15)  NULL,
    address_line1   NVARCHAR(200) NULL,
    address_line2   NVARCHAR(200) NULL,
    city            NVARCHAR(50) NULL,
    state           NVARCHAR(50) NULL,
    pincode         VARCHAR(10)  NULL,
    aadhar_no       VARCHAR(20)  NULL,
    pan_no          VARCHAR(15)  NULL,
    uan_no          VARCHAR(20)  NULL,   -- PF UAN
    esic_no         VARCHAR(20)  NULL,
    doj             DATE         NOT NULL,  -- date of joining
    dol             DATE         NULL,      -- date of leaving
    probation_end   DATE         NULL,
    employment_type VARCHAR(15)  NOT NULL DEFAULT 'PERMANENT', -- PERMANENT/CONTRACT/INTERN
    emp_status      VARCHAR(15)  NOT NULL DEFAULT 'ACTIVE', -- ACTIVE/INACTIVE/RESIGNED/TERMINATED
    profile_pic     VARCHAR(300) NULL,
    biometric_id    VARCHAR(20)  NULL,  -- ID in biometric device
    created_by      INT          NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    updated_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- 2.2 Employee Documents
IF OBJECT_ID('emp_documents', 'U') IS NULL
CREATE TABLE emp_documents (
    doc_id          INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    doc_type        VARCHAR(30)  NOT NULL,  -- AADHAR/PAN/DEGREE/OFFER/APPRAISAL/etc.
    doc_number      VARCHAR(50)  NULL,
    doc_name        NVARCHAR(100) NULL,
    file_path       VARCHAR(300) NULL,
    uploaded_at     DATETIME     NOT NULL DEFAULT GETDATE(),
    verified_by     INT          NULL,
    verified_at     DATETIME     NULL,
    is_verified     BIT          NOT NULL DEFAULT 0,
    expiry_date     DATE         NULL
);
GO

-- 2.3 Employee Bank Details
IF OBJECT_ID('emp_bank', 'U') IS NULL
CREATE TABLE emp_bank (
    bank_id         INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    bank_name       NVARCHAR(100) NOT NULL,
    branch_name     NVARCHAR(100) NULL,
    account_no      VARCHAR(30)  NOT NULL,
    ifsc_code       VARCHAR(15)  NOT NULL,
    account_type    VARCHAR(15)  NOT NULL DEFAULT 'SAVINGS',
    is_primary      BIT          NOT NULL DEFAULT 1,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- 2.4 Emergency Contacts
IF OBJECT_ID('emp_emergency_contacts', 'U') IS NULL
CREATE TABLE emp_emergency_contacts (
    contact_id      INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    contact_name    NVARCHAR(100) NOT NULL,
    relation        VARCHAR(30)  NOT NULL,
    phone           VARCHAR(15)  NOT NULL,
    alternate_phone VARCHAR(15)  NULL,
    address         NVARCHAR(200) NULL
);
GO

-- 2.5 Salary Structure (CTC Breakup per employee)
IF OBJECT_ID('emp_salary_structure', 'U') IS NULL
CREATE TABLE emp_salary_structure (
    sal_id          INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    effective_from  DATE         NOT NULL,
    effective_to    DATE         NULL,
    ctc_annual      DECIMAL(12,2) NOT NULL DEFAULT 0,
    basic           DECIMAL(10,2) NOT NULL DEFAULT 0,
    hra             DECIMAL(10,2) NOT NULL DEFAULT 0,
    conveyance      DECIMAL(10,2) NOT NULL DEFAULT 0,
    medical         DECIMAL(10,2) NOT NULL DEFAULT 0,
    special_allow   DECIMAL(10,2) NOT NULL DEFAULT 0,
    other_allow     DECIMAL(10,2) NOT NULL DEFAULT 0,
    gross_monthly   DECIMAL(10,2) NOT NULL DEFAULT 0,
    pf_employee     DECIMAL(10,2) NOT NULL DEFAULT 0,
    pf_employer     DECIMAL(10,2) NOT NULL DEFAULT 0,
    esi_employee    DECIMAL(10,2) NOT NULL DEFAULT 0,
    esi_employer    DECIMAL(10,2) NOT NULL DEFAULT 0,
    professional_tax DECIMAL(10,2) NOT NULL DEFAULT 0,
    is_active       BIT          NOT NULL DEFAULT 1,
    revised_by      INT          NULL,
    revision_reason NVARCHAR(200) NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 3: ATTENDANCE TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- 3.1 Raw Biometric Punches (from device sync)
IF OBJECT_ID('att_raw_punches', 'U') IS NULL
CREATE TABLE att_raw_punches (
    punch_id        BIGINT IDENTITY(1,1) PRIMARY KEY,
    emp_code        VARCHAR(20)  NOT NULL,
    biometric_id    VARCHAR(20)  NULL,
    device_id       INT          NULL REFERENCES mst_devices(device_id),
    punch_time      DATETIME     NOT NULL,
    punch_type      VARCHAR(10)  NULL,  -- IN / OUT / NULL (auto-detect)
    raw_data        NVARCHAR(500) NULL, -- raw JSON from device
    is_processed    BIT          NOT NULL DEFAULT 0,
    processed_at    DATETIME     NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    INDEX idx_punch_emp (emp_code, punch_time),
    INDEX idx_punch_date (punch_time)
);
GO

-- 3.2 Daily Attendance (processed / final)
IF OBJECT_ID('att_daily', 'U') IS NULL
CREATE TABLE att_daily (
    att_id          BIGINT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    att_date        DATE         NOT NULL,
    shift_id        INT          NULL REFERENCES mst_shifts(shift_id),
    punch_in        TIME         NULL,
    punch_out       TIME         NULL,
    worked_mins     INT          NOT NULL DEFAULT 0,
    ot_mins         INT          NOT NULL DEFAULT 0,
    late_mins       INT          NOT NULL DEFAULT 0,
    early_exit_mins INT          NOT NULL DEFAULT 0,
    att_status      VARCHAR(15)  NOT NULL DEFAULT 'A',
    -- P=Present, A=Absent, L=Leave, HD=Half Day, WO=Week Off
    -- H=Holiday, MISSING=Missing Punch, LT=Late, OT=Overtime, WFH=Work from Home
    is_holiday      BIT          NOT NULL DEFAULT 0,
    is_weekend      BIT          NOT NULL DEFAULT 0,
    leave_type_id   INT          NULL REFERENCES mst_leave_types(leave_type_id),
    remarks         NVARCHAR(300) NULL,
    is_regularized  BIT          NOT NULL DEFAULT 0,
    is_manual       BIT          NOT NULL DEFAULT 0,  -- manually entered
    updated_by      INT          NULL,
    updated_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT uq_att_emp_date UNIQUE(emp_id, att_date),
    INDEX idx_att_date (att_date),
    INDEX idx_att_emp (emp_id),
    INDEX idx_att_status (att_status, att_date)
);
GO

-- 3.3 Attendance Regularization Requests
IF OBJECT_ID('att_regularization', 'U') IS NULL
CREATE TABLE att_regularization (
    reg_id          INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    att_date        DATE         NOT NULL,
    req_type        VARCHAR(20)  NOT NULL, -- MISSING_PUNCH / LATE_MARK / EARLY_EXIT / ABSENT
    original_in     TIME         NULL,
    original_out    TIME         NULL,
    requested_in    TIME         NULL,
    requested_out   TIME         NULL,
    reason          NVARCHAR(300) NOT NULL,
    status          VARCHAR(15)  NOT NULL DEFAULT 'PENDING', -- PENDING/APPROVED/REJECTED
    applied_on      DATETIME     NOT NULL DEFAULT GETDATE(),
    approved_by     INT          NULL REFERENCES emp_master(emp_id),
    action_date     DATETIME     NULL,
    rejection_reason NVARCHAR(300) NULL,
    INDEX idx_reg_emp (emp_id, att_date),
    INDEX idx_reg_status (status)
);
GO

-- 3.4 Overtime Records
IF OBJECT_ID('att_overtime', 'U') IS NULL
CREATE TABLE att_overtime (
    ot_id           INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    ot_date         DATE         NOT NULL,
    ot_mins         INT          NOT NULL DEFAULT 0,
    ot_amount       DECIMAL(10,2) NOT NULL DEFAULT 0,
    ot_type         VARCHAR(15)  NOT NULL DEFAULT 'AUTO', -- AUTO/MANUAL
    status          VARCHAR(15)  NOT NULL DEFAULT 'PENDING', -- PENDING/APPROVED/PAID
    req_remarks     NVARCHAR(200) NULL,
    approved_by     INT          NULL REFERENCES emp_master(emp_id),
    approved_at     DATETIME     NULL,
    paid_in_month   INT          NULL,
    paid_in_year    INT          NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT uq_ot_emp_date UNIQUE(emp_id, ot_date)
);
GO


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 4: LEAVE TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- 4.1 Leave Balance (per employee per year)
IF OBJECT_ID('leave_balance', 'U') IS NULL
CREATE TABLE leave_balance (
    bal_id          INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    leave_type_id   INT          NOT NULL REFERENCES mst_leave_types(leave_type_id),
    year            INT          NOT NULL,
    opening_bal     DECIMAL(5,1) NOT NULL DEFAULT 0,
    credited        DECIMAL(5,1) NOT NULL DEFAULT 0,
    availed         DECIMAL(5,1) NOT NULL DEFAULT 0,
    encashed        DECIMAL(5,1) NOT NULL DEFAULT 0,
    lapsed          DECIMAL(5,1) NOT NULL DEFAULT 0,
    closing_bal     AS (opening_bal + credited - availed - encashed - lapsed),
    updated_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT uq_leave_bal UNIQUE(emp_id, leave_type_id, year)
);
GO

-- 4.2 Leave Requests
IF OBJECT_ID('leave_requests', 'U') IS NULL
CREATE TABLE leave_requests (
    leave_id        INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    leave_type_id   INT          NOT NULL REFERENCES mst_leave_types(leave_type_id),
    from_date       DATE         NOT NULL,
    to_date         DATE         NOT NULL,
    total_days      DECIMAL(4,1) NOT NULL,
    half_day_flag   BIT          NOT NULL DEFAULT 0,
    half_day_session VARCHAR(10) NULL,  -- FIRST / SECOND
    reason          NVARCHAR(500) NOT NULL,
    contact_during_leave VARCHAR(15) NULL,
    status          VARCHAR(15)  NOT NULL DEFAULT 'PENDING', -- PENDING/APPROVED/REJECTED/CANCELLED
    applied_on      DATETIME     NOT NULL DEFAULT GETDATE(),
    approved_by     INT          NULL REFERENCES emp_master(emp_id),
    action_date     DATETIME     NULL,
    rejection_reason NVARCHAR(300) NULL,
    doc_path        VARCHAR(300) NULL,  -- supporting document
    is_cancelled    BIT          NOT NULL DEFAULT 0,
    cancel_reason   NVARCHAR(200) NULL,
    cancel_date     DATETIME     NULL,
    INDEX idx_leave_emp (emp_id, from_date),
    INDEX idx_leave_status (status),
    INDEX idx_leave_approver (approved_by)
);
GO

-- 4.3 Leave Entitlement / Annual Credit Rules
IF OBJECT_ID('leave_entitlement', 'U') IS NULL
CREATE TABLE leave_entitlement (
    ent_id          INT IDENTITY(1,1) PRIMARY KEY,
    leave_type_id   INT          NOT NULL REFERENCES mst_leave_types(leave_type_id),
    employment_type VARCHAR(15)  NOT NULL DEFAULT 'PERMANENT',
    days_per_year   DECIMAL(5,1) NOT NULL,
    credit_cycle    VARCHAR(15)  NOT NULL DEFAULT 'ANNUAL', -- ANNUAL/MONTHLY/QUARTERLY
    credit_month    INT          NULL,  -- if ANNUAL: month to credit (1-12)
    effective_from  DATE         NOT NULL,
    effective_to    DATE         NULL,
    CONSTRAINT uq_entitlement UNIQUE(leave_type_id, employment_type, effective_from)
);
GO


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 5: PAYROLL TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- 5.1 Monthly Payroll Master (one row per employee per month)
IF OBJECT_ID('pay_monthly', 'U') IS NULL
CREATE TABLE pay_monthly (
    payroll_id      INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    pay_month       INT          NOT NULL,  -- 1-12
    pay_year        INT          NOT NULL,
    -- Working days
    total_days      INT          NOT NULL DEFAULT 0,
    paid_days       DECIMAL(5,1) NOT NULL DEFAULT 0,
    lop_days        DECIMAL(5,1) NOT NULL DEFAULT 0,  -- Loss of Pay
    leave_days      DECIMAL(5,1) NOT NULL DEFAULT 0,
    ot_mins         INT          NOT NULL DEFAULT 0,
    ot_amount       DECIMAL(10,2) NOT NULL DEFAULT 0,
    -- Earnings
    basic           DECIMAL(10,2) NOT NULL DEFAULT 0,
    hra             DECIMAL(10,2) NOT NULL DEFAULT 0,
    conveyance      DECIMAL(10,2) NOT NULL DEFAULT 0,
    medical         DECIMAL(10,2) NOT NULL DEFAULT 0,
    special_allow   DECIMAL(10,2) NOT NULL DEFAULT 0,
    other_allow     DECIMAL(10,2) NOT NULL DEFAULT 0,
    gross_earning   DECIMAL(10,2) NOT NULL DEFAULT 0,
    -- Deductions
    pf_employee     DECIMAL(10,2) NOT NULL DEFAULT 0,
    pf_employer     DECIMAL(10,2) NOT NULL DEFAULT 0,  -- for reference
    esi_employee    DECIMAL(10,2) NOT NULL DEFAULT 0,
    professional_tax DECIMAL(10,2) NOT NULL DEFAULT 0,
    tds             DECIMAL(10,2) NOT NULL DEFAULT 0,
    advance_recovery DECIMAL(10,2) NOT NULL DEFAULT 0,
    other_deductions DECIMAL(10,2) NOT NULL DEFAULT 0,
    total_deductions DECIMAL(10,2) NOT NULL DEFAULT 0,
    -- Net
    net_pay         DECIMAL(10,2) NOT NULL DEFAULT 0,
    -- Status
    status          VARCHAR(15)  NOT NULL DEFAULT 'DRAFT', -- DRAFT/PROCESSED/APPROVED/PAID
    processed_by    INT          NULL,
    processed_on    DATETIME     NULL,
    approved_by     INT          NULL,
    approved_on     DATETIME     NULL,
    payment_date    DATE         NULL,
    payment_mode    VARCHAR(20)  NULL,  -- BANK/CASH/CHEQUE
    remarks         NVARCHAR(300) NULL,
    CONSTRAINT uq_payroll_month UNIQUE(emp_id, pay_month, pay_year),
    INDEX idx_pay_month (pay_month, pay_year),
    INDEX idx_pay_status (status)
);
GO

-- 5.2 Payroll Component Items (detailed breakdown)
IF OBJECT_ID('pay_items', 'U') IS NULL
CREATE TABLE pay_items (
    item_id         INT IDENTITY(1,1) PRIMARY KEY,
    payroll_id      INT          NOT NULL REFERENCES pay_monthly(payroll_id) ON DELETE CASCADE,
    comp_id         INT          NOT NULL REFERENCES mst_pay_components(comp_id),
    comp_type       VARCHAR(15)  NOT NULL,  -- EARNING / DEDUCTION
    amount          DECIMAL(10,2) NOT NULL DEFAULT 0
);
GO

-- 5.3 Salary Advances
IF OBJECT_ID('pay_advances', 'U') IS NULL
CREATE TABLE pay_advances (
    advance_id      INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    advance_date    DATE         NOT NULL,
    amount          DECIMAL(10,2) NOT NULL,
    reason          NVARCHAR(200) NULL,
    recovery_months INT          NOT NULL DEFAULT 1,
    monthly_recovery DECIMAL(10,2) NOT NULL DEFAULT 0,
    recovered_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    balance_amount  AS (amount - recovered_amount),
    status          VARCHAR(15)  NOT NULL DEFAULT 'ACTIVE', -- ACTIVE/CLEARED
    approved_by     INT          NULL,
    approved_on     DATETIME     NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 6: ESS — EMPLOYEE SELF SERVICE TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- 6.1 ESS Profile Update Requests
IF OBJECT_ID('ess_profile_requests', 'U') IS NULL
CREATE TABLE ess_profile_requests (
    req_id          INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    req_type        VARCHAR(30)  NOT NULL,  -- PERSONAL/BANK/CONTACT/ADDRESS/DOCUMENT
    field_name      VARCHAR(50)  NOT NULL,
    old_value       NVARCHAR(300) NULL,
    new_value       NVARCHAR(300) NOT NULL,
    remarks         NVARCHAR(200) NULL,
    status          VARCHAR(15)  NOT NULL DEFAULT 'PENDING',
    applied_on      DATETIME     NOT NULL DEFAULT GETDATE(),
    actioned_by     INT          NULL,
    action_date     DATETIME     NULL,
    rejection_reason NVARCHAR(200) NULL
);
GO

-- 6.2 ESS Grievances / Tickets
IF OBJECT_ID('ess_grievances', 'U') IS NULL
CREATE TABLE ess_grievances (
    grievance_id    INT IDENTITY(1,1) PRIMARY KEY,
    ticket_no       VARCHAR(20)  NOT NULL UNIQUE,  -- GRV-2026-0001
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    category        VARCHAR(30)  NOT NULL,  -- PAYROLL/LEAVE/ATTENDANCE/POLICY/OTHER
    subject         NVARCHAR(200) NOT NULL,
    description     NVARCHAR(1000) NOT NULL,
    priority        VARCHAR(10)  NOT NULL DEFAULT 'MEDIUM', -- LOW/MEDIUM/HIGH
    status          VARCHAR(15)  NOT NULL DEFAULT 'OPEN', -- OPEN/IN_PROGRESS/RESOLVED/CLOSED
    assigned_to     INT          NULL REFERENCES emp_master(emp_id),
    applied_on      DATETIME     NOT NULL DEFAULT GETDATE(),
    resolved_on     DATETIME     NULL,
    resolution      NVARCHAR(500) NULL,
    INDEX idx_grievance_status (status)
);
GO

-- 6.3 ESS Announcements / Notices
IF OBJECT_ID('ess_announcements', 'U') IS NULL
CREATE TABLE ess_announcements (
    ann_id          INT IDENTITY(1,1) PRIMARY KEY,
    title           NVARCHAR(200) NOT NULL,
    body            NVARCHAR(MAX) NOT NULL,
    ann_type        VARCHAR(20)  NOT NULL DEFAULT 'GENERAL', -- GENERAL/POLICY/EVENT/URGENT
    visible_to      VARCHAR(20)  NOT NULL DEFAULT 'ALL', -- ALL/DEPT/GRADE
    dept_ids        VARCHAR(200) NULL,  -- comma-separated dept_ids
    is_pinned       BIT          NOT NULL DEFAULT 0,
    valid_from      DATE         NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    valid_to        DATE         NULL,
    created_by      INT          NOT NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    is_active       BIT          NOT NULL DEFAULT 1
);
GO

-- 6.4 ESS Document Downloads (payslips, form-16, etc.)
IF OBJECT_ID('ess_doc_downloads', 'U') IS NULL
CREATE TABLE ess_doc_downloads (
    dl_id           BIGINT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    doc_type        VARCHAR(30)  NOT NULL,  -- PAYSLIP/FORM16/OFFER/RELIEVING
    ref_id          INT          NULL,      -- payroll_id or other ref
    downloaded_at   DATETIME     NOT NULL DEFAULT GETDATE(),
    ip_address      VARCHAR(20)  NULL
);
GO


-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 7: AUTH & SYSTEM TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- 7.1 System Users (linked to employees)
IF OBJECT_ID('sys_users', 'U') IS NULL
CREATE TABLE sys_users (
    user_id         INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NULL REFERENCES emp_master(emp_id),
    username        VARCHAR(50)  NOT NULL UNIQUE,
    password_hash   VARCHAR(300) NOT NULL,
    role            VARCHAR(20)  NOT NULL DEFAULT 'EMPLOYEE', -- SUPERADMIN/HR/MANAGER/EMPLOYEE
    is_active       BIT          NOT NULL DEFAULT 1,
    last_login      DATETIME     NULL,
    login_attempts  INT          NOT NULL DEFAULT 0,
    is_locked BIT NOT NULL DEFAULT 0,
    password_reset_token VARCHAR(100) NULL,
    reset_token_expiry DATETIME  NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    updated_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- 7.2 Refresh Tokens (for JWT)
IF OBJECT_ID('sys_refresh_tokens', 'U') IS NULL
CREATE TABLE sys_refresh_tokens (
    token_id        INT IDENTITY(1,1) PRIMARY KEY,
    user_id         INT          NOT NULL REFERENCES sys_users(user_id) ON DELETE CASCADE,
    token           VARCHAR(500) NOT NULL UNIQUE,
    expires_at      DATETIME     NOT NULL,
    is_revoked      BIT          NOT NULL DEFAULT 0,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- 7.3 Audit Log
IF OBJECT_ID('sys_audit_log', 'U') IS NULL
CREATE TABLE sys_audit_log (
    log_id          BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id         INT          NULL,
    emp_id          INT          NULL,
    action          VARCHAR(20)  NOT NULL,  -- CREATE/UPDATE/DELETE/LOGIN/LOGOUT/APPROVE
    module          VARCHAR(30)  NOT NULL,  -- EMPLOYEE/ATTENDANCE/LEAVE/PAYROLL etc.
    record_id       INT          NULL,
    old_values      NVARCHAR(MAX) NULL,
    new_values      NVARCHAR(MAX) NULL,
    ip_address      VARCHAR(20)  NULL,
    user_agent      NVARCHAR(300) NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE(),
    INDEX idx_audit_user (user_id, created_at),
    INDEX idx_audit_module (module, record_id)
);
GO

-- 7.4 Notifications
IF OBJECT_ID('sys_notifications', 'U') IS NULL
CREATE TABLE sys_notifications (
    notif_id        INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT          NOT NULL REFERENCES emp_master(emp_id),
    title           NVARCHAR(200) NOT NULL,
    message         NVARCHAR(500) NOT NULL,
    notif_type      VARCHAR(20)  NOT NULL DEFAULT 'INFO', -- INFO/SUCCESS/WARNING/ACTION
    ref_module      VARCHAR(30)  NULL,  -- LEAVE/ATTENDANCE/PAYROLL etc.
    ref_id          INT          NULL,
    is_read         BIT          NOT NULL DEFAULT 0,
    read_at         DATETIME     NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO


-- 7.5 Password Reset Tokens
IF OBJECT_ID('sys_password_resets', 'U') IS NULL
CREATE TABLE sys_password_resets (
    reset_id        INT IDENTITY(1,1) PRIMARY KEY,
    user_id         INT          NOT NULL REFERENCES sys_users(user_id) ON DELETE CASCADE,
    token_hash      VARCHAR(100) NOT NULL,
    expires_at      DATETIME     NOT NULL,
    used_at         DATETIME     NULL,
    ip_address      VARCHAR(20)  NULL,
    created_at      DATETIME     NOT NULL DEFAULT GETDATE()
);
GO

-- ═══════════════════════════════════════════════════════════════════════════════
-- SECTION 8: SEED / INITIAL DATA
-- ═══════════════════════════════════════════════════════════════════════════════

-- Departments
INSERT INTO mst_departments (dept_code, dept_name) VALUES
('MGMT',  'Management'),
('OPS',   'Operations'),
('SALES', 'Sales'),
('ACC',   'Accounts'),
('HR',    'Human Resources'),
('IT',    'Information Technology'),
('PROD',  'Production');
GO

-- Designations
INSERT INTO mst_designations (desig_code, desig_name, dept_id, grade) VALUES
('MD',      'Managing Director',       1, 'M5'),
('CEO',     'Chief Executive Officer', 1, 'M5'),
('HOD',     'Head of Department',      NULL, 'M3'),
('MGR',     'Manager',                 NULL, 'M2'),
('ASST_MGR','Assistant Manager',       NULL, 'M1'),
('SR_EMP',  'Senior Executive',        NULL, 'L3'),
('EXE',     'Executive',               NULL, 'L2'),
('JR_EXE',  'Junior Executive',        NULL, 'L1'),
('INTERN',  'Intern',                  NULL, 'L0'),
('ACCT',    'Accountant',              4, 'L2'),
('SR_ACCT', 'Senior Accountant',       4, 'L3'),
('SALES_EX','Sales Executive',         3, 'L2'),
('OPS_EX',  'Operations Executive',    2, 'L2');
GO

-- Shifts
INSERT INTO mst_shifts (shift_code, shift_name, in_time, out_time, shift_hours, grace_in_mins, grace_out_mins, is_night_shift) VALUES
('GEN',    'General',     '09:30', '18:30', 9.0, 15, 15, 0),
('NIGHT',  'Night',       '21:00', '06:00', 9.0, 15, 15, 1),
('MORNING','Morning',     '06:00', '14:00', 8.0, 15, 15, 0),
('AFTNOON','Afternoon',   '14:00', '22:00', 8.0, 15, 15, 0);
GO

-- Leave Types
INSERT INTO mst_leave_types (leave_code, leave_name, is_paid, carry_forward, max_carry_days, max_annual_days, min_notice_days, allow_half_day, require_doc) VALUES
('CL',  'Casual Leave',        1, 0, 0,  12, 0, 1, 0),
('SL',  'Sick Leave',          1, 0, 0,  12, 0, 1, 1),
('EL',  'Earned Leave',        1, 1, 30, 21, 1, 1, 0),
('ML',  'Maternity Leave',     1, 0, 0,  180, 30, 0, 1),
('PL',  'Paternity Leave',     1, 0, 0,  7,  1, 0, 0),
('COL', 'Compensatory Off',    1, 0, 7,  0,  0, 1, 0),
('LWP', 'Leave Without Pay',   0, 0, 0,  0,  0, 1, 0),
('OPT', 'Optional Holiday',    1, 0, 0,  2,  1, 0, 0);
GO

-- Pay Components
INSERT INTO mst_pay_components (comp_code, comp_name, comp_type, calc_type, calc_value, calc_on_comp, is_taxable, is_pf_applicable, is_esi_applicable, display_order) VALUES
-- Earnings
('BASIC',      'Basic Salary',       'EARNING',   'PERCENT', 40.00, 'GROSS', 1, 1, 1, 1),
('HRA',        'House Rent Allow.',  'EARNING',   'PERCENT', 20.00, 'BASIC', 0, 0, 0, 2),
('CONV',       'Conveyance Allow.',  'EARNING',   'FIXED',   1600, NULL,    0, 0, 0, 3),
('MEDICAL',    'Medical Allow.',     'EARNING',   'FIXED',   1250, NULL,    0, 0, 0, 4),
('SPL_ALLOW',  'Special Allowance',  'EARNING',   'FORMULA', NULL,  NULL,    1, 0, 0, 5),
('OT',         'Overtime',           'EARNING',   'FIXED',   NULL,  NULL,    1, 0, 0, 6),
-- Deductions
('PF_EMP',     'PF Employee (12%)',  'DEDUCTION', 'PERCENT', 12.00, 'BASIC', 0, 1, 0, 10),
('ESI_EMP',    'ESI Employee (0.75%)','DEDUCTION','PERCENT', 0.75,  'GROSS', 0, 0, 1, 11),
('PT',         'Professional Tax',   'DEDUCTION', 'FIXED',   200,   NULL,    0, 0, 0, 12),
('TDS',        'Income Tax (TDS)',   'DEDUCTION', 'FIXED',   NULL,   NULL,    0, 0, 0, 13),
('ADV_RCVRY',  'Advance Recovery',   'DEDUCTION', 'FIXED',   NULL,   NULL,    0, 0, 0, 14);
GO

-- Default HR Admin User (password: Admin@123)
INSERT INTO sys_users (emp_id, username, password_hash, role) VALUES
(NULL, 'hradmin', '$2a$10$xvjF3O5fK1.YRfWD3mzF.eKXEjr6vL0zKP1zPV3bQjUzWCCLxCxsO', 'SUPERADMIN');
GO

PRINT 'EagleViewDB Schema created successfully!';
GO
