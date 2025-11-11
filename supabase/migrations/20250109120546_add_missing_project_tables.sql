-- Location: supabase/migrations/20250109120546_add_missing_project_tables.sql
-- Schema Analysis: Existing tables (projects, user_profiles, project_components)
-- Integration Type: Addition - Adding missing tables referenced in application code
-- Dependencies: Existing projects, user_profiles tables

-- 1. Create project_steps table (referenced in application code)
CREATE TABLE public.project_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    duration TEXT DEFAULT '2:00',
    instructions JSONB DEFAULT '[]'::jsonb,
    tips TEXT,
    safety_notes JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create project_exports table (referenced in application code) 
CREATE TABLE public.project_exports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    export_type TEXT NOT NULL,
    format TEXT NOT NULL,
    download_url TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create project_images table (referenced in application code)
CREATE TABLE public.project_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT,
    mime_type TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create ai_analysis table (referenced in application code)
CREATE TABLE public.ai_analysis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    analysis_type TEXT NOT NULL,
    input_content TEXT,
    output_content JSONB,
    ai_model TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Add missing columns to project_components table
ALTER TABLE public.project_components 
ADD COLUMN IF NOT EXISTS name TEXT,
ADD COLUMN IF NOT EXISTS category TEXT,
ADD COLUMN IF NOT EXISTS image_alt TEXT;

-- Update existing component_name to name if name is null
UPDATE public.project_components 
SET name = component_name 
WHERE name IS NULL AND component_name IS NOT NULL;

-- 6. Add missing columns to projects table (referenced in application code)
ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS category TEXT,
ADD COLUMN IF NOT EXISTS priority TEXT,
ADD COLUMN IF NOT EXISTS markdown_file_path TEXT,
ADD COLUMN IF NOT EXISTS video_duration TEXT,
ADD COLUMN IF NOT EXISTS video_size_mb DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS total_steps INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS estimated_completion TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- 7. Create essential indexes
CREATE INDEX idx_project_steps_project_id ON public.project_steps(project_id);
CREATE INDEX idx_project_steps_step_number ON public.project_steps(project_id, step_number);
CREATE INDEX idx_project_exports_project_id ON public.project_exports(project_id);
CREATE INDEX idx_project_images_project_id ON public.project_images(project_id);
CREATE INDEX idx_ai_analysis_project_id ON public.ai_analysis(project_id);

-- 8. Enable RLS on new tables
ALTER TABLE public.project_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_analysis ENABLE ROW LEVEL SECURITY;

-- 9. Create RLS policies following Pattern 7 (Complex Relationships)
CREATE OR REPLACE FUNCTION public.can_access_project_data(project_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_uuid AND p.user_id = auth.uid()
)
$$;

-- Project Steps policies
CREATE POLICY "users_access_own_project_steps"
ON public.project_steps
FOR ALL
TO authenticated
USING (public.can_access_project_data(project_id))
WITH CHECK (public.can_access_project_data(project_id));

-- Project Exports policies  
CREATE POLICY "users_access_own_project_exports"
ON public.project_exports
FOR ALL
TO authenticated
USING (public.can_access_project_data(project_id))
WITH CHECK (public.can_access_project_data(project_id));

-- Project Images policies
CREATE POLICY "users_access_own_project_images" 
ON public.project_images
FOR ALL
TO authenticated
USING (public.can_access_project_data(project_id))
WITH CHECK (public.can_access_project_data(project_id));

-- AI Analysis policies
CREATE POLICY "users_access_own_ai_analysis"
ON public.ai_analysis
FOR ALL
TO authenticated
USING (public.can_access_project_data(project_id))
WITH CHECK (public.can_access_project_data(project_id));

-- 10. Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('project-files', 'project-files', false, 10485760, ARRAY['text/markdown', 'text/plain', 'application/pdf']::text[]),
    ('component-images', 'component-images', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']::text[])
ON CONFLICT (id) DO NOTHING;

-- 11. Storage RLS policies
CREATE POLICY "users_manage_project_files" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'project-files' AND owner = auth.uid())
WITH CHECK (bucket_id = 'project-files' AND owner = auth.uid());

CREATE POLICY "users_manage_component_images" ON storage.objects  
FOR ALL TO authenticated
USING (bucket_id = 'component-images' AND owner = auth.uid())
WITH CHECK (bucket_id = 'component-images' AND owner = auth.uid());

-- 12. Add trigger for updated_at timestamps
CREATE TRIGGER handle_updated_at_project_steps
BEFORE UPDATE ON public.project_steps
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 13. Sample data for testing relationships
DO $$
DECLARE
    existing_project_id UUID;
    existing_user_id UUID;
    step1_id UUID := gen_random_uuid();
    step2_id UUID := gen_random_uuid();
BEGIN
    -- Get existing project and user from current data
    SELECT id INTO existing_project_id FROM public.projects LIMIT 1;
    SELECT user_id INTO existing_user_id FROM public.projects WHERE id = existing_project_id;

    IF existing_project_id IS NOT NULL THEN
        -- Add project steps
        INSERT INTO public.project_steps (id, project_id, step_number, title, description, duration)
        VALUES 
            (step1_id, existing_project_id, 1, 'Preparation Phase', 'Gather all materials and tools needed', '5:00'),
            (step2_id, existing_project_id, 2, 'Assembly Phase', 'Begin assembling the main components', '10:00');

        -- Update project with step count
        UPDATE public.projects 
        SET total_steps = 2, 
            category = 'Tutorial',
            priority = 'high'
        WHERE id = existing_project_id;

        -- Link existing components to steps
        UPDATE public.project_components 
        SET 
            name = component_name,
            category = 'Hardware',
            image_alt = description || ' component image'
        WHERE project_id = existing_project_id;
    END IF;
END $$;