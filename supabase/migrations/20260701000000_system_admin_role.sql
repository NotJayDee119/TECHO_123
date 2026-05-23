-- System administrator role — part 1: add enum value.
-- The new value must be committed before it can be referenced in SQL
-- functions, so the rest of the migration lives in part 2.

alter type public.app_role add value if not exists 'system_admin';
