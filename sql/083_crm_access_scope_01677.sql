-- 01677: CRM grants share existing custom roles, assignments, identity and audit.
BEGIN;
ALTER TABLE platform_custom_roles_01597 ADD COLUMN IF NOT EXISTS role_kind text NOT NULL DEFAULT 'shared';
ALTER TABLE platform_custom_roles_01597 DROP CONSTRAINT IF EXISTS ck_role_kind_01677;
ALTER TABLE platform_custom_roles_01597 ADD CONSTRAINT ck_role_kind_01677 CHECK(role_kind IN ('shared','crm'));
ALTER TABLE platform_role_assignments_01597 DROP CONSTRAINT IF EXISTS platform_role_assignments_01597_scope_kind_check;
ALTER TABLE platform_role_assignments_01597 DROP CONSTRAINT IF EXISTS ck_assignment_scope_01597;
ALTER TABLE platform_role_assignments_01597 DROP CONSTRAINT IF EXISTS ck_scope_kind_01677;
ALTER TABLE platform_role_assignments_01597 DROP CONSTRAINT IF EXISTS ck_assignment_scope_01677;
ALTER TABLE platform_role_assignments_01597 ADD CONSTRAINT ck_scope_kind_01677 CHECK(scope_kind IN ('site','store','crm'));
ALTER TABLE platform_role_assignments_01597 ADD CONSTRAINT ck_assignment_scope_01677 CHECK ((scope_kind='site' AND site_id IS NOT NULL) OR (scope_kind IN ('store','crm') AND site_id IS NULL));
COMMIT;
