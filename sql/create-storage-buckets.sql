-- Create storage buckets for file uploads
-- Run this in Supabase SQL Editor

-- Create landlord-documents bucket for business permits and property documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'landlord-documents',
    'landlord-documents',
    true,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Create student-documents bucket for government IDs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'student-documents',
    'student-documents',
    true,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/png', 'image/jpg']
)
ON CONFLICT (id) DO NOTHING;

-- Create review-photos bucket for review images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'review-photos',
    'review-photos',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/jpg']
)
ON CONFLICT (id) DO NOTHING;

-- Create property-photos bucket for boarding house and room images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'property-photos',
    'property-photos',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/jpg']
)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for landlord-documents bucket
-- Allow authenticated users to upload to their own folder
CREATE POLICY "Users can upload to own folder in landlord-documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'landlord-documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to view their own documents
CREATE POLICY "Users can view own documents in landlord-documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'landlord-documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow admins to view all documents
CREATE POLICY "Admins can view all landlord-documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'landlord-documents' AND
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role = 'admin'
    )
);

-- Allow users to update their own documents
CREATE POLICY "Users can update own documents in landlord-documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (
    bucket_id = 'landlord-documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own documents
CREATE POLICY "Users can delete own documents in landlord-documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
    bucket_id = 'landlord-documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- Set up storage policies for student-documents bucket
-- Allow authenticated users to upload to their own folder
CREATE POLICY "Users can upload to own folder in student-documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'student-documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to view their own documents
CREATE POLICY "Users can view own documents in student-documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'student-documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow admins to view all documents
CREATE POLICY "Admins can view all student-documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'student-documents' AND
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role = 'admin'
    )
);

-- Set up storage policies for review-photos bucket
-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload review-photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'review-photos');

-- Allow public to view review photos
CREATE POLICY "Public can view review-photos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'review-photos');

-- Set up storage policies for property-photos bucket
-- Allow landlords to upload property photos
CREATE POLICY "Landlords can upload property-photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'property-photos' AND
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role = 'landlord'
    )
);

-- Allow public to view property photos
CREATE POLICY "Public can view property-photos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'property-photos');

-- Allow landlords to update their property photos
CREATE POLICY "Landlords can update property-photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (
    bucket_id = 'property-photos' AND
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role = 'landlord'
    )
);

-- Allow landlords to delete their property photos
CREATE POLICY "Landlords can delete property-photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
    bucket_id = 'property-photos' AND
    EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = auth.uid()
        AND users.role = 'landlord'
    )
);
