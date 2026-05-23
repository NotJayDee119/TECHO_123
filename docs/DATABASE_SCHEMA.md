# 📊 SharedSpace Database Schema

## Overview

Complete Supabase PostgreSQL database schema for the SharedSpace platform - a student accommodation review and booking system.

## 🗄️ Database Tables

### 1. **users** - Main Users Table
Core user information for all roles (parent, student, landlord, admin)

**Columns:**
- `id` (UUID, PK) - Unique user identifier
- `email` (TEXT, UNIQUE) - User email address
- `phone` (TEXT) - Contact number
- `first_name` (TEXT) - First name
- `last_name` (TEXT) - Last name
- `role` (TEXT) - User role: parent, student, landlord, admin
- `is_verified` (BOOLEAN) - Account verification status
- `created_at` (TIMESTAMPTZ) - Account creation timestamp
- `updated_at` (TIMESTAMPTZ) - Last update timestamp

### 2. **parent_profiles** - Parent-Specific Data
Extended profile for parent users

**Columns:**
- `user_id` (UUID, PK, FK → users) - Reference to user
- `linked_student_ids` (TEXT[]) - Array of linked student IDs

### 3. **student_profiles** - Student-Specific Data
Extended profile for student users with ID verification

**Columns:**
- `user_id` (UUID, PK, FK → users) - Reference to user
- `linked_parent_id` (UUID, FK → users) - Reference to parent
- `government_id_type` (TEXT) - ID type: philsys, drivers_license, passport
- `government_id_photo` (TEXT) - URL to ID photo
- `identity_verification_status` (TEXT) - Status: pending, verified, rejected

### 4. **landlord_profiles** - Landlord-Specific Data
Extended profile for landlord users with property documents

**Columns:**
- `user_id` (UUID, PK, FK → users) - Reference to user
- `identity_verification_status` (TEXT) - Status: pending, verified, rejected
- `property_document_type` (TEXT) - Document type: land_title, lease_contract, etc.
- `property_document_photo` (TEXT) - URL to property document
- `business_permit_photo` (TEXT) - URL to business permit
- `address_proof_photo` (TEXT) - URL to address proof

### 5. **boarding_houses** - Properties
Boarding houses/properties managed by landlords

**Columns:**
- `id` (UUID, PK) - Unique property identifier
- `name` (TEXT) - Property name
- `address` (TEXT) - Street address
- `city` (TEXT) - City location
- `description` (TEXT) - Property description
- `landlord_id` (UUID, FK → users) - Property owner
- `photos` (TEXT[]) - Array of photo URLs
- `amenities` (TEXT[]) - Array of amenities
- `rating` (DECIMAL) - Average rating (0.0-5.0)
- `total_reviews` (INTEGER) - Number of reviews
- `created_at` (TIMESTAMPTZ) - Creation timestamp
- `updated_at` (TIMESTAMPTZ) - Last update timestamp

### 6. **rooms** - Individual Rooms
Rooms within boarding houses

**Columns:**
- `id` (UUID, PK) - Unique room identifier
- `boarding_house_id` (UUID, FK → boarding_houses) - Parent property
- `room_number` (TEXT) - Room number/identifier
- `type` (TEXT) - Room type: single, double, dormitory, studio
- `capacity` (INTEGER) - Maximum occupancy
- `price_per_month` (DECIMAL) - Monthly rent
- `description` (TEXT) - Room description
- `photos` (TEXT[]) - Array of photo URLs
- `amenities` (TEXT[]) - Array of amenities
- `is_available` (BOOLEAN) - Availability status
- `rating` (DECIMAL) - Average rating (0.0-5.0)
- `total_reviews` (INTEGER) - Number of reviews
- `created_at` (TIMESTAMPTZ) - Creation timestamp
- `updated_at` (TIMESTAMPTZ) - Last update timestamp

### 7. **bookings** - Accommodation Bookings
Student accommodation reservations and bookings

**Columns:**
- `id` (TEXT, PK) - Booking ID (Format: BK-YYYY-XXXXX)
- `parent_id` (UUID, FK → users) - Parent who booked
- `student_id` (UUID, FK → users) - Student occupant
- `room_id` (UUID, FK → rooms) - Booked room
- `boarding_house_id` (UUID, FK → boarding_houses) - Property
- `move_in_date` (DATE) - Move-in date
- `move_out_date` (DATE) - Move-out date
- `status` (TEXT) - Status: pending, confirmed, active, completed, cancelled
- `reservation_fee` (DECIMAL) - Reservation fee amount
- `monthly_rent` (DECIMAL) - Monthly rent amount
- `booking_type` (TEXT) - Type: booking, reservation
- `reservation_expires_at` (TIMESTAMPTZ) - Reservation expiry
- `payment_status` (TEXT) - Payment status: paid, unpaid
- `created_at` (TIMESTAMPTZ) - Booking creation
- `confirmed_at` (TIMESTAMPTZ) - Confirmation timestamp
- `move_in_confirmed_at` (TIMESTAMPTZ) - Move-in confirmation
- `completed_at` (TIMESTAMPTZ) - Completion timestamp

