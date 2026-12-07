-- HR Vacancies table (Open Vacancies KPI)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'hr_vacancies')
CREATE TABLE hr_vacancies (
    vacancy_id      INT IDENTITY(1,1) PRIMARY KEY,
    job_title       NVARCHAR(200) NOT NULL,
    dept_id         INT REFERENCES mst_departments(dept_id),
    desig_id        INT REFERENCES mst_designations(desig_id),
    no_of_positions INT DEFAULT 1,
    priority        NVARCHAR(20)  DEFAULT 'Medium', -- High, Medium, Low
    status          NVARCHAR(20)  DEFAULT 'Open',   -- Open, Filled, Cancelled
    posted_date     DATE          DEFAULT CAST(GETDATE() AS DATE),
    expected_by     DATE,
    description     NVARCHAR(MAX),
    created_by      INT,
    created_at      DATETIME2     DEFAULT GETDATE(),
    updated_at      DATETIME2     DEFAULT GETDATE()
);

-- HR Appraisals table (Appraisals Due KPI)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'hr_appraisals')
CREATE TABLE hr_appraisals (
    appraisal_id    INT IDENTITY(1,1) PRIMARY KEY,
    emp_id          INT NOT NULL REFERENCES emp_master(emp_id),
    appraisal_type  NVARCHAR(50)  DEFAULT 'Annual', -- Annual, Q1, Q2, Q3, Q4, Probation
    appraisal_year  INT           NOT NULL,
    cycle           NVARCHAR(20),                    -- e.g. Q3
    due_date        DATE          NOT NULL,
    status          NVARCHAR(20)  DEFAULT 'Pending', -- Pending, InProgress, Completed
    rating          DECIMAL(3,1),
    reviewer_id     INT,
    comments        NVARCHAR(MAX),
    completed_on    DATE,
    created_at      DATETIME2     DEFAULT GETDATE(),
    updated_at      DATETIME2     DEFAULT GETDATE()
);

-- ESS Announcements table (Notice Board)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ess_announcements')
CREATE TABLE ess_announcements (
    announcement_id INT IDENTITY(1,1) PRIMARY KEY,
    category        NVARCHAR(50)  DEFAULT 'General', -- General, HR Notice, Appreciation, Policy
    title           NVARCHAR(300) NOT NULL,
    body            NVARCHAR(MAX),
    is_active       BIT           DEFAULT 1,
    pinned          BIT           DEFAULT 0,
    visible_to      NVARCHAR(50)  DEFAULT 'All',     -- All, HR, Management
    created_by      INT,
    created_at      DATETIME2     DEFAULT GETDATE(),
    updated_at      DATETIME2     DEFAULT GETDATE()
);

-- Add sample announcements
IF NOT EXISTS (SELECT TOP 1 1 FROM ess_announcements)
BEGIN
    INSERT INTO ess_announcements (category, title, body, is_active) VALUES
    ('General',       'Festival Holiday — 2nd Oct',   'Office closed for Gandhi Jayanti.',             1),
    ('Appreciation',  'Q3 Target Achieved! 🎉',        'Kudos to Sales — bonus processing begins soon.', 1),
    ('HR Notice',     'Submit Tax Declarations',       'Deadline: end of next week.',                   1);
END

-- Add sample vacancies for demo
IF NOT EXISTS (SELECT TOP 1 1 FROM hr_vacancies)
BEGIN
    INSERT INTO hr_vacancies (job_title, dept_id, no_of_positions, priority, status) VALUES
    ('Senior Operations Executive',  2, 2, 'High',   'Open'),
    ('Accounts Assistant',           4, 1, 'Medium', 'Open'),
    ('Sales Coordinator',            3, 1, 'High',   'Open');
END

-- Add notice period status option to emp_status (N = Notice Period)
-- emp_status: A=Active, I=Inactive, N=Notice Period, P=Probation

PRINT 'HRMS additional tables created successfully.';
