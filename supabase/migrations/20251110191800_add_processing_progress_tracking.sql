-- Location: supabase/migrations/20251110191800_add_processing_progress_tracking.sql
-- Schema Analysis: Existing projects table with processing_progress, processing_stage, ai_analysis table
-- Integration Type: Additive - Adding detailed progress tracking
-- Dependencies: projects, user_profiles (existing tables)

-- Add detailed progress tracking table for individual processing stages
CREATE TABLE public.processing_progress_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    stage_name TEXT NOT NULL,
    stage_type TEXT NOT NULL, -- 'analyzing', 'generating_images', 'creating_video', 'finalizing'
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    estimated_completion TIMESTAMPTZ,
    error_message TEXT,
    stage_data JSONB DEFAULT '{}'::jsonb, -- Store stage-specific data like file URLs, component counts, etc.
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Add component-level progress tracking
CREATE TABLE public.component_progress_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    component_type TEXT NOT NULL, -- 'guide', 'video_guide', 'comprehensive_guide', 'component_gallery'
    component_name TEXT NOT NULL,
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    is_interactive BOOLEAN DEFAULT false, -- Whether the component is ready for user interaction
    file_url TEXT, -- URL to generated file (video, PDF, etc.)
    file_size_mb NUMERIC,
    processing_details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for efficient querying
CREATE INDEX idx_processing_progress_tracking_project_id ON public.processing_progress_tracking(project_id);
CREATE INDEX idx_processing_progress_tracking_stage_type ON public.processing_progress_tracking(stage_type);
CREATE INDEX idx_processing_progress_tracking_status ON public.processing_progress_tracking(status);

CREATE INDEX idx_component_progress_tracking_project_id ON public.component_progress_tracking(project_id);
CREATE INDEX idx_component_progress_tracking_component_type ON public.component_progress_tracking(component_type);
CREATE INDEX idx_component_progress_tracking_status ON public.component_progress_tracking(status);
CREATE INDEX idx_component_progress_tracking_interactive ON public.component_progress_tracking(is_interactive);

-- Add trigger for updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at_progress_tracking()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

CREATE TRIGGER handle_updated_at_processing_progress_tracking
    BEFORE UPDATE ON public.processing_progress_tracking
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at_progress_tracking();

CREATE TRIGGER handle_updated_at_component_progress_tracking
    BEFORE UPDATE ON public.component_progress_tracking
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at_progress_tracking();

-- Enable RLS on new tables
ALTER TABLE public.processing_progress_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.component_progress_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policies using Pattern 5 (User Validation for non-user tables)
CREATE OR REPLACE FUNCTION public.can_access_project_progress(project_uuid UUID)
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

CREATE POLICY "users_access_own_project_progress"
ON public.processing_progress_tracking
FOR ALL
TO authenticated
USING (public.can_access_project_progress(project_id))
WITH CHECK (public.can_access_project_progress(project_id));

CREATE POLICY "users_access_own_component_progress"
ON public.component_progress_tracking
FOR ALL
TO authenticated
USING (public.can_access_project_progress(project_id))
WITH CHECK (public.can_access_project_progress(project_id));

