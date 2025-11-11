-- 🚨 CRITICAL: Ensure proper storage setup for markdown file uploads
-- Migration: Verify storage buckets and RLS policies exist

-- Verify project-files bucket exists (private bucket for markdown files)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'project-files',
    'project-files', 
    false,  -- PRIVATE
    104857600, -- 100MB (large enough for big markdown files)
    ARRAY['text/markdown', 'text/plain', 'application/octet-stream']
) ON CONFLICT (id) DO NOTHING;

-- Verify component-images bucket exists (private bucket for component images)  
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'component-images',
    'component-images',
    false,  -- PRIVATE  
    52428800, -- 50MB
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp']
) ON CONFLICT (id) DO NOTHING;

-- 🔧 FIXED: Drop existing policies before creating new ones (PostgreSQL doesn't support IF NOT EXISTS with CREATE POLICY)
DROP POLICY IF EXISTS "users_manage_project_files" ON storage.objects;
DROP POLICY IF EXISTS "users_manage_component_images" ON storage.objects;

-- RLS Policy: Users can manage their own files in project-files bucket
CREATE POLICY "users_manage_project_files" ON storage.objects
FOR ALL TO authenticated
USING (
    bucket_id = 'project-files' 
    AND owner = auth.uid()
    AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
    bucket_id = 'project-files' 
    AND owner = auth.uid()
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- RLS Policy: Users can manage their own files in component-images bucket
CREATE POLICY "users_manage_component_images" ON storage.objects  
FOR ALL TO authenticated
USING (
    bucket_id = 'component-images' 
    AND owner = auth.uid()
    AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
    bucket_id = 'component-images' 
    AND owner = auth.uid()
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Update projects table to ensure proper indexing for markdown content searches
CREATE INDEX IF NOT EXISTS idx_projects_markdown_content 
ON projects (id) 
WHERE markdown_content IS NOT NULL;

-- Update projects table to ensure proper indexing for file path searches
CREATE INDEX IF NOT EXISTS idx_projects_markdown_file_path 
ON projects (id) 
WHERE markdown_file_path IS NOT NULL;

-- Add helpful comments
COMMENT ON COLUMN projects.markdown_content IS 'Raw markdown content uploaded by user for AI processing';
COMMENT ON COLUMN projects.markdown_file_path IS 'Storage path to uploaded markdown file in project-files bucket';

-- Verify project_images table has proper indexes  
CREATE INDEX IF NOT EXISTS idx_project_images_project_id_path
ON project_images (project_id, file_path);

-- Add sample notification for successful setup
DO $$ 
BEGIN 
    RAISE NOTICE 'Storage setup completed - project-files and component-images buckets configured with proper RLS policies';
END $$;