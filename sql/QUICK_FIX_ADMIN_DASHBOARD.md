# 🚀 Quick Fix: Admin Dashboard Not Showing All Users

## Problem
Admin dashboard only shows 1 user (the admin) instead of all registered users.

## Solution
Run this SQL script in Supabase SQL Editor:

```sql
-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;

-- Create combined policy
CREATE POLICY "Users can view profiles"
    ON public.users
    FOR SELECT
    USING (
        auth.uid() = id
        OR
        (SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1) = 'admin'
    );

-- Grant permissions
GRANT SELECT ON public.users TO authenticated;
```

## Steps

1. Open Supabase Dashboard: https://bxvxtaseugsbhzwgceqi.supabase.co
2. Go to **SQL Editor**
3. Copy and paste the SQL above
4. Click **RUN**
5. Refresh your admin dashboard: http://localhost:5174/dashboard/admin

## Result
You should now see:
- ✅ All Users section with ALL registered users
- ✅ Student Users section with all students  
- ✅ Landlord Users section with all landlords

## Full Documentation
See `frontend/docs/ADMIN_RLS_FIX.md` for detailed explanation.
