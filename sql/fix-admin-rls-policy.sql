-- ============================================
-- FIX ADMIN RLS POLICY FOR VIEWING ALL USERS
-- ============================================
-- This fixes the issue where admins can't see all users
-- Run this in Supabase SQL Editor

-- Step 1: Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view profiles" ON public.users;

-- Step 2: Create TWO separate policies to avoid circular dependency
-- Policy 1: Users can ALWAYS view their own profile (no conditions)
CREATE POLICY "Users can view own profile"
    ON public.users
    FOR SELECT
    USING (auth.uid() = id);

-- Policy 2: Admins can view ALL profiles
-- This uses a separate check that won't block the first policy
CREATE POLICY "Admins can view all users"
    ON public.users
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 
            FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- Step 3: Ensure permissions are granted
GRANT SELECT ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;

-- ============================================
-- VERIFICATION
-- ============================================
-- After running this script:
-- 1. Log in as admin at http://localhost:5174/login
-- 2. Go to http://localhost:5174/dashboard/admin
-- 3. You should now see ALL users (students, landlords, parents, admins)

-- To verify in SQL Editor, run:
-- SELECT id, email, first_name, last_name, role, is_verified FROM public.users;
-- (Should show all users when logged in as admin)

-- ============================================
-- IMPORTANT NOTES
-- ============================================
-- The two separate policies work together:
-- 1. First policy: Allows ANY user to see their OWN profile (needed for login)
-- 2. Second policy: Allows admins to see ALL profiles (needed for admin dashboard)
-- 
-- PostgreSQL RLS evaluates policies with OR logic, so if EITHER policy
-- returns true, the row is visible. This means:
-- - Regular users: Only first policy matches → see only their own profile
-- - Admin users: BOTH policies match → see all profiles including their own

-- ============================================
-- ALTERNATIVE SOLUTION (if above doesn't work)
-- ============================================
-- If you still have issues, uncomment and run this instead:

-- DROP POLICY IF EXISTS "Users can view profiles" ON public.users;
-- 
-- -- Create separate policies
-- CREATE POLICY "Users can view own profile"
--     ON public.users
--     FOR SELECT
--     USING (auth.uid() = id);
-- 
-- CREATE POLICY "Admins can view all users"
--     ON public.users
--     FOR SELECT
--     USING (
--         (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
--     );

-- ============================================
-- VERIFICATION
-- ============================================
-- After running this script:
-- 1. Log in as admin at http://localhost:5174/login
-- 2. Go to http://localhost:5174/dashboard/admin
-- 3. You should now see ALL users (students, landlords, parents, admins)

-- To verify in SQL Editor, run:
-- SELECT id, email, first_name, last_name, role, is_verified FROM public.users;
-- (Should show all users when logged in as admin)

