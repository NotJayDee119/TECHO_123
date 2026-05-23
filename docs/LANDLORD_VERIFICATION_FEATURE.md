# Landlord Verification & Room Posting Limits

## Overview
This feature implements a verification system for landlords with room posting limits based on verification status.

## Key Features

### 1. Registration Requirements
When becoming a host (landlord), users must provide:
- **Business Permit** (required) - Valid and current business permit
- **Property Document** (required) - One of:
  - Land title
  - Lease contract
  - Tax declaration
  - Barangay clearance

### 2. Room Posting Limits

#### Unverified Landlords
- Can post **only 1 room**
- Must complete verification to post more rooms
- Verification status: `pending`

#### Verified Landlords
- Can post **unlimited rooms**
- Full access to all platform features
- Verification status: `verified`

### 3. Verification Process

1. **Registration**
   - Landlord signs up via "Become a Host" page
   - Uploads business permit and property document
   - Account created with `is_verified: false`

2. **Document Review**
   - Admin reviews submitted documents
   - Checks validity of business permit
   - Verifies property ownership/lease documents

3. **Verification Approval**
   - Admin updates `is_verified: true`
   - Landlord can now post unlimited rooms
   - Receives higher trust rating from tenants

## Database Changes

### Tables Updated
- `users` table: Added `business_permit_photo` field
- `landlord_profiles` table: Added `business_permit_photo` field

### New Database Functions

#### `check_landlord_room_limit()`
- Trigger function that runs before room insertion
- Checks landlord verification status
- Prevents unverified landlords from posting more than 1 room
- Raises exception with helpful error message

#### `get_landlord_room_info(landlord_user_id)`
Returns:
- `is_verified`: Boolean verification status
- `current_room_count`: Number of rooms currently posted
- `room_limit`: 1 for unverified, -1 (unlimited) for verified
- `can_post_more`: Boolean indicating if more rooms can be posted

## UI Changes

### HostAccess Page (`/become-host`)
- Added file upload fields for business permit and property document
- Updated onboarding steps to reflect new requirements
- Added document requirements information box
- Shows verification benefits

### RegisterLandlord Page (`/register/landlord`)
- Added file upload fields for business permit and property document
- Updated benefits list to show room posting limits
- Added document requirements information box

## Implementation Files

### Frontend Files Modified
1. `frontend/src/pages/common/HostAccess.tsx`
   - Added file upload inputs
   - Updated form validation
   - Added document requirement notices

2. `frontend/src/pages/auth/RegisterLandlord.tsx`
   - Added file upload inputs
   - Updated form validation
   - Added document requirement notices

3. `frontend/src/context/AuthContext.tsx`
   - Updated `RegisterLandlordData` interface
   - Modified `registerLandlord()` function to handle file uploads
   - Integrated Supabase Storage for document uploads

### Database Files
1. `frontend/landlord-room-limit.sql`
   - Room posting limit enforcement
   - Helper functions for checking limits

## Supabase Storage Setup

### Required Storage Bucket
Create a storage bucket named `landlord-documents` with:
- **Public access**: Yes (for document viewing by admins)
- **File size limit**: 10MB
- **Allowed file types**: images (jpg, png, pdf)

### Folder Structure
```
landlord-documents/
  └── {user_id}/
      ├── business-permit-{timestamp}.{ext}
      └── property-document-{timestamp}.{ext}
```

## Usage Examples

### Check if Landlord Can Post More Rooms
```sql
SELECT * FROM get_landlord_room_info('landlord-uuid-here');
```

### Verify a Landlord
```sql
UPDATE users 
SET is_verified = true, 
    identity_verification_status = 'verified'
WHERE id = 'landlord-uuid-here' AND role = 'landlord';

UPDATE landlord_profiles
SET identity_verification_status = 'verified'
WHERE user_id = 'landlord-uuid-here';
```

### Get All Unverified Landlords
```sql
SELECT id, email, first_name, last_name, created_at
FROM users
WHERE role = 'landlord' 
  AND is_verified = false
ORDER BY created_at DESC;
```

## Error Messages

### Room Posting Limit Exceeded
```
Unverified landlords can only post 1 room. 
Please complete verification to post more rooms.
```

### Missing Documents
```
Business permit is required.
Property document is required.
```

## Benefits for Landlords

### Unverified Status
✓ Can create account immediately
✓ Can post 1 room to test the platform
✓ Start receiving bookings right away

### Verified Status
✓ Unlimited room postings
✓ Higher trust badge visible to tenants
✓ Priority in search results (future feature)
✓ Access to premium features (future feature)

## Admin Dashboard Integration

Admins should be able to:
1. View pending verification requests
2. Review uploaded documents
3. Approve or reject verification
4. See landlord's current room count
5. Manually adjust verification status

## Future Enhancements

1. **Automated Verification**
   - OCR for business permit validation
   - Property document verification via government APIs

2. **Verification Badges**
   - Display verification badge on landlord profiles
   - Show verification date

3. **Tiered Verification**
   - Basic verification: 1 room
   - Standard verification: 5 rooms
   - Premium verification: Unlimited rooms

4. **Document Expiry Tracking**
   - Track business permit expiry dates
   - Send renewal reminders
   - Auto-suspend expired permits

## Testing Checklist

- [ ] Unverified landlord can register with documents
- [ ] Unverified landlord can post 1 room
- [ ] Unverified landlord cannot post 2nd room (error shown)
- [ ] Verified landlord can post unlimited rooms
- [ ] Documents are uploaded to Supabase Storage
- [ ] Document URLs are saved in database
- [ ] Admin can view uploaded documents
- [ ] Verification status updates correctly
- [ ] Room count function returns accurate data
