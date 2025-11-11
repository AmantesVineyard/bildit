-- Location: supabase/migrations/20251110031101_add_project_files_table.sql
-- Schema Analysis: Found project_images table pattern, missing project_files table
-- Integration Type: Addition - Create missing table for file metadata tracking
-- Dependencies: projects table (existing), can_access_project_data function (existing)

-- Create project_files table matching project_images pattern
CREATE TABLE public.project_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT,
    mime_type TEXT,
    file_type TEXT, -- 'markdown', 'document', 'text', etc.
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Follow existing index patterns from project_images
CREATE INDEX idx_project_files_project_id ON public.project_files(project_id);
CREATE INDEX idx_project_files_file_type ON public.project_files(file_type);

-- Enable RLS following existing patterns
ALTER TABLE public.project_files ENABLE ROW LEVEL SECURITY;

-- Use existing RLS function pattern (matching project_images policy)
CREATE POLICY "users_access_own_project_files"
ON public.project_files
FOR ALL
TO authenticated
USING (public.can_access_project_data(project_id))
WITH CHECK (public.can_access_project_data(project_id));

-- Add sample data matching existing project records
DO $$
DECLARE
    existing_project_id UUID;
BEGIN
    -- Get existing project ID from current data
    SELECT id INTO existing_project_id 
    FROM public.projects 
    WHERE markdown_file_path IS NOT NULL 
    LIMIT 1;
    
    -- Add file record for existing project if found
    IF existing_project_id IS NOT NULL THEN
        INSERT INTO public.project_files (
            project_id, 
            file_name, 
            file_path, 
            file_size, 
            mime_type, 
            file_type
        ) VALUES (
            existing_project_id,
            'project_guide.md',
            'demo/project_guide.md',
            2048,
            'text/markdown',
            'markdown'
        );
    ELSE
        -- Create demo file entry for testing
        INSERT INTO public.project_files (
            project_id, 
            file_name, 
            file_path, 
            file_size, 
            mime_type, 
            file_type
        ) VALUES (
            (SELECT id FROM public.projects LIMIT 1),
            'sample_guide.md',
            'demo/sample_guide.md',
            1536,
            'text/markdown',
            'markdown'
        );
    END IF;
END $$;