-- Location: supabase/migrations/20250109134032_add_demo_auth_users.sql
-- Schema Analysis: Complete bildit.ai schema exists with user_profiles, projects, and all related tables
-- Integration Type: Add missing auth.users for existing user_profiles
-- Dependencies: Existing user_profiles table with admin@bildit.ai and demo@bildit.ai

-- Add auth.users entries for existing user_profiles to enable signin
DO $$
DECLARE
    admin_profile_id UUID;
    demo_profile_id UUID;
BEGIN
    -- Get existing user_profiles IDs
    SELECT id INTO admin_profile_id FROM public.user_profiles WHERE email = 'admin@bildit.ai' LIMIT 1;
    SELECT id INTO demo_profile_id FROM public.user_profiles WHERE email = 'demo@bildit.ai' LIMIT 1;

    -- Only create auth.users if user_profiles exist but auth.users don't
    IF admin_profile_id IS NOT NULL THEN
        -- Check if auth.users already exists
        IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = admin_profile_id) THEN
            INSERT INTO auth.users (
                id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
                created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
                is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
                recovery_token, recovery_sent_at, email_change_token_new, email_change,
                email_change_sent_at, email_change_token_current, email_change_confirm_status,
                reauthentication_token, reauthentication_sent_at, phone, phone_change,
                phone_change_token, phone_change_sent_at, banned_until, deleted_at
            ) VALUES (
                admin_profile_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
                'admin@bildit.ai', crypt('admin123', gen_salt('bf', 10)), now(), now(), now(),
                '{"full_name": "Admin User", "role": "admin"}'::jsonb, 
                '{"provider": "email", "providers": ["email"]}'::jsonb,
                false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null, null, null
            );
        END IF;
    END IF;

    IF demo_profile_id IS NOT NULL THEN
        -- Check if auth.users already exists  
        IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = demo_profile_id) THEN
            INSERT INTO auth.users (
                id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
                created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
                is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
                recovery_token, recovery_sent_at, email_change_token_new, email_change,
                email_change_sent_at, email_change_token_current, email_change_confirm_status,
                reauthentication_token, reauthentication_sent_at, phone, phone_change,
                phone_change_token, phone_change_sent_at, banned_until, deleted_at
            ) VALUES (
                demo_profile_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
                'demo@bildit.ai', crypt('demo123', gen_salt('bf', 10)), now(), now(), now(),
                '{"full_name": "Demo User", "role": "user"}'::jsonb,
                '{"provider": "email", "providers": ["email"]}'::jsonb,
                false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null, null, null
            );
        END IF;
    END IF;

    RAISE NOTICE 'Auth users created successfully for existing profiles';

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Error creating auth users: %', SQLERRM;
END $$;