-- ============================================
-- SEED DATA FOR SHAREDSPACE PLATFORM
-- ============================================
-- This script creates sample accounts for testing:
-- - 1 Admin account
-- - 2 Landlord accounts (1 verified, 1 unverified)
-- - 2 Parent accounts
-- - 3 Student accounts (2 linked to parents, 1 unlinked)
-- ============================================

-- IMPORTANT: Run the main migration script (supabase-migration.sql) first!
-- This script assumes all tables and functions are already created.

-- ============================================
-- STEP 1: CREATE AUTH USERS
-- ============================================
-- Note: In Supabase, you need to create auth users through the dashboard or API
-- These are the accounts you should create manually in Supabase Auth Dashboard:

/*
MANUAL STEP - Create these users in Supabase Auth Dashboard:

1. ADMIN ACCOUNT
   Email: admin@sharedspace.ph
   Password: Admin123!@#
   
2. LANDLORD ACCOUNTS
   Email: maria.santos@email.com
   Password: Landlord123!
   
   Email: jose.reyes@email.com
   Password: Landlord123!
   
3. PARENT ACCOUNTS
   Email: juan.delacruz@email.com
   Password: Parent123!
   
   Email: rosa.garcia@email.com
   Password: Parent123!
   
4. STUDENT ACCOUNTS
   Email: pedro.delacruz@email.com
   Password: Student123!
   
   Email: maria.garcia@email.com
   Password: Student123!
   
   Email: carlo.mendoza@email.com
   Password: Student123!
*/

-- ============================================
-- STEP 2: INSERT USER PROFILES
-- ============================================
-- After creating auth users, get their UUIDs from Supabase Auth Dashboard
-- and replace the UUIDs below with the actual ones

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
  '00000000-0000-0000-0000-000000000001', -- Replace with actual UUID from Auth
  'admin@sharedspace.ph',
  'Admin',
  'User',
  '+639171234567',
  'admin',
  true,
  NOW()
);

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
  created_at
) VALUES (
  '00000000-0000-0000-0000-000000000002', -- Replace with actual UUID from Auth
  'maria.santos@email.com',
  'Maria',
  'Santos',
  '+639171234568',
  'landlord',
  true,
  ARRAY[]::uuid[],
  'verified',
  'business_permit',
  NOW()
);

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
  '00000000-0000-0000-0000-000000000003', -- Replace with actual UUID from Auth
  'jose.reyes@email.com',
  'Jose',
  'Reyes',
  '+639171234569',
  'landlord',
  false,
  ARRAY[]::uuid[],
  'pending',
  NOW()
);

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
  '00000000-0000-0000-0000-000000000004', -- Replace with actual UUID from Auth
  'juan.delacruz@email.com',
  'Juan',
  'Dela Cruz',
  '+639171234570',
  'parent',
  true,
  ARRAY['00000000-0000-0000-0000-000000000007']::uuid[], -- Will link to Pedro (student 1)
  NOW()
);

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
  '00000000-0000-0000-0000-000000000005', -- Replace with actual UUID from Auth
  'rosa.garcia@email.com',
  'Rosa',
  'Garcia',
  '+639171234571',
  'parent',
  true,
  ARRAY['00000000-0000-0000-0000-000000000008']::uuid[], -- Will link to Maria (student 2)
  NOW()
);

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
  identity_verification_status,
  created_at
) VALUES (
  '00000000-0000-0000-0000-000000000007', -- Replace with actual UUID from Auth
  'pedro.delacruz@email.com',
  'Pedro',
  'Dela Cruz',
  '+639171234572',
  'student',
  true,
  '00000000-0000-0000-0000-000000000004', -- Linked to Juan (parent 1)
  'philsys',
  'verified',
  NOW()
);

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
  identity_verification_status,
  created_at
) VALUES (
  '00000000-0000-0000-0000-000000000008', -- Replace with actual UUID from Auth
  'maria.garcia@email.com',
  'Maria',
  'Garcia',
  '+639171234573',
  'student',
  true,
  '00000000-0000-0000-0000-000000000005', -- Linked to Rosa (parent 2)
  'drivers_license',
  'verified',
  NOW()
);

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
  '00000000-0000-0000-0000-000000000009', -- Replace with actual UUID from Auth
  'carlo.mendoza@email.com',
  'Carlo',
  'Mendoza',
  '+639171234574',
  'student',
  false,
  NULL, -- No parent linked
  'pending',
  NOW()
);

