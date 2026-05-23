-- ============================================
-- DOCUMENT VERIFICATION SYSTEM
-- Add document verification tracking and admin approval
-- ============================================

-- Add document verification fields to landlord_profiles if not exists
ALTER TABLE landlord_profiles 
ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
ADD COLUMN IF NOT EXISTS verification_notes TEXT,
ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES users(id),
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS documents_submitted_at TIMESTAMPTZ;

-- Add document verification fields to student_profiles if not exists
ALTER TABLE student_profiles 
ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
ADD COLUMN IF NOT EXISTS verification_notes TEXT,
ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES users(id),
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS documents_submitted_at TIMESTAMPTZ;

-- Create document_verifications table for tracking verification history
CREATE TABLE IF NOT EXISTS document_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_role TEXT NOT NULL CHECK (user_role IN ('student', 'landlord')),
  document_type TEXT NOT NULL,
  document_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_id UUID REFERENCES users(id),
  admin_notes TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_document_verifications_user ON document_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_document_verifications_status ON document_verifications(status);
CREATE INDEX IF NOT EXISTS idx_document_verifications_role ON document_verifications(user_role);

-- Enable RLS
ALTER TABLE document_verifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for document_verifications
DROP POLICY IF EXISTS "Users can read own documents" ON document_verifications;
DROP POLICY IF EXISTS "Users can insert own documents" ON document_verifications;
DROP POLICY IF EXISTS "Admins can read all documents" ON document_verifications;
DROP POLICY IF EXISTS "Admins can update documents" ON document_verifications;

CREATE POLICY "Users can read own documents"
  ON document_verifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents"
  ON document_verifications FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can read all documents"
  ON document_verifications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Admins can update documents"
  ON document_verifications FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Function to update user verification status when all documents are approved
CREATE OR REPLACE FUNCTION update_user_verification_status()
RETURNS TRIGGER AS $$
BEGIN
  -- If a document is approved, check if all documents for this user are approved
  IF NEW.status = 'approved' THEN
    -- For landlords
    IF NEW.user_role = 'landlord' THEN
      -- Check if all required documents are approved
      IF NOT EXISTS (
        SELECT 1 FROM document_verifications
        WHERE user_id = NEW.user_id
        AND user_role = 'landlord'
        AND status != 'approved'
      ) THEN
        -- Update landlord profile to verified
        UPDATE landlord_profiles
        SET 
          verification_status = 'verified',
          verified_by = NEW.admin_id,
          verified_at = NOW()
        WHERE user_id = NEW.user_id;
        
        -- Update user is_verified flag
        UPDATE users
        SET is_verified = TRUE
        WHERE id = NEW.user_id;
      END IF;
    END IF;
    
    -- For students
    IF NEW.user_role = 'student' THEN
      -- Check if all required documents are approved
      IF NOT EXISTS (
        SELECT 1 FROM document_verifications
        WHERE user_id = NEW.user_id
        AND user_role = 'student'
        AND status != 'approved'
      ) THEN
        -- Update student profile to verified
        UPDATE student_profiles
        SET 
          verification_status = 'verified',
          verified_by = NEW.admin_id,
          verified_at = NOW()
        WHERE user_id = NEW.user_id;
        
        -- Update user is_verified flag
        UPDATE users
        SET is_verified = TRUE
        WHERE id = NEW.user_id;
      END IF;
    END IF;
  END IF;
  
  -- If a document is rejected, update profile status
  IF NEW.status = 'rejected' THEN
    IF NEW.user_role = 'landlord' THEN
      UPDATE landlord_profiles
      SET 
        verification_status = 'rejected',
        verification_notes = NEW.admin_notes
      WHERE user_id = NEW.user_id;
    END IF;
    
    IF NEW.user_role = 'student' THEN
      UPDATE student_profiles
      SET 
        verification_status = 'rejected',
        verification_notes = NEW.admin_notes
      WHERE user_id = NEW.user_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update verification status
DROP TRIGGER IF EXISTS update_verification_status_trigger ON document_verifications;
CREATE TRIGGER update_verification_status_trigger
  AFTER UPDATE ON document_verifications
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION update_user_verification_status();

-- Comments
COMMENT ON TABLE document_verifications IS 'Tracks document submissions and admin verification status';
COMMENT ON COLUMN document_verifications.user_role IS 'Role of the user submitting documents (student or landlord)';
COMMENT ON COLUMN document_verifications.document_type IS 'Type of document (e.g., government_id, business_permit, property_document)';
COMMENT ON COLUMN document_verifications.status IS 'Verification status: pending, approved, or rejected';

-- Grant permissions
GRANT ALL ON document_verifications TO anon, authenticated;
