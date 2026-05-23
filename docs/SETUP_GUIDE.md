# SharedSpace Setup Guide

## Prerequisites
- Supabase account created
- Project created in Supabase
- Supabase credentials (URL and Anon Key)

## Step-by-Step Setup

### 1. Configure Supabase Credentials
The credentials are already configured in `frontend/src/lib/supabase.ts`:
```typescript
const supabaseUrl = 'https://bxvxtaseugsbhzwgceqi.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

### 2. Run Database Migration (REQUIRED!)

⚠️ **IMPORTANT**: You MUST run the migration script before using the app!

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy the entire contents of `frontend/supabase-migration.sql`
5. Paste into the SQL Editor
6. Click **Run** or press `Ctrl+Enter`

This will create:
- ✅ `users` table
- ✅ `student_profiles` table
- ✅ `landlord_profiles` table
- ✅ `parent_profiles` table
- ✅ `parent_invitations` table
- ✅ All necessary functions and triggers
- ✅ Row Level Security (RLS) policies

### 3. Enable Email Confirmations

1. Go to **Authentication** > **Settings** in Supabase Dashboard
2. Find **Email Confirmations** section
3. Toggle **Enable email confirmations** to **ON**
4. Set **Site URL** to your app URL (e.g., `http://localhost:5173` for development)

### 4. Configure Email Templates (Optional)

1. Go to **Authentication** > **Email Templates**
2. Customize the "Confirm signup" template
3. You can use these variables:
   - `{{ .ConfirmationURL }}` - Verification link
   - `{{ .SiteURL }}` - Your site URL
   - `{{ .Email }}` - User's email

### 5. (Optional) Add Sample Data

If you want to test with sample accounts:

1. Go to **SQL Editor** in Supabase Dashboard
2. Open a new query
3. Copy contents of `frontend/supabase-seed-data-auto.sql`
4. Run the script
5. Then manually create Auth users in **Authentication** > **Users**

Sample accounts will include:
- 1 Admin
- 2 Landlords (1 verified, 1 unverified)
- 2 Parents
- 3 Students (2 linked to parents, 1 unlinked)

## Troubleshooting

### Error: "406 Not Acceptable" or "Cannot coerce the result to a single JSON object"

**Cause**: The `users` table doesn't exist or user profile wasn't created.

**Solution**:
1. ✅ Run the migration script (`supabase-migration.sql`)
2. ✅ Check if tables exist in **Database** > **Tables**
3. ✅ Try registering a new user
4. ✅ Check if user profile is created in `users` table

### Error: "Error loading user profile"

**Cause**: User exists in Auth but not in `users` table.

**Solution**:
1. Go to **Authentication** > **Users**
2. Delete the problematic user
3. Register again (this will create both Auth user and profile)

### Error: "Please verify your email address"

**Cause**: Email confirmation is enabled but user hasn't verified.

**Solution**:
1. Check email inbox (and spam folder)
2. Click verification link
3. Or click "Resend Verification Email" on login page

### Email Verification Not Working in Development

**Solution**:
1. Go to **Authentication** > **Settings**
2. Temporarily disable **Enable email confirmations**
3. Or check Supabase logs for email sending errors
4. Make sure email provider is configured

### User Can't Login After Registration

**Checklist**:
- ✅ Migration script was run
- ✅ `users` table exists
- ✅ User profile was created (check in Database > Tables > users)
- ✅ Email is verified (if email confirmation is enabled)
- ✅ Check browser console for errors

## Verification Checklist

Before testing the app, verify:

### Database Setup
- [ ] Migration script executed successfully
- [ ] `users` table exists
- [ ] `student_profiles` table exists
- [ ] `landlord_profiles` table exists
- [ ] `parent_profiles` table exists
- [ ] `parent_invitations` table exists

### Authentication Setup
- [ ] Email confirmations configured (ON or OFF based on preference)
- [ ] Site URL configured
- [ ] Email templates reviewed

### Test Registration
- [ ] Register a new student account
- [ ] Check if user appears in Authentication > Users
- [ ] Check if profile appears in Database > users table
- [ ] Verify email (if confirmations enabled)
- [ ] Try to login

## Development vs Production

### Development Mode
For easier development, you can:
1. Disable email confirmations
2. Use test email addresses
3. Manually verify users in Supabase Dashboard

### Production Mode
For production, ensure:
1. ✅ Email confirmations are ENABLED
2. ✅ Custom email templates configured
3. ✅ Site URL is set to production domain
4. ✅ RLS policies are enabled
5. ✅ API keys are secured (use environment variables)

## Quick Start Commands

### Install Dependencies
```bash
cd frontend
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

## Database Schema Overview

### `users` table
Main user table for all roles:
- `id` (UUID) - Primary key, matches Supabase Auth user ID
- `email` (text)
- `first_name` (text)
- `last_name` (text)
- `phone` (text)
- `role` (text) - 'student', 'parent', 'landlord', 'admin'
- `is_verified` (boolean)
- `created_at` (timestamp)

### Role-Specific Tables
- `student_profiles` - Student-specific data
- `landlord_profiles` - Landlord-specific data
- `parent_profiles` - Parent-specific data

### `parent_invitations` table
Manages parent invitation system:
- `student_id` - Who sent the invitation
- `parent_email` - Who was invited
- `invitation_token` - Unique token for verification
- `status` - 'pending', 'accepted', 'expired'

## Support

If you encounter issues:
1. Check browser console for errors
2. Check Supabase logs (Dashboard > Logs)
3. Verify migration script was run
4. Check RLS policies are not blocking queries
5. Review this setup guide

## Next Steps

After setup:
1. ✅ Test registration flow
2. ✅ Test email verification
3. ✅ Test login flow
4. ✅ Test dashboard access
5. ✅ Test parent invitation system
6. ✅ Customize email templates
7. ✅ Add your branding
8. ✅ Deploy to production

---

**Need Help?** Check the following files:
- `SUPABASE_INTEGRATION.md` - Integration details
- `EMAIL_VERIFICATION_FLOW.md` - Email verification process
- `DATABASE_SCHEMA.md` - Database structure
- `QUICK_START.md` - Quick start guide
