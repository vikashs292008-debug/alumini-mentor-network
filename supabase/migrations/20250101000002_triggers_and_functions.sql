-- ============================================================================
-- AlumniConnect Database Schema Migration: Triggers, Functions & RPC
-- Migration: 20250101000002_triggers_and_functions.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. AUTH USER CREATION HOOK
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    assigned_role TEXT;
    user_name TEXT;
    user_dept TEXT;
    grad_yr INTEGER;
BEGIN
    assigned_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
    -- Guarantee that public registration cannot create an admin account
    IF assigned_role NOT IN ('student', 'mentor') THEN
        assigned_role := 'student';
    END IF;

    user_name := COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1));
    user_dept := COALESCE(new.raw_user_meta_data->>'department', 'Computer Science & Engineering');
    
    BEGIN
        grad_yr := (new.raw_user_meta_data->>'graduation_year')::INTEGER;
    EXCEPTION WHEN OTHERS THEN
        grad_yr := 2025;
    END;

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
        new.id,
        new.email,
        user_name,
        assigned_role,
        COALESCE(new.raw_user_meta_data->>'institution', 'Atria Institute of Technology'),
        user_dept,
        grad_yr,
        CASE WHEN assigned_role = 'mentor' THEN 50 ELSE 40 END,
        'active'
    );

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
            new.id,
            COALESCE(new.raw_user_meta_data->>'current_company', 'Technology Industry'),
            COALESCE(new.raw_user_meta_data->>'designation', 'Senior Engineer / Consultant'),
            COALESCE(new.raw_user_meta_data->>'industry', 'Software & Technology'),
            3,
            ARRAY['Career Guidance', 'System Design'],
            ARRAY['Software Engineering', 'Leadership'],
            ARRAY['Resume Review', 'Mock Interview', 'Career Transition'],
            'pending'
        );
    END IF;

    RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. SECURE RPC: ACCEPT MENTORSHIP REQUEST
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.accept_mentorship_request(
    p_request_id UUID,
    p_response TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_req RECORD;
    v_conversation_id UUID;
BEGIN
    SELECT * INTO v_req FROM public.mentorship_requests WHERE id = p_request_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Mentorship request not found';
    END IF;

    IF v_req.mentor_id <> auth.uid() AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized: only assigned mentor can accept this request';
    END IF;

    IF v_req.status <> 'pending' THEN
        RAISE EXCEPTION 'Request cannot be accepted from state %', v_req.status;
    END IF;

    UPDATE public.mentorship_requests
    SET status = 'accepted',
        mentor_response = p_response,
        updated_at = NOW()
    WHERE id = p_request_id;

    -- Ensure conversation exists
    INSERT INTO public.conversations (mentorship_request_id, student_id, mentor_id)
    VALUES (p_request_id, v_req.student_id, v_req.mentor_id)
    ON CONFLICT (mentorship_request_id) DO NOTHING
    RETURNING id INTO v_conversation_id;

    -- Send notification to student
    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_req.student_id,
        'request_accepted',
        'Mentorship Request Accepted! 🎉',
        'Your mentorship request has been accepted. You can now coordinate session times and message your mentor.',
        'mentorship_request',
        p_request_id
    );

    -- Audit log
    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (auth.uid(), 'accept_request', 'mentorship_request', p_request_id, jsonb_build_object('response', p_response));

    RETURN jsonb_build_object('success', true, 'status', 'accepted', 'conversation_id', v_conversation_id);
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. SECURE RPC: DECLINE MENTORSHIP REQUEST
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.decline_mentorship_request(
    p_request_id UUID,
    p_reason TEXT DEFAULT 'Unavailable at requested time'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_req RECORD;
BEGIN
    SELECT * INTO v_req FROM public.mentorship_requests WHERE id = p_request_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Mentorship request not found';
    END IF;

    IF v_req.mentor_id <> auth.uid() AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized: only assigned mentor can decline';
    END IF;

    IF v_req.status <> 'pending' THEN
        RAISE EXCEPTION 'Request cannot be declined from state %', v_req.status;
    END IF;

    UPDATE public.mentorship_requests
    SET status = 'declined',
        mentor_response = p_reason,
        updated_at = NOW()
    WHERE id = p_request_id;

    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_req.student_id,
        'request_declined',
        'Mentorship Request Update',
        'The mentor was unable to accept your request at this time: ' || p_reason,
        'mentorship_request',
        p_request_id
    );

    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (auth.uid(), 'decline_request', 'mentorship_request', p_request_id, jsonb_build_object('reason', p_reason));

    RETURN jsonb_build_object('success', true, 'status', 'declined');
