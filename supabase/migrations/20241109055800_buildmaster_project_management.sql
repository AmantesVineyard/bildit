-- Location: supabase/migrations/20241109055800_buildmaster_project_management.sql
-- Schema Analysis: No existing project management tables found in wine social media schema
-- Integration Type: New module - Bildit AI project management system
-- Dependencies: Creating new project management system independent of existing wine tables

-- 1. Create ENUMs for project system
CREATE TYPE public.project_status AS ENUM ('uploading', 'processing', 'analyzing', 'generating', 'completed', 'failed');
CREATE TYPE public.project_category AS ENUM ('general', 'mechanical', 'electronic', 'structural', 'automotive', 'industrial');
CREATE TYPE public.project_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE public.processing_stage AS ENUM ('parsing_markdown', 'analyzing_components', 'generating_content', 'creating_video', 'finalizing');

-- 2. Core Tables
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    avatar_url TEXT DEFAULT '',
    role TEXT DEFAULT 'user',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    category public.project_category DEFAULT 'general',
    priority public.project_priority DEFAULT 'medium',
    status public.project_status DEFAULT 'uploading',
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    markdown_file_path TEXT, -- Storage path for uploaded markdown file
    markdown_content TEXT, -- Parsed markdown content
    thumbnail_url TEXT,
    video_url TEXT,
    video_duration TEXT,
    video_size_mb INTEGER,
    total_steps INTEGER DEFAULT 0,
    processing_stage public.processing_stage,
    processing_progress INTEGER DEFAULT 0,
    estimated_completion TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.project_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    duration TEXT,
    instructions JSONB DEFAULT '[]'::jsonb,
    tips TEXT,
    safety_notes JSONB DEFAULT '[]'::jsonb,
    animation_url TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.project_components (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    step_id UUID REFERENCES public.project_steps(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    step_index INTEGER,
    image_url TEXT,
    image_alt TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.project_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER,
    mime_type TEXT,
    uploaded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.project_exports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    export_type TEXT NOT NULL, -- 'interactive_guide', 'video_segments', 'pdf_report'
    format TEXT NOT NULL, -- 'html', 'mp4', 'pdf', 'zip'
    download_url TEXT NOT NULL,
    file_size_mb INTEGER,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.ai_analysis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    analysis_type TEXT NOT NULL, -- 'markdown_analysis', 'component_description', 'assembly_instructions'
    input_content TEXT NOT NULL,
    output_content JSONB NOT NULL,
    ai_model TEXT DEFAULT 'gemini-2.5-pro',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create storage buckets for files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('project-files', 'project-files', false, 52428800, ARRAY['text/markdown', 'text/plain']), -- 50MB for markdown files
    ('component-images', 'component-images', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']), -- 10MB for images
    ('project-videos', 'project-videos', false, 104857600, ARRAY['video/mp4', 'video/webm']); -- 100MB for videos

-- 4. Essential Indexes
CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_projects_created_at ON public.projects(created_at);
CREATE INDEX idx_project_steps_project_id ON public.project_steps(project_id);
CREATE INDEX idx_project_steps_step_number ON public.project_steps(project_id, step_number);
CREATE INDEX idx_project_components_project_id ON public.project_components(project_id);
CREATE INDEX idx_project_components_step_id ON public.project_components(step_id);
CREATE INDEX idx_project_images_project_id ON public.project_images(project_id);
CREATE INDEX idx_project_exports_project_id ON public.project_exports(project_id);
CREATE INDEX idx_ai_analysis_project_id ON public.ai_analysis(project_id);

-- 5. Functions
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name, avatar_url, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        COALESCE(NEW.raw_user_meta_data->>'role', 'user')
    );
    RETURN NEW;
END;
$$;

-- 6. Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_analysis ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies
-- Core user table - simple ownership
CREATE POLICY "users_manage_own_user_profiles"
ON public.user_profiles
FOR ALL
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Projects - simple user ownership
CREATE POLICY "users_manage_own_projects"
ON public.projects
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Project steps - access through project ownership
CREATE OR REPLACE FUNCTION public.user_owns_project(project_uuid UUID)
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

CREATE POLICY "users_access_own_project_steps"
ON public.project_steps
FOR ALL
TO authenticated
USING (public.user_owns_project(project_id))
WITH CHECK (public.user_owns_project(project_id));

CREATE POLICY "users_access_own_project_components"
ON public.project_components
FOR ALL
TO authenticated
USING (public.user_owns_project(project_id))
WITH CHECK (public.user_owns_project(project_id));

CREATE POLICY "users_access_own_project_images"
ON public.project_images
FOR ALL
TO authenticated
USING (public.user_owns_project(project_id))
WITH CHECK (public.user_owns_project(project_id));

CREATE POLICY "users_access_own_project_exports"
ON public.project_exports
FOR ALL
TO authenticated
USING (public.user_owns_project(project_id))
WITH CHECK (public.user_owns_project(project_id));

CREATE POLICY "users_access_own_ai_analysis"
ON public.ai_analysis
FOR ALL
TO authenticated
USING (public.user_owns_project(project_id))
WITH CHECK (public.user_owns_project(project_id));

-- Storage policies
CREATE POLICY "users_manage_own_project_files" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'project-files' AND owner = auth.uid())
WITH CHECK (bucket_id = 'project-files' AND owner = auth.uid());

CREATE POLICY "users_manage_own_component_images" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'component-images' AND owner = auth.uid())
WITH CHECK (bucket_id = 'component-images' AND owner = auth.uid());

