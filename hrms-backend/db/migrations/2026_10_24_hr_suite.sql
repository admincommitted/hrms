-- HR suite tables: onboarding & exit, engage, surveys, performance, hiring, learning & skills, roster, timesheets, workflow rules.
-- Generated from the table specs in the controllers (utils/repo.js). Safe to run more than once.
-- The backend also creates each table the first time its module is used, and adds starter rows
-- (checklist templates, skills, career paths, workflow rules — rules switched off) when the table is empty.

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_checklist_templates')
BEGIN
    CREATE TABLE hr_checklist_templates (
        template_id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(120) NOT NULL,
        kind NVARCHAR(12) NOT NULL,
        tasks NVARCHAR(MAX) NULL,
        is_active BIT NULL DEFAULT 0,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_journeys')
BEGIN
    CREATE TABLE hr_journeys (
        journey_id INT IDENTITY(1,1) PRIMARY KEY,
        emp_id INT NOT NULL,
        kind NVARCHAR(12) NOT NULL,
        template_id INT NULL,
        start_date DATE NOT NULL,
        status NVARCHAR(12) NULL,
        buddy_emp_id INT NULL,
        notes NVARCHAR(MAX) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_journeys_emp_id ON hr_journeys (emp_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_journey_tasks')
BEGIN
    CREATE TABLE hr_journey_tasks (
        task_id INT IDENTITY(1,1) PRIMARY KEY,
        journey_id INT NOT NULL,
        title NVARCHAR(200) NOT NULL,
        category NVARCHAR(40) NULL,
        owner_role NVARCHAR(12) NULL,
        assignee_emp_id INT NULL,
        due_date DATE NULL,
        done BIT NULL DEFAULT 0,
        done_at DATETIME2 NULL,
        done_by INT NULL,
        note NVARCHAR(500) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_journey_tasks_journey_id ON hr_journey_tasks (journey_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_posts')
BEGIN
    CREATE TABLE hr_posts (
        post_id INT IDENTITY(1,1) PRIMARY KEY,
        kind NVARCHAR(10) NOT NULL,
        body NVARCHAR(MAX) NULL,
        badge NVARCHAR(40) NULL,
        to_emp_ids NVARCHAR(MAX) NULL,
        options NVARCHAR(MAX) NULL,
        closes_on DATE NULL,
        author_user_id INT NULL,
        author_emp_id INT NULL,
        author_name NVARCHAR(120) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_post_reactions')
BEGIN
    CREATE TABLE hr_post_reactions (
        reaction_id INT IDENTITY(1,1) PRIMARY KEY,
        post_key NVARCHAR(20) NOT NULL,
        user_id INT NOT NULL,
        emoji NVARCHAR(12) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_post_reactions_post_key ON hr_post_reactions (post_key);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_post_comments')
BEGIN
    CREATE TABLE hr_post_comments (
        comment_id INT IDENTITY(1,1) PRIMARY KEY,
        post_key NVARCHAR(20) NOT NULL,
        body NVARCHAR(1000) NOT NULL,
        user_id INT NULL,
        emp_id INT NULL,
        author_name NVARCHAR(120) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_post_comments_post_key ON hr_post_comments (post_key);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_poll_votes')
BEGIN
    CREATE TABLE hr_poll_votes (
        vote_id INT IDENTITY(1,1) PRIMARY KEY,
        post_id INT NOT NULL,
        user_id INT NOT NULL,
        option_id INT NOT NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_poll_votes_post_id ON hr_poll_votes (post_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_surveys')
BEGIN
    CREATE TABLE hr_surveys (
        survey_id INT IDENTITY(1,1) PRIMARY KEY,
        title NVARCHAR(200) NOT NULL,
        description NVARCHAR(1000) NULL,
        kind NVARCHAR(10) NULL,
        questions NVARCHAR(MAX) NOT NULL,
        anonymous BIT NULL DEFAULT 0,
        status NVARCHAR(10) NULL,
        closes_on DATE NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_survey_responses')
BEGIN
    CREATE TABLE hr_survey_responses (
        response_id INT IDENTITY(1,1) PRIMARY KEY,
        survey_id INT NOT NULL,
        respondent_hash NVARCHAR(64) NOT NULL,
        emp_id INT NULL,
        answers NVARCHAR(MAX) NOT NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_survey_responses_survey_id ON hr_survey_responses (survey_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_goals')
BEGIN
    CREATE TABLE hr_goals (
        goal_id INT IDENTITY(1,1) PRIMARY KEY,
        level NVARCHAR(12) NULL,
        emp_id INT NULL,
        team NVARCHAR(100) NULL,
        parent_goal_id INT NULL,
        cycle_id INT NULL,
        title NVARCHAR(200) NOT NULL,
        description NVARCHAR(1000) NULL,
        metric NVARCHAR(10) NULL,
        start_value DECIMAL(14,2) NULL,
        target_value DECIMAL(14,2) NULL,
        current_value DECIMAL(14,2) NULL,
        unit NVARCHAR(20) NULL,
        weight INT NULL,
        due_date DATE NULL,
        status NVARCHAR(10) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_goals_emp_id ON hr_goals (emp_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_goal_checkins')
BEGIN
    CREATE TABLE hr_goal_checkins (
        checkin_id INT IDENTITY(1,1) PRIMARY KEY,
        goal_id INT NOT NULL,
        value DECIMAL(14,2) NULL,
        status NVARCHAR(10) NULL,
        note NVARCHAR(1000) NULL,
        by_name NVARCHAR(120) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_goal_checkins_goal_id ON hr_goal_checkins (goal_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_review_cycles')
BEGIN
    CREATE TABLE hr_review_cycles (
        cycle_id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(120) NOT NULL,
        period_start DATE NOT NULL,
        period_end DATE NOT NULL,
        self_due DATE NULL,
        manager_due DATE NULL,
        competencies NVARCHAR(MAX) NULL,
        goal_weight INT NULL,
        status NVARCHAR(10) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_reviews')
BEGIN
    CREATE TABLE hr_reviews (
        review_id INT IDENTITY(1,1) PRIMARY KEY,
        cycle_id INT NOT NULL,
        emp_id INT NOT NULL,
        manager_emp_id INT NULL,
        status NVARCHAR(12) NULL,
        self_ratings NVARCHAR(MAX) NULL,
        self_comment NVARCHAR(MAX) NULL,
        self_at DATETIME2 NULL,
        manager_ratings NVARCHAR(MAX) NULL,
        manager_comment NVARCHAR(MAX) NULL,
        manager_at DATETIME2 NULL,
        final_rating DECIMAL(14,2) NULL,
        potential INT NULL,
        increment_pct DECIMAL(14,2) NULL,
        promotion BIT NULL DEFAULT 0,
        hr_note NVARCHAR(MAX) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_reviews_cycle_id ON hr_reviews (cycle_id);
    CREATE INDEX IX_hr_reviews_emp_id ON hr_reviews (emp_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_review_feedback')
BEGIN
    CREATE TABLE hr_review_feedback (
        feedback_id INT IDENTITY(1,1) PRIMARY KEY,
        review_id INT NOT NULL,
        reviewer_emp_id INT NOT NULL,
        status NVARCHAR(10) NULL,
        ratings NVARCHAR(MAX) NULL,
        strengths NVARCHAR(2000) NULL,
        improve NVARCHAR(2000) NULL,
        submitted_at DATETIME2 NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_review_feedback_review_id ON hr_review_feedback (review_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_jobs')
BEGIN
    CREATE TABLE hr_jobs (
        job_id INT IDENTITY(1,1) PRIMARY KEY,
        title NVARCHAR(150) NOT NULL,
        department NVARCHAR(100) NULL,
        location NVARCHAR(100) NULL,
        employment_type NVARCHAR(20) NULL,
        openings INT NULL,
        exp_min DECIMAL(14,2) NULL,
        exp_max DECIMAL(14,2) NULL,
        ctc_min DECIMAL(14,2) NULL,
        ctc_max DECIMAL(14,2) NULL,
        description NVARCHAR(MAX) NULL,
        hiring_manager_emp_id INT NULL,
        target_date DATE NULL,
        status NVARCHAR(10) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_candidates')
BEGIN
    CREATE TABLE hr_candidates (
        candidate_id INT IDENTITY(1,1) PRIMARY KEY,
        job_id INT NOT NULL,
        name NVARCHAR(120) NOT NULL,
        email NVARCHAR(150) NULL,
        phone NVARCHAR(20) NULL,
        source NVARCHAR(30) NULL,
        referred_by_emp_id INT NULL,
        current_company NVARCHAR(150) NULL,
        experience_years DECIMAL(14,2) NULL,
        current_ctc DECIMAL(14,2) NULL,
        expected_ctc DECIMAL(14,2) NULL,
        notice_days INT NULL,
        location NVARCHAR(100) NULL,
        resume_link NVARCHAR(500) NULL,
        stage NVARCHAR(10) NULL,
        rating INT NULL,
        notes NVARCHAR(MAX) NULL,
        reject_reason NVARCHAR(300) NULL,
        history NVARCHAR(MAX) NULL,
        offer_ctc DECIMAL(14,2) NULL,
        joining_date DATE NULL,
        offer_status NVARCHAR(10) NULL,
        hired_emp_id INT NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_candidates_job_id ON hr_candidates (job_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_interviews')
BEGIN
    CREATE TABLE hr_interviews (
        interview_id INT IDENTITY(1,1) PRIMARY KEY,
        candidate_id INT NOT NULL,
        round_name NVARCHAR(80) NOT NULL,
        scheduled_at DATETIME2 NOT NULL,
        duration_min INT NULL,
        mode NVARCHAR(12) NULL,
        location_or_link NVARCHAR(300) NULL,
        interviewer_emp_id INT NULL,
        status NVARCHAR(10) NULL,
        rating INT NULL,
        recommendation NVARCHAR(10) NULL,
        feedback NVARCHAR(MAX) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_interviews_candidate_id ON hr_interviews (candidate_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_skills')
BEGIN
    CREATE TABLE hr_skills (
        skill_id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(80) NOT NULL,
        category NVARCHAR(60) NULL,
        description NVARCHAR(300) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_courses')
BEGIN
    CREATE TABLE hr_courses (
        course_id INT IDENTITY(1,1) PRIMARY KEY,
        title NVARCHAR(150) NOT NULL,
        category NVARCHAR(60) NULL,
        provider NVARCHAR(100) NULL,
        format NVARCHAR(20) NULL,
        duration_hours DECIMAL(14,2) NULL,
        link NVARCHAR(500) NULL,
        description NVARCHAR(2000) NULL,
        mandatory BIT NULL DEFAULT 0,
        valid_months INT NULL,
        skill_ids NVARCHAR(MAX) NULL,
        is_active BIT NULL DEFAULT 0,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_course_assignments')
BEGIN
    CREATE TABLE hr_course_assignments (
        assignment_id INT IDENTITY(1,1) PRIMARY KEY,
        course_id INT NOT NULL,
        emp_id INT NOT NULL,
        due_date DATE NULL,
        status NVARCHAR(12) NULL,
        progress INT NULL,
        completed_on DATE NULL,
        score DECIMAL(14,2) NULL,
        certificate_link NVARCHAR(500) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_course_assignments_course_id ON hr_course_assignments (course_id);
    CREATE INDEX IX_hr_course_assignments_emp_id ON hr_course_assignments (emp_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_emp_skills')
BEGIN
    CREATE TABLE hr_emp_skills (
        emp_skill_id INT IDENTITY(1,1) PRIMARY KEY,
        emp_id INT NOT NULL,
        skill_id INT NOT NULL,
        level INT NULL,
        target_level INT NULL,
        rated_by NVARCHAR(20) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_emp_skills_emp_id ON hr_emp_skills (emp_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_career_paths')
BEGIN
    CREATE TABLE hr_career_paths (
        path_id INT IDENTITY(1,1) PRIMARY KEY,
        from_role NVARCHAR(100) NOT NULL,
        to_role NVARCHAR(100) NOT NULL,
        min_years DECIMAL(14,2) NULL,
        requirements NVARCHAR(MAX) NULL,
        notes NVARCHAR(1000) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_roster')
BEGIN
    CREATE TABLE hr_roster (
        roster_id INT IDENTITY(1,1) PRIMARY KEY,
        emp_id INT NOT NULL,
        roster_date DATE NOT NULL,
        shift_id INT NULL,
        is_off BIT NULL DEFAULT 0,
        note NVARCHAR(200) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_roster_roster_date ON hr_roster (roster_date);
    CREATE INDEX IX_hr_roster_emp_id ON hr_roster (emp_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_projects')
BEGIN
    CREATE TABLE hr_projects (
        project_id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(120) NOT NULL,
        code NVARCHAR(20) NULL,
        client NVARCHAR(120) NULL,
        billable BIT NULL DEFAULT 0,
        budget_hours DECIMAL(14,2) NULL,
        status NVARCHAR(10) NULL,
        color NVARCHAR(9) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_timesheet_entries')
BEGIN
    CREATE TABLE hr_timesheet_entries (
        entry_id INT IDENTITY(1,1) PRIMARY KEY,
        emp_id INT NOT NULL,
        project_id INT NOT NULL,
        work_date DATE NOT NULL,
        hours DECIMAL(14,2) NOT NULL,
        task NVARCHAR(200) NULL,
        billable BIT NULL DEFAULT 0,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_timesheet_entries_emp_id_work_date ON hr_timesheet_entries (emp_id, work_date);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_timesheet_weeks')
BEGIN
    CREATE TABLE hr_timesheet_weeks (
        week_id INT IDENTITY(1,1) PRIMARY KEY,
        emp_id INT NOT NULL,
        week_start DATE NOT NULL,
        status NVARCHAR(10) NULL,
        total_hours DECIMAL(14,2) NULL,
        submitted_at DATETIME2 NULL,
        decided_at DATETIME2 NULL,
        decided_by NVARCHAR(60) NULL,
        comment NVARCHAR(500) NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_timesheet_weeks_emp_id_week_start ON hr_timesheet_weeks (emp_id, week_start);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_rules')
BEGIN
    CREATE TABLE hr_rules (
        rule_id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(120) NOT NULL,
        trigger_type NVARCHAR(20) NOT NULL,
        days INT NULL,
        department NVARCHAR(100) NULL,
        actions NVARCHAR(MAX) NOT NULL,
        is_active BIT NULL DEFAULT 0,
        last_run_at DATETIME2 NULL,
        last_matched INT NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_rule_done')
BEGIN
    CREATE TABLE hr_rule_done (
        done_id INT IDENTITY(1,1) PRIMARY KEY,
        rule_id INT NOT NULL,
        emp_id INT NOT NULL,
        occasion NVARCHAR(40) NOT NULL,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
    CREATE INDEX IX_hr_rule_done_rule_id ON hr_rule_done (rule_id);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_rule_log')
BEGIN
    CREATE TABLE hr_rule_log (
        log_id INT IDENTITY(1,1) PRIMARY KEY,
        rule_id INT NOT NULL,
        rule_name NVARCHAR(120) NULL,
        matched INT NULL,
        actioned INT NULL,
        details NVARCHAR(MAX) NULL,
        manual BIT NULL DEFAULT 0,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'hr_alerts')
BEGIN
    CREATE TABLE hr_alerts (
        alert_id INT IDENTITY(1,1) PRIMARY KEY,
        title NVARCHAR(200) NOT NULL,
        body NVARCHAR(1000) NULL,
        emp_id INT NULL,
        rule_id INT NULL,
        link_tab NVARCHAR(30) NULL,
        is_read BIT NULL DEFAULT 0,
        created_by INT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        updated_at DATETIME2 NULL
    );
END
GO
