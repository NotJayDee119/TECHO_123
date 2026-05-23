# Login Issue Fix

## Problem
Login fails with "Invalid login credentials" for admin@sharedspace.ph

## Root Cause
The auth users don't exist in Supabase Auth yet, or their emails are not confirmed.

## Solution Options

### Option 1: Disable Email Confirmation (Quick Fix for Development)

1. Go to your Supabase Dashboard: https://bxvxtaseugsbhzwgceqi.supabase.co
2. Navigate to **Authentication** > **Settings**
3. Find **Email Confirmations** section
4. Toggle **Enable email confirmations** to **OFF**
5. Save changes
6. Now you can create users and login immediately without email verification

### Option 2: Create Auth Users Manually (Recommended for Testing)

Go to Supabase Dashboard > **Authentication** > **Users** > **Add User**

Create these users with EXACT UUIDs:

#### 1. ADMIN USER
- **User ID (UUID)**: `10000000-0000-0000-0000-000000000001`
- **Email**: `admin@sharedspace.ph`
- **Password**: `Admin123!@#`
- ✅ **Confirm email**: YES (check this box!)
- Click **Create User**

#### 2. LANDLORD 1 (Verified)
- **User ID (UUID)**: `20000000-0000-0000-0000-000000000001`
- **Email**: `maria.santos@email.com`
- **Password**: `Landlord123!`
- ✅ **Confirm email**: YES
- Click **Create User**

#### 3. PARENT 1
- **User ID (UUID)**: `30000000-0000-0000-0000-000000000001`
- **Email**: `juan.delacruz@email.com`
- **Password**: `Parent123!`
- ✅ **Confirm email**: YES
- Click **Create User**

#### 4. STUDENT 1
- **User ID (UUID)**: `40000000-0000-0000-0000-000000000001`
- **Email**: `pedro.delacruz@email.com`
- **Password**: `Student123!`
- ✅ **Confirm email**: YES
- Click **Create User**

### Option 3: Modify Code to Skip Email Verification (Development Only)

If you want to skip email verification in code temporarily:

1. Open `frontend/src/context/AuthContext.tsx`
2. Find the login function (around line 169)
3. Comment out the email verification check:

```typescript
// TEMPORARY: Comment out for development
/*
if (!data.user.email_confirmed_at) {
  await supabase.auth.signOut();
  setIsLoading(false);
  return { 
    success: false, 
    error: 'Please verify your email address. Check your inbox for the verification link.' 
  };
}
*/
```

⚠️ **WARNING**: Remember to uncomment this before production!

## Verification Steps

After applying one of the solutions:

1. Make sure you've run `supabase-seed-data-corrected.sql` in SQL Editor
2. Try logging in with:
   - Email: `admin@sharedspace.ph`
   - Password: `Admin123!@#`
3. If it still fails, check:
   - Browser console for errors
   - Supabase Dashboard > Authentication > Users (verify user exists)
   - Supabase Dashboard > Database > users table (verify profile exists)

## Test Accounts

After setup, you can login with:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sharedspace.ph | Admin123!@# |
| Landlord (Verified) | maria.santos@email.com | Landlord123! |
| Parent | juan.delacruz@email.com | Parent123! |
| Student (Verified) | pedro.delacruz@email.com | Student123! |

## Common Issues

### "Invalid login credentials"
- Auth user doesn't exist → Create in Authentication > Users
- Wrong password → Use exact passwords from above
- Email not confirmed → Check "Confirm email" when creating user

### "Please verify your email address"
- Email confirmation is enabled → Disable it or confirm emails
- User email not verified → Manually verify in Dashboard

### "Error loading user profile"
- User exists in Auth but not in users table → Run seed data SQL
- UUID mismatch → Use exact UUIDs when creating auth users

## Quick Command Checklist

- [ ] Run `supabase-migration.sql` in SQL Editor
- [ ] Run `supabase-seed-data-corrected.sql` in SQL Editor
- [ ] Disable email confirmations OR create auth users with confirmed emails
- [ ] Test login with admin@sharedspace.ph / Admin123!@#

## Need More Help?

Check these files:
- `SETUP_GUIDE.md` - Complete setup instructions
- `TROUBLESHOOTING.md` - Common issues and solutions
- `supabase-seed-data-corrected.sql` - See all test account details
