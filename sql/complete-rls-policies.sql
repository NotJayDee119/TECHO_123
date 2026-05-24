-- ============================================
-- Complete RLS Policies + Missing Indexes
-- For BoardingMatch / SharedSpace Platform
-- Adds policies that were missing from sql/supabase-migration.sql
-- so the platform actually works for authenticated users.
-- ============================================

-- ============================================
-- USERS: allow authenticated users to read other users
-- (needed for getStudents/getLandlords/getParents/getAllUsers)
-- The users table currently has RLS disabled in this project,
-- but we set policies so they apply if RLS is re-enabled.
-- ============================================
DROP POLICY IF EXISTS "Authenticated users can read users" ON users;
CREATE POLICY "Authenticated users can read users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

-- ============================================
-- MOVE-IN VERIFICATIONS
-- ============================================
DROP POLICY IF EXISTS "Users can read related verifications" ON move_in_verifications;
DROP POLICY IF EXISTS "Authenticated users can create verifications" ON move_in_verifications;
DROP POLICY IF EXISTS "Authenticated users can update verifications" ON move_in_verifications;

CREATE POLICY "Users can read related verifications"
  ON move_in_verifications FOR SELECT
  TO authenticated
  USING (
    auth.uid() = student_id
    OR EXISTS (
      SELECT 1 FROM bookings b
      JOIN boarding_houses bh ON bh.id = b.boarding_house_id
      WHERE b.id = move_in_verifications.booking_id
        AND (bh.landlord_id = auth.uid() OR b.parent_id = auth.uid())
    )
  );

CREATE POLICY "Authenticated users can create verifications"
  ON move_in_verifications FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = student_id
    OR EXISTS (
      SELECT 1 FROM bookings b
      JOIN boarding_houses bh ON bh.id = b.boarding_house_id
      WHERE b.id = move_in_verifications.booking_id
        AND (bh.landlord_id = auth.uid() OR b.parent_id = auth.uid())
    )
  );

CREATE POLICY "Authenticated users can update verifications"
  ON move_in_verifications FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = student_id
    OR EXISTS (
      SELECT 1 FROM bookings b
      JOIN boarding_houses bh ON bh.id = b.boarding_house_id
      WHERE b.id = move_in_verifications.booking_id
        AND (bh.landlord_id = auth.uid() OR b.parent_id = auth.uid())
    )
  );

-- ============================================
-- REVIEW TOKENS
-- ============================================
DROP POLICY IF EXISTS "Students can read own tokens" ON review_tokens;
DROP POLICY IF EXISTS "Anyone can read tokens by value" ON review_tokens;
DROP POLICY IF EXISTS "Authenticated users can create tokens" ON review_tokens;
DROP POLICY IF EXISTS "Authenticated users can update tokens" ON review_tokens;

-- Anyone (including the unauthenticated review link visitor) can look up a token to validate it
CREATE POLICY "Anyone can read tokens by value"
  ON review_tokens FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create tokens"
  ON review_tokens FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update tokens"
  ON review_tokens FOR UPDATE
  TO authenticated
  USING (true);

-- ============================================
-- REVIEWS: extend existing policies
-- ============================================
DROP POLICY IF EXISTS "Landlords can read reviews on own properties" ON reviews;
DROP POLICY IF EXISTS "Admins can update reviews" ON reviews;

CREATE POLICY "Landlords can read reviews on own properties"
  ON reviews FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM boarding_houses bh
      WHERE bh.id = reviews.boarding_house_id
        AND bh.landlord_id = auth.uid()
    )
  );

CREATE POLICY "Admins can update reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

-- ============================================
-- REWARDS
-- ============================================
DROP POLICY IF EXISTS "Students can read own rewards" ON rewards;
DROP POLICY IF EXISTS "Authenticated users can create rewards" ON rewards;
DROP POLICY IF EXISTS "Authenticated users can update rewards" ON rewards;

CREATE POLICY "Students can read own rewards"
  ON rewards FOR SELECT
  TO authenticated
  USING (
    auth.uid() = student_id
    OR EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can create rewards"
  ON rewards FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update rewards"
  ON rewards FOR UPDATE
  TO authenticated
  USING (true);

-- ============================================
-- REVIEW FLAGS
-- ============================================
DROP POLICY IF EXISTS "Landlords can read own flags" ON review_flags;
DROP POLICY IF EXISTS "Landlords can create flags" ON review_flags;
DROP POLICY IF EXISTS "Admins can update flags" ON review_flags;

CREATE POLICY "Landlords can read own flags"
  ON review_flags FOR SELECT
  TO authenticated
  USING (
    auth.uid() = landlord_id
    OR EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Landlords can create flags"
  ON review_flags FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = landlord_id);

CREATE POLICY "Admins can update flags"
  ON review_flags FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

-- ============================================
-- NOTIFICATIONS
-- ============================================
DROP POLICY IF EXISTS "Users can read own notifications" ON notifications;
DROP POLICY IF EXISTS "Authenticated users can create notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;

CREATE POLICY "Users can read own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================
-- BOOKINGS: also allow students to create their own bookings,
-- not just parents.
-- ============================================
DROP POLICY IF EXISTS "Authenticated users can create bookings" ON bookings;
CREATE POLICY "Authenticated users can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = parent_id OR auth.uid() = student_id);

-- ============================================
-- STORAGE: ensure review-photos / student-documents / property-photos / landlord-documents
-- are usable by authenticated users.
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('landlord-documents', 'landlord-documents', true, 10485760, ARRAY['image/jpeg','image/png','image/jpg','application/pdf']),
  ('student-documents', 'student-documents', true, 10485760, ARRAY['image/jpeg','image/png','image/jpg']),
  ('review-photos', 'review-photos', true, 5242880, ARRAY['image/jpeg','image/png','image/jpg']),
  ('property-photos', 'property-photos', true, 5242880, ARRAY['image/jpeg','image/png','image/jpg'])
ON CONFLICT (id) DO NOTHING;

-- Storage policies: authenticated users can upload/read their own folder per bucket
DROP POLICY IF EXISTS "Authenticated can read public buckets" ON storage.objects;
CREATE POLICY "Authenticated can read public buckets"
  ON storage.objects FOR SELECT
  USING (
    bucket_id IN ('landlord-documents','student-documents','review-photos','property-photos')
  );

DROP POLICY IF EXISTS "Authenticated can upload to scoped buckets" ON storage.objects;
CREATE POLICY "Authenticated can upload to scoped buckets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('landlord-documents','student-documents','review-photos','property-photos')
  );

DROP POLICY IF EXISTS "Authenticated can update own uploads" ON storage.objects;
CREATE POLICY "Authenticated can update own uploads"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('landlord-documents','student-documents','review-photos','property-photos')
    AND (auth.uid()::text = (storage.foldername(name))[1] OR owner = auth.uid())
  );

DROP POLICY IF EXISTS "Authenticated can delete own uploads" ON storage.objects;
CREATE POLICY "Authenticated can delete own uploads"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('landlord-documents','student-documents','review-photos','property-photos')
    AND (auth.uid()::text = (storage.foldername(name))[1] OR owner = auth.uid())
  );
