# Quick Fix for "User profile not found" Error

## The Problem
You have a user in Supabase Auth (ID: `488909cd-ba5d-44e0-98b6-af66c9dcf007`) but no profile in the `users` table.

## ✅ RECOMMENDED SOLUTION: Delete and Re-register

This is the cleanest and fastest solution:

### Step 1: Delete the Auth User
1. Go to Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Go to **Authentication** > **Users**
4. Find the user with email that matches your test account
5. Click the three dots (...) next to the user
6. Click **Delete user**
7. Confirm deletion

### Step 2: Make Sure Migration Was Run
1. Go to **Database** > **Tables**
2. Check if these tables exist:
   - `users`
   - `student_profiles`
   - `landlord_profiles`
   - `parent_profiles`
   - `parent_invitations`

**If tables DON'T exist:**
1. Go to **SQL Editor**
2. Click **New Query**
3. Copy ALL contents of `frontend/supabase-migration.sql`
4. Paste and click **Run**

### Step 3: Register Again
1. Go to your app (http://localhost:5173)
2. Click **Register** or **Become a Host**
3. Fill in the form with your details
4. Click **Create Account**
5. You should see "Check Your Email!" popup

### Step 4: Verify It Worked
1. Go to Supabase Dashboard
2. Go to **Database** > **Tables** > **users**
3. Click **View data**
4. You should see your new user profile

### Step 5: Handle Email Verification

**Option A - Skip Email Verification (for development):**
1. Go to **Authentication** > **Settings**
2. Find **Enable email confirmations**
3. Toggle it **OFF**
4. Now you can login immediately without verifying email

**Option B - Verify Email:**
1. Check your email inbox (and spam folder)
2. Click the verification link
3. Return to app and login

---

## 🔧 ALTERNATIVE: Manually Create Profile (Advanced)

If you want to keep the existing Auth user:

### Step 1: Get User Details
1. Go to **Authentication** > **Users**
2. Click on the user
3. Note down:
   - User ID: `488909cd-ba5d-44e0-98b6-af66c9dcf007`
   - Email address
   - When they registered

### Step 2: Run Fix Script
1. Go to **SQL Editor**
2. Copy the script below
3. **REPLACE** the placeholder values with actual data
4. Run the script

```sql
-- Create user profile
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
  '488909cd-ba5d-44e0-98b6-af66c9dcf007',
  'your-email@example.com', -- CHANGE THIS
  'John', -- CHANGE THIS
  'Doe', -- CHANGE THIS
  '+639171234567', -- CHANGE THIS
  'student', -- CHANGE THIS: 'student', 'parent', 'landlord', or 'admin'
  false,
  NOW()
);

-- Create student profile (if role is 'student')
INSERT INTO student_profiles (
  user_id,
  linked_parent_id,
  identity_verification_status
) VALUES (
  '488909cd-ba5d-44e0-98b6-af66c9dcf007',
  NULL,
  'pending'
);

-- OR create landlord profile (if role is 'landlord')
-- INSERT INTO landlord_profiles (
--   user_id,
--   boarding_house_ids,
--   identity_verification_status
-- ) VALUES (
--   '488909cd-ba5d-44e0-98b6-af66c9dcf007',
--   ARRAY[]::uuid[],
--   'pending'
-- );

-- OR create parent profile (if role is 'parent')
-- INSERT INTO parent_profiles (
--   user_id,
--   linked_student_ids
-- ) VALUES (
--   '488909cd-ba5d-44e0-98b6-af66c9dcf007',
--   ARRAY[]::uuid[]
-- );
```

### Step 3: Verify Email (if needed)
If email confirmation is enabled, manually verify:

```sql
-- Run in SQL Editor
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE id = '488909cd-ba5d-44e0-98b6-af66c9dcf007';
```

### Step 4: Test Login
1. Go to your app
2. Try to login
3. Should work now!

---

## 🎯 Prevention: Ensure Future Registrations Work

To prevent this issue for new users:

### 1. Verify Migration Script Was Run
```sql
-- Run in SQL Editor to check tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'student_profiles', 'landlord_profiles', 'parent_profiles');

-- Should return 4 rows
```

### 2. Check Registration Code
The registration functions in `AuthContext.tsx` should:
1. Create Auth user with `supabase.auth.signUp()`
2. Create profile in `users` table
3. Create role-specific profile

If registration fails, check:
- Browser console for errors
- Supabase logs: **Logs** > **Postgres Logs**
- RLS policies aren't blocking inserts

### 3. Test Registration Flow
1. Register a new test user
2. Check **Authentication** > **Users** (should see Auth user)
3. Check **Database** > **users** (should see profile)
4. If profile is missing, there's an issue with registration code

---

## 📋 Checklist

Before testing:
- [ ] Migration script was run successfully
- [ ] Tables exist in Database > Tables
- [ ] Old test users were deleted
- [ ] Email confirmation is configured (ON or OFF)
- [ ] Browser cache is cleared (or use incognito)

After registration:
- [ ] User appears in Authentication > Users
- [ ] Profile appears in Database > users table
- [ ] Role-specific profile created
- [ ] Can login successfully

---

## 🆘 Still Not Working?

### Check These:

1. **Tables exist?**
   - Go to Database > Tables
   - Should see: users, student_profiles, landlord_profiles, parent_profiles

2. **RLS enabled?**
   ```sql
   -- Check RLS status
   SELECT tablename, rowsecurity 
   FROM pg_tables 
   WHERE schemaname = 'public' 
   AND tablename = 'users';
   ```

3. **Can insert manually?**
   ```sql
   -- Try manual insert
   INSERT INTO users (id, email, first_name, last_name, phone, role, is_verified, created_at)
   VALUES (
     gen_random_uuid(),
     'test@example.com',
     'Test',
     'User',
     '+639171234567',
     'student',
     false,
     NOW()
   );
   ```

4. **Check Supabase logs:**
   - Go to Logs > Postgres Logs
   - Look for INSERT errors
   - Check for permission denied errors

---

## Summary

**Fastest Solution:**
1. Delete Auth user in Authentication > Users
2. Make sure migration script was run
3. Register again
4. Disable email confirmation for development (optional)
5. Login and test

This should resolve the "User profile not found" error!
