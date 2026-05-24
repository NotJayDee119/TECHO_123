-- Create parent_profiles table
-- This table stores additional information specific to parent users

CREATE TABLE IF NOT EXISTS public.parent_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    linked_student_ids UUID[] DEFAULT ARRAY[]::UUID[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_parent_profiles_user_id ON public.parent_profiles(user_id);

-- Enable Row Level Security
ALTER TABLE public.parent_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Parents can view their own profile
CREATE POLICY "Parents can view own profile"
    ON public.parent_profiles
    FOR SELECT
    USING (auth.uid() = user_id);

-- Parents can update their own profile
CREATE POLICY "Parents can update own profile"
    ON public.parent_profiles
    FOR UPDATE
    USING (auth.uid() = user_id);

-- Admins can view all parent profiles
CREATE POLICY "Admins can view all parent profiles"
    ON public.parent_profiles
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- Admins can update all parent profiles
CREATE POLICY "Admins can update all parent profiles"
    ON public.parent_profiles
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- System can insert parent profiles (for registration)
CREATE POLICY "System can insert parent profiles"
    ON public.parent_profiles
    FOR INSERT
    WITH CHECK (true);

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_parent_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_parent_profiles_updated_at
    BEFORE UPDATE ON public.parent_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_parent_profiles_updated_at();

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON public.parent_profiles TO authenticated;
GRANT SELECT ON public.parent_profiles TO anon;

COMMENT ON TABLE public.parent_profiles IS 'Stores additional information for parent users including linked students';
