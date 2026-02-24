-- =============================================================================
-- Add Payroll Dashboard menu entry
-- Run after add-payroll-menus.sql. Safe to run multiple times.
-- URL: /payroll-dashboard
-- =============================================================================

INSERT INTO menus (menu_name, module_code, parent_id, url, icon, sequence, created_by)
SELECT TOP 1 'Payroll Dashboard', 'HRMS', m.menu_id, '/payroll-dashboard', 'bar-chart-2', 0, 'system'
FROM menus m
WHERE m.menu_name = 'Payroll' AND m.parent_id IS NULL
AND NOT EXISTS (SELECT 1 FROM menus WHERE url = '/payroll-dashboard');
