-- =============================================================================
-- Payroll Module - Sample Data for SQL Server
-- Run AFTER migrations V5, V6, V7 and when employees table has data.
-- Uses existing Employee IDs. Safe to run multiple times (uses MERGE/IF NOT EXISTS).
-- =============================================================================

SET NOCOUNT ON;

BEGIN TRANSACTION;

BEGIN TRY
    -- -------------------------------------------------------------------------
    -- OPTIONAL CLEANUP: Uncomment to reset payroll sample data before re-insert
    -- Run this block first, then comment it out and run the rest.
    -- -------------------------------------------------------------------------
    /*
    DELETE FROM payroll_items WHERE payroll_run_id IN (SELECT id FROM payroll_runs WHERE pay_year = 2026 AND pay_month = 1);
    DELETE FROM payroll_runs WHERE pay_year = 2026 AND pay_month = 1;
    DELETE FROM salary_structures WHERE created_by = 'system' AND effective_from = '2025-01-01'
        AND basic_salary IN (2500, 3200, 4500, 3800, 5200);
    DELETE FROM allowance_types WHERE code IN ('HOUSING','TRANSPORT','BONUS');
    DELETE FROM deduction_types WHERE code IN ('TAX','LOAN','INSURANCE');
    DELETE FROM tax_slabs WHERE tax_year = 2026;
    */

    -- -------------------------------------------------------------------------
    -- 1. Allowance Types (3 types)
    -- -------------------------------------------------------------------------
    IF NOT EXISTS (SELECT 1 FROM allowance_types WHERE code = 'HOUSING')
    INSERT INTO allowance_types (code, name, description, calculation_type, default_value, is_active, version, is_deleted, created_by)
    VALUES ('HOUSING', 'Housing Allowance', 'Monthly housing/rent allowance', 'FIXED', 500.00, 1, 0, 0, 'system');

    IF NOT EXISTS (SELECT 1 FROM allowance_types WHERE code = 'TRANSPORT')
    INSERT INTO allowance_types (code, name, description, calculation_type, default_value, is_active, version, is_deleted, created_by)
    VALUES ('TRANSPORT', 'Transport Allowance', 'Commute/transportation allowance', 'FIXED', 150.00, 1, 0, 0, 'system');

    IF NOT EXISTS (SELECT 1 FROM allowance_types WHERE code = 'BONUS')
    INSERT INTO allowance_types (code, name, description, calculation_type, default_value, is_active, version, is_deleted, created_by)
    VALUES ('BONUS', 'Performance Bonus', 'Monthly performance bonus (percentage of basic)', 'PERCENTAGE', 5.00, 1, 0, 0, 'system');

    -- -------------------------------------------------------------------------
    -- 2. Deduction Types (3 types)
    -- -------------------------------------------------------------------------
    IF NOT EXISTS (SELECT 1 FROM deduction_types WHERE code = 'TAX')
    INSERT INTO deduction_types (code, name, description, calculation_type, default_value, is_active, version, is_deleted, created_by)
    VALUES ('TAX', 'Income Tax', 'Statutory income tax based on tax slabs', 'PERCENTAGE', NULL, 1, 0, 0, 'system');

    IF NOT EXISTS (SELECT 1 FROM deduction_types WHERE code = 'LOAN')
    INSERT INTO deduction_types (code, name, description, calculation_type, default_value, is_active, version, is_deleted, created_by)
    VALUES ('LOAN', 'Loan Repayment', 'Employee loan/advance deduction', 'FIXED', 200.00, 1, 0, 0, 'system');

    IF NOT EXISTS (SELECT 1 FROM deduction_types WHERE code = 'INSURANCE')
    INSERT INTO deduction_types (code, name, description, calculation_type, default_value, is_active, version, is_deleted, created_by)
    VALUES ('INSURANCE', 'Health Insurance', 'Employee health insurance contribution', 'FIXED', 75.00, 1, 0, 0, 'system');

    -- -------------------------------------------------------------------------
    -- 3. Tax Slabs (3 progressive ranges for 2026)
    -- -------------------------------------------------------------------------
    IF NOT EXISTS (SELECT 1 FROM tax_slabs WHERE tax_year = 2026)
    BEGIN
        INSERT INTO tax_slabs (from_amount, to_amount, tax_rate, fix_amount, tax_year, is_active, version, is_deleted, created_by)
        VALUES (0, 2000, 0, 0, 2026, 1, 0, 0, 'system');
        INSERT INTO tax_slabs (from_amount, to_amount, tax_rate, fix_amount, tax_year, is_active, version, is_deleted, created_by)
        VALUES (2001, 5000, 10, 0, 2026, 1, 0, 0, 'system');
        INSERT INTO tax_slabs (from_amount, to_amount, tax_rate, fix_amount, tax_year, is_active, version, is_deleted, created_by)
        VALUES (5001, NULL, 20, 0, 2026, 1, 0, 0, 'system');
    END;

    -- -------------------------------------------------------------------------
    -- 4. Salary Structures (up to 5 employees - uses existing employees)
    -- Skips employees who already have an active salary structure.
    -- -------------------------------------------------------------------------
    ;WITH RankedEmployees AS (
        SELECT e.id, e.position_id,
               ROW_NUMBER() OVER (ORDER BY e.id) AS rn
        FROM employees e
        WHERE e.status = 'Active'
          AND e.is_deleted = 0
          AND NOT EXISTS (
              SELECT 1 FROM salary_structures ss
              WHERE ss.employee_id = e.id AND ss.is_deleted = 0
                AND ss.effective_to IS NULL
          )
    ),
    Salaries AS (
        SELECT id, position_id, rn,
               CASE rn WHEN 1 THEN 2500.00 WHEN 2 THEN 3200.00 WHEN 3 THEN 4500.00 WHEN 4 THEN 3800.00 WHEN 5 THEN 5200.00 ELSE 3000.00 END AS basic
        FROM RankedEmployees
        WHERE rn <= 5
    )
    INSERT INTO salary_structures (employee_id, position_id, basic_salary, effective_from, currency, is_active, version, is_deleted, created_by)
    SELECT id, position_id, basic, '2025-01-01', 'MMK', 1, 0, 0, 'system'
    FROM Salaries;

    -- -------------------------------------------------------------------------
    -- 5. Payroll Run (January 2026)
    -- -------------------------------------------------------------------------
    IF NOT EXISTS (SELECT 1 FROM payroll_runs WHERE pay_year = 2026 AND pay_month = 1 AND pay_period IS NULL)
    INSERT INTO payroll_runs (pay_year, pay_month, pay_period, pay_cycle, period_start_date, period_end_date, status, remarks, version, is_deleted, created_by)
    VALUES (2026, 1, NULL, 'MONTHLY', '2026-01-01', '2026-01-31', 'DRAFT', 'January 2026 payroll - sample data', 0, 0, 'system');

    -- -------------------------------------------------------------------------
    -- 6. Payroll Items (linked to Jan 2026 run and employees with salary structures)
    -- -------------------------------------------------------------------------
    DECLARE @PayrollRunId BIGINT;
    SELECT @PayrollRunId = id FROM payroll_runs WHERE pay_year = 2026 AND pay_month = 1 AND pay_period IS NULL;

    IF @PayrollRunId IS NOT NULL AND NOT EXISTS (SELECT 1 FROM payroll_items WHERE payroll_run_id = @PayrollRunId)
    BEGIN
        ;WITH ActiveStructures AS (
            SELECT ss.employee_id, ss.basic_salary,
                   ROW_NUMBER() OVER (PARTITION BY ss.employee_id ORDER BY ss.effective_from DESC) AS rn
            FROM salary_structures ss
            WHERE ss.employee_id IS NOT NULL
              AND ss.is_deleted = 0
              AND ss.effective_from <= '2026-01-31'
              AND (ss.effective_to IS NULL OR ss.effective_to >= '2026-01-01')
              AND ss.employee_id IN (SELECT id FROM employees WHERE status = 'Active' AND is_deleted = 0)
        )
        INSERT INTO payroll_items (payroll_run_id, employee_id, basic_salary, gross_salary, total_deductions, net_salary, overtime_amount, lwop_deduction, tax_amount, pf_deduction, proration_factor)
        SELECT
            @PayrollRunId,
            employee_id,
            basic_salary,
            basic_salary AS gross_salary,
            CASE
                WHEN basic_salary <= 2000 THEN 125.00
                WHEN basic_salary <= 5000 THEN 275.00
                ELSE 400.00
            END AS total_deductions,
            basic_salary - CASE
                WHEN basic_salary <= 2000 THEN 125.00
                WHEN basic_salary <= 5000 THEN 275.00
                ELSE 400.00
            END AS net_salary,
            0 AS overtime_amount,
            0 AS lwop_deduction,
            CASE
                WHEN basic_salary <= 2000 THEN 50.00
                WHEN basic_salary <= 5000 THEN 200.00
                ELSE 350.00
            END AS tax_amount,
            0 AS pf_deduction,
            1.0000 AS proration_factor
        FROM ActiveStructures
        WHERE rn = 1;
    END;

    COMMIT TRANSACTION;
    PRINT 'Payroll sample data inserted successfully.';

END TRY
BEGIN CATCH
    ROLLBACK TRANSACTION;
    DECLARE @Msg NVARCHAR(4000) = ERROR_MESSAGE();
    DECLARE @Severity INT = ERROR_SEVERITY();
    DECLARE @State INT = ERROR_STATE();
    RAISERROR(@Msg, @Severity, @State);
END CATCH;