END;
$$;

-- ----------------------------------------------------------------------------
-- 4. SECURE RPC: SCHEDULE SESSION WITH CONFLICT DETECTION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.schedule_mentorship_session(
    p_request_id UUID,
    p_title TEXT,
    p_start_at TIMESTAMPTZ,
    p_end_at TIMESTAMPTZ,
    p_meeting_method TEXT,
    p_meeting_url TEXT,
    p_location_description TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_req RECORD;
    v_conflict_count INTEGER;
    v_session_id UUID;
BEGIN
    SELECT * INTO v_req FROM public.mentorship_requests WHERE id = p_request_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Mentorship request not found';
    END IF;

    IF v_req.mentor_id <> auth.uid() AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized: only mentor can schedule session';
    END IF;

    IF p_end_at <= p_start_at THEN
        RAISE EXCEPTION 'Session end time must be after start time';
    END IF;

    -- Check for conflicting sessions for mentor
    SELECT COUNT(*) INTO v_conflict_count
    FROM public.mentorship_sessions
    WHERE mentor_id = v_req.mentor_id
      AND status = 'scheduled'
      AND (start_at, end_at) OVERLAPS (p_start_at, p_end_at);

    IF v_conflict_count > 0 THEN
        RAISE EXCEPTION 'Time slot conflicts with another confirmed mentoring session';
    END IF;

    INSERT INTO public.mentorship_sessions (
        request_id,
        student_id,
        mentor_id,
        title,
        start_at,
        end_at,
        meeting_method,
        meeting_url,
        location_description,
        status
    ) VALUES (
        p_request_id,
        v_req.student_id,
        v_req.mentor_id,
        COALESCE(p_title, 'Mentorship Session: ' || v_req.topic),
        p_start_at,
        p_end_at,
        p_meeting_method,
        p_meeting_url,
        p_location_description,
        'scheduled'
    ) RETURNING id INTO v_session_id;

    -- Notify student
    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_req.student_id,
        'session_scheduled',
        'Mentorship Session Confirmed! 📅',
        'Your mentor has scheduled your session for ' || to_char(p_start_at, 'Mon DD, YYYY at HH24:MI UTC'),
        'mentorship_session',
        v_session_id
    );

    RETURN jsonb_build_object('success', true, 'session_id', v_session_id);
END;
$$;

-- ----------------------------------------------------------------------------
-- 5. SECURE RPC: COMPLETE SESSION & SUBMIT FEEDBACK
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.complete_mentorship_session(p_session_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_sess RECORD;
BEGIN
    SELECT * INTO v_sess FROM public.mentorship_sessions WHERE id = p_session_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Session not found';
    END IF;

    IF v_sess.mentor_id <> auth.uid() AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized';
    END IF;

    UPDATE public.mentorship_sessions
    SET status = 'completed',
        completed_at = NOW(),
        updated_at = NOW()
    WHERE id = p_session_id;

    UPDATE public.mentorship_requests
    SET status = 'completed',
        updated_at = NOW()
    WHERE id = v_sess.request_id;

    UPDATE public.mentor_profiles
    SET total_sessions_completed = total_sessions_completed + 1
    WHERE profile_id = v_sess.mentor_id;

    -- Prompt student for feedback
    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_sess.student_id,
        'feedback_received',
        'How was your mentorship session?',
        'Your session has been marked as completed. Please leave a rating and brief review to help your mentor!',
        'mentorship_session',
        p_session_id
    );

    RETURN jsonb_build_object('success', true, 'status', 'completed');
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_session_feedback(
    p_session_id UUID,
    p_rating INTEGER,
    p_review TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_sess RECORD;
    v_new_avg NUMERIC(3, 2);
    v_new_total INTEGER;
BEGIN
    SELECT * INTO v_sess FROM public.mentorship_sessions WHERE id = p_session_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Session not found';
    END IF;

    IF v_sess.student_id <> auth.uid() THEN
        RAISE EXCEPTION 'Only the student participant can submit feedback';
    END IF;

    IF v_sess.status <> 'completed' THEN
        RAISE EXCEPTION 'Feedback can only be submitted for completed sessions';
    END IF;

    INSERT INTO public.feedback (
        session_id,
        student_id,
        mentor_id,
        rating,
        review,
        moderation_status
    ) VALUES (
        p_session_id,
        auth.uid(),
        v_sess.mentor_id,
        p_rating,
        p_review,
        'approved'
    );

    -- Recalculate average rating for mentor
    SELECT COALESCE(ROUND(AVG(rating)::numeric, 2), 0.0), COUNT(*)
    INTO v_new_avg, v_new_total
    FROM public.feedback
    WHERE mentor_id = v_sess.mentor_id AND moderation_status = 'approved';

    UPDATE public.mentor_profiles
    SET average_rating = v_new_avg,
        total_reviews = v_new_total,
        updated_at = NOW()
    WHERE profile_id = v_sess.mentor_id;

    -- Notify mentor
    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        v_sess.mentor_id,
        'feedback_received',
        'New Feedback Received ⭐',
        'A student left you a ' || p_rating || '-star review for your completed session.',
        'feedback',
        p_session_id
    );

    RETURN jsonb_build_object('success', true, 'rating', p_rating, 'average_rating', v_new_avg);
