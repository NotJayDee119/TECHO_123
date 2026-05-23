-- ============================================
-- FIX SCRIPT FOR EXISTING AUTH USERS
-- ============================================
-- This script creates user profiles for Auth users that don't have them
-- Run this AFTER running the main migration script (supabase-migration.sql)
-- ============================================

-- STEP 1: Check which Auth users don't have profiles
-- Run this first to see the problem
SELECT 
  au.id,
  au.email,
  au.created_at,
  CASE WHEN u.id IS NULL THEN 'MISSING PROFILE' ELSE 'HAS PROFILE' END as status
FROM auth.users au
LEFT JOIN users u ON au.id = u.id
ORDER BY au.created_at DESC;

-- ============================================
-- STEP 2: Create missing user profiles
-- ============================================
-- This will create basic user profiles for Auth users that don't have them
-- You'll need to manually set the role and other details

-- For the specific user in your error (488909cd-ba5d-44e0-98b6-af66c9dcf007)
-- Replace the values below with the correct information

INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  phone,
  role,
  is_verified,
  created_at
)
SELECT 
  au.id,
  au.email,
  'User', -- Change this to actual first name
  'Name', -- Change this to actual last name
  '+639171234567', -- Change this to actual phone
  'student', -- Change this to: 'student', 'parent', 'landlord', or 'admin'
  false, -- Change to true if you want them verified
  au.created_at
FROM auth.users au
WHERE au.id = '488909cd-ba5d-44e0-98b6-af66c9dcf007'
AND NOT EXISTS (SELECT 1 FROM users WHERE id = au.id);

-- ============================================
-- STEP 3: Create role-specific profile
-- ============================================
-- Uncomment the appropriate section based on the role you set above

-- IF ROLE IS 'student':
INSERT INTO student_profiles (
  user_id,
  linked_parent_id,
  identity_verification_status
)
SELECT 
  '488909cd-ba5d-44e0-98b6-af66c9dcf007',
  NULL,
  'pending'
WHERE NOT EXISTS (
  SELECT 1 FROM student_profiles WHERE user_id = '488909cd-ba5d-44e0-98b6-af66c9dcf007'
);

-- IF ROLE IS 'landlord':
-- INSERT INTO landlord_profiles (
--   user_id,
--   boarding_house_ids,
--   identity_verification_status
-- )
-- SELECT 
--   '488909cd-ba5d-44e0-98b6-af66c9dcf007',
--   ARRAY[]::uuid[],
--   'pending'
-- WHERE NOT EXISTS (
--   SELECT 1 FROM landlord_profiles WHERE user_id = '488909cd-ba5d-44e0-98b6-af66c9dcf007'
-- );

-- IF ROLE IS 'parent':
-- INSERT INTO parent_profiles (
--   user_id,
--   linked_student_ids
-- )
-- SELECT 
--   '488909cd-ba5d-44e0-98b6-af66c9dcf007',
--   ARRAY[]::uuid[]
-- WHERE NOT EXISTS (
--   SELECT 1 FROM parent_profiles WHERE user_id = '488909cd-ba5d-44e0-98b6-af66c9dcf007'
-- );

-- ============================================
-- STEP 4: Verify the fix
-- ============================================
-- Run this to confirm the profile was created
SELECT * FROM users WHERE id = '488909cd-ba5d-44e0-98b6-af66c9dcf007';

-- Check role-specific profile
SELECT * FROM student_profiles WHERE user_id = '488909cd-ba5d-44e0-98b6-af66c9dcf007';
-- OR
-- SELECT * FROM landlord_profiles WHERE user_id = '488909cd-ba5d-44e0-98b6-af66c9dcf007';
-- OR
-- SELECT * FROM parent_profiles WHERE user_id = '488909cd-ba5d-44e0-98b6-af66c9dcf007';

-- ============================================
-- ALTERNATIVE: Delete the Auth user and re-register
-- ============================================
-- If you prefer to start fresh, delete the Auth user and register again
-- This is the RECOMMENDED approach for test users

-- Run this in SQL Editor:
-- DELETE FROM auth.users WHERE id = '488909cd-ba5d-44e0-98b6-af66c9dcf007';

-- Then go to your app and register again
-- The registration process will create both Auth user and profile

-- ============================================
-- BULK FIX: Create profiles for ALL Auth users without profiles
-- ============================================
-- WARNING: This creates generic profiles for all Auth users
-- Only use this if you have multiple users without profiles

-- Create basic user profiles
-- INSERT INTO users (id, email, first_name, last_name, phone, role, is_verified, created_at)
-- SELECT 
--   au.id,
--   au.email,
--   'User',
--   'Name',
--   '+639171234567',
--   'student', -- Default role
--   false,
--   au.created_at
-- FROM auth.users au
-- WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = au.id);

-- Create student profiles for all new users
-- INSERT INTO student_profiles (user_id, linked_parent_id, identity_verification_status)
-- SELECT 
--   u.id,
--   NULL,
--   'pending'
-- FROM users u
-- WHERE u.role = 'student'
-- AND NOT EXISTS (SELECT 1 FROM student_profiles WHERE user_id = u.id);
