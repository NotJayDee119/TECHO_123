-- Create landlord_profiles table
-- This table stores additional information specific to landlord users

CREATE TABLE IF NOT EXISTS public.landlord_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    identity_verification_status TEXT DEFAULT 'pending' CHECK (identity_verification_status IN ('pending', 'verified', 'rejected')),
    business_permit_photo TEXT,
    property_document_photo TEXT,
    property_document_type TEXT,
    address_proof_photo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_landlord_profiles_user_id ON public.landlord_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_landlord_profiles_verification_status ON public.landlord_profiles(identity_verification_status);

-- Enable Row Level Security
ALTER TABLE public.landlord_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Landlords can view their own profile
CREATE POLICY "Landlords can view own profile"
    ON public.landlord_profiles
    FOR SELECT
    USING (auth.uid() = user_id);

-- Landlords can update their own profile
CREATE POLICY "Landlords can update own profile"
    ON public.landlord_profiles
    FOR UPDATE
    USING (auth.uid() = user_id);

-- Admins can view all landlord profiles
CREATE POLICY "Admins can view all landlord profiles"
    ON public.landlord_profiles
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- Admins can update all landlord profiles
CREATE POLICY "Admins can update all landlord profiles"
    ON public.landlord_profiles
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- System can insert landlord profiles (for registration)
CREATE POLICY "System can insert landlord profiles"
    ON public.landlord_profiles
    FOR INSERT
    WITH CHECK (true);

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_landlord_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_landlord_profiles_updated_at
    BEFORE UPDATE ON public.landlord_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_landlord_profiles_updated_at();

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON public.landlord_profiles TO authenticated;
GRANT SELECT ON public.landlord_profiles TO anon;

COMMENT ON TABLE public.landlord_profiles IS 'Stores additional information for landlord users including verification documents';
