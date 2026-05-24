-- ============================================
-- FIX 500 ERROR - Complete RLS Reset
-- ============================================
-- This fixes the 500 error when loading user profiles
-- Run this entire script in Supabase SQL Editor
-- ============================================

-- Step 1: Disable RLS temporarily to clear any conflicts
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop ALL existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view profiles" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "System can insert users" ON public.users;
DROP POLICY IF EXISTS "view_own_profile" ON public.users;
DROP POLICY IF EXISTS "admin_view_all" ON public.users;
DROP POLICY IF EXISTS "update_own_profile" ON public.users;
DROP POLICY IF EXISTS "insert_users" ON public.users;

-- Step 3: Re-enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Step 4: Create clean, simple policies

-- Allow users to SELECT their own profile
CREATE POLICY "users_select_own"
    ON public.users
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

-- Allow admins to SELECT all profiles
CREATE POLICY "admins_select_all"
    ON public.users
    FOR SELECT
    TO authenticated
    USING (
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- Allow users to UPDATE their own profile
CREATE POLICY "users_update_own"
    ON public.users
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Allow INSERT for registration (system)
CREATE POLICY "users_insert"
    ON public.users
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Step 5: Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;

-- Step 6: Verify the table structure
-- Check if all required columns exist
DO $$
BEGIN
    -- Add any missing columns if needed
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'is_verified') THEN
        ALTER TABLE public.users ADD COLUMN is_verified BOOLEAN DEFAULT false;
    END IF;
END $$;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify everything is working:

-- 1. Check policies
-- SELECT * FROM pg_policies WHERE tablename = 'users';

-- 2. Check RLS status
-- SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'users';

-- 3. Test query (should work when logged in)
-- SELECT id, email, first_name, last_name, role FROM public.users WHERE id = auth.uid();

-- ============================================
-- DONE! Clear browser cache and try logging in
-- ============================================

