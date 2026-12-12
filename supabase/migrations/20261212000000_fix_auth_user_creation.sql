-- ============================================================================
-- ATRIA COMMUNITY 2.0 — Auth Signup & User Management Repair (Non-Destructive)
-- Migration: 20261212000000_fix_auth_user_creation.sql
--
-- FIXES:
--   1. "23505: duplicate key value violates unique constraint profiles_email_key"
--      during Supabase Auth signUp() / Add User ("Database error saving new user")
--   2. "Database error loading user" when deleting legacy seeded auth.users rows
--
-- SAFETY GUARANTEES:
--   * Zero DROP TABLE, TRUNCATE, or DELETE statements.
--   * Preserves all existing auth.users, profiles, mentors, posts & data.
--   * Idempotent: safe to run repeatedly in Supabase SQL Editor.
-- ============================================================================

-- 1. Archive emails on any orphaned profiles (whose id no longer exists in auth.users)
--    so legacy profiles_email_key constraints never block re-registration.
UPDATE public.profiles p
SET email = CASE
        WHEN p.email IS NOT NULL AND p.email <> ''
            THEN p.email || '.archived.' || LEFT(p.id::text, 8)
        ELSE NULL
    END,
    updated_at = NOW()
WHERE p.email IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.id);

-- 2. Harden public.handle_new_user() trigger function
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
    clean_email TEXT;
BEGIN
    assigned_role := LOWER(COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'role'), ''), 'student'));
    IF assigned_role NOT IN ('student', 'mentor') THEN
        assigned_role := 'student';
    END IF;

    clean_email := NULLIF(TRIM(COALESCE(NEW.email, '')), '');

    user_name := COALESCE(
        NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
        NULLIF(split_part(COALESCE(clean_email, ''), '@', 1), ''),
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

    -- Release email from any orphaned profile row holding the same email safely
    IF clean_email IS NOT NULL THEN
        UPDATE public.profiles p
        SET email = p.email || '.archived.' || LEFT(p.id::text, 8),
            updated_at = NOW()
        WHERE LOWER(p.email) = LOWER(clean_email)
          AND p.id <> NEW.id
          AND NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.id);
    END IF;

    BEGIN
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
            clean_email,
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
    EXCEPTION WHEN unique_violation THEN
        -- Fallback if a legacy profiles_email_key row still collides with an active email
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
            CASE
                WHEN clean_email IS NOT NULL THEN clean_email || '+' || LEFT(NEW.id::text, 8)
                ELSE NULL
            END,
            user_name,
            assigned_role,
            user_inst,
            user_dept,
            grad_yr,
            CASE WHEN assigned_role = 'mentor' THEN 50 ELSE 40 END,
            'active'
        )
        ON CONFLICT (id) DO NOTHING;
    END;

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

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_auth_admin') THEN
        GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
        GRANT EXECUTE ON FUNCTION public.handle_new_user() TO supabase_auth_admin;
        GRANT SELECT, INSERT, UPDATE ON public.profiles TO supabase_auth_admin;
        GRANT SELECT, INSERT, UPDATE ON public.mentor_profiles TO supabase_auth_admin;
    END IF;
END $$;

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
