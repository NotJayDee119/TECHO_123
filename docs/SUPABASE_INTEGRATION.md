# Supabase Authentication Integration

## Overview
The registration and authentication system has been successfully integrated with Supabase. All user registration, login, and profile management now use Supabase Auth and Database instead of localStorage mock data.

## What Changed

### 1. **AuthContext.tsx** - Complete Supabase Integration
- ✅ Replaced localStorage mock authentication with Supabase Auth
- ✅ All registration functions now use `supabase.auth.signUp()`
- ✅ Login uses `supabase.auth.signInWithPassword()`
- ✅ Logout uses `supabase.auth.signOut()`
- ✅ User profiles are stored in Supabase `users` table
- ✅ Role-specific profiles created in `student_profiles`, `landlord_profiles`, `parent_profiles` tables
- ✅ Session management handled automatically by Supabase
- ✅ Auth state changes are listened to and user profile is loaded automatically

### 2. **Registration Flow**

#### Student Registration (`registerStudent`)
1. Creates Supabase Auth user with email/password
2. Creates user profile in `users` table with role='student'
3. Creates student-specific profile in `student_profiles` table
4. Sets `is_verified=false` and `identity_verification_status='pending'` by default
5. If ID is uploaded during registration, calls `verifyStudentId` to mark as verified
6. If parent email is provided, sends invitation via `sendParentInvitation`
7. Auto-login after successful registration

#### Landlord Registration (`registerLandlord`)
1. Creates Supabase Auth user with email/password
2. Creates user profile in `users` table with role='landlord'
3. Creates landlord-specific profile in `landlord_profiles` table
4. Sets `is_verified=false` and `identity_verification_status='pending'`
5. Redirects to ID verification page
6. Auto-login after successful registration

#### Parent Registration (`registerParent`)
1. Creates Supabase Auth user with email/password
2. Creates user profile in `users` table with role='parent'
3. Creates parent-specific profile in `parent_profiles` table
4. Sets `is_verified=true` (parents are verified through invitation system)
5. Auto-login after successful registration

### 3. **Login Flow**
- Uses `supabase.auth.signInWithPassword(email, password)`
- On success, loads user profile from `users` table
- Loads role-specific data based on user role
- Session is managed automatically by Supabase

### 4. **Session Management**
- On app load, checks for existing Supabase session
- Listens for auth state changes (login, logout, token refresh)
- Automatically loads user profile when session is detected
- Clears user state when session ends

### 5. **ID Verification**

#### Student ID Verification (`verifyStudentId`)
- Updates `users` table: `is_verified=true`, `identity_verification_status='verified'`
- Updates `student_profiles` table with ID type and photo
- Updates local user state

#### Landlord ID Verification (`verifyLandlordId`)
- Updates `users` table: `is_verified=true`, `identity_verification_status='verified'`
- Updates `landlord_profiles` table with property documents
- Updates local user state

### 6. **Data Fetching Functions**
All data fetching functions now query Supabase:
- `getUser(userId)` - Fetches single user from database
- `getAllUsers()` - Fetches all users
- `getParents()` - Fetches all parent users
- `getStudents()` - Fetches all student users
- `getLandlords()` - Fetches all landlord users
- `updateUser(userId, updates)` - Updates user in database

## Database Schema Used

### `users` table
- `id` (UUID, primary key) - Supabase Auth user ID
- `email` (text)
- `first_name` (text)
- `last_name` (text)
- `phone` (text)
- `role` (text) - 'student', 'parent', 'landlord', 'admin'
- `is_verified` (boolean)
- `created_at` (timestamp)
- Role-specific fields (linked_parent_id, linked_student_ids, etc.)

### `student_profiles` table
- `user_id` (UUID, foreign key to users)
- `linked_parent_id` (UUID)
- `government_id_type` (text)
- `government_id_photo` (text)
- `identity_verification_status` (text)

