-- Fix authentication by adding auth.users entries for existing demo users
-- Schema Analysis: user_profiles table exists with demo users admin@bildit.ai and demo@bildit.ai
-- Integration Type: Fix existing authentication by syncing auth.users with user_profiles
-- Dependencies: user_profiles table (already exists)

-- Add auth.users entries that match existing user_profiles
-- This allows the demo credentials shown in the signin form to actually work
DO $$
DECLARE
    admin_user_id UUID := '3eb006c0-febd-40a6-aaf6-3944427766ca';
    demo_user_id UUID := 'c844574c-31c4-46a7-89f5-0419b696c297';
BEGIN
    -- Insert admin user into auth.users (matches existing user_profiles entry)
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES
        (admin_user_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'admin@bildit.ai', crypt('admin123', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Admin User", "role": "admin"}'::jsonb, 
         '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null);

    -- Insert demo user into auth.users (matches existing user_profiles entry)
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
         '{"full_name": "Demo User", "role": "user"}'::jsonb, 
         '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null);

EXCEPTION
    WHEN unique_violation THEN
        -- Users already exist, ignore
        RAISE NOTICE 'Demo users already exist in auth.users';
    WHEN OTHERS THEN
        RAISE NOTICE 'Error creating demo users: %', SQLERRM;
END $$;

-- Add cleanup function for testing
CREATE OR REPLACE FUNCTION public.cleanup_demo_users()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Remove demo users if needed for testing
    DELETE FROM auth.users 
    WHERE email IN ('admin@bildit.ai', 'demo@bildit.ai');
    
    RAISE NOTICE 'Demo users cleaned up from auth.users';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Cleanup failed: %', SQLERRM;
END $$;