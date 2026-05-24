# Database Setup Instructions

## Issue
Getting "Failed to create account" error when registering as a landlord, even though the account is created in Supabase Auth.

## Root Cause
Missing database tables and storage buckets:
1. `landlord_profiles` table doesn't exist
2. `student_profiles` table doesn't exist
3. `parent_profiles` table doesn't exist
4. `landlord-documents` storage bucket doesn't exist

## Solution
Run the following SQL scripts in your Supabase SQL Editor in this exact order:

---

## Step 1: Create Profile Tables

### 1.1 Create landlord_profiles table
Run: `create-landlord-profiles-table.sql`

This creates:
- ✅ `landlord_profiles` table
- ✅ Indexes for performance
- ✅ Row Level Security policies
- ✅ Triggers for updated_at

### 1.2 Create student_profiles table
Run: `create-student-profiles-table.sql`

This creates:
- ✅ `student_profiles` table
- ✅ Indexes for performance
- ✅ Row Level Security policies
- ✅ Triggers for updated_at

### 1.3 Create parent_profiles table
Run: `create-parent-profiles-table.sql`

This creates:
- ✅ `parent_profiles` table
- ✅ Indexes for performance
- ✅ Row Level Security policies
- ✅ Triggers for updated_at

---

## Step 2: Create Storage Buckets

### 2.1 Create all storage buckets
Run: `create-storage-buckets.sql`

This creates:
- ✅ `landlord-documents` bucket (for business permits & property docs)
- ✅ `student-documents` bucket (for government IDs)
- ✅ `review-photos` bucket (for review images)
- ✅ `property-photos` bucket (for boarding house photos)
- ✅ Storage policies for access control

---

## Step 3: Verify Setup

### 3.1 Check Tables
Run this query to verify tables exist:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('landlord_profiles', 'student_profiles', 'parent_profiles');
```

Expected result: 3 rows

### 3.2 Check Storage Buckets
Go to: **Storage** → **Buckets** in Supabase Dashboard

You should see:
- ✅ landlord-documents
- ✅ student-documents
- ✅ review-photos
- ✅ property-photos

---

## Step 4: Test Registration

### 4.1 Test Landlord Registration
1. Go to `http://localhost:5174/host/access`
2. Click "Signup" tab
3. Fill in all fields
4. Click "Create landlord account"
5. **Expected:** Email verification popup appears ✅
6. **Expected:** No "Failed to create account" error ✅

### 4.2 Check Database
After successful registration, verify in Supabase:

```sql
-- Check auth.users
SELECT id, email, created_at 
FROM auth.users 
ORDER BY created_at DESC 
LIMIT 1;

-- Check public.users
SELECT id, email, role, is_verified 
FROM public.users 
ORDER BY created_at DESC 
LIMIT 1;

-- Check landlord_profiles
SELECT user_id, identity_verification_status 
FROM public.landlord_profiles 
ORDER BY created_at DESC 
LIMIT 1;
```

All three queries should return the same user.

---

## Troubleshooting

### Error: "relation 'landlord_profiles' does not exist"
**Solution:** Run `create-landlord-profiles-table.sql`

### Error: "bucket 'landlord-documents' does not exist"
**Solution:** Run `create-storage-buckets.sql`

### Error: "Failed to create profile"
**Possible causes:**
1. Missing columns in `users` table
2. Foreign key constraint violation
3. RLS policy blocking insert

**Check users table structure:**
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND table_schema = 'public';
```

Required columns:
- id (uuid)
- email (text)
- first_name (text)
- last_name (text)
- phone (text)
- role (text)
- is_verified (boolean)
- identity_verification_status (text)
- business_permit_photo (text, nullable)
- property_document_photo (text, nullable)
- created_at (timestamp)

### Error: "Failed to upload business permit"
**Solution:** 
1. Check if `landlord-documents` bucket exists
2. Check storage policies are set up correctly
3. Verify file size is under 10MB
4. Verify file type is allowed (jpg, png, pdf)

---

## Quick Setup Script

Run all scripts at once:

```bash
# In Supabase SQL Editor, run in this order:
1. create-landlord-profiles-table.sql
2. create-student-profiles-table.sql
3. create-parent-profiles-table.sql
4. create-storage-buckets.sql
```

---

## After Setup

Once all tables and buckets are created:

1. ✅ Landlord registration will work
2. ✅ Student registration will work
3. ✅ Parent registration will work
4. ✅ Document uploads will work
5. ✅ Email verification flow will work

---

## Notes

- All tables have Row Level Security (RLS) enabled
- Storage buckets have appropriate access policies
- File size limits are set (10MB for documents, 5MB for photos)
- Only allowed file types can be uploaded
- Users can only access their own documents
- Admins can access all documents

---

## Support

If you still get errors after running all scripts:
1. Check browser console for detailed error messages
2. Check Supabase logs in Dashboard → Logs
3. Verify all scripts ran successfully without errors
4. Check that your Supabase project is on a paid plan (if using storage)

---

**Status:** Ready to run ✅  
**Estimated time:** 5 minutes  
**Difficulty:** Easy (just copy-paste SQL)
