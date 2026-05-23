# Troubleshooting Guide

## Current Error: "406 Not Acceptable" / "Error loading user profile"

### What This Error Means
The application is trying to load a user profile from the `users` table, but:
1. The table doesn't exist, OR
2. The user profile wasn't created during registration

### Root Cause
The most common cause is that the **database migration script was not run**.

## Solution Steps

### Step 1: Check if Tables Exist

1. Go to Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Go to **Database** > **Tables**
4. Look for these tables:
   - `users`
   - `student_profiles`
   - `landlord_profiles`
   - `parent_profiles`
   - `parent_invitations`

**If tables are missing**: Proceed to Step 2
**If tables exist**: Proceed to Step 3

### Step 2: Run Migration Script

1. Go to **SQL Editor** in Supabase Dashboard
2. Click **New Query**
3. Open the file `frontend/supabase-migration.sql` in your code editor
4. Copy ALL the contents (it's a long file)
5. Paste into Supabase SQL Editor
6. Click **Run** button (or press Ctrl+Enter)
7. Wait for "Success. No rows returned" message
8. Go back to **Database** > **Tables** and verify tables now exist

### Step 3: Clear Existing Auth Users

If you tried to register before running the migration:

1. Go to **Authentication** > **Users**
2. Find any test users you created
3. Click the three dots (...) next to each user
4. Click **Delete user**
5. Confirm deletion

### Step 4: Test Registration Again

1. Go to your app (http://localhost:5173)
2. Click **Register** or **Become a Host**
3. Fill in the registration form
4. Click **Create Account**
5. You should see "Check Your Email!" popup

### Step 5: Verify Profile Was Created

1. Go to Supabase Dashboard
2. Go to **Authentication** > **Users**
3. You should see your new user
4. Go to **Database** > **Tables** > **users**
5. Click **View data**
6. You should see a row with your user's information

### Step 6: Verify Email (if enabled)

If email confirmations are enabled:
1. Check your email inbox
2. Look for verification email from Supabase
3. Click the verification link
4. Return to app and try to login

If you don't want email verification during development:
1. Go to **Authentication** > **Settings**
2. Find **Enable email confirmations**
3. Toggle it **OFF**
4. Delete test users and register again

## Common Issues and Solutions

### Issue 1: "Cannot coerce the result to a single JSON object"

**Cause**: User exists in Auth but not in `users` table

**Solution**:
```sql
-- Run this in SQL Editor to check if user profile exists
SELECT * FROM users WHERE id = 'YOUR_USER_ID_HERE';

-- If no results, the profile wasn't created
-- Delete the Auth user and register again
```

### Issue 2: Registration Succeeds but Login Fails

**Cause**: Profile creation failed during registration

**Solution**:
1. Check Supabase logs: **Logs** > **Postgres Logs**
2. Look for INSERT errors
3. Common causes:
   - RLS policies blocking insert
   - Missing columns
   - Data type mismatches

**Quick Fix**:
```sql
-- Temporarily disable RLS to test
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Try registration again
-- If it works, the issue is RLS policies

-- Re-enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
```

### Issue 3: "Please verify your email address"

**Cause**: Email confirmation is enabled

**Solutions**:

**Option A - Disable Email Confirmation (Development)**:
1. Go to **Authentication** > **Settings**
2. Toggle **Enable email confirmations** to **OFF**

**Option B - Manually Verify User**:
```sql
-- Run in SQL Editor
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email = 'your-email@example.com';
```

**Option C - Use Real Email**:
1. Use a real email address you can access
2. Check spam folder
3. Click verification link

### Issue 4: Tables Exist but Still Getting 406 Error

**Cause**: RLS policies are blocking the query

**Solution**:
```sql
-- Check RLS status
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename = 'users';

-- Temporarily disable RLS for testing
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Try login again
-- If it works, you need to fix RLS policies

-- Re-enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Add proper RLS policy
CREATE POLICY "Users can read own profile" ON users
  FOR SELECT USING (auth.uid() = id);
```

### Issue 5: Migration Script Fails

**Common Errors**:

**"relation already exists"**:
- Tables already exist
- Run the script with `DROP TABLE IF EXISTS` first
- Or skip to testing

**"permission denied"**:
- You don't have admin access
- Contact project owner
- Or create a new Supabase project

**"syntax error"**:
- Copy/paste issue
- Make sure you copied the ENTIRE file
- Check for missing semicolons

## Diagnostic Queries

Run these in SQL Editor to diagnose issues:

### Check if tables exist
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'student_profiles', 'landlord_profiles', 'parent_profiles');
```

### Check if user profile exists
```sql
-- Replace with your user ID from Authentication > Users
SELECT * FROM users WHERE id = 'YOUR_USER_ID_HERE';
```

### Check RLS policies
```sql
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'users';
```

### Count users
```sql
SELECT COUNT(*) as total_users FROM users;
SELECT role, COUNT(*) as count FROM users GROUP BY role;
```

## Still Having Issues?

### Check Browser Console
1. Open browser DevTools (F12)
2. Go to **Console** tab
3. Look for red error messages
4. Share the error message for help

### Check Supabase Logs
1. Go to **Logs** in Supabase Dashboard
2. Check **Postgres Logs** for database errors
3. Check **API Logs** for request errors

### Verify Environment
- Node.js version: 18+ recommended
- npm version: 9+ recommended
- Browser: Chrome, Firefox, or Edge (latest)

### Reset Everything
If all else fails:

1. **Delete all Auth users**:
   - Authentication > Users > Delete all test users

2. **Drop and recreate tables**:
   ```sql
   DROP TABLE IF EXISTS parent_invitations CASCADE;
   DROP TABLE IF EXISTS student_profiles CASCADE;
   DROP TABLE IF EXISTS landlord_profiles CASCADE;
   DROP TABLE IF EXISTS parent_profiles CASCADE;
   DROP TABLE IF EXISTS users CASCADE;
   ```

3. **Run migration script again**:
   - Copy entire `supabase-migration.sql`
   - Paste in SQL Editor
   - Run

4. **Clear browser data**:
   - Clear cookies and local storage
   - Or use incognito mode

5. **Test registration again**

## Quick Checklist

Before asking for help, verify:

- [ ] Migration script was run successfully
- [ ] Tables exist in Database > Tables
- [ ] RLS is configured (or temporarily disabled for testing)
- [ ] Email confirmation is configured correctly
- [ ] Supabase credentials are correct in `supabase.ts`
- [ ] No errors in browser console
- [ ] No errors in Supabase logs
- [ ] Using latest code from repository

## Contact Support

If you've tried everything:
1. Document the exact steps you took
2. Copy error messages from console
3. Take screenshots of Supabase Dashboard
4. Share your migration script status
5. Describe what you expected vs what happened
