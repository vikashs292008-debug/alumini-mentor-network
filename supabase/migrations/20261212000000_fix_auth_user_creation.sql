-- ============================================================================
-- ATRIA COMMUNITY 2.0 — Auth Signup & User Management Repair (Non-Destructive)
-- Migration: 20261212000000_fix_auth_user_creation.sql
--
-- FIXES:
--   1. "Database error saving new user" during Supabase Auth signUp() / Add User
--   2. "Database error loading user" when deleting legacy seeded auth.users rows
--
-- SAFETY GUARANTEES:
--   * Zero DROP TABLE, TRUNCATE, or DELETE statements.
--   * Preserves all existing auth.users, profiles, mentors, posts & data.
--   * Idempotent: safe to run repeatedly in Supabase SQL Editor.
-- ============================================================================

-- 1. Harden public.handle_new_user() trigger function with explicit search_path,
--    safe null/empty fallbacks, graduation_year bounds check, and ON CONFLICT guards.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    assigned_role TEXT;
    user_name TEXT;
    user_dept TEXT;
    user_inst TEXT;
    grad_yr INTEGER;
BEGIN
    assigned_role := LOWER(COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'role'), ''), 'student'));
    -- Prevent public signup from self-assigning admin privilege
    IF assigned_role NOT IN ('student', 'mentor') THEN
        assigned_role := 'student';
    END IF;

    user_name := COALESCE(
        NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
        NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
        'Atria Member'
    );
    user_dept := COALESCE(
        NULLIF(TRIM(NEW.raw_user_meta_data->>'department'), ''),
        'Computer Science & Engineering'
    );
    user_inst := COALESCE(
        NULLIF(TRIM(NEW.raw_user_meta_data->>'institution'), ''),
        'Atria Institute of Technology'
    );

    BEGIN
        grad_yr := NULLIF(TRIM(NEW.raw_user_meta_data->>'graduation_year'), '')::INTEGER;
    EXCEPTION WHEN OTHERS THEN
        grad_yr := 2026;
    END;

    IF grad_yr IS NULL OR grad_yr < 1950 OR grad_yr > 2040 THEN
        grad_yr := 2026;
    END IF;

    INSERT INTO public.profiles (
        id,
        email,
        full_name,
        role,
        institution,
        department,
        graduation_year,
        profile_completion,
        account_status
    ) VALUES (
        NEW.id,
        NEW.email,
        user_name,
        assigned_role,
        user_inst,
        user_dept,
        grad_yr,
        CASE WHEN assigned_role = 'mentor' THEN 50 ELSE 40 END,
        'active'
    )
    ON CONFLICT (id) DO UPDATE SET
        email = COALESCE(EXCLUDED.email, public.profiles.email),
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        updated_at = NOW();

    IF assigned_role = 'mentor' THEN
        INSERT INTO public.mentor_profiles (
            profile_id,
            current_company,
            designation,
            industry,
            years_of_experience,
            expertise,
            skills,
            mentoring_topics,
            verification_status
        ) VALUES (
            NEW.id,
            COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'current_company'), ''), 'Technology Industry'),
            COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'designation'), ''), 'Senior Engineer / Consultant'),
            COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'industry'), ''), 'Software & Technology'),
            3,
            ARRAY['Career Guidance', 'System Design'],
            ARRAY['Software Engineering', 'Leadership'],
            ARRAY['Resume Review', 'Mock Interview', 'Career Transition'],
            'pending'
        )
        ON CONFLICT (profile_id) DO NOTHING;
    END IF;

    -- Backfill optional V2 identity tables safely without ever aborting signup
    IF to_regclass('public.user_roles') IS NOT NULL THEN
        BEGIN
            INSERT INTO public.user_roles (user_id, role_code)
            VALUES (NEW.id, assigned_role)
            ON CONFLICT (user_id, role_code) DO NOTHING;
        EXCEPTION WHEN OTHERS THEN
            NULL;
        END;
    END IF;

    IF to_regclass('public.user_preferences') IS NOT NULL THEN
        BEGIN
            INSERT INTO public.user_preferences (user_id)
            VALUES (NEW.id)
            ON CONFLICT (user_id) DO NOTHING;
        EXCEPTION WHEN OTHERS THEN
            NULL;
        END;
    END IF;

    RETURN NEW;
END;
$$;

-- 2. Re-bind auth.users trigger cleanly
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Ensure Supabase Auth service role has schema & trigger execution permissions
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_auth_admin') THEN
        GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
        GRANT EXECUTE ON FUNCTION public.handle_new_user() TO supabase_auth_admin;
        GRANT SELECT, INSERT, UPDATE ON public.profiles TO supabase_auth_admin;
        GRANT SELECT, INSERT, UPDATE ON public.mentor_profiles TO supabase_auth_admin;
    END IF;
END $$;

-- 4. Repair any NULL string token columns on legacy auth.users rows
--    (fixes "Database error loading user" when deleting/updating users in Auth Dashboard)
DO $$
DECLARE
    col_name TEXT;
    update_parts TEXT[] := ARRAY[]::TEXT[];
BEGIN
    FOR col_name IN
        SELECT column_name
        FROM information_schema.columns
        WHERE table_schema = 'auth'
          AND table_name = 'users'
          AND column_name IN (
              'confirmation_token',
              'recovery_token',
              'email_change_token_new',
              'email_change_token_current',
              'email_change',
              'reauthentication_token'
          )
    LOOP
        update_parts := array_append(
            update_parts,
            format('%I = COALESCE(%I, '''')', col_name, col_name)
        );
    END LOOP;

    IF array_length(update_parts, 1) > 0 THEN
        EXECUTE 'UPDATE auth.users SET ' || array_to_string(update_parts, ', ');
    END IF;
END $$;

-- 5. Diagnostic check: list active triggers on auth.users
SELECT trigger_name, action_timing, event_manipulation, action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'auth' AND event_object_table = 'users';
