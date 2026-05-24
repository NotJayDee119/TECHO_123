# Quick Fix for "Failed to create account" Error

## Problem
✗ Getting "Failed to create account" when registering as landlord
✓ Account IS created in Supabase Auth
✗ But registration shows error on website

## Solution (5 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to your Supabase Dashboard
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**

### Step 2: Run These 4 Scripts

Copy and paste each script, then click **Run**:

#### Script 1: Create landlord_profiles table
```sql
-- Copy entire content from: create-landlord-profiles-table.sql
-- Then click RUN
```

#### Script 2: Create student_profiles table
```sql
-- Copy entire content from: create-student-profiles-table.sql
-- Then click RUN
```

#### Script 3: Create parent_profiles table
```sql
-- Copy entire content from: create-parent-profiles-table.sql
-- Then click RUN
```

#### Script 4: Create storage buckets
```sql
-- Copy entire content from: create-storage-buckets.sql
-- Then click RUN
```

### Step 3: Test Registration
1. Go to `http://localhost:5174/host/access`
2. Click "Signup"
3. Fill the form
4. Click "Create landlord account"
5. ✅ Should see email verification popup
6. ✅ No error message

## Done! 🎉

Your landlord registration should now work perfectly.

---

## What These Scripts Do

1. **landlord_profiles** - Stores landlord verification documents
2. **student_profiles** - Stores student ID verification
3. **parent_profiles** - Stores parent-student links
4. **storage buckets** - Stores uploaded files (permits, IDs, photos)

---

## Still Getting Errors?

Check browser console (F12) and look for the specific error message. Common issues:

- **"users table doesn't exist"** → Run the main migration first
- **"permission denied"** → Check RLS policies
- **"bucket not found"** → Re-run storage buckets script

---

## Files Location
All SQL files are in: `frontend/sql/`

- `create-landlord-profiles-table.sql`
- `create-student-profiles-table.sql`
- `create-parent-profiles-table.sql`
- `create-storage-buckets.sql`
- `SETUP_INSTRUCTIONS.md` (detailed guide)