### 8. **move_in_verifications** - Move-In Confirmations
Student move-in verifications with proof

**Columns:**
- `id` (UUID, PK) - Unique verification ID
- `booking_id` (TEXT, FK → bookings) - Related booking
- `student_id` (UUID, FK → users) - Student
- `confirmed_date` (DATE) - Confirmation date
- `room_number` (TEXT) - Room number
- `boarding_house_name` (TEXT) - Property name
- `verification_method` (TEXT) - Method: photo, qr_code, landlord_confirmation
- `verification_photo` (TEXT) - URL to verification photo
- `is_verified` (BOOLEAN) - Verification status
- `created_at` (TIMESTAMPTZ) - Creation timestamp

### 9. **review_tokens** - Review Authentication Tokens
Unique tokens for verified review submissions

**Columns:**
- `id` (UUID, PK) - Unique token ID
- `token` (TEXT, UNIQUE) - Unique token string
- `booking_id` (TEXT, FK → bookings) - Related booking
- `student_id` (UUID, FK → users) - Student
- `is_used` (BOOLEAN) - Token usage status
- `expires_at` (TIMESTAMPTZ) - Token expiration
- `created_at` (TIMESTAMPTZ) - Creation timestamp

### 10. **reviews** - Student Reviews
Student reviews of boarding houses and rooms

**Columns:**
- `id` (UUID, PK) - Unique review ID
- `booking_id` (TEXT, FK → bookings) - Related booking
- `student_id` (UUID, FK → users) - Reviewer
- `room_id` (UUID, FK → rooms) - Reviewed room
- `boarding_house_id` (UUID, FK → boarding_houses) - Reviewed property
- `stay_location` (TEXT) - Location description
- `overall_rating` (INTEGER) - Overall rating (1-5)
- `rating_safety` (INTEGER) - Safety rating (1-5)
- `rating_cleanliness` (INTEGER) - Cleanliness rating (1-5)
- `rating_noise_level` (INTEGER) - Noise level rating (1-5)
- `rating_internet_quality` (INTEGER) - Internet quality rating (1-5)
- `rating_landlord_behavior` (INTEGER) - Landlord behavior rating (1-5)
- `rating_security` (INTEGER) - Security rating (1-5)
- `rating_maintenance` (INTEGER) - Maintenance rating (1-5)
- `rating_value` (INTEGER) - Value for money rating (1-5)
- `written_review` (TEXT) - Written review content
- `photos` (TEXT[]) - Array of photo URLs
- `status` (TEXT) - Status: pending, approved, flagged, removed, published
- `review_token` (TEXT) - Authentication token used
- `token_used_at` (TIMESTAMPTZ) - Token usage timestamp
- `token_expires_at` (TIMESTAMPTZ) - Token expiration
- `stay_month` (TEXT) - Month of stay
- `stay_year` (INTEGER) - Year of stay
- `verified_tenant` (BOOLEAN) - Tenant verification status
- `landlord_response` (TEXT) - Landlord's response
- `landlord_response_at` (TIMESTAMPTZ) - Response timestamp
- `flag_reason` (TEXT) - Flag reason if flagged
- `flagged_at` (TIMESTAMPTZ) - Flag timestamp
- `admin_notes` (TEXT) - Admin moderation notes
- `created_at` (TIMESTAMPTZ) - Creation timestamp
- `published_at` (TIMESTAMPTZ) - Publication timestamp

### 11. **rewards** - Student Rewards
Rewards for verified review submissions

**Columns:**
- `id` (UUID, PK) - Unique reward ID
- `review_id` (UUID, FK → reviews) - Related review
- `student_id` (UUID, FK → users) - Recipient student
- `type` (TEXT) - Reward type: gcash, platform_points
- `amount` (DECIMAL) - Reward amount (PHP)
- `coupon_code` (TEXT) - Coupon code if applicable
- `status` (TEXT) - Status: pending, released, failed
- `created_at` (TIMESTAMPTZ) - Creation timestamp
- `released_at` (TIMESTAMPTZ) - Release timestamp

### 12. **review_flags** - Review Moderation Flags
Landlord flags on reviews for admin moderation

**Columns:**
- `id` (UUID, PK) - Unique flag ID
- `review_id` (UUID, FK → reviews) - Flagged review
- `landlord_id` (UUID, FK → users) - Landlord who flagged
- `reason` (TEXT) - Flag reason description
- `flag_type` (TEXT) - Type: false_accusations, hate_speech, non_tenant, other
- `created_at` (TIMESTAMPTZ) - Flag timestamp
- `resolved_at` (TIMESTAMPTZ) - Resolution timestamp
- `resolution` (TEXT) - Resolution: approved, removed
- `admin_notes` (TEXT) - Admin notes

### 13. **notifications** - User Notifications
System notifications for users

