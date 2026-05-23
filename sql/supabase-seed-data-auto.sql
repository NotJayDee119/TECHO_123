-- ============================================
-- AUTO SEED DATA FOR SHAREDSPACE PLATFORM
-- ============================================
-- This script creates sample accounts with auto-generated UUIDs
-- Run this AFTER the main migration script (supabase-migration.sql)
-- ============================================

-- Clean up existing test data (optional - comment out if you want to keep existing data)
-- DELETE FROM parent_invitations;
-- DELETE FROM student_profiles;
-- DELETE FROM parent_profiles;
-- DELETE FROM landlord_profiles;
-- DELETE FROM users WHERE email LIKE '%@sharedspace.ph' OR email LIKE '%@email.com';

-- ============================================
-- STEP 1: INSERT USER PROFILES WITH FIXED UUIDs
-- ============================================

-- ADMIN USER
INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  phone,
  role,
  is_verified,
  created_at
) VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'admin@sharedspace.ph',
  'Admin',
  'User',
  '+639171234567',
  'admin',
  true,
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- LANDLORD 1 (Verified)
INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  phone,
  role,
  is_verified,
  boarding_house_ids,
  identity_verification_status,
  property_document_type,
  property_document_photo,
  business_permit_photo,
  address_proof_photo,
  created_at
) VALUES (
  'l0000000-0000-0000-0000-000000000001',
  'maria.santos@email.com',
  'Maria',
  'Santos',
  '+639171234568',
  'landlord',
  true,
  ARRAY[]::uuid[],
  'verified',
  'business_permit',
  'https://example.com/documents/maria-business-permit.jpg',
  'https://example.com/documents/maria-business-permit.jpg',
  'https://example.com/documents/maria-address-proof.jpg',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- LANDLORD 2 (Unverified)
INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  phone,
  role,
  is_verified,
  boarding_house_ids,
  identity_verification_status,
  created_at
) VALUES (
  'l0000000-0000-0000-0000-000000000002',
  'jose.reyes@email.com',
  'Jose',
  'Reyes',
  '+639171234569',
  'landlord',
  false,
  ARRAY[]::uuid[],
  'pending',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- PARENT 1
INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  phone,
  role,
  is_verified,
  linked_student_ids,
  created_at
) VALUES (
  'p0000000-0000-0000-0000-000000000001',
  'juan.delacruz@email.com',
  'Juan',
  'Dela Cruz',
  '+639171234570',
  'parent',
  true,
  ARRAY['s0000000-0000-0000-0000-000000000001']::uuid[],
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- PARENT 2
INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  phone,
  role,
  is_verified,
  linked_student_ids,
  created_at
) VALUES (
  'p0000000-0000-0000-0000-000000000002',
  'rosa.garcia@email.com',
  'Rosa',
  'Garcia',
  '+639171234571',
  'parent',
  true,
  ARRAY['s0000000-0000-0000-0000-000000000002']::uuid[],
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- STUDENT 1 (Linked to Parent 1, Verified)
INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  phone,
  role,
  is_verified,
  linked_parent_id,
  government_id_type,
  government_id_photo,
  identity_verification_status,
  created_at
) VALUES (
  's0000000-0000-0000-0000-000000000001',
  'pedro.delacruz@email.com',
  'Pedro',
  'Dela Cruz',
  '+639171234572',
  'student',
  true,
  'p0000000-0000-0000-0000-000000000001',
  'philsys',
  'https://example.com/ids/pedro-philsys.jpg',
  'verified',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- STUDENT 2 (Linked to Parent 2, Verified)
INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  phone,
  role,
  is_verified,
  linked_parent_id,
  government_id_type,
  government_id_photo,
  identity_verification_status,
  created_at
) VALUES (
  's0000000-0000-0000-0000-000000000002',
  'maria.garcia@email.com',
  'Maria',
  'Garcia',
  '+639171234573',
  'student',
  true,
  'p0000000-0000-0000-0000-000000000002',
  'drivers_license',
  'https://example.com/ids/maria-license.jpg',
  'verified',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- STUDENT 3 (Not linked to parent, Unverified)
INSERT INTO users (
  id,
  email,
  first_name,
  last_name,
  phone,
  role,
  is_verified,
  linked_parent_id,
  identity_verification_status,
  created_at
) VALUES (
  's0000000-0000-0000-0000-000000000003',
  'carlo.mendoza@email.com',
  'Carlo',
  'Mendoza',
  '+639171234574',
  'student',
  false,
  NULL,
  'pending',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- ============================================
-- STEP 2: INSERT ROLE-SPECIFIC PROFILES
-- ============================================

-- LANDLORD PROFILES
INSERT INTO landlord_profiles (
  user_id,
  boarding_house_ids,
  property_document_type,
  property_document_photo,
  business_permit_photo,
  address_proof_photo,
  identity_verification_status
) VALUES 
(
  'l0000000-0000-0000-0000-000000000001',
  ARRAY[]::uuid[],
  'business_permit',
  'https://example.com/documents/maria-business-permit.jpg',
  'https://example.com/documents/maria-business-permit.jpg',
  'https://example.com/documents/maria-address-proof.jpg',
  'verified'
),
(
  'l0000000-0000-0000-0000-000000000002',
  ARRAY[]::uuid[],
  NULL,
  NULL,
  NULL,
  NULL,
  'pending'
) ON CONFLICT (user_id) DO NOTHING;

-- PARENT PROFILES
INSERT INTO parent_profiles (
  user_id,
  linked_student_ids
) VALUES 
(
  'p0000000-0000-0000-0000-000000000001',
  ARRAY['s0000000-0000-0000-0000-000000000001']::uuid[]
),
(
  'p0000000-0000-0000-0000-000000000002',
  ARRAY['s0000000-0000-0000-0000-000000000002']::uuid[]
) ON CONFLICT (user_id) DO NOTHING;

-- STUDENT PROFILES
INSERT INTO student_profiles (
  user_id,
  linked_parent_id,
  government_id_type,
  government_id_photo,
  identity_verification_status
) VALUES 
(
  's0000000-0000-0000-0000-000000000001',
  'p0000000-0000-0000-0000-000000000001',
  'philsys',
  'https://example.com/ids/pedro-philsys.jpg',
  'verified'
),
(
  's0000000-0000-0000-0000-000000000002',
  'p0000000-0000-0000-0000-000000000002',
  'drivers_license',
  'https://example.com/ids/maria-license.jpg',
  'verified'
),
(
  's0000000-0000-0000-0000-000000000003',
  NULL,
  NULL,
  NULL,
  'pending'
) ON CONFLICT (user_id) DO NOTHING;

-- ============================================
-- STEP 3: CREATE SAMPLE PARENT INVITATION
-- ============================================

INSERT INTO parent_invitations (
  id,
  student_id,
  student_email,
  student_name,
  parent_email,
  invitation_token,
  status,
  created_at,
  expires_at
) VALUES (
  'i0000000-0000-0000-0000-000000000001',
  's0000000-0000-0000-0000-000000000003',
  'carlo.mendoza@email.com',
  'Carlo Mendoza',
  'parent.mendoza@email.com',
  'token000-0000-0000-0000-000000000001',
  'pending',
  NOW(),
  NOW() + INTERVAL '7 days'
) ON CONFLICT (id) DO NOTHING;

-- ============================================
-- STEP 4: CREATE AUTH USERS (IMPORTANT!)
-- ============================================
-- You MUST create these users in Supabase Auth Dashboard manually
-- OR use the Supabase Management API

/*
IMPORTANT: After running this SQL script, you need to create Auth users!

Go to Supabase Dashboard > Authentication > Users > Add User

Create these users with EXACT UUIDs and emails:

1. ADMIN
   UUID: a0000000-0000-0000-0000-000000000001
   Email: admin@sharedspace.ph
   Password: Admin123!@#

2. LANDLORD 1 (Verified)
   UUID: l0000000-0000-0000-0000-000000000001
   Email: maria.santos@email.com
   Password: Landlord123!

3. LANDLORD 2 (Unverified)
   UUID: l0000000-0000-0000-0000-000000000002
   Email: jose.reyes@email.com
   Password: Landlord123!

4. PARENT 1
   UUID: p0000000-0000-0000-0000-000000000001
   Email: juan.delacruz@email.com
   Password: Parent123!

5. PARENT 2
   UUID: p0000000-0000-0000-0000-000000000002
   Email: rosa.garcia@email.com
   Password: Parent123!

6. STUDENT 1 (Linked to Parent 1)
   UUID: s0000000-0000-0000-0000-000000000001
   Email: pedro.delacruz@email.com
   Password: Student123!

7. STUDENT 2 (Linked to Parent 2)
   UUID: s0000000-0000-0000-0000-000000000002
   Email: maria.garcia@email.com
   Password: Student123!

8. STUDENT 3 (Unlinked)
   UUID: s0000000-0000-0000-0000-000000000003
   Email: carlo.mendoza@email.com
   Password: Student123!
*/

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check all users
SELECT id, email, first_name, last_name, role, is_verified, identity_verification_status 
FROM users 
ORDER BY role, email;

-- Check parent-student links
SELECT 
  p.email as parent_email,
  p.first_name || ' ' || p.last_name as parent_name,
  s.email as student_email,
  s.first_name || ' ' || s.last_name as student_name,
  s.is_verified as student_verified
FROM users p
JOIN users s ON s.linked_parent_id = p.id
WHERE p.role = 'parent' AND s.role = 'student'
ORDER BY p.email;

-- Check landlords
SELECT 
  email, 
  first_name, 
  last_name, 
  is_verified, 
  identity_verification_status,
  property_document_type
FROM users 
WHERE role = 'landlord'
ORDER BY is_verified DESC;

-- Check pending invitations
SELECT 
  student_name, 
  student_email, 
  parent_email, 
  status, 
  expires_at 
FROM parent_invitations 
WHERE status = 'pending';

-- Count users by role
SELECT role, COUNT(*) as count, SUM(CASE WHEN is_verified THEN 1 ELSE 0 END) as verified_count
FROM users
GROUP BY role
ORDER BY role;

-- ============================================
-- SUMMARY
-- ============================================
/*
✅ 1 Admin account (verified)
✅ 2 Landlord accounts (1 verified, 1 unverified)
✅ 2 Parent accounts (both verified)
✅ 3 Student accounts (2 linked to parents and verified, 1 unlinked and unverified)
✅ 1 Pending parent invitation

NEXT STEPS:
1. Run this SQL script in Supabase SQL Editor
2. Go to Authentication > Users in Supabase Dashboard
3. Manually create the 8 auth users with the UUIDs and emails listed above
4. Test login with any of the accounts
5. Passwords are listed in the comments above

TEST SCENARIOS:
- Login as admin: admin@sharedspace.ph / Admin123!@#
- Login as verified landlord: maria.santos@email.com / Landlord123!
- Login as unverified landlord: jose.reyes@email.com / Landlord123!
- Login as parent: juan.delacruz@email.com / Parent123!
- Login as verified student: pedro.delacruz@email.com / Student123!
- Login as unverified student: carlo.mendoza@email.com / Student123!
*/
