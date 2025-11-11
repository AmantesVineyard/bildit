-- 🎯 CRITICAL FIX: Storage RLS policies for markdown file uploads
-- This migration ensures proper storage policies for project-files bucket

-- Enable RLS on storage.objects if not already enabled
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'storage' 
        AND tablename = 'objects'
    ) THEN
        ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Drop existing policies to recreate them correctly
DROP POLICY IF EXISTS "users_manage_own_project_files" ON storage.objects;
DROP POLICY IF EXISTS "users_manage_own_component_images" ON storage.objects;

-- ✅ CORRECT: RLS policy for project-files bucket (markdown files)
CREATE POLICY "users_manage_own_project_files" ON storage.objects
FOR ALL TO authenticated
USING (
    bucket_id = 'project-files' AND 
    (owner = auth.uid() OR auth.uid()::text = (storage.foldername(name))[1])
)
WITH CHECK (
    bucket_id = 'project-files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
);

-- ✅ CORRECT: RLS policy for component-images bucket  
CREATE POLICY "users_manage_own_component_images" ON storage.objects
FOR ALL TO authenticated
USING (
    bucket_id = 'component-images' AND 
    (owner = auth.uid() OR auth.uid()::text = (storage.foldername(name))[1])
)
WITH CHECK (
    bucket_id = 'component-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
);

-- 🚨 CRITICAL: Ensure project-files bucket exists with proper configuration
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'project-files',
    'project-files',
    false, -- Private bucket for security
    52428800, -- 50MB limit for markdown files and documents
    ARRAY[
        'text/markdown',
        'text/plain', 
        'application/pdf',
        'text/x-markdown',
        'application/octet-stream'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    file_size_limit = 52428800,
    allowed_mime_types = ARRAY[
        'text/markdown',
        'text/plain',
        'application/pdf', 
        'text/x-markdown',
        'application/octet-stream'
    ];

-- 🚨 CRITICAL: Ensure component-images bucket exists with proper configuration  
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'component-images',
    'component-images', 
    false, -- Private bucket for security
    10485760, -- 10MB limit for images
    ARRAY[
        'image/jpeg',
        'image/png', 
        'image/webp',
        'image/gif',
        'image/svg+xml'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp', 
        'image/gif',
        'image/svg+xml'
    ];

-- 📝 Add helpful comment about storage usage
DO $$
BEGIN
    RAISE NOTICE 'Storage buckets configured successfully';
    RAISE NOTICE 'project-files: Private bucket for markdown files (50MB limit)';
    RAISE NOTICE 'component-images: Private bucket for component images (10MB limit)';
    RAISE NOTICE 'Users can only access files in their own folders (user_id/filename)';
END $$;