**Columns:**
- `id` (UUID, PK) - Unique notification ID
- `user_id` (UUID, FK → users) - Recipient user
- `type` (TEXT) - Notification type
- `title` (TEXT) - Notification title
- `message` (TEXT) - Notification message
- `is_read` (BOOLEAN) - Read status
- `metadata` (JSONB) - Additional data
- `created_at` (TIMESTAMPTZ) - Creation timestamp

### 14. **parent_invitations** - Parent Invitation System
Parent invitation links sent by students

**Columns:**
- `id` (UUID, PK) - Unique invitation ID
- `student_id` (TEXT) - Student who sent invitation
- `student_email` (TEXT) - Student email
- `student_name` (TEXT) - Student name
- `parent_email` (TEXT) - Parent email
- `invitation_token` (TEXT, UNIQUE) - Unique invitation token
- `status` (TEXT) - Status: pending, accepted, expired
- `created_at` (TIMESTAMPTZ) - Creation timestamp
- `expires_at` (TIMESTAMPTZ) - Expiration timestamp
- `accepted_at` (TIMESTAMPTZ) - Acceptance timestamp

## 🔐 Security Features

### Row Level Security (RLS)
All tables have RLS enabled with appropriate policies:

- **Users**: Can only read/update their own profile
- **Boarding Houses**: Public read, landlords manage their own
- **Rooms**: Public read, landlords manage their own
- **Bookings**: Users see their own bookings, landlords see their property bookings
- **Reviews**: Public read for published, students manage their own
- **Invitations**: Token-based access for verification

### Indexes
Optimized indexes on:
- Foreign keys for fast joins
- Search fields (email, city, status)
- Date ranges for bookings
- Rating fields for sorting

## 🔄 Automated Functions

### 1. **update_updated_at_column()**
Automatically updates `updated_at` timestamp on record changes

### 2. **generate_booking_id()**
Generates unique booking IDs in format: BK-YYYY-XXXXX

### 3. **update_boarding_house_rating()**
Automatically recalculates property ratings when reviews are published

### 4. **cleanup_expired_invitations()**
Marks expired invitations as 'expired' (run periodically)

## 📈 Relationships

```
users (parent/student/landlord/admin)
  ├─→ parent_profiles
  ├─→ student_profiles
  ├─→ landlord_profiles
  └─→ boarding_houses
       └─→ rooms
            └─→ bookings
                 ├─→ move_in_verifications
                 ├─→ review_tokens
                 └─→ reviews
                      ├─→ rewards
                      └─→ review_flags
```

## 🚀 Setup Instructions

1. **Copy the SQL file**: `supabase-migration.sql`
2. **Go to Supabase Dashboard**: https://bxvxtaseugsbhzwgceqi.supabase.co
3. **Navigate to SQL Editor**
4. **Paste and run** the migration script
5. **Verify tables** in Table Editor

## 📊 Data Flow

### Student Registration & Parent Invitation
1. Student registers → `users` + `student_profiles`
2. Student enters parent email → `parent_invitations`
3. Parent accepts → `users` + `parent_profiles`
4. Accounts linked via `linked_parent_id` and `linked_student_ids`

### Booking Flow
1. Parent creates booking → `bookings`
2. Student moves in → `move_in_verifications`
3. System generates review token → `review_tokens`
4. Student submits review → `reviews`
5. Review published → `rewards` created
6. Ratings updated → `boarding_houses.rating` recalculated

### Review Moderation
1. Landlord flags review → `review_flags`
2. Admin reviews flag → Updates `reviews.status`
3. Resolution recorded → `review_flags.resolution`

## 🔍 Common Queries

### Get all bookings for a landlord
```sql
SELECT b.*, u.first_name, u.last_name
FROM bookings b
JOIN boarding_houses bh ON b.boarding_house_id = bh.id
JOIN users u ON b.student_id = u.id
WHERE bh.landlord_id = 'landlord-uuid';
```

### Get published reviews for a property
```sql
SELECT r.*, u.first_name, u.last_name
FROM reviews r
JOIN users u ON r.student_id = u.id
WHERE r.boarding_house_id = 'property-uuid'
AND r.status = 'published'
ORDER BY r.created_at DESC;
```

### Get available rooms in a city
```sql
SELECT r.*, bh.name, bh.address
FROM rooms r
JOIN boarding_houses bh ON r.boarding_house_id = bh.id
WHERE bh.city = 'Manila'
AND r.is_available = true
ORDER BY r.price_per_month ASC;
```

## 📝 Notes

- All timestamps use `TIMESTAMPTZ` for timezone awareness
- Arrays (`TEXT[]`) used for flexible multi-value fields
- JSONB used for flexible metadata in notifications
- Cascading deletes configured for data integrity
- Unique constraints prevent duplicate entries
- Check constraints ensure data validity

## 🎯 Next Steps

1. Run the migration script
2. Configure Supabase Auth for user authentication
3. Set up Edge Functions for email notifications
4. Configure storage buckets for photos
5. Test RLS policies with different user roles
