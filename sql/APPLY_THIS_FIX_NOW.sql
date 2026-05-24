-- ============================================
-- 🚀 APPLY THIS FIX NOW - Copy and Run in Supabase
-- ============================================
-- This fixes the 500 error and login issues
-- ============================================

-- Step 1: Temporarily disable RLS to clear conflicts
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop all existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view profiles" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "System can insert users" ON public.users;
DROP POLICY IF EXISTS "view_own_profile" ON public.users;
DROP POLICY IF EXISTS "admin_view_all" ON public.users;
DROP POLICY IF EXISTS "update_own_profile" ON public.users;
DROP POLICY IF EXISTS "insert_users" ON public.users;
DROP POLICY IF EXISTS "users_select_own" ON public.users;
DROP POLICY IF EXISTS "admins_select_all" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;
DROP POLICY IF EXISTS "users_insert" ON public.users;

-- Step 3: Re-enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Step 4: Create clean policies

-- Users can view their own profile (needed for login)
CREATE POLICY "users_select_own"
    ON public.users
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

-- Admins can view all profiles (needed for dashboard)
CREATE POLICY "admins_select_all"
    ON public.users
    FOR SELECT
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- Users can update their own profile
CREATE POLICY "users_update_own"
    ON public.users
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Allow registration
CREATE POLICY "users_insert"
    ON public.users
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Step 5: Grant permissions
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;

-- ============================================
-- ✅ DONE! Now:
-- 1. Clear browser cache (Ctrl+Shift+Delete)
-- 2. Close all browser tabs
-- 3. Login: http://localhost:5174/login
-- 4. Dashboard: http://localhost:5174/dashboard/admin
-- ============================================

