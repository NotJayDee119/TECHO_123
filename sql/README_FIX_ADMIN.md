# 🚨 URGENT FIX: Admin Login & Dashboard

## Quick Fix (Do This Now!)

### Step 1: Open Supabase
Go to: https://bxvxtaseugsbhzwgceqi.supabase.co

### Step 2: Open SQL Editor
Click on **SQL Editor** in the left sidebar

### Step 3: Copy & Run This SQL

```sql
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view profiles" ON public.users;

CREATE POLICY "Users can view own profile"
    ON public.users FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Admins can view all users"
    ON public.users FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

GRANT SELECT ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;
```

### Step 4: Test
1. Go to: http://localhost:5174/login
2. Login with admin credentials
3. Go to: http://localhost:5174/dashboard/admin
4. You should see ALL users now!

---

## What This Fixes

✅ **Admin can login** - First policy allows users to see their own profile  
✅ **Admin sees all users** - Second policy allows admins to see everyone  
✅ **Dashboard shows students** - Separate section for all students  
✅ **Dashboard shows landlords** - Separate section for all landlords  

---

## Files Available

- **`APPLY_THIS_FIX_NOW.sql`** - Copy this file's content to Supabase
- **`fix-admin-rls-policy.sql`** - Same fix with detailed comments
- **`QUICK_FIX_ADMIN_DASHBOARD.md`** - Quick reference guide
- **`../docs/TROUBLESHOOTING_ADMIN_LOGIN.md`** - If you still have issues

---

## Need Help?

See: `frontend/docs/TROUBLESHOOTING_ADMIN_LOGIN.md`
