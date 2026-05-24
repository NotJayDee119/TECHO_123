# 🔧 Troubleshooting: Admin Login & Dashboard Issues

## Issue 1: Admin Can't Login

### Symptoms
- Enter admin credentials at login page
- Page doesn't redirect to dashboard
- Stays on login page or shows error

### Root Cause
The RLS (Row Level Security) policy on the `users` table is preventing the admin from reading their own profile during login.

### Solution
Run this SQL in Supabase SQL Editor:

```sql
-- Ensure users can view their own profile (needed for login)
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;

CREATE POLICY "Users can view own profile"
    ON public.users
    FOR SELECT
    USING (auth.uid() = id);

GRANT SELECT ON public.users TO authenticated;
```

### Verification
1. Try logging in again
2. Check browser console (F12) for errors
3. If you see "User profile not found", the policy is still blocking

---

## Issue 2: Admin Dashboard Shows Only 1 User

### Symptoms
- Admin can login successfully
- Dashboard shows "All Users (1 users)"
- Only shows the admin user
- Student and Landlord sections show "0 registered"

### Root Cause
The RLS policy doesn't allow admins to view other users' profiles.

### Solution
Run this SQL in Supabase SQL Editor:

```sql
-- Allow admins to view ALL user profiles
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;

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

GRANT SELECT ON public.users TO authenticated;
```

### Verification
1. Refresh the admin dashboard
2. You should now see all registered users
3. Check the counts in the stats cards at the top

---

## Complete Fix (Both Issues)

If you're experiencing both issues, run this complete fix:

**File:** `frontend/sql/APPLY_THIS_FIX_NOW.sql`

Or copy this SQL:

```sql
-- Drop all existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view profiles" ON public.users;

-- Policy 1: Users can view their own profile (for login)
CREATE POLICY "Users can view own profile"
    ON public.users
    FOR SELECT
    USING (auth.uid() = id);

-- Policy 2: Admins can view all profiles (for dashboard)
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

-- Grant permissions
GRANT SELECT ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;
```

---

## Advanced Troubleshooting

### Check Current Policies

Run this to see what policies are currently active:

```sql
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename = 'users';
```

### Check RLS Status

```sql
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'users';
```

Should show `rowsecurity = true`

### Test Query as Admin

While logged in as admin, run:

```sql
SELECT 
    id, 
    email, 
    first_name, 
    last_name, 
    role, 
    is_verified,
    created_at
FROM public.users
ORDER BY created_at DESC;
```

This should return ALL users if the policies are correct.

### Check Admin User Exists

```sql
SELECT id, email, role, is_verified 
FROM public.users 
WHERE role = 'admin';
```

Should return at least one admin user.

---

## Nuclear Option: Temporarily Disable RLS

⚠️ **WARNING: Only for local development/testing!**

If you need to quickly test without RLS:

```sql
-- DISABLE RLS (NOT FOR PRODUCTION!)
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
```

To re-enable:

```sql
-- RE-ENABLE RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
```

---

## Common Errors

### Error: "User profile not found in database"

**Cause:** The user exists in `auth.users` but not in `public.users`

**Fix:**
```sql
-- Check if user exists in auth but not in public.users
SELECT email FROM auth.users 
WHERE id NOT IN (SELECT id FROM public.users);

-- If admin is missing, insert manually:
INSERT INTO public.users (id, email, first_name, last_name, phone, role, is_verified)
VALUES (
    'your-auth-user-id',
    'admin@sharedspace.ph',
    'Admin',
    'User',
    '+639171234567',
    'admin',
    true
);
```

### Error: "permission denied for table users"

**Cause:** Missing GRANT permissions

**Fix:**
```sql
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;
```

### Error: Infinite loading on login

**Cause:** RLS policy is blocking the profile load

**Fix:** Apply the complete fix above

---

## Testing Checklist

After applying the fix, verify:

- [ ] Admin can login successfully
- [ ] Admin dashboard loads without errors
- [ ] "All Users" section shows all registered users
- [ ] "Student Users" section shows all students
- [ ] "Landlord Users" section shows all landlords
- [ ] Stats cards show correct counts
- [ ] Search and filters work in "All Users" section
- [ ] Can logout and login again successfully

---

## Still Having Issues?

1. **Clear browser cache and cookies**
2. **Check browser console (F12) for errors**
3. **Verify Supabase connection** in `frontend/src/lib/supabase.ts`
4. **Check if email is verified** in Supabase Auth dashboard
5. **Try creating a new admin user** and test with that

---

## Related Files

- `frontend/sql/APPLY_THIS_FIX_NOW.sql` - Quick fix script
- `frontend/sql/fix-admin-rls-policy.sql` - Detailed fix with comments
- `frontend/src/context/AuthContext.tsx` - Login logic
- `frontend/src/pages/admin/AdminDashboard.tsx` - Dashboard component
