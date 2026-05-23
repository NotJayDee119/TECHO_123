-- ============================================
-- SharedSpace Platform - Complete Database Schema
-- Supabase PostgreSQL Database
-- ============================================
-- Run this in your Supabase SQL Editor
-- Project: https://bxvxtaseugsbhzwgceqi.supabase.co

-- ============================================
-- 1. USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('parent', 'student', 'landlord', 'admin')),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Parent-specific fields
CREATE TABLE IF NOT EXISTS parent_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  linked_student_ids TEXT[] DEFAULT '{}'
);

-- Student-specific fields
CREATE TABLE IF NOT EXISTS student_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  linked_parent_id UUID REFERENCES users(id) ON DELETE SET NULL,
  government_id_type TEXT CHECK (government_id_type IN ('philsys', 'drivers_license', 'passport')),
  government_id_photo TEXT,
  identity_verification_status TEXT DEFAULT 'pending' CHECK (identity_verification_status IN ('pending', 'verified', 'rejected'))
);

-- Landlord-specific fields
CREATE TABLE IF NOT EXISTS landlord_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  identity_verification_status TEXT DEFAULT 'pending' CHECK (identity_verification_status IN ('pending', 'verified', 'rejected')),
  property_document_type TEXT CHECK (property_document_type IN ('land_title', 'lease_contract', 'barangay_clearance', 'tax_declaration')),
  property_document_photo TEXT,
  business_permit_photo TEXT,
  address_proof_photo TEXT
);

-- ============================================
-- 2. BOARDING HOUSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS boarding_houses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  description TEXT,
  landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  photos TEXT[] DEFAULT '{}',
  amenities TEXT[] DEFAULT '{}',
  rating DECIMAL(3,2) DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 3. ROOMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  boarding_house_id UUID NOT NULL REFERENCES boarding_houses(id) ON DELETE CASCADE,
  room_number TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('single', 'double', 'dormitory', 'studio')),
  capacity INTEGER NOT NULL,
  price_per_month DECIMAL(10,2) NOT NULL,
  description TEXT,
  photos TEXT[] DEFAULT '{}',
  amenities TEXT[] DEFAULT '{}',
  is_available BOOLEAN DEFAULT TRUE,
  rating DECIMAL(3,2) DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(boarding_house_id, room_number)
);

-- ============================================
-- 4. BOOKINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY, -- Format: BK-YYYY-XXXXX
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  boarding_house_id UUID NOT NULL REFERENCES boarding_houses(id) ON DELETE CASCADE,
  move_in_date DATE NOT NULL,
  move_out_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled')),
  reservation_fee DECIMAL(10,2) NOT NULL,
  monthly_rent DECIMAL(10,2) NOT NULL,
  booking_type TEXT CHECK (booking_type IN ('booking', 'reservation')),
  reservation_expires_at TIMESTAMPTZ,
  payment_status TEXT CHECK (payment_status IN ('paid', 'unpaid')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  move_in_confirmed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- ============================================
-- 5. MOVE-IN VERIFICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS move_in_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  confirmed_date DATE NOT NULL,
  room_number TEXT NOT NULL,
  boarding_house_name TEXT NOT NULL,
  verification_method TEXT CHECK (verification_method IN ('photo', 'qr_code', 'landlord_confirmation')),
  verification_photo TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 6. REVIEW TOKENS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS review_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT UNIQUE NOT NULL,
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_used BOOLEAN DEFAULT FALSE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 7. REVIEWS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  boarding_house_id UUID NOT NULL REFERENCES boarding_houses(id) ON DELETE CASCADE,
  stay_location TEXT NOT NULL,
  overall_rating INTEGER NOT NULL CHECK (overall_rating >= 1 AND overall_rating <= 5),
  
  -- Category ratings
  rating_safety INTEGER CHECK (rating_safety >= 1 AND rating_safety <= 5),
  rating_cleanliness INTEGER CHECK (rating_cleanliness >= 1 AND rating_cleanliness <= 5),
  rating_noise_level INTEGER CHECK (rating_noise_level >= 1 AND rating_noise_level <= 5),
  rating_internet_quality INTEGER CHECK (rating_internet_quality >= 1 AND rating_internet_quality <= 5),
  rating_landlord_behavior INTEGER CHECK (rating_landlord_behavior >= 1 AND rating_landlord_behavior <= 5),
  rating_security INTEGER CHECK (rating_security >= 1 AND rating_security <= 5),
  rating_maintenance INTEGER CHECK (rating_maintenance >= 1 AND rating_maintenance <= 5),
  rating_value INTEGER CHECK (rating_value >= 1 AND rating_value <= 5),
  
  written_review TEXT NOT NULL,
  photos TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'flagged', 'removed', 'published')),
  review_token TEXT NOT NULL,
  token_used_at TIMESTAMPTZ,
  token_expires_at TIMESTAMPTZ NOT NULL,
  stay_month TEXT NOT NULL,
  stay_year INTEGER NOT NULL,
  verified_tenant BOOLEAN DEFAULT TRUE,
  
  -- Landlord response
  landlord_response TEXT,
  landlord_response_at TIMESTAMPTZ,
  
  -- Admin moderation
  flag_reason TEXT,
  flagged_at TIMESTAMPTZ,
  admin_notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

