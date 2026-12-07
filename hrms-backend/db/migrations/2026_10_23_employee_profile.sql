/* =============================================================================
   HRMS — Employee profile: family, nominees, ID documents, job history
   Date   : 2026-10-23
   Safe to run more than once: each table is created only if it does not exist.

   The HRMS server also creates these tables by itself the first time one of the
   new profile screens is opened (see controllers/employeeProfile.controller.js),
   so running this script by hand is optional — it is here for the DBA / review.

   No foreign keys to emp_master on purpose: emp_master in the live database does
   not match db/schema.sql exactly, and a failed FK would block the whole script.
   Every table is indexed on emp_id instead.
   ============================================================================= */

-- 1. Family members ----------------------------------------------------------
IF OBJECT_ID('emp_family_members', 'U') IS NULL
BEGIN
    CREATE TABLE emp_family_members (
        member_id      INT IDENTITY(1,1) PRIMARY KEY,
        emp_id         INT           NOT NULL,
        member_name    NVARCHAR(100) NOT NULL,
        relation       VARCHAR(20)   NOT NULL,   -- SPOUSE/FATHER/MOTHER/SON/DAUGHTER/BROTHER/SISTER/FATHER_IN_LAW/MOTHER_IN_LAW/OTHER
        gender         VARCHAR(10)   NULL,       -- MALE/FEMALE/OTHER
        dob            DATE          NULL,
        phone          VARCHAR(15)   NULL,
        occupation     NVARCHAR(60)  NULL,
        is_dependent   BIT           NOT NULL DEFAULT 0,   -- covered under medical insurance
        created_by     INT           NULL,
        created_at     DATETIME      NOT NULL DEFAULT GETDATE(),
        updated_at     DATETIME      NOT NULL DEFAULT GETDATE()
    );
    CREATE INDEX ix_emp_family_members_emp ON emp_family_members (emp_id);
END
GO

-- 2. Nominees (PF Form 2, Gratuity Form F, EPS, ESIC, group insurance) --------
IF OBJECT_ID('emp_nominees', 'U') IS NULL
BEGIN
    CREATE TABLE emp_nominees (
        nominee_id       INT IDENTITY(1,1) PRIMARY KEY,
        emp_id           INT           NOT NULL,
        nomination_type  VARCHAR(15)   NOT NULL,   -- PF/EPS/GRATUITY/ESIC/INSURANCE
        nominee_name     NVARCHAR(100) NOT NULL,
        relation         VARCHAR(20)   NOT NULL,
        dob              DATE          NULL,
        share_pct        DECIMAL(5,2)  NOT NULL,   -- shares of one type add up to 100
        guardian_name    NVARCHAR(100) NULL,       -- required when the nominee is a minor
        address          NVARCHAR(250) NULL,
        created_by       INT           NULL,
        created_at       DATETIME      NOT NULL DEFAULT GETDATE()
    );
    CREATE INDEX ix_emp_nominees_emp ON emp_nominees (emp_id, nomination_type);
END
GO

-- 3. Identity documents beyond PAN / Aadhaar / UAN / ESIC ---------------------
--    (those four stay on emp_master: pan_number, aadhar_number, uan_number, esic_number)
IF OBJECT_ID('emp_id_documents', 'U') IS NULL
BEGIN
    CREATE TABLE emp_id_documents (
        id_doc_id      INT IDENTITY(1,1) PRIMARY KEY,
        emp_id         INT           NOT NULL,
        id_type        VARCHAR(20)   NOT NULL,   -- PASSPORT/DRIVING_LICENCE/VOTER_ID
        id_number      VARCHAR(30)   NOT NULL,
        issue_date     DATE          NULL,
        expiry_date    DATE          NULL,
        issue_place    NVARCHAR(60)  NULL,
        is_verified    BIT           NOT NULL DEFAULT 0,
        verified_by    INT           NULL,
        verified_at    DATETIME      NULL,
        created_at     DATETIME      NOT NULL DEFAULT GETDATE(),
        updated_at     DATETIME      NOT NULL DEFAULT GETDATE()
    );
    CREATE INDEX ix_emp_id_documents_emp ON emp_id_documents (emp_id);
END
GO

-- 4. Job history: promotions, transfers, increments, confirmations ------------
IF OBJECT_ID('emp_job_history', 'U') IS NULL
BEGIN
    CREATE TABLE emp_job_history (
        history_id       INT IDENTITY(1,1) PRIMARY KEY,
        emp_id           INT           NOT NULL,
        effective_date   DATE          NOT NULL,
        event_type       VARCHAR(20)   NOT NULL,   -- JOINING/CONFIRMATION/PROMOTION/TRANSFER/INCREMENT/REDESIGNATION/OTHER
        from_department  NVARCHAR(100) NULL,       -- names, not ids: history must not change when masters are renamed
        to_department    NVARCHAR(100) NULL,
        from_designation NVARCHAR(100) NULL,
        to_designation   NVARCHAR(100) NULL,
        from_location    NVARCHAR(100) NULL,
        to_location      NVARCHAR(100) NULL,
        old_ctc          DECIMAL(14,2) NULL,       -- annual
        new_ctc          DECIMAL(14,2) NULL,
        letter_ref       NVARCHAR(60)  NULL,
        remarks          NVARCHAR(500) NULL,
        created_by       INT           NULL,
        created_at       DATETIME      NOT NULL DEFAULT GETDATE()
    );
    CREATE INDEX ix_emp_job_history_emp ON emp_job_history (emp_id, effective_date);
END
GO
