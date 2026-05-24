-- Create student_profiles table
-- This table stores additional information specific to student users

CREATE TABLE IF NOT EXISTS public.student_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    linked_parent_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    identity_verification_status TEXT DEFAULT 'pending' CHECK (identity_verification_status IN ('pending', 'verified', 'rejected')),
    government_id_type TEXT CHECK (government_id_type IN ('philsys', 'drivers_license', 'passport')),
    government_id_photo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_student_profiles_user_id ON public.student_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_parent_id ON public.student_profiles(linked_parent_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_verification_status ON public.student_profiles(identity_verification_status);

-- Enable Row Level Security
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Students can view their own profile
CREATE POLICY "Students can view own profile"
    ON public.student_profiles
    FOR SELECT
    USING (auth.uid() = user_id);

-- Students can update their own profile
CREATE POLICY "Students can update own profile"
    ON public.student_profiles
    FOR UPDATE
    USING (auth.uid() = user_id);

-- Parents can view their linked student's profile
CREATE POLICY "Parents can view linked student profiles"
    ON public.student_profiles
    FOR SELECT
    USING (auth.uid() = linked_parent_id);

-- Admins can view all student profiles
CREATE POLICY "Admins can view all student profiles"
    ON public.student_profiles
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- Admins can update all student profiles
CREATE POLICY "Admins can update all student profiles"
    ON public.student_profiles
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- System can insert student profiles (for registration)
CREATE POLICY "System can insert student profiles"
    ON public.student_profiles
    FOR INSERT
    WITH CHECK (true);

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_student_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_student_profiles_updated_at
    BEFORE UPDATE ON public.student_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_student_profiles_updated_at();

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON public.student_profiles TO authenticated;
GRANT SELECT ON public.student_profiles TO anon;

COMMENT ON TABLE public.student_profiles IS 'Stores additional information for student users including ID verification';