-- ============================================
-- 8. REWARDS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('gcash', 'platform_points')),
  amount DECIMAL(10,2) NOT NULL,
  coupon_code TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'released', 'failed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  released_at TIMESTAMPTZ
);

-- ============================================
-- 9. REVIEW FLAGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS review_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  flag_type TEXT NOT NULL CHECK (flag_type IN ('false_accusations', 'hate_speech', 'non_tenant', 'other')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  resolution TEXT CHECK (resolution IN ('approved', 'removed')),
  admin_notes TEXT
);

-- ============================================
-- 10. NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('booking_confirmed', 'move_in_reminder', 'review_invitation', 'review_published', 'reward_released', 'flag_notification')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 11. PARENT INVITATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS parent_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id TEXT NOT NULL,
  student_email TEXT NOT NULL,
  student_name TEXT NOT NULL,
  parent_email TEXT NOT NULL,
  invitation_token TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Boarding houses indexes
CREATE INDEX IF NOT EXISTS idx_boarding_houses_landlord ON boarding_houses(landlord_id);
CREATE INDEX IF NOT EXISTS idx_boarding_houses_city ON boarding_houses(city);
CREATE INDEX IF NOT EXISTS idx_boarding_houses_rating ON boarding_houses(rating DESC);

-- Rooms indexes
CREATE INDEX IF NOT EXISTS idx_rooms_boarding_house ON rooms(boarding_house_id);
CREATE INDEX IF NOT EXISTS idx_rooms_available ON rooms(is_available);
CREATE INDEX IF NOT EXISTS idx_rooms_price ON rooms(price_per_month);

-- Bookings indexes
CREATE INDEX IF NOT EXISTS idx_bookings_parent ON bookings(parent_id);
CREATE INDEX IF NOT EXISTS idx_bookings_student ON bookings(student_id);
CREATE INDEX IF NOT EXISTS idx_bookings_room ON bookings(room_id);
CREATE INDEX IF NOT EXISTS idx_bookings_boarding_house ON bookings(boarding_house_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(move_in_date, move_out_date);

-- Reviews indexes
CREATE INDEX IF NOT EXISTS idx_reviews_boarding_house ON reviews(boarding_house_id);
CREATE INDEX IF NOT EXISTS idx_reviews_room ON reviews(room_id);
CREATE INDEX IF NOT EXISTS idx_reviews_student ON reviews(student_id);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(overall_rating DESC);

-- Review tokens indexes
CREATE INDEX IF NOT EXISTS idx_review_tokens_token ON review_tokens(token);
CREATE INDEX IF NOT EXISTS idx_review_tokens_booking ON review_tokens(booking_id);

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);

