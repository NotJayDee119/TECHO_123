-- ============================================
-- ⚠️ EMERGENCY FIX - Disable RLS Temporarily
-- ============================================
-- Use this ONLY if the other fixes don't work
-- This is for LOCAL DEVELOPMENT ONLY
-- DO NOT use in production!
-- ============================================

-- Disable RLS on users table
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Grant full access
GRANT ALL ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;

-- ============================================
-- ✅ Now try logging in
-- This should work immediately
-- ============================================

-- ============================================
-- TO RE-ENABLE SECURITY LATER:
-- ============================================
-- Run this when you want to re-enable RLS:
-- ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
-- Then run APPLY_THIS_FIX_NOW.sql to add proper policies
-- ============================================
