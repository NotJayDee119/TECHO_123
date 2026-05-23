-- ============================================
-- CORRECTED SEED DATA FOR SHAREDSPACE PLATFORM
-- ============================================
-- This script creates sample accounts matching the actual schema
-- Run this AFTER the main migration script (supabase-migration.sql)
-- ============================================

-- Clean up existing test data (optional)
DELETE FROM parent_invitations;
DELETE FROM student_profiles;
DELETE FROM parent_profiles;
DELETE FROM landlord_profiles;
DELETE FROM bookings;
DELETE FROM rooms;
DELETE FROM boarding_houses;
DELETE FROM users WHERE email LIKE '%@sharedspace.ph' OR email LIKE '%@email.com';

-- ============================================
-- STEP 1: INSERT USER PROFILES (Basic Info Only)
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
  '10000000-0000-0000-0000-000000000001',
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
  created_at
) VALUES (
  '20000000-0000-0000-0000-000000000001',
  'maria.santos@email.com',
  'Maria',
  'Santos',
  '+639171234568',
  'landlord',
  true,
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
  created_at
) VALUES (
  '20000000-0000-0000-0000-000000000002',
  'jose.reyes@email.com',
  'Jose',
  'Reyes',
  '+639171234569',
  'landlord',
  false,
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
  created_at
) VALUES (
  '30000000-0000-0000-0000-000000000001',
  'juan.delacruz@email.com',
  'Juan',
  'Dela Cruz',
  '+639171234570',
  'parent',
  true,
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
  created_at
) VALUES (
  '30000000-0000-0000-0000-000000000002',
  'rosa.garcia@email.com',
  'Rosa',
  'Garcia',
  '+639171234571',
  'parent',
  true,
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
  created_at
) VALUES (
  '40000000-0000-0000-0000-000000000001',
  'pedro.delacruz@email.com',
  'Pedro',
  'Dela Cruz',
  '+639171234572',
  'student',
  true,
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
  created_at
) VALUES (
  '40000000-0000-0000-0000-000000000002',
  'maria.garcia@email.com',
  'Maria',
  'Garcia',
  '+639171234573',
  'student',
  true,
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
  created_at
) VALUES (
  '40000000-0000-0000-0000-000000000003',
  'carlo.mendoza@email.com',
  'Carlo',
  'Mendoza',
  '+639171234574',
  'student',
  false,
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- ============================================
-- STEP 2: INSERT ROLE-SPECIFIC PROFILES
-- ============================================

-- LANDLORD PROFILES
INSERT INTO landlord_profiles (
  user_id,
  property_document_type,
  property_document_photo,
  business_permit_photo,
  address_proof_photo,
  identity_verification_status
) VALUES 
(
  '20000000-0000-0000-0000-000000000001',
  'barangay_clearance',
  'https://example.com/documents/maria-business-permit.jpg',
  'https://example.com/documents/maria-business-permit.jpg',
  'https://example.com/documents/maria-address-proof.jpg',
  'verified'
),
(
  '20000000-0000-0000-0000-000000000002',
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
  '30000000-0000-0000-0000-000000000001',
  ARRAY['40000000-0000-0000-0000-000000000001']::text[]
),
(
  '30000000-0000-0000-0000-000000000002',
  ARRAY['40000000-0000-0000-0000-000000000002']::text[]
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
  '40000000-0000-0000-0000-000000000001',
  '30000000-0000-0000-0000-000000000001',
  'philsys',
  'https://example.com/ids/pedro-philsys.jpg',
  'verified'
),
(
  '40000000-0000-0000-0000-000000000002',
  '30000000-0000-0000-0000-000000000002',
  'drivers_license',
  'https://example.com/ids/maria-license.jpg',
  'verified'
),
(
  '40000000-0000-0000-0000-000000000003',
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
  '50000000-0000-0000-0000-000000000001',
  '40000000-0000-0000-0000-000000000003',
  'carlo.mendoza@email.com',
  'Carlo Mendoza',
  'parent.mendoza@email.com',
  '60000000-0000-0000-0000-000000000001',
  'pending',
  NOW(),
  NOW() + INTERVAL '7 days'
) ON CONFLICT (id) DO NOTHING;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check all users
SELECT id, email, first_name, last_name, role, is_verified 
FROM users 
ORDER BY role, email;

-- Check parent-student links
SELECT 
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

-- Check landlords
SELECT 
  u.email, 
  u.first_name, 
  u.last_name, 
  u.is_verified, 
  lp.identity_verification_status,
  lp.property_document_type
FROM users u
JOIN landlord_profiles lp ON lp.user_id = u.id
WHERE u.role = 'landlord'
ORDER BY u.is_verified DESC;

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
-- IMPORTANT: CREATE AUTH USERS
-- ============================================
/*
After running this SQL script, you MUST create Auth users manually!

Go to Supabase Dashboard > Authentication > Users > Add User

Create these users with EXACT UUIDs and emails:

1. ADMIN
   UUID: 10000000-0000-0000-0000-000000000001
   Email: admin@sharedspace.ph
   Password: Admin123!@#
   ✅ Confirm email: YES

2. LANDLORD 1 (Verified)
   UUID: 20000000-0000-0000-0000-000000000001
   Email: maria.santos@email.com
   Password: Landlord123!
   ✅ Confirm email: YES

3. LANDLORD 2 (Unverified)
   UUID: 20000000-0000-0000-0000-000000000002
   Email: jose.reyes@email.com
   Password: Landlord123!
   ✅ Confirm email: YES

4. PARENT 1
   UUID: 30000000-0000-0000-0000-000000000001
   Email: juan.delacruz@email.com
   Password: Parent123!
   ✅ Confirm email: YES

5. PARENT 2
   UUID: 30000000-0000-0000-0000-000000000002
   Email: rosa.garcia@email.com
   Password: Parent123!
   ✅ Confirm email: YES

6. STUDENT 1 (Linked to Parent 1)
   UUID: 40000000-0000-0000-0000-000000000001
   Email: pedro.delacruz@email.com
   Password: Student123!
   ✅ Confirm email: YES

7. STUDENT 2 (Linked to Parent 2)
   UUID: 40000000-0000-0000-0000-000000000002
   Email: maria.garcia@email.com
   Password: Student123!
   ✅ Confirm email: YES

8. STUDENT 3 (Unlinked)
   UUID: 40000000-0000-0000-0000-000000000003
   Email: carlo.mendoza@email.com
   Password: Student123!
   ✅ Confirm email: YES
*/

-- ============================================
-- SUMMARY
-- ============================================
/*
✅ 1 Admin account (verified)
✅ 2 Landlord accounts (1 verified, 1 unverified)
✅ 2 Parent accounts (both verified, linked to students)
✅ 3 Student accounts (2 linked to parents and verified, 1 unlinked and unverified)
✅ 1 Pending parent invitation

TEST ACCOUNTS:
- Admin: admin@sharedspace.ph / Admin123!@#
- Landlord (Verified): maria.santos@email.com / Landlord123!
- Landlord (Unverified): jose.reyes@email.com / Landlord123!
- Parent 1: juan.delacruz@email.com / Parent123!
- Parent 2: rosa.garcia@email.com / Parent123!
- Student 1 (Verified, Linked): pedro.delacruz@email.com / Student123!
- Student 2 (Verified, Linked): maria.garcia@email.com / Student123!
- Student 3 (Unverified, Unlinked): carlo.mendoza@email.com / Student123!
*/