-- Parent invitations indexes
CREATE INDEX IF NOT EXISTS idx_invitation_token ON parent_invitations(invitation_token);
CREATE INDEX IF NOT EXISTS idx_parent_email ON parent_invitations(parent_email);
CREATE INDEX IF NOT EXISTS idx_student_id ON parent_invitations(student_id);
CREATE INDEX IF NOT EXISTS idx_invitation_status ON parent_invitations(status);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE landlord_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE boarding_houses ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE move_in_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_invitations ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES - USERS
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================
-- RLS POLICIES - BOARDING HOUSES
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can read boarding houses" ON boarding_houses;
DROP POLICY IF EXISTS "Landlords can create boarding houses" ON boarding_houses;
DROP POLICY IF EXISTS "Landlords can update own boarding houses" ON boarding_houses;
DROP POLICY IF EXISTS "Landlords can delete own boarding houses" ON boarding_houses;

-- Anyone can read published boarding houses
CREATE POLICY "Anyone can read boarding houses"
  ON boarding_houses FOR SELECT
  USING (true);

-- Landlords can insert their own boarding houses
CREATE POLICY "Landlords can create boarding houses"
  ON boarding_houses FOR INSERT
  WITH CHECK (auth.uid() = landlord_id);

-- Landlords can update their own boarding houses
CREATE POLICY "Landlords can update own boarding houses"
  ON boarding_houses FOR UPDATE
  USING (auth.uid() = landlord_id)
  WITH CHECK (auth.uid() = landlord_id);

-- Landlords can delete their own boarding houses
CREATE POLICY "Landlords can delete own boarding houses"
  ON boarding_houses FOR DELETE
  USING (auth.uid() = landlord_id);

-- ============================================
-- RLS POLICIES - ROOMS
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can read rooms" ON rooms;
DROP POLICY IF EXISTS "Landlords can manage own rooms" ON rooms;

-- Anyone can read available rooms
CREATE POLICY "Anyone can read rooms"
  ON rooms FOR SELECT
  USING (true);

-- Landlords can manage rooms in their boarding houses
CREATE POLICY "Landlords can manage own rooms"
  ON rooms FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM boarding_houses
      WHERE boarding_houses.id = rooms.boarding_house_id
      AND boarding_houses.landlord_id = auth.uid()
    )
  );

-- ============================================
-- RLS POLICIES - BOOKINGS
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read own bookings" ON bookings;
DROP POLICY IF EXISTS "Parents can create bookings" ON bookings;
DROP POLICY IF EXISTS "Users can update bookings" ON bookings;

-- Users can read their own bookings
CREATE POLICY "Users can read own bookings"
  ON bookings FOR SELECT
  USING (
    auth.uid() = parent_id OR
    auth.uid() = student_id OR
    EXISTS (
      SELECT 1 FROM boarding_houses
      WHERE boarding_houses.id = bookings.boarding_house_id
      AND boarding_houses.landlord_id = auth.uid()
    )
  );

-- Parents can create bookings
CREATE POLICY "Parents can create bookings"
  ON bookings FOR INSERT
  WITH CHECK (auth.uid() = parent_id);

-- Parents and landlords can update bookings
CREATE POLICY "Users can update bookings"
  ON bookings FOR UPDATE
  USING (
    auth.uid() = parent_id OR
    EXISTS (
      SELECT 1 FROM boarding_houses
      WHERE boarding_houses.id = bookings.boarding_house_id
      AND boarding_houses.landlord_id = auth.uid()
    )
  );

-- ============================================
-- RLS POLICIES - REVIEWS
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can read published reviews" ON reviews;
DROP POLICY IF EXISTS "Students can create reviews" ON reviews;
DROP POLICY IF EXISTS "Students can update own reviews" ON reviews;

-- Anyone can read published reviews
CREATE POLICY "Anyone can read published reviews"
  ON reviews FOR SELECT
  USING (status = 'published' OR auth.uid() = student_id);

-- Students can create reviews
CREATE POLICY "Students can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = student_id);

