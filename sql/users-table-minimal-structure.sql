-- Minimal users table structure
-- This shows the REQUIRED columns for the users table
-- Run this ONLY if you need to create the users table from scratch

CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('parent', 'student', 'landlord', 'admin')),
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_is_verified ON public.users(is_verified);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Users can view their own profile
CREATE POLICY "Users can view own profile"
    ON public.users
    FOR SELECT
    USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON public.users
    FOR UPDATE
    USING (auth.uid() = id);

-- Admins can view all users
CREATE POLICY "Admins can view all users"
    ON public.users
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users u
            WHERE u.id = auth.uid()
            AND u.role = 'admin'
        )
    );

-- System can insert users (for registration)
CREATE POLICY "System can insert users"
    ON public.users
    FOR INSERT
    WITH CHECK (true);

-- Add trigger to update updated_at
CREATE OR REPLACE FUNCTION update_users_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION update_users_updated_at();

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;
GRANT SELECT ON public.users TO anon;

COMMENT ON TABLE public.users IS 'Main users table with basic information. Role-specific data is stored in separate profile tables.';

-- IMPORTANT NOTES:
-- 1. This table should NOT contain role-specific fields like:
--    - business_permit_photo (goes in landlord_profiles)
--    - property_document_photo (goes in landlord_profiles)
--    - government_id_photo (goes in student_profiles)
--    - linked_student_ids (goes in parent_profiles)
--    - identity_verification_status (goes in role-specific profile tables)
--
-- 2. Role-specific data should be stored in:
--    - landlord_profiles (for landlords)
--    - student_profiles (for students)
--    - parent_profiles (for parents)
--
-- 3. This keeps the users table clean and normalized
