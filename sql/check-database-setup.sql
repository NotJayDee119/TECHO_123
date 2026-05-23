-- ============================================
-- DATABASE SETUP VERIFICATION SCRIPT
-- ============================================
-- Run this in Supabase SQL Editor to check if everything is set up correctly
-- ============================================

-- Check if tables exist
SELECT 
  'Tables Check' as check_type,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN '✅ users table exists'
    ELSE '❌ users table missing - Run supabase-migration.sql'
  END as users_table,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'student_profiles') THEN '✅ student_profiles exists'
    ELSE '❌ student_profiles missing'
  END as student_profiles,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'landlord_profiles') THEN '✅ landlord_profiles exists'
    ELSE '❌ landlord_profiles missing'
  END as landlord_profiles,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'parent_profiles') THEN '✅ parent_profiles exists'
    ELSE '❌ parent_profiles missing'
  END as parent_profiles;

-- Check if seed data was loaded
SELECT 
  'Seed Data Check' as check_type,
  COUNT(*) as total_users,
  SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admin_count,
  SUM(CASE WHEN role = 'landlord' THEN 1 ELSE 0 END) as landlord_count,
  SUM(CASE WHEN role = 'parent' THEN 1 ELSE 0 END) as parent_count,
  SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as student_count
FROM users;

-- Check specific admin user
SELECT 
  'Admin User Check' as check_type,
  CASE 
    WHEN EXISTS (SELECT 1 FROM users WHERE email = 'admin@sharedspace.ph') THEN '✅ Admin profile exists in database'
    ELSE '❌ Admin profile missing - Run supabase-seed-data-corrected.sql'
  END as admin_profile_status,
  CASE 
    WHEN EXISTS (SELECT 1 FROM users WHERE email = 'admin@sharedspace.ph' AND id = '10000000-0000-0000-0000-000000000001') THEN '✅ Admin UUID is correct'
    ELSE '⚠️ Admin UUID might be wrong'
  END as admin_uuid_status;

-- List all users in database
SELECT 
  'All Users in Database' as info,
  id,
  email,
  first_name || ' ' || last_name as full_name,
  role,
  is_verified,
  created_at
FROM users
ORDER BY role, email;

-- Check parent-student links
SELECT 
  'Parent-Student Links' as info,
  p.email as parent_email,
  p.first_name || ' ' || p.last_name as parent_name,
  s.email as student_email,
  s.first_name || ' ' || s.last_name as student_name,
  sp.identity_verification_status as student_verification
FROM users p
JOIN parent_profiles pp ON pp.user_id = p.id
JOIN users s ON s.id::text = ANY(pp.linked_student_ids)
JOIN student_profiles sp ON sp.user_id = s.id
WHERE p.role = 'parent' AND s.role = 'student'
ORDER BY p.email;

-- ============================================
-- IMPORTANT: AUTH USERS CHECK
-- ============================================
/*
⚠️ THIS SCRIPT ONLY CHECKS DATABASE TABLES!

You also need to check if AUTH USERS exist:

1. Go to Supabase Dashboard
2. Navigate to Authentication > Users
3. Check if these users exist:
   - admin@sharedspace.ph (UUID: 10000000-0000-0000-0000-000000000001)
   - maria.santos@email.com (UUID: 20000000-0000-0000-0000-000000000001)
   - juan.delacruz@email.com (UUID: 30000000-0000-0000-0000-000000000001)
   - pedro.delacruz@email.com (UUID: 40000000-0000-0000-0000-000000000001)

4. Make sure their emails are CONFIRMED (green checkmark)

If auth users don't exist, you have two options:
A) Create them manually in Authentication > Users (use exact UUIDs!)
B) Disable email confirmations in Authentication > Settings
*/

-- ============================================
-- SUMMARY
-- ============================================
SELECT 
  'Setup Summary' as summary,
  (SELECT COUNT(*) FROM information_schema.tables WHERE table_name IN ('users', 'student_profiles', 'landlord_profiles', 'parent_profiles')) as tables_created,
  (SELECT COUNT(*) FROM users) as users_in_database,
  (SELECT COUNT(*) FROM users WHERE email = 'admin@sharedspace.ph') as admin_exists,
  CASE 
    WHEN (SELECT COUNT(*) FROM users WHERE email = 'admin@sharedspace.ph') > 0 
    THEN '✅ Database setup looks good! Now check Auth users in Dashboard.'
    ELSE '❌ Run supabase-seed-data-corrected.sql first'
  END as status;
