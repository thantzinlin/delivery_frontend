-- =============================================================================
-- Add menu entries for Payroll module
-- Run after your menus table is populated. Safe to run multiple times.
-- URLs: /payroll, /payroll/salary-structures, /payroll/allowance-types,
--       /payroll/deduction-types
-- =============================================================================

-- 1. Payroll parent menu (if not exists)
INSERT INTO menus (menu_name, module_code, parent_id, url, icon, sequence, created_by)
SELECT TOP 1 'Payroll', 'HRMS', NULL, NULL, 'dollar-sign', 6, 'system'
FROM (SELECT 1 AS x) t
WHERE NOT EXISTS (SELECT 1 FROM menus WHERE menu_name = 'Payroll' AND parent_id IS NULL);

-- 2. Payroll Runs (main list & process)
INSERT INTO menus (menu_name, module_code, parent_id, url, icon, sequence, created_by)
SELECT TOP 1 'Payroll Runs', 'HRMS', m.menu_id, '/payroll', 'credit-card', 1, 'system'
FROM menus m
WHERE m.menu_name = 'Payroll' AND m.parent_id IS NULL
AND NOT EXISTS (SELECT 1 FROM menus WHERE url = '/payroll');

-- 3. Salary Structures
INSERT INTO menus (menu_name, module_code, parent_id, url, icon, sequence, created_by)
SELECT TOP 1 'Salary Structures', 'HRMS', m.menu_id, '/payroll/salary-structures', 'dollar-sign', 2, 'system'
FROM menus m
WHERE m.menu_name = 'Payroll' AND m.parent_id IS NULL
AND NOT EXISTS (SELECT 1 FROM menus WHERE url = '/payroll/salary-structures');

-- 4. Allowance Types
INSERT INTO menus (menu_name, module_code, parent_id, url, icon, sequence, created_by)
SELECT TOP 1 'Allowance Types', 'HRMS', m.menu_id, '/payroll/allowance-types', 'plus-circle', 3, 'system'
FROM menus m
WHERE m.menu_name = 'Payroll' AND m.parent_id IS NULL
AND NOT EXISTS (SELECT 1 FROM menus WHERE url = '/payroll/allowance-types');

-- 5. Deduction Types
INSERT INTO menus (menu_name, module_code, parent_id, url, icon, sequence, created_by)
SELECT TOP 1 'Deduction Types', 'HRMS', m.menu_id, '/payroll/deduction-types', 'minus-circle', 4, 'system'
FROM menus m
WHERE m.menu_name = 'Payroll' AND m.parent_id IS NULL
AND NOT EXISTS (SELECT 1 FROM menus WHERE url = '/payroll/deduction-types');

-- -----------------------------------------------------------------------------
-- Optional: Grant Payroll menus to ADMIN role (uncomment if needed)
-- -----------------------------------------------------------------------------
/*
INSERT INTO role_menu (role_id, menu_id, created_by)
SELECT r.role_id, m.menu_id, 'system'
FROM roles r CROSS JOIN menus m
WHERE m.url IN ('/payroll', '/payroll/salary-structures', '/payroll/allowance-types', '/payroll/deduction-types')
AND r.role_name IN ('ADMIN', 'SUPER_ADMIN', 'HR_ADMIN', 'HR')
AND NOT EXISTS (SELECT 1 FROM role_menu rm WHERE rm.role_id = r.role_id AND rm.menu_id = m.menu_id);
*/