END;
$$;

-- ----------------------------------------------------------------------------
-- 6. SECURE RPC: ADMIN MENTOR VERIFICATION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_verify_mentor(
    p_mentor_id UUID,
    p_action TEXT, -- 'approved' or 'rejected'
    p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only administrators can verify mentors';
    END IF;

    IF p_action NOT IN ('approved', 'rejected') THEN
        RAISE EXCEPTION 'Invalid verification action';
    END IF;

    UPDATE public.mentor_profiles
    SET verification_status = p_action,
        verified_at = CASE WHEN p_action = 'approved' THEN NOW() ELSE NULL END,
        verified_by = auth.uid(),
        verification_notes = p_notes,
        updated_at = NOW()
    WHERE profile_id = p_mentor_id;

    INSERT INTO public.notifications (
        recipient_id,
        type,
        title,
        body,
        related_entity_type,
        related_entity_id
    ) VALUES (
        p_mentor_id,
        'mentor_approved',
        CASE WHEN p_action = 'approved' THEN 'Mentor Application Approved! 🚀' ELSE 'Mentor Application Update' END,
        CASE WHEN p_action = 'approved'
             THEN 'Congratulations! Your mentor profile is now verified and students can book mentorship sessions with you.'
             ELSE 'Your mentor application could not be verified at this time: ' || COALESCE(p_notes, 'Requirements not met.')
        END,
        'mentor_profile',
        p_mentor_id
    );

    INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    VALUES (auth.uid(), 'verify_mentor', 'mentor_profile', p_mentor_id, jsonb_build_object('status', p_action, 'notes', p_notes));

    RETURN jsonb_build_object('success', true, 'status', p_action);
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. SECURE RPC: EVENT REGISTRATION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.register_for_event(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_evt RECORD;
    v_already_registered BOOLEAN;
BEGIN
    SELECT * INTO v_evt FROM public.events WHERE id = p_event_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Event not found';
    END IF;

    IF v_evt.status <> 'published' THEN
        RAISE EXCEPTION 'Event is not open for registration';
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM public.event_registrations
        WHERE event_id = p_event_id AND user_id = auth.uid()
    ) INTO v_already_registered;

    IF v_already_registered THEN
        RAISE EXCEPTION 'You are already registered for this event';
    END IF;

    IF v_evt.registered_count >= v_evt.capacity THEN
        RAISE EXCEPTION 'Event has reached maximum capacity';
    END IF;

    INSERT INTO public.event_registrations (event_id, user_id, registration_status)
    VALUES (p_event_id, auth.uid(), 'registered');

    UPDATE public.events
    SET registered_count = registered_count + 1
    WHERE id = p_event_id;

    RETURN jsonb_build_object('success', true, 'registered_count', v_evt.registered_count + 1);
END;
$$;

-- ----------------------------------------------------------------------------
-- 8. COMPOSITE VIEWS FOR FAST QUERIES
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.mentor_directory_view AS
SELECT
    p.id,
    p.full_name,
    p.avatar_path,
    p.headline,
    p.bio,
    p.institution,
    p.department,
    p.graduation_year,
    p.location,
    p.linkedin_url,
    p.github_url,
    m.current_company,
    m.designation,
    m.industry,
    m.years_of_experience,
    m.expertise,
    m.skills,
    m.mentoring_topics,
    m.availability,
    m.maximum_active_mentees,
    m.verification_status,
    m.average_rating,
    m.total_reviews,
    m.total_sessions_completed
FROM public.profiles p
JOIN public.mentor_profiles m ON p.id = m.profile_id
WHERE p.account_status = 'active'
  AND m.verification_status = 'approved';
