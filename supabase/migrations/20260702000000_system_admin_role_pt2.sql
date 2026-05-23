-- System administrator role — part 2: helper functions, RLS, and trigger guard.
--
-- Role hierarchy after this migration:
--   system_admin   : citywide + manages users
--   tb_coordinator : citywide surveillance (existing)
--   barangay_admin : own-barangay only (PR #8)
--   health_worker  : own-barangay only (PR #8)
--   patient        : own rows only

-- ---------------------------------------------------------------------------
-- Helper functions: include system_admin where appropriate
-- ---------------------------------------------------------------------------
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role in (
       'barangay_admin', 'health_worker', 'tb_coordinator', 'system_admin'
     )
     from public.profiles where id = auth.uid()),
    false
  );
$$;

create or replace function public.is_citywide_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role in ('tb_coordinator', 'system_admin')
     from public.profiles where id = auth.uid()),
    false
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role in ('tb_coordinator', 'barangay_admin', 'system_admin')
     from public.profiles where id = auth.uid()),
    false
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role = 'system_admin' from public.profiles where id = auth.uid()),
    false
  );
$$;

grant execute on function public.is_super_admin() to authenticated, anon;

-- ---------------------------------------------------------------------------
-- Profiles: allow system_admin to update any profile (role + barangay
-- reassignment for user management). The existing self-update policy is
-- preserved.
-- ---------------------------------------------------------------------------
drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update"
  on public.profiles for update
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- Privilege escalation guard: prevent self-registration as system_admin.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  bgy bigint;
  requested public.app_role;
  effective public.app_role;
begin
  bgy := nullif(new.raw_user_meta_data ->> 'barangay_psgc', '')::bigint;
  requested := coalesce(
    (new.raw_user_meta_data ->> 'role')::public.app_role,
    'patient'::public.app_role
  );
  if requested = 'system_admin'::public.app_role then
    effective := 'patient'::public.app_role;
  else
    effective := requested;
  end if;
  insert into public.profiles (id, email, full_name, role, barangay_psgc)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    effective,
    bgy
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop policy if exists "profiles self insert" on public.profiles;
create policy "profiles self insert"
  on public.profiles for insert
  with check (auth.uid() = id and role <> 'system_admin'::public.app_role);

-- The pre-existing "profiles self update" policy from 20260101000000_init.sql
-- only checks `auth.uid() = id`, which lets any authenticated user mutate
-- ANY column on their own profile — including `role`. Tighten the self-update
-- policy so users can still update their profile (name, phone, barangay) but
-- the `role` column is frozen on the self path.
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role is not distinct from
      (select p.role from public.profiles p where p.id = auth.uid())
    and barangay_psgc is not distinct from
      (select p.barangay_psgc from public.profiles p where p.id = auth.uid())
  );
