# Parent Invitation System Setup Guide

This guide will help you set up the parent invitation system using Supabase.

## 🎯 Overview

The parent invitation system allows students to invite their parents during registration:
1. **Student registers** and optionally enters parent's email
2. **System sends invitation link** to parent's email
3. **Parent clicks link** and creates their own account with password
4. **Accounts are automatically linked** upon parent registration

## 📋 Prerequisites

- Supabase project created
- Node.js and npm installed
- Supabase CLI installed (optional, for Edge Functions)

## 🔧 Setup Steps

### Step 1: Configure Supabase Database

1. Go to your Supabase Dashboard: https://bxvxtaseugsbhzwgceqi.supabase.co
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `supabase-migration.sql`
4. Click **Run** to execute the migration

This will create:
- `parent_invitations` table
- `users` table
- Necessary indexes
- Row Level Security (RLS) policies
- Helper functions

### Step 2: Configure Email Service (Choose One)

#### Option A: Resend (Recommended - Easiest)

1. Sign up at https://resend.com (free tier: 100 emails/day)
2. Get your API key
3. Add domain or use their test domain
4. In Supabase Dashboard → **Edge Functions** → **Secrets**:
   ```
   RESEND_API_KEY=re_your_api_key_here
   ```

#### Option B: SendGrid

1. Sign up at https://sendgrid.com
2. Get your API key
3. Verify your sender email
4. In Supabase Dashboard → **Edge Functions** → **Secrets**:
   ```
   SENDGRID_API_KEY=SG.your_api_key_here
   ```

#### Option C: No Email Service (Development Only)

The system will work without email service, but invitations won't be sent. You can manually share invitation links for testing.

### Step 3: Deploy Supabase Edge Function

#### Using Supabase CLI:

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref bxvxtaseugsbhzwgceqi

# Create the function directory
mkdir -p supabase/functions/send-parent-invitation

# Copy the edge function code
cp supabase-edge-function.ts supabase/functions/send-parent-invitation/index.ts

# Deploy the function
supabase functions deploy send-parent-invitation
```

#### Manual Deployment:

1. Go to Supabase Dashboard → **Edge Functions**
2. Click **Create Function**
3. Name it: `send-parent-invitation`
4. Copy contents from `supabase-edge-function.ts`
5. Click **Deploy**

### Step 4: Configure Environment Variables

The Supabase credentials are already configured in `frontend/src/lib/supabase.ts`:

```typescript
const supabaseUrl = 'https://bxvxtaseugsbhzwgceqi.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

### Step 5: Test the System

1. **Start your development server:**
   ```bash
   cd frontend
   npm run dev
   ```

2. **Test student registration:**
   - Go to `/register/student`
   - Fill in student details
   - Enter a parent email (optional)
   - Complete registration

3. **Check invitation:**
   - Check parent's email inbox
   - Click the invitation link
   - Should redirect to `/parent/accept-invitation?token=...`

4. **Complete parent registration:**
   - Fill in parent details
   - Create password
   - Submit form
   - Parent account is created and linked to student

## 🔍 Verification

### Check Database:

```sql
-- View all invitations
SELECT * FROM parent_invitations;

-- View all users
SELECT * FROM users;

-- Check linked accounts
SELECT 
  s.email as student_email,
  s.first_name || ' ' || s.last_name as student_name,
  p.email as parent_email,
  p.first_name || ' ' || p.last_name as parent_name
FROM users s
LEFT JOIN users p ON s.linked_parent_id = p.id
WHERE s.role = 'student';
```

### Test Invitation Link:

The invitation link format is:
```
http://localhost:5173/parent/accept-invitation?token=<uuid>
```

## 🎨 Customization

### Email Template

Edit the HTML in `supabase-edge-function.ts` to customize:
- Colors and branding
- Logo
- Content
- Call-to-action button

### Invitation Expiry

Default: 7 days. Change in `frontend/src/lib/supabase.ts`:

```typescript
const expiresAt = new Date();
expiresAt.setDate(expiresAt.getDate() + 7); // Change 7 to desired days
```

### Email Sender

Update in `supabase-edge-function.ts`:

```typescript
from: 'SharedSpace <noreply@yourdomain.com>', // Change to your domain
```

## 🔒 Security Features

✅ **Row Level Security (RLS)** - Database access controlled by policies
✅ **Token-based invitations** - Unique UUID tokens
✅ **Expiration handling** - Invitations expire after 7 days
✅ **Email verification** - Only invited email can register
✅ **Password requirements** - Minimum 8 characters
✅ **Automatic linking** - Parent-student accounts linked on creation

## 🐛 Troubleshooting

### Invitation not received:

1. Check spam/junk folder
2. Verify email service is configured
3. Check Supabase Edge Function logs
4. Verify RESEND_API_KEY or SENDGRID_API_KEY is set

### "Invalid invitation" error:

1. Check if invitation has expired (7 days)
2. Verify token in URL is correct
3. Check `parent_invitations` table status

### Database errors:

1. Verify migration ran successfully
2. Check RLS policies are enabled
3. Verify Supabase credentials are correct

### Edge Function not working:

1. Check function is deployed
2. Verify secrets are set
3. Check function logs in Supabase Dashboard

## 📚 API Reference

### `sendParentInvitation()`

```typescript
sendParentInvitation(
  studentId: string,
  studentEmail: string,
  studentName: string,
  parentEmail: string
): Promise<{ success: boolean; error?: string; invitationId?: string }>
```

### `verifyInvitationToken()`

```typescript
verifyInvitationToken(
  token: string
): Promise<{ valid: boolean; invitation?: ParentInvitation; error?: string }>
```

### `acceptInvitation()`

```typescript
acceptInvitation(
  token: string,
  parentData: {
    firstName: string;
    lastName: string;
    phone: string;
    password: string;
  }
): Promise<{ success: boolean; error?: string; parentId?: string }>
```

## 🚀 Production Checklist

- [ ] Database migration executed
- [ ] Email service configured and tested
- [ ] Edge Function deployed
- [ ] Environment variables set
- [ ] Custom domain configured for emails
- [ ] Email templates customized with branding
- [ ] RLS policies reviewed
- [ ] Invitation expiry time configured
- [ ] Error handling tested
- [ ] Email deliverability tested

## 📞 Support

For issues or questions:
1. Check Supabase Dashboard logs
2. Review this documentation
3. Check Supabase documentation: https://supabase.com/docs

## 🎉 Success!

Once setup is complete, your parent invitation system is ready to use!

Students can now invite their parents during registration, and parents will receive a personalized invitation link to create their account.
