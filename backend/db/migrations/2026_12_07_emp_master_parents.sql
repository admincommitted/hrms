/* =============================================================================
   HRMS — emp_master: father / mother name
   Date   : 2026-12-07
   The employee screen and the employee API send father_name / mother_name, but
   the live emp_master had no such columns, so saving an employee failed.
   Safe to run more than once: each column is added only if it is missing.
   ============================================================================= */

IF COL_LENGTH('emp_master', 'father_name') IS NULL
    ALTER TABLE emp_master ADD father_name NVARCHAR(150) NULL;
GO

IF COL_LENGTH('emp_master', 'mother_name') IS NULL
    ALTER TABLE emp_master ADD mother_name NVARCHAR(150) NULL;
GO
