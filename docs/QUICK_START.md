# 🚀 Quick Start: Parent Invitation System

## What's New?

Students can now invite their parents during registration! Here's how it works:

### 📝 Student Registration Flow

1. Student goes to `/register/student`
2. Fills in their details (name, email, phone, password, ID)
3. **NEW:** Optionally enters parent's email address
4. Submits registration
5. If parent email provided → Invitation is sent automatically

### 📧 Parent Invitation Flow

1. Parent receives email with invitation link
2. Clicks link → Redirected to `/parent/accept-invitation?token=xxx`
3. Fills in their details (name, phone, password)
4. Email is pre-filled from invitation
5. Submits form → Parent account created and linked to student

### 🔗 Automatic Linking

- Parent and student accounts are automatically linked
- Student can see parent in their dashboard
- Parent can see student in their dashboard
- Both can view shared booking information

## 🎯 Quick Setup (5 Minutes)

### 1. Run Database Migration

```bash
# Go to Supabase SQL Editor
# https://bxvxtaseugsbhzwgceqi.supabase.co/project/bxvxtaseugsbhzwgceqi/sql

# Copy and paste contents from: supabase-migration.sql
# Click "Run"
```

### 2. Configure Email (Optional for Testing)

**For Development:** Skip this step. Invitations will be created but emails won't send.

**For Production:** Choose one:

#### Option A: Resend (Easiest)
```bash
# 1. Sign up: https://resend.com
# 2. Get API key
# 3. Add to Supabase Edge Functions → Secrets:
RESEND_API_KEY=re_your_key_here
```

#### Option B: SendGrid
```bash
# 1. Sign up: https://sendgrid.com
# 2. Get API key
# 3. Add to Supabase Edge Functions → Secrets:
SENDGRID_API_KEY=SG.your_key_here
```

### 3. Deploy Edge Function

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref bxvxtaseugsbhzwgceqi

# Create function directory
mkdir -p supabase/functions/send-parent-invitation

# Copy function code
cp supabase-edge-function.ts supabase/functions/send-parent-invitation/index.ts

# Deploy
supabase functions deploy send-parent-invitation
```

### 4. Test It!

```bash
# Start dev server
npm run dev

# Go to: http://localhost:5173/register/student
# Fill in student details
# Add parent email: test@example.com
# Submit

# Check database:
# Go to Supabase → Table Editor → parent_invitations
# Copy the invitation_token

# Test parent registration:
# Go to: http://localhost:5173/parent/accept-invitation?token=<paste-token>
# Complete parent registration
```

## 📁 New Files Added

```
frontend/
├── src/
│   ├── lib/
│   │   └── supabase.ts                    # Supabase client & invitation functions
│   └── pages/
│       └── auth/
│           ├── RegisterStudent.tsx         # Updated with parent email field
│           └── AcceptParentInvitation.tsx  # New parent invitation page
├── supabase-migration.sql                  # Database schema
├── supabase-edge-function.ts               # Email sending function
├── PARENT_INVITATION_SETUP.md              # Detailed setup guide
└── QUICK_START.md                          # This file
```

## 🎨 UI Changes

### RegisterStudent Page
- Added "Invite Your Parent (Optional)" section
- Blue highlighted box with parent email input
- Success message when invitation will be sent

### New AcceptParentInvitation Page
- Shows student name who sent invitation
- Pre-filled parent email (read-only)
- Password creation form
- Automatic account linking

## 🔍 Testing Without Email

You can test the full flow without email service:

1. Register student with parent email
2. Check `parent_invitations` table in Supabase
3. Copy the `invitation_token`
4. Manually visit: `/parent/accept-invitation?token=<token>`
5. Complete parent registration
6. Verify accounts are linked in `users` table

## 📊 Database Tables

### parent_invitations
```sql
id                  UUID
student_id          TEXT
student_email       TEXT
student_name        TEXT
parent_email        TEXT
invitation_token    TEXT (unique)
status              TEXT (pending/accepted/expired)
created_at          TIMESTAMP
expires_at          TIMESTAMP
```

### users
```sql
id                  UUID
email               TEXT
first_name          TEXT
last_name           TEXT
phone               TEXT
role                TEXT (student/parent/landlord/admin)
linked_student_ids  TEXT[]
linked_parent_id    UUID
is_verified         BOOLEAN
created_at          TIMESTAMP
updated_at          TIMESTAMP
```

## 🐛 Common Issues

### "Invalid invitation" error
- Check if token is correct
- Verify invitation hasn't expired (7 days)
- Check `status` in database is 'pending'

### Email not received
- Check spam folder
- Verify email service is configured
- Check Edge Function logs in Supabase
- For testing, use manual token method above

### Build errors
```bash
# Reinstall dependencies
npm install

# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

## ✅ Verification Checklist

- [ ] Database migration executed successfully
- [ ] Student registration works
- [ ] Parent email field appears in registration form
- [ ] Invitation is created in database
- [ ] Parent invitation page loads with token
- [ ] Parent can complete registration
- [ ] Accounts are linked in database
- [ ] Both users can login

## 🎉 You're Done!

The parent invitation system is now ready to use!

For detailed documentation, see: `PARENT_INVITATION_SETUP.md`