-- ============================================
-- STEP 3: INSERT ROLE-SPECIFIC PROFILES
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
  '00000000-0000-0000-0000-000000000002',
  ARRAY[]::uuid[],
  'business_permit',
  'https://example.com/documents/maria-business-permit.jpg',
  'https://example.com/documents/maria-business-permit.jpg',
  'https://example.com/documents/maria-address-proof.jpg',
  'verified'
),
(
  '00000000-0000-0000-0000-000000000003',
  ARRAY[]::uuid[],
  NULL,
  NULL,
  NULL,
  NULL,
  'pending'
);

-- PARENT PROFILES
INSERT INTO parent_profiles (
  user_id,
  linked_student_ids
) VALUES 
(
  '00000000-0000-0000-0000-000000000004',
  ARRAY['00000000-0000-0000-0000-000000000007']::uuid[]
),
(
  '00000000-0000-0000-0000-000000000005',
  ARRAY['00000000-0000-0000-0000-000000000008']::uuid[]
);

-- STUDENT PROFILES
INSERT INTO student_profiles (
  user_id,
  linked_parent_id,
  government_id_type,
  government_id_photo,
  identity_verification_status
) VALUES 
(
  '00000000-0000-0000-0000-000000000007',
  '00000000-0000-0000-0000-000000000004',
  'philsys',
  'https://example.com/ids/pedro-philsys.jpg',
  'verified'
),
(
  '00000000-0000-0000-0000-000000000008',
  '00000000-0000-0000-0000-000000000005',
  'drivers_license',
  'https://example.com/ids/maria-license.jpg',
  'verified'
),
(
  '00000000-0000-0000-0000-000000000009',
  NULL,
  NULL,
  NULL,
  'pending'
);

-- ============================================
-- STEP 4: CREATE SAMPLE PARENT INVITATION
-- ============================================
-- Sample pending invitation for Carlo (student 3) to invite his parent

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
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000009',
  'carlo.mendoza@email.com',
  'Carlo Mendoza',
  'parent.mendoza@email.com',
  gen_random_uuid(),
  'pending',
  NOW(),
  NOW() + INTERVAL '7 days'
);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these queries to verify the data was inserted correctly:

-- Check all users
-- SELECT id, email, first_name, last_name, role, is_verified FROM users ORDER BY role, email;

-- Check parent-student links
-- SELECT 
--   p.email as parent_email,
--   p.first_name || ' ' || p.last_name as parent_name,
--   s.email as student_email,
--   s.first_name || ' ' || s.last_name as student_name
-- FROM users p
-- JOIN users s ON s.linked_parent_id = p.id
-- WHERE p.role = 'parent' AND s.role = 'student';

-- Check landlords
-- SELECT email, first_name, last_name, is_verified, identity_verification_status 
-- FROM users WHERE role = 'landlord';

-- Check pending invitations
-- SELECT student_name, student_email, parent_email, status, expires_at 
-- FROM parent_invitations WHERE status = 'pending';

-- ============================================
-- SUMMARY OF ACCOUNTS
-- ============================================
/*
ADMIN:
- admin@sharedspace.ph / Admin123!@# (Verified)

LANDLORDS:
- maria.santos@email.com / Landlord123! (Verified, has documents)
- jose.reyes@email.com / Landlord123! (Unverified, pending documents)

PARENTS:
- juan.delacruz@email.com / Parent123! (Linked to Pedro)
- rosa.garcia@email.com / Parent123! (Linked to Maria)

STUDENTS:
- pedro.delacruz@email.com / Student123! (Linked to Juan, Verified with PhilSys ID)
- maria.garcia@email.com / Student123! (Linked to Rosa, Verified with Driver's License)
- carlo.mendoza@email.com / Student123! (No parent link, Unverified, has pending invitation)

PARENT INVITATIONS:
- Carlo invited parent.mendoza@email.com (Pending)
*/