CREATE POLICY "users_manage_own_project_videos" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'project-videos' AND owner = auth.uid())
WITH CHECK (bucket_id = 'project-videos' AND owner = auth.uid());

-- 8. Triggers
CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- 9. Sample data for Bildit AI
DO $$
DECLARE
    demo_user_id UUID := gen_random_uuid();
    admin_user_id UUID := gen_random_uuid();
    sample_project_id UUID := gen_random_uuid();
    sample_step1_id UUID := gen_random_uuid();
    sample_step2_id UUID := gen_random_uuid();
BEGIN
    -- Create demo auth users
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES
        (demo_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'demo@bildit.ai', crypt('demo123', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Demo Builder"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (admin_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'admin@bildit.ai', crypt('admin123', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Bildit AI Admin"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null);

    -- Create sample project
    INSERT INTO public.projects (id, name, description, category, priority, status, user_id, total_steps, completed_at, markdown_content)
    VALUES (
        sample_project_id,
        'Industrial Valve Assembly Guide',
        'Complete assembly guide for tri-clamp butterfly valve with pneumatic actuator. Includes step-by-step instructions for proper installation, torque specifications, and safety procedures.',
        'industrial',
        'high',
        'completed',
        demo_user_id,
        2,
        now(),
        '# Industrial Valve Assembly Guide

## Overview
Complete assembly guide for tri-clamp butterfly valve with pneumatic actuator.

## Components Required
- Valve Body (316L Stainless Steel)
- Butterfly Disc (PTFE Coated)
- Pneumatic Actuator
- Mounting Hardware

## Assembly Steps

### Step 1: Prepare Valve Body
Clean and inspect the valve body for any damage or debris.

**Instructions:**
- Remove valve body from packaging and inspect for shipping damage
- Clean all surfaces with isopropyl alcohol and lint-free cloth
- Check gasket seating surfaces for scratches or imperfections
- Verify part numbers match the assembly specification

**Safety Notes:**
- Always use clean tools and work in a dust-free environment
- Wear appropriate PPE including safety glasses and gloves

### Step 2: Install Butterfly Disc
Mount the butterfly disc into the valve body with proper alignment.

**Instructions:**
- Insert butterfly disc through valve body opening
- Align disc with shaft mounting holes
- Apply thread locker to shaft bolts
- Torque bolts to 25 Nm in cross pattern

**Quality Checks:**
- Verify disc rotates freely without binding
- Check alignment marks are properly positioned
- Confirm torque values meet specification'
    );

    -- Create sample steps
    INSERT INTO public.project_steps (id, project_id, step_number, title, description, duration, instructions, tips, safety_notes)
    VALUES 
        (sample_step1_id, sample_project_id, 1, 'Prepare Valve Body', 'Clean and inspect the valve body for any damage or debris', '1:30',
         '["Remove valve body from packaging and inspect for shipping damage", "Clean all surfaces with isopropyl alcohol and lint-free cloth", "Check gasket seating surfaces for scratches or imperfections", "Verify part numbers match the assembly specification"]'::jsonb,
         'Always use clean tools and work in a dust-free environment',
         '["Wear appropriate PPE including safety glasses and gloves", "Ensure work area is clean and well-lit"]'::jsonb),
        (sample_step2_id, sample_project_id, 2, 'Install Butterfly Disc', 'Mount the butterfly disc into the valve body with proper alignment', '2:15',
         '["Insert butterfly disc through valve body opening", "Align disc with shaft mounting holes", "Apply thread locker to shaft bolts", "Torque bolts to 25 Nm in cross pattern"]'::jsonb,
         'Use proper torque sequence for even bolt loading',
         '["Do not over-torque bolts as this may damage components", "Verify disc moves freely after installation"]'::jsonb);

    -- Create sample components
    INSERT INTO public.project_components (project_id, step_id, name, description, category, step_index, image_alt)
    VALUES 
        (sample_project_id, sample_step1_id, 'Valve Body', '316L stainless steel butterfly valve body with tri-clamp connections', 'Primary Component', 0, 'Stainless steel butterfly valve body with tri-clamp connections and polished finish'),
        (sample_project_id, sample_step1_id, 'Gasket Set', 'FDA approved silicone gaskets for sanitary connections', 'Sealing', 0, 'White silicone gaskets for tri-clamp valve connections in various sizes'),
        (sample_project_id, sample_step2_id, 'Butterfly Disc', 'Precision machined disc with PTFE coating for food grade applications', 'Moving Part', 1, 'Circular stainless steel butterfly disc with white PTFE coating and mounting holes'),
        (sample_project_id, sample_step2_id, 'Mounting Hardware', 'Stainless steel bolts, washers, and fasteners', 'Hardware', 1, 'Assorted stainless steel bolts, washers, and fasteners in organized tray');

    -- Create sample AI analysis record
    INSERT INTO public.ai_analysis (project_id, analysis_type, input_content, output_content, ai_model)
    VALUES (
        sample_project_id,
        'markdown_analysis',
        '# Industrial Valve Assembly Guide\n\nComplete assembly guide...',
        '{"complexityLevel": "moderate", "totalSteps": 2, "visualContentNeeded": {"images": [{"step": 1, "description": "Valve body preparation", "priority": "high"}], "videos": []}, "assemblySequence": ["Prepare Valve Body", "Install Butterfly Disc"], "recommendedStrategy": "Mixed content approach with images for static components and detailed instructions for assembly sequences.", "keyComponents": [{"name": "Valve Body", "visualType": "image", "complexity": "simple"}, {"name": "Butterfly Disc", "visualType": "image", "complexity": "moderate"}]}'::jsonb,
        'gemini-2.5-pro'
    );

END $$;