-- Helper function to initialize progress tracking for a project
CREATE OR REPLACE FUNCTION public.initialize_progress_tracking(project_uuid UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Initialize processing stages
    INSERT INTO public.processing_progress_tracking (project_id, stage_name, stage_type, status)
    VALUES 
        (project_uuid, 'Markdown Analysis', 'analyzing', 'pending'),
        (project_uuid, 'Component Generation', 'generating_images', 'pending'),
        (project_uuid, 'Media Processing', 'creating_video', 'pending'),
        (project_uuid, 'Content Integration', 'finalizing', 'pending');

    -- Initialize component tracking
    INSERT INTO public.component_progress_tracking (project_id, component_type, component_name, status)
    VALUES 
        (project_uuid, 'guide', 'Interactive Step Guide', 'pending'),
        (project_uuid, 'video_guide', 'Video Tutorial', 'pending'),
        (project_uuid, 'comprehensive_guide', 'Comprehensive Manual', 'pending'),
        (project_uuid, 'component_gallery', 'Component Gallery', 'pending');
END;
$$;

-- Helper function to update stage progress
CREATE OR REPLACE FUNCTION public.update_stage_progress(
    project_uuid UUID,
    stage_type_param TEXT,
    progress_percent INTEGER,
    status_param TEXT DEFAULT NULL,
    error_msg TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.processing_progress_tracking
    SET 
        progress_percentage = progress_percent,
        status = COALESCE(status_param, 
            CASE 
                WHEN progress_percent = 0 THEN 'pending'
                WHEN progress_percent = 100 THEN 'completed'
                ELSE 'processing'
            END
        ),
        started_at = CASE 
            WHEN started_at IS NULL AND progress_percent > 0 THEN CURRENT_TIMESTAMP
            ELSE started_at
        END,
        completed_at = CASE 
            WHEN progress_percent = 100 THEN CURRENT_TIMESTAMP
            ELSE completed_at
        END,
        error_message = error_msg,
        updated_at = CURRENT_TIMESTAMP
    WHERE project_id = project_uuid AND stage_type = stage_type_param;
END;
$$;

-- Helper function to update component progress
CREATE OR REPLACE FUNCTION public.update_component_progress(
    project_uuid UUID,
    component_type_param TEXT,
    progress_percent INTEGER,
    is_ready_for_interaction BOOLEAN DEFAULT false,
    file_url_param TEXT DEFAULT NULL,
    processing_data JSONB DEFAULT '{}'::jsonb
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.component_progress_tracking
    SET 
        progress_percentage = progress_percent,
        status = CASE 
            WHEN progress_percent = 0 THEN 'pending'
            WHEN progress_percent = 100 THEN 'completed'
            ELSE 'processing'
        END,
        is_interactive = is_ready_for_interaction,
        file_url = COALESCE(file_url_param, file_url),
        processing_details = processing_data,
        updated_at = CURRENT_TIMESTAMP
    WHERE project_id = project_uuid AND component_type = component_type_param;
END;
$$;

-- Function to get comprehensive progress overview
CREATE OR REPLACE FUNCTION public.get_project_progress_overview(project_uuid UUID)
RETURNS TABLE(
    overall_progress INTEGER,
    current_stage TEXT,
    stages JSONB,
    components JSONB,
    is_ready_for_viewing BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    stage_data JSONB;
    component_data JSONB;
    avg_progress INTEGER;
    ready_components INTEGER;
    total_components INTEGER;
BEGIN
    -- Get stages data
    SELECT COALESCE(jsonb_agg(
        jsonb_build_object(
            'stage_name', stage_name,
            'stage_type', stage_type,
            'progress', progress_percentage,
            'status', status,
            'started_at', started_at,
            'completed_at', completed_at,
            'estimated_completion', estimated_completion,
            'error_message', error_message
        ) ORDER BY 
            CASE stage_type 
                WHEN 'analyzing' THEN 1
                WHEN 'generating_images' THEN 2
                WHEN 'creating_video' THEN 3
                WHEN 'finalizing' THEN 4
                ELSE 5
            END
    ), '[]'::jsonb) INTO stage_data
    FROM public.processing_progress_tracking
    WHERE project_id = project_uuid;

    -- Get components data
    SELECT COALESCE(jsonb_agg(
        jsonb_build_object(
            'component_type', component_type,
            'component_name', component_name,
            'progress', progress_percentage,
            'status', status,
            'is_interactive', is_interactive,
            'file_url', file_url,
            'file_size_mb', file_size_mb
        ) ORDER BY component_type
    ), '[]'::jsonb) INTO component_data
    FROM public.component_progress_tracking
    WHERE project_id = project_uuid;

    -- Calculate overall progress
    SELECT COALESCE(AVG(progress_percentage)::INTEGER, 0) INTO avg_progress
    FROM public.processing_progress_tracking
    WHERE project_id = project_uuid;

    -- Count ready components
    SELECT COUNT(*) FILTER (WHERE is_interactive = true), COUNT(*)
    INTO ready_components, total_components
    FROM public.component_progress_tracking
    WHERE project_id = project_uuid;

    -- Get current stage
    SELECT COALESCE(stage_name, 'Preparing...')
    INTO current_stage
    FROM public.processing_progress_tracking
    WHERE project_id = project_uuid 
    AND status IN ('processing', 'pending')
    ORDER BY 
        CASE stage_type 
            WHEN 'analyzing' THEN 1
            WHEN 'generating_images' THEN 2
            WHEN 'creating_video' THEN 3
            WHEN 'finalizing' THEN 4
            ELSE 5
        END
    LIMIT 1;

    RETURN QUERY SELECT
        avg_progress,
        current_stage,
        stage_data,
        component_data,
        (ready_components = total_components AND total_components > 0)::BOOLEAN;
END;
$$;

-- Add sample progress data for existing projects (for testing)
DO $$
DECLARE
    existing_project_id UUID;
BEGIN
    -- Get a sample project ID from existing projects
    SELECT id INTO existing_project_id 
    FROM public.projects 
    WHERE status = 'processing' OR status = 'completed'
    LIMIT 1;

    -- Initialize progress tracking for sample project if found
    IF existing_project_id IS NOT NULL THEN
        -- Initialize tracking
        PERFORM public.initialize_progress_tracking(existing_project_id);
        
        -- Simulate some progress for demonstration
        PERFORM public.update_stage_progress(existing_project_id, 'analyzing', 100, 'completed');
        PERFORM public.update_stage_progress(existing_project_id, 'generating_images', 65, 'processing');
        PERFORM public.update_stage_progress(existing_project_id, 'creating_video', 20, 'processing');
        PERFORM public.update_stage_progress(existing_project_id, 'finalizing', 0, 'pending');

        -- Update component progress
        PERFORM public.update_component_progress(existing_project_id, 'guide', 80, true);
        PERFORM public.update_component_progress(existing_project_id, 'video_guide', 45, false);
        PERFORM public.update_component_progress(existing_project_id, 'comprehensive_guide', 90, true);
        PERFORM public.update_component_progress(existing_project_id, 'component_gallery', 100, true);

        RAISE NOTICE 'Sample progress tracking initialized for project: %', existing_project_id;
    ELSE
        RAISE NOTICE 'No existing projects found for progress tracking initialization';
    END IF;
END $$;