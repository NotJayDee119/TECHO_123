# Document Verification Feature

## Overview
The Document Verification system allows admins to review and approve/reject documents submitted by students and landlords during registration. Once approved, user accounts are marked as "Verified" throughout the platform.

## Features

### 1. Admin Dashboard Enhancements
- **All Users Table**: View all registered users with their roles and verification status
- **Search & Filter**: Search users by name/email and filter by role or verification status
- **Quick Actions**: Direct access to document verification and flagged reviews
- **Statistics**: Real-time counts of users by role and pending verifications

### 2. Document Verification Page (`/dashboard/admin/documents`)
- View all pending document submissions
- Preview uploaded documents (ID photos, business permits, property documents)
- Approve or reject documents with notes
- Separate views for student and landlord documents

### 3. User Registration Updates

#### Students
- Can optionally upload government ID during registration
- Supported ID types: PhilSys, Driver's License, Passport
- Account marked as "Unverified" until admin approval
- Can verify later from profile settings

#### Landlords
- Can optionally upload business permit and property documents
- Supported property documents: Land Title, Lease Contract, Barangay Clearance, Tax Declaration
- Unverified landlords limited to posting 1 room
- Verified landlords can post unlimited rooms

## Database Schema

### New Tables

#### `document_verifications`
Tracks all document submissions and their verification status.

```sql
CREATE TABLE document_verifications (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  user_role TEXT CHECK (user_role IN ('student', 'landlord')),
  document_type TEXT,
  document_url TEXT,
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_id UUID REFERENCES users(id),
  admin_notes TEXT,
  submitted_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
);
```

### Updated Tables

#### `student_profiles`
Added verification tracking fields:
- `verification_status` - pending/verified/rejected
- `verification_notes` - Admin notes for rejection
- `verified_by` - Admin who verified
- `verified_at` - Timestamp of verification
- `documents_submitted_at` - When documents were uploaded

#### `landlord_profiles`
Added same verification tracking fields as student_profiles

## Workflow

### Student Verification Flow
1. Student registers and optionally uploads government ID
2. Admin views pending documents at `/dashboard/admin/documents`
3. Admin clicks "View" to preview the ID document
4. Admin clicks "Approve" or "Reject"
   - **Approve**: User's `is_verified` flag set to `true`, account shows "Verified" badge
   - **Reject**: Admin provides reason, user notified to re-upload
5. Verified students can submit reviews and access all features

### Landlord Verification Flow
1. Landlord registers and optionally uploads business permit + property documents
2. Admin views pending documents at `/dashboard/admin/documents`
3. Admin reviews all submitted documents
4. Admin clicks "Approve" or "Reject"
   - **Approve**: Landlord can post unlimited rooms, gains "Verified Host" badge
   - **Reject**: Admin provides reason, landlord remains limited to 1 room
5. Verified landlords gain higher trust from tenants

## Admin Dashboard Routes

- `/dashboard/admin` - Main admin dashboard with user overview
- `/dashboard/admin/documents` - Document verification page

## UI Components

### Admin Dashboard
- **Stats Cards**: Total users, students, landlords, parents, pending docs, flagged reviews
- **Quick Actions**: 3 action cards for common admin tasks
- **All Users Table**: Searchable, filterable table of all users
  - Columns: User (avatar + name), Email, Role, Status, Joined Date
  - Filters: Role (all/student/landlord/parent/admin), Status (all/verified/unverified)
  - Search: By name or email

### Document Verification Page
- **Pending Verifications List**: Shows all users with unverified documents
- **Document Preview Modal**: Full-screen image viewer for documents
- **Rejection Modal**: Form to provide rejection reason
- **User Cards**: Display user info, role badge, documents list, and action buttons

## Security & Permissions

### Row Level Security (RLS)
- Only admins can view all document verifications
- Users can only view their own document submissions
- Document approval/rejection restricted to admin role

### Access Control
- Document verification pages require `role = 'admin'`
- Protected routes redirect non-admins to login

## Future Enhancements

1. **Email Notifications**: Notify users when documents are approved/rejected
2. **Document History**: Track all document submissions and reviews
3. **Bulk Actions**: Approve/reject multiple documents at once
4. **Document Expiry**: Track document expiration dates (e.g., business permits)
5. **Re-verification**: Periodic re-verification for landlords
6. **Document Types**: Add more document types (DTI registration, Mayor's permit, etc.)
7. **OCR Integration**: Auto-extract information from uploaded documents
8. **Fraud Detection**: Flag suspicious or duplicate documents

## Migration Instructions

1. Run the migration SQL:
   ```bash
   # In Supabase SQL Editor
   # Execute: frontend/sql/document-verification-migration.sql
   ```

2. The migration will:
   - Add verification fields to `student_profiles` and `landlord_profiles`
   - Create `document_verifications` table
   - Set up RLS policies
   - Create triggers for automatic verification status updates

3. Existing users will have `verification_status = 'pending'` by default

## Testing Checklist

- [ ] Admin can view all users in dashboard
- [ ] Search and filters work correctly
- [ ] Admin can access document verification page
- [ ] Document preview modal displays images correctly
- [ ] Approve action marks user as verified
- [ ] Reject action requires reason and updates user status
- [ ] Verified badge shows on user profiles
- [ ] Landlord room limit enforced based on verification status
- [ ] Non-admin users cannot access admin routes
- [ ] RLS policies prevent unauthorized access

## API Endpoints (Future)

When implementing with Supabase:

```typescript
// Approve document
POST /api/admin/documents/approve
Body: { userId, userRole }

// Reject document
POST /api/admin/documents/reject
Body: { userId, userRole, reason }

// Get pending verifications
GET /api/admin/documents/pending

// Get user verification status
GET /api/users/:userId/verification
```

## Notes

- Document URLs are stored in Supabase Storage
- Images are served via Supabase CDN
- Maximum file size: 10MB per document
- Supported formats: PNG, JPG, PDF
- Documents are encrypted at rest
- Access logs maintained for compliance
