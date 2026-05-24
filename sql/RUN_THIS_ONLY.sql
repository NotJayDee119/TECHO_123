-- ============================================
-- RUN THIS SCRIPT ONLY - All in One
-- ============================================
-- This creates the 3 profile tables needed for registration
-- Copy and paste this entire script into Supabase SQL Editor and click RUN

-- ============================================
-- 1. CREATE LANDLORD_PROFILES TABLE
-- ============================================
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

CREATE INDEX IF NOT EXISTS idx_landlord_profiles_user_id ON public.landlord_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_landlord_profiles_verification_status ON public.landlord_profiles(identity_verification_status);

ALTER TABLE public.landlord_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Landlords can view own profile" ON public.landlord_profiles;
CREATE POLICY "Landlords can view own profile"
    ON public.landlord_profiles FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Landlords can update own profile" ON public.landlord_profiles;
CREATE POLICY "Landlords can update own profile"
    ON public.landlord_profiles FOR UPDATE
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "System can insert landlord profiles" ON public.landlord_profiles;
CREATE POLICY "System can insert landlord profiles"
    ON public.landlord_profiles FOR INSERT
    WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE ON public.landlord_profiles TO authenticated;

-- ============================================
-- 2. CREATE STUDENT_PROFILES TABLE
-- ============================================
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

CREATE INDEX IF NOT EXISTS idx_student_profiles_user_id ON public.student_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_parent_id ON public.student_profiles(linked_parent_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_verification_status ON public.student_profiles(identity_verification_status);

ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students can view own profile" ON public.student_profiles;
CREATE POLICY "Students can view own profile"
    ON public.student_profiles FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Students can update own profile" ON public.student_profiles;
CREATE POLICY "Students can update own profile"
    ON public.student_profiles FOR UPDATE
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "System can insert student profiles" ON public.student_profiles;
CREATE POLICY "System can insert student profiles"
    ON public.student_profiles FOR INSERT
    WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE ON public.student_profiles TO authenticated;

-- ============================================
-- 3. CREATE PARENT_PROFILES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.parent_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    linked_student_ids UUID[] DEFAULT ARRAY[]::UUID[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

CREATE INDEX IF NOT EXISTS idx_parent_profiles_user_id ON public.parent_profiles(user_id);

ALTER TABLE public.parent_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Parents can view own profile" ON public.parent_profiles;
CREATE POLICY "Parents can view own profile"
    ON public.parent_profiles FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Parents can update own profile" ON public.parent_profiles;
CREATE POLICY "Parents can update own profile"
    ON public.parent_profiles FOR UPDATE
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "System can insert parent profiles" ON public.parent_profiles;
CREATE POLICY "System can insert parent profiles"
    ON public.parent_profiles FOR INSERT
    WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE ON public.parent_profiles TO authenticated;

-- ============================================
-- 4. CREATE STORAGE BUCKET (landlord-documents)
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'landlord-documents',
    'landlord-documents',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for landlord-documents
DROP POLICY IF EXISTS "Users can upload to own folder" ON storage.objects;
CREATE POLICY "Users can upload to own folder"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'landlord-documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Users can view own documents" ON storage.objects;
CREATE POLICY "Users can view own documents"
ON storage.objects FOR SELECT TO authenticated
USING (
    bucket_id = 'landlord-documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- ============================================
-- DONE! 
-- ============================================
-- Now test registration at: http://localhost:5174/host/access