-- Students can update their own reviews
CREATE POLICY "Students can update own reviews"
  ON reviews FOR UPDATE
  USING (auth.uid() = student_id);

-- ============================================
-- RLS POLICIES - PARENT INVITATIONS
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can read invitations by token" ON parent_invitations;
DROP POLICY IF EXISTS "Authenticated users can create invitations" ON parent_invitations;
DROP POLICY IF EXISTS "Users can update invitations" ON parent_invitations;

-- Anyone can read invitations by token (for verification)
CREATE POLICY "Anyone can read invitations by token"
  ON parent_invitations FOR SELECT
  USING (true);

-- Authenticated users can create invitations
CREATE POLICY "Authenticated users can create invitations"
  ON parent_invitations FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Users can update invitations
CREATE POLICY "Users can update invitations"
  ON parent_invitations FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
DROP TRIGGER IF EXISTS update_boarding_houses_updated_at ON boarding_houses;
DROP TRIGGER IF EXISTS update_rooms_updated_at ON rooms;
DROP TRIGGER IF EXISTS update_ratings_on_review_publish ON reviews;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_boarding_houses_updated_at
  BEFORE UPDATE ON boarding_houses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at
  BEFORE UPDATE ON rooms
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to generate booking ID
CREATE OR REPLACE FUNCTION generate_booking_id()
RETURNS TEXT AS $$
DECLARE
  year_part TEXT;
  sequence_part TEXT;
  new_id TEXT;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');
  
  -- Get the next sequence number for this year
  SELECT LPAD((COUNT(*) + 1)::TEXT, 5, '0')
  INTO sequence_part
  FROM bookings
  WHERE id LIKE 'BK-' || year_part || '-%';
  
  new_id := 'BK-' || year_part || '-' || sequence_part;
  RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Function to update boarding house rating
CREATE OR REPLACE FUNCTION update_boarding_house_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE boarding_houses
  SET 
    rating = (
      SELECT AVG(overall_rating)
      FROM reviews
      WHERE boarding_house_id = NEW.boarding_house_id
      AND status = 'published'
    ),
    total_reviews = (
      SELECT COUNT(*)
      FROM reviews
      WHERE boarding_house_id = NEW.boarding_house_id
      AND status = 'published'
    )
  WHERE id = NEW.boarding_house_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update ratings when review is published
CREATE TRIGGER update_ratings_on_review_publish
  AFTER INSERT OR UPDATE ON reviews
  FOR EACH ROW
  WHEN (NEW.status = 'published')
  EXECUTE FUNCTION update_boarding_house_rating();

-- Function to clean up expired invitations
CREATE OR REPLACE FUNCTION cleanup_expired_invitations()
RETURNS void AS $$
BEGIN
  UPDATE parent_invitations
  SET status = 'expired'
  WHERE status = 'pending'
    AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE users IS 'Main users table for all roles';
COMMENT ON TABLE parent_profiles IS 'Parent-specific profile data';
COMMENT ON TABLE student_profiles IS 'Student-specific profile data including ID verification';
COMMENT ON TABLE landlord_profiles IS 'Landlord-specific profile data including property documents';
COMMENT ON TABLE boarding_houses IS 'Boarding houses/properties managed by landlords';
COMMENT ON TABLE rooms IS 'Individual rooms within boarding houses';
COMMENT ON TABLE bookings IS 'Student accommodation bookings';
COMMENT ON TABLE move_in_verifications IS 'Student move-in confirmations with verification';
COMMENT ON TABLE review_tokens IS 'Unique tokens for verified review submissions';
COMMENT ON TABLE reviews IS 'Student reviews of boarding houses and rooms';
COMMENT ON TABLE rewards IS 'Student rewards for submitting verified reviews';
COMMENT ON TABLE review_flags IS 'Landlord flags on reviews for admin moderation';
COMMENT ON TABLE notifications IS 'User notifications for various events';
COMMENT ON TABLE parent_invitations IS 'Parent invitation links sent by students';

-- ============================================
-- INITIAL SETUP COMPLETE
-- ============================================

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
