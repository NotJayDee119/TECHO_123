-- ============================================
-- Payments + Student Invitations
-- Adds:
--   * payments         -- transaction log for reservation fees, monthly rent, etc.
--   * student_invitations -- parent-initiated invites to a student (mirror of
--                            parent_invitations which is student-initiated).
-- ============================================

-- ============================================
-- PAYMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT REFERENCES bookings(id) ON DELETE SET NULL,
  payer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  payee_id UUID REFERENCES users(id) ON DELETE SET NULL,
  boarding_house_id UUID REFERENCES boarding_houses(id) ON DELETE SET NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  payment_type TEXT NOT NULL CHECK (
    payment_type IN ('reservation_fee', 'monthly_rent', 'security_deposit', 'other')
  ),
  payment_method TEXT CHECK (
    payment_method IS NULL OR payment_method IN ('gcash', 'cash', 'bank_transfer', 'card', 'other')
  ),
  reference_number TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'paid', 'failed', 'refunded')
  ),
  notes TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_payer_id ON payments(payer_id);
CREATE INDEX IF NOT EXISTS idx_payments_payee_id ON payments(payee_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read related payments" ON payments;
DROP POLICY IF EXISTS "Authenticated users can create payments" ON payments;
DROP POLICY IF EXISTS "Payer or payee can update payments" ON payments;

CREATE POLICY "Users can read related payments"
  ON payments FOR SELECT
  TO authenticated
  USING (
    auth.uid() = payer_id
    OR auth.uid() = payee_id
    OR EXISTS (
      SELECT 1 FROM bookings b
      WHERE b.id = payments.booking_id
        AND (b.parent_id = auth.uid() OR b.student_id = auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can create payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = payer_id
    OR auth.uid() = payee_id
    OR EXISTS (
      SELECT 1 FROM bookings b
      WHERE b.id = payments.booking_id
        AND (b.parent_id = auth.uid() OR b.student_id = auth.uid())
    )
  );

CREATE POLICY "Payer or payee can update payments"
  ON payments FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = payer_id
    OR auth.uid() = payee_id
    OR EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_payment_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_payments_updated_at ON payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_payment_updated_at();

-- ============================================
-- STUDENT INVITATIONS (parent → student)
-- ============================================
CREATE TABLE IF NOT EXISTS student_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_email TEXT NOT NULL,
  parent_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  invitation_token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  accepted_by UUID REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_student_invitations_token ON student_invitations(invitation_token);
CREATE INDEX IF NOT EXISTS idx_student_invitations_parent_id ON student_invitations(parent_id);
CREATE INDEX IF NOT EXISTS idx_student_invitations_student_email ON student_invitations(student_email);
CREATE INDEX IF NOT EXISTS idx_student_invitations_status ON student_invitations(status);

ALTER TABLE student_invitations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read student invitations by token" ON student_invitations;
DROP POLICY IF EXISTS "Authenticated parents can create student invitations" ON student_invitations;
DROP POLICY IF EXISTS "Anyone can update student invitations" ON student_invitations;

-- Allow anyone (including unauthenticated visitors clicking the email link)
-- to look up an invitation by its token.
CREATE POLICY "Anyone can read student invitations by token"
  ON student_invitations FOR SELECT
  USING (true);

CREATE POLICY "Authenticated parents can create student invitations"
  ON student_invitations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = parent_id);

CREATE POLICY "Anyone can update student invitations"
  ON student_invitations FOR UPDATE
  USING (true)
  WITH CHECK (true);
