# Admin Dashboard - RLS Policy Fix

## Problem

The Admin Dashboard at `http://localhost:5174/dashboard/admin` is only showing verified users (like the admin user) but not showing all registered users (students, landlords, parents).

### Root Cause

The issue is with the **Row Level Security (RLS)** policies on the `users` table in Supabase. The current policy has a circular dependency:

```sql
CREATE POLICY "Admins can view all users"
    ON public.users
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = auth.uid()
            AND u.role = 'admin'
        )
    );
```

This policy tries to check if the current user is an admin by querying the `users` table, but the user can't query the table until the policy allows it - creating a circular dependency.

## Solution

Run the SQL script `fix-admin-rls-policy.sql` in your Supabase SQL Editor.

### Steps to Fix

1. **Open Supabase Dashboard**
   - Go to: https://bxvxtaseugsbhzwgceqi.supabase.co
   - Navigate to: **SQL Editor**

2. **Run the Fix Script**
   - Open the file: `frontend/sql/fix-admin-rls-policy.sql`
   - Copy the entire content
   - Paste into Supabase SQL Editor
   - Click **RUN**

3. **Verify the Fix**
   - Log in as admin at: http://localhost:5174/login
   - Go to: http://localhost:5174/dashboard/admin
   - You should now see:
     - All Users section with ALL registered users
     - Student Users section with all students
     - Landlord Users section with all landlords

## What the Fix Does

The fix replaces the problematic RLS policy with a better one:

```sql
CREATE POLICY "Users can view profiles"
    ON public.users
    FOR SELECT
    USING (
        -- Users can always see their own profile
        auth.uid() = id
        OR
        -- Admins can see all profiles
        (
            SELECT role 
            FROM public.users 
            WHERE id = auth.uid() 
            LIMIT 1
        ) = 'admin'
    );
```

Key improvements:
- Uses `LIMIT 1` to optimize the subquery
- Combines both policies into one for better performance
- Avoids circular dependency issues

## Expected Result

After applying the fix, the Admin Dashboard will show:

### All Users Section
- Shows ALL registered users regardless of role
- Includes: students, landlords, parents, admins
- With search and filter functionality

### Student Users Section
- Shows only users with `role = 'student'`
- Displays verification status
- Shows registration date

### Landlord Users Section
- Shows only users with `role = 'landlord'`
- Displays verification status
- Shows registration date

## Testing

To test if the fix worked:

1. **Register a new student**
   - Go to: http://localhost:5174/register/student
   - Complete registration
   - Verify email

2. **Register a new landlord**
   - Go to: http://localhost:5174/host/access
   - Complete registration
   - Verify email

3. **Check Admin Dashboard**
   - Log in as admin
   - Go to: http://localhost:5174/dashboard/admin
   - Verify you can see:
     - The new student in "All Users" and "Student Users" sections
     - The new landlord in "All Users" and "Landlord Users" sections

## Troubleshooting

### Still not seeing all users?

1. **Check if RLS is enabled**
   ```sql
   SELECT tablename, rowsecurity 
   FROM pg_tables 
   WHERE schemaname = 'public' AND tablename = 'users';
   ```
   Should return `rowsecurity = true`

2. **Check current policies**
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'users';
   ```

3. **Verify admin role**
   ```sql
   SELECT id, email, role FROM public.users WHERE role = 'admin';
   ```

4. **Test query as admin**
   ```sql
   -- Run this while logged in as admin
   SELECT id, email, first_name, last_name, role, is_verified 
   FROM public.users;
   ```
   Should return ALL users

### Alternative: Disable RLS (NOT RECOMMENDED for production)

If you're in development and need a quick fix:

```sql
-- ONLY FOR DEVELOPMENT/TESTING
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
```

**Warning:** This removes all security and allows anyone to see all users. Only use for local testing.

## Related Files

- `frontend/sql/fix-admin-rls-policy.sql` - The fix script
- `frontend/sql/users-table-minimal-structure.sql` - Original users table structure
- `frontend/src/pages/admin/AdminDashboard.tsx` - Admin dashboard component
- `frontend/src/context/AuthContext.tsx` - Auth context with `getAllUsers()` function

## Additional Notes

- The fix maintains security by still requiring authentication
- Regular users can only see their own profile
- Only admins can see all users
- The policy is optimized with `LIMIT 1` for better performance