### `landlord_profiles` table
- `user_id` (UUID, foreign key to users)
- `boarding_house_ids` (UUID[])
- `property_document_type` (text)
- `property_document_photo` (text)
- `business_permit_photo` (text)
- `address_proof_photo` (text)
- `identity_verification_status` (text)

### `parent_profiles` table
- `user_id` (UUID, foreign key to users)
- `linked_student_ids` (UUID[])

### `parent_invitations` table
- `id` (UUID)
- `student_id` (UUID)
- `student_email` (text)
- `student_name` (text)
- `parent_email` (text)
- `invitation_token` (UUID)
- `status` (text) - 'pending', 'accepted', 'expired'
- `created_at` (timestamp)
- `expires_at` (timestamp)

## Testing the Integration

### 1. Test Student Registration
```
1. Go to /register (Register button on login page)
2. Fill in student details
3. Optionally add parent email
4. Optionally upload ID
5. Click "Create Account"
6. Should redirect to /dashboard/student
7. Check Supabase Auth dashboard - user should be created
8. Check Supabase Database - user profile should exist in users table
```

### 2. Test Landlord Registration
```
1. Go to /register-landlord (Become a Host button)
2. Fill in landlord details
3. Click "Create Host Account"
4. Should redirect to /verify-host-id
5. Check Supabase Auth dashboard - user should be created
6. Check Supabase Database - user profile should exist
```

### 3. Test Login
```
1. Register a new user
2. Logout
3. Go to /login
4. Enter email and password
5. Click "Sign In"
6. Should redirect to appropriate dashboard
7. User session should persist on page refresh
```

### 4. Test Parent Invitation
```
1. Register as student with parent email
2. Check parent_invitations table - invitation should be created
3. Parent should receive email (if email function is set up)
4. Parent clicks link and creates account
5. Student and parent should be linked
```

## Environment Variables
Make sure these are set in your `.env` file:
```
VITE_SUPABASE_URL=https://bxvxtaseugsbhzwgceqi.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Next Steps

### Optional Enhancements
1. **Email Verification**: Enable email confirmation in Supabase Auth settings
2. **Password Reset**: Implement forgot password flow using `supabase.auth.resetPasswordForEmail()`
3. **Email Templates**: Customize Supabase Auth email templates
4. **Profile Photos**: Add file upload for profile pictures using Supabase Storage
5. **Social Auth**: Add Google/Facebook login options
6. **Two-Factor Auth**: Enable 2FA in Supabase Auth settings

### Security Recommendations
1. Enable Row Level Security (RLS) policies on all tables
2. Set up proper email verification flow
3. Add rate limiting for registration/login
4. Implement CAPTCHA for registration forms
5. Add password strength requirements
6. Enable audit logging

## Troubleshooting

### "Email already registered" error
- Check if user exists in Supabase Auth dashboard
- User might have registered but not completed profile creation
- Delete user from Auth dashboard and try again

### "Failed to create profile" error
- Check database permissions
- Verify migration script was run successfully
- Check Supabase logs for detailed error messages

### Session not persisting
- Check browser localStorage for Supabase session
- Verify Supabase URL and keys are correct
- Check browser console for errors

### Parent invitation not working
- Verify `parent_invitations` table exists
- Check if Edge Function for email is deployed
- For now, invitations are created but emails may not send (need Edge Function setup)

## Files Modified
- ✅ `frontend/src/context/AuthContext.tsx` - Complete rewrite with Supabase integration
- ✅ `frontend/src/lib/supabase.ts` - Supabase client and helper functions
- ✅ `frontend/src/pages/auth/RegisterStudent.tsx` - Uses Supabase functions
- ✅ `frontend/src/pages/auth/RegisterLandlord.tsx` - Uses Supabase functions
- ✅ `frontend/supabase-migration.sql` - Database schema

## Summary
✅ Registration is now fully connected to Supabase
✅ Login uses Supabase Auth
✅ User profiles are stored in Supabase Database
✅ Session management is handled automatically
✅ ID verification updates Supabase records
✅ Parent invitation system integrated with Supabase

The application is now using real authentication instead of mock localStorage data!
