-- ============================================================================
-- AlumniConnect Database Seed Script (Development & Demo Data)
-- File: supabase/seed.sql
-- ============================================================================
-- NOTE: In production or a connected Supabase project, users must be registered
-- in auth.users first, or seeded via Supabase CLI / auth admin API.
-- For local mock/testing mode, fixed UUIDs are used so relational integrity is 100% valid.

-- Fictional UUIDs for Demo Accounts:
-- Admins:
-- Admin 1: 00000000-0000-0000-0000-000000000001 (Dr. Robert Chen, Dean of Alumni Affairs)
-- Admin 2: 00000000-0000-0000-0000-000000000002 (Sarah Jenkins, Career Center Admin)
-- Mentors (8):
-- Mentor 1: 10000000-0000-0000-0000-000000000001 (Priya Sharma, Staff Eng @ Google)
-- Mentor 2: 10000000-0000-0000-0000-000000000002 (David Kim, Principal Architect @ Microsoft)
-- Mentor 3: 10000000-0000-0000-0000-000000000003 (Elena Rostova, VP of Product @ Stripe)
-- Mentor 4: 10000000-0000-0000-0000-000000000004 (Marcus Johnson, Lead AI Scientist @ Anthropic)
-- Mentor 5: 10000000-0000-0000-0000-000000000005 (Ananya Patel, Engineering Manager @ Netflix)
-- Mentor 6: 10000000-0000-0000-0000-000000000006 (Lucas Silva, Quantitative Strategist @ Goldman Sachs)
-- Mentor 7: 10000000-0000-0000-0000-000000000007 (Chloe Zhao, Security Architect @ Cloudflare)
-- Mentor 8: 10000000-0000-0000-0000-000000000008 (James Wilson, Senior Robotics Engineer @ Tesla)
-- Students (10):
-- Student 1-10: 20000000-0000-0000-0000-000000000001 to 20000000-0000-0000-0000-000000000010

-- 1. Insert Profiles
INSERT INTO public.profiles (id, full_name, email, role, avatar_path, headline, bio, institution, department, graduation_year, location, profile_completion, account_status)
VALUES
    -- Admins
    ('00000000-0000-0000-0000-000000000001', 'Dr. Robert Chen', 'admin.chen@apex.edu', 'admin', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'Dean of Alumni & Industry Partnerships', 'Dedicated to fostering lifelong connections between students and our world-class alumni network.', 'Apex Institute of Technology', 'Administration', 1998, 'San Francisco, CA', 100, 'active'),
    ('00000000-0000-0000-0000-000000000002', 'Sarah Jenkins', 'sarah.jenkins@apex.edu', 'admin', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', 'Director of Career Services & ASIP Coordinator', 'Helping students discover opportunities and alumni give back to their alma mater.', 'Apex Institute of Technology', 'Career Services', 2012, 'Boston, MA', 100, 'active'),

    -- Mentors
    ('10000000-0000-0000-0000-000000000001', 'Priya Sharma', 'priya.sharma@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150', 'Staff Software Engineer @ Google | Cloud & Distributed Systems', 'Apex CS 2016. Passionate about large-scale distributed systems, Kubernetes, and mentoring women in engineering.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2016, 'Mountain View, CA', 95, 'active'),
    ('10000000-0000-0000-0000-000000000002', 'David Kim', 'david.kim@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'Principal Solutions Architect @ Microsoft Azure', 'Helping developers scale cloud architectures. Glad to guide students on system design and enterprise cloud.', 'Apex Institute of Technology', 'Electrical & Computer Engineering', 2014, 'Seattle, WA', 90, 'active'),
    ('10000000-0000-0000-0000-000000000003', 'Elena Rostova', 'elena.rostova@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'VP of Product @ Stripe | Former YC Founder', 'Product leader passionate about fintech rails, API economy, developer experience, and early-stage startup advising.', 'Apex Institute of Technology', 'Information Systems', 2013, 'New York, NY', 95, 'active'),
    ('10000000-0000-0000-0000-000000000004', 'Marcus Johnson', 'marcus.j@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'Lead Research Scientist @ Anthropic | Generative AI & Alignment', 'Focusing on LLM pretraining, RLHF, and safe AI systems. Open for research mentorship and graduate school advising.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2017, 'San Francisco, CA', 100, 'active'),
    ('10000000-0000-0000-0000-000000000005', 'Ananya Patel', 'ananya.p@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150', 'Engineering Manager @ Netflix | Streaming Infrastructure', 'Managing high-throughput media encoding teams. Passionate about engineering leadership, culture, and career transitions.', 'Apex Institute of Technology', 'Electronics & Communications', 2015, 'Los Gatos, CA', 92, 'active'),
    ('10000000-0000-0000-0000-000000000006', 'Lucas Silva', 'lucas.silva@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150', 'Quantitative Strategist @ Goldman Sachs', 'Apex Math & CS dual major. Specializing in high-frequency statistical arbitrage, algorithmic trading, and Python/C++.', 'Apex Institute of Technology', 'Mathematics & Computing', 2018, 'New York, NY', 88, 'active'),
    ('10000000-0000-0000-0000-000000000007', 'Chloe Zhao', 'chloe.zhao@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', 'Security Architect @ Cloudflare | Zero Trust & AppSec', 'Protecting edge networks and securing web infrastructure. Can help students prepare for cybersecurity certs and roles.', 'Apex Institute of Technology', 'Cybersecurity & Networks', 2019, 'Austin, TX', 90, 'active'),
    ('10000000-0000-0000-0000-000000000008', 'James Wilson', 'james.w@alumni.apex.edu', 'mentor', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', 'Staff Robotics Engineer @ Tesla Autopilot', 'Autonomous systems, ROS2, computer vision, and embedded C++. Ready to guide aspiring robotics and hardware engineers.', 'Apex Institute of Technology', 'Mechanical & Mechatronics', 2015, 'Palo Alto, CA', 94, 'active'),

    -- Students
    ('20000000-0000-0000-0000-000000000001', 'Aarav Mehta', 'aarav.mehta@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', 'Junior CS Major | Aspiring Distributed Systems Engineer', 'Passionate about Go, Rust, and containerization. Seeking guidance for summer 2026 SWE internships.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2026, 'San Jose, CA', 75, 'active'),
    ('20000000-0000-0000-0000-000000000002', 'Sophia Martinez', 'sophia.m@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', 'Senior AI/Data Science Student', 'Building computer vision models for healthcare diagnostics. Interested in research labs and ML engineering roles.', 'Apex Institute of Technology', 'Data Science & Artificial Intelligence', 2025, 'Boston, MA', 85, 'active'),
    ('20000000-0000-0000-0000-000000000003', 'Liam Nguyen', 'liam.nguyen@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150', 'Sophomore Information Systems Major', 'Exploring product management and UI/UX design. Founder of Apex Design Club.', 'Apex Institute of Technology', 'Information Systems', 2027, 'Chicago, IL', 60, 'active'),
    ('20000000-0000-0000-0000-000000000004', 'Emily Davis', 'emily.davis@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', 'Junior Cyber Defense Major', 'Active CTF participant. Looking for advice on SOC analyst roles and reverse engineering.', 'Apex Institute of Technology', 'Cybersecurity & Networks', 2026, 'Austin, TX', 70, 'active'),
    ('20000000-0000-0000-0000-000000000005', 'Daniel O Connor', 'daniel.oc@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150', 'Senior Mechatronics Major', 'Autonomous drone enthusiast. Seeking advice on embedded C++ and autonomous navigation careers.', 'Apex Institute of Technology', 'Mechanical & Mechatronics', 2025, 'Seattle, WA', 80, 'active'),
    ('20000000-0000-0000-0000-000000000006', 'Zainab Al-Mansoor', 'zainab.m@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', 'Master of Science in Software Engineering', 'Focusing on microservices, event-driven architecture, and cloud observability.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2025, 'Dallas, TX', 90, 'active'),
    ('20000000-0000-0000-0000-000000000007', 'Kevin Tan', 'kevin.tan@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'Junior Quant Finance Enthusiast', 'Mathematics and Computer Science double major. Studying stochastic calculus and algorithmic trading.', 'Apex Institute of Technology', 'Mathematics & Computing', 2026, 'New York, NY', 70, 'active'),
    ('20000000-0000-0000-0000-000000000008', 'Maya Patel', 'maya.patel@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'Sophomore Full-Stack Web Enthusiast', 'Learning React, TypeScript, and Node.js. Excited to contribute to open-source.', 'Apex Institute of Technology', 'Computer Science & Engineering', 2027, 'Atlanta, GA', 65, 'active'),
    ('20000000-0000-0000-0000-000000000009', 'Tariq Hassan', 'tariq.h@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150', 'Junior Cloud Infrastructure Student', 'AWS certified cloud practitioner. Preparing for Solutions Architect Associate exam.', 'Apex Institute of Technology', 'Information Technology', 2026, 'Denver, CO', 75, 'active'),
    ('20000000-0000-0000-0000-000000000010', 'Jessica Taylor', 'jessica.t@student.apex.edu', 'student', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', 'Senior Product Management Student', 'Leading customer discovery projects and sprint planning for campus incubator ventures.', 'Apex Institute of Technology', 'Information Systems', 2025, 'Philadelphia, PA', 80, 'active')
ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    headline = EXCLUDED.headline,
    bio = EXCLUDED.bio,
    avatar_path = EXCLUDED.avatar_path;

-- 2. Insert Mentor Profiles (All approved)
INSERT INTO public.mentor_profiles (profile_id, current_company, designation, industry, years_of_experience, expertise, skills, mentoring_topics, availability, maximum_active_mentees, verification_status, average_rating, total_reviews, total_sessions_completed)
VALUES
    ('10000000-0000-0000-0000-000000000001', 'Google', 'Staff Software Engineer', 'Software & Cloud', 9, ARRAY['Distributed Systems', 'Cloud Architecture', 'System Design'], ARRAY['Go', 'Kubernetes', 'GCP', 'Microservices', 'C++'], ARRAY['System Design Prep', 'Tech Interview Mastery', 'Career Transition', 'Resume Review'], '{"days": ["Tuesday", "Thursday"], "time_window": "17:00 - 19:00 UTC", "mode": "virtual"}'::jsonb, 5, 'approved', 4.95, 18, 22),
    ('10000000-0000-0000-0000-000000000002', 'Microsoft', 'Principal Solutions Architect', 'Cloud & Enterprise', 11, ARRAY['Cloud Strategy', 'Enterprise DevOps', 'Solutions Architecture'], ARRAY['Azure', 'Terraform', 'C#', '.NET Core', 'Docker'], ARRAY['Cloud Certifications', 'Architecture Deep-Dive', 'Consulting Careers'], '{"days": ["Monday", "Wednesday"], "time_window": "18:00 - 20:00 UTC", "mode": "virtual"}'::jsonb, 4, 'approved', 4.88, 12, 16),
    ('10000000-0000-0000-0000-000000000003', 'Stripe', 'VP of Product', 'Fintech', 12, ARRAY['Product Strategy', 'Fintech APIs', 'Product Management'], ARRAY['Product Roadmaps', 'User Research', 'Data Analysis', 'SQL', 'Fintech'], ARRAY['Product Management Prep', 'Startup Strategy', 'Executive Presence'], '{"days": ["Friday"], "time_window": "16:00 - 18:00 UTC", "mode": "virtual"}'::jsonb, 3, 'approved', 4.98, 15, 20),
    ('10000000-0000-0000-0000-000000000004', 'Anthropic', 'Lead Research Scientist', 'Artificial Intelligence', 8, ARRAY['LLMs', 'Deep Learning', 'AI Alignment'], ARRAY['PyTorch', 'Transformers', 'Python', 'RLHF', 'CUDA'], ARRAY['AI/ML Research', 'PhD / Grad School Prep', 'GenAI Architecture'], '{"days": ["Saturday"], "time_window": "14:00 - 17:00 UTC", "mode": "virtual"}'::jsonb, 4, 'approved', 5.00, 14, 19),
    ('10000000-0000-0000-0000-000000000005', 'Netflix', 'Engineering Manager', 'Media & Entertainment', 10, ARRAY['Engineering Management', 'Streaming Media', 'Hiring'], ARRAY['Java', 'Spring Boot', 'AWS', 'Kafka', 'Team Leadership'], ARRAY['Leadership Skills', 'Engineering Ladder Guidance', 'Mock Interviews'], '{"days": ["Wednesday", "Thursday"], "time_window": "19:00 - 21:00 UTC", "mode": "virtual"}'::jsonb, 5, 'approved', 4.90, 11, 15),
    ('10000000-0000-0000-0000-000000000006', 'Goldman Sachs', 'Quantitative Strategist', 'Finance & Trading', 7, ARRAY['Quantitative Trading', 'High-Frequency Systems', 'Financial Math'], ARRAY['Python', 'C++', 'NumPy', 'Stochastic Calculus', 'Pandas'], ARRAY['Quant Interview Prep', 'Financial Engineering', 'Math to Tech Pivot'], '{"days": ["Tuesday"], "time_window": "18:00 - 20:00 UTC", "mode": "virtual"}'::jsonb, 3, 'approved', 4.85, 9, 13),
    ('10000000-0000-0000-0000-000000000007', 'Cloudflare', 'Security Architect', 'Cybersecurity', 6, ARRAY['Zero Trust', 'Application Security', 'Threat Modeling'], ARRAY['Rust', 'Cryptography', 'Linux', 'Network Protocols', 'Wireshark'], ARRAY['Cybersecurity Career Path', 'Security Certifications', 'Bug Bounty Guidance'], '{"days": ["Monday", "Thursday"], "time_window": "17:30 - 19:30 UTC", "mode": "virtual"}'::jsonb, 4, 'approved', 4.92, 10, 14),
    ('10000000-0000-0000-0000-000000000008', 'Tesla', 'Staff Robotics Engineer', 'Automotive & Robotics', 10, ARRAY['Robotics Software', 'Autonomous Navigation', 'Embedded Systems'], ARRAY['C++', 'ROS2', 'SLAM', 'Computer Vision', 'Linux RT'], ARRAY['Robotics Careers', 'Hardware-Software Interfacing', 'Autonomous Vehicles'], '{"days": ["Sunday"], "time_window": "15:00 - 18:00 UTC", "mode": "virtual"}'::jsonb, 4, 'approved', 4.94, 13, 17)
ON CONFLICT (profile_id) DO UPDATE SET
    current_company = EXCLUDED.current_company,
    designation = EXCLUDED.designation,
    industry = EXCLUDED.industry,
    average_rating = EXCLUDED.average_rating;

-- 3. Mentorship Requests (Various statuses: pending, accepted, completed)
INSERT INTO public.mentorship_requests (id, student_id, mentor_id, topic, description, preferred_start_at, status, mentor_response)
VALUES
    ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'System Design & Kubernetes Career Prep', 'I am preparing for junior backend engineer interviews and would love feedback on designing high-throughput caching and RPC layers.', NOW() + INTERVAL '2 days', 'accepted', 'Looking forward to our session! Bring your system architecture diagrams.'),
    ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 'LLM Alignment and Research Lab Application', 'Seeking advice on crafting a statement of purpose for top AI research labs and transitioning from CV to foundational LLMs.', NOW() + INTERVAL '4 days', 'accepted', 'Glad to review your SOP and discuss Anthropic research methodologies.'),
    ('30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Transitioning from Engineering to Product Management', 'I have built multiple side projects and want to understand how APM programs evaluate undergraduate applicants.', NOW() + INTERVAL '3 days', 'pending', NULL),
    ('30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000007', 'Zero Trust Architecture and Security Certifications', 'Completed a session on penetration testing and threat modeling.', NOW() - INTERVAL '5 days', 'completed', 'Great session! You have solid foundational networking knowledge.'),
    ('30000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000006', 'Quant Trading Interview Roadmap', 'Discussed probability theory, green book brainteasers, and Python backtesting.', NOW() - INTERVAL '10 days', 'completed', 'Very sharp mathematical thinking. Keep drilling stochastic problems.')
ON CONFLICT (id) DO NOTHING;

-- 4. Mentorship Sessions
INSERT INTO public.mentorship_sessions (id, request_id, student_id, mentor_id, title, start_at, end_at, timezone, meeting_method, meeting_url, status, completed_at)
VALUES
    ('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Distributed Systems & Caching Architecture', NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 45 minutes', 'UTC', 'google_meet', 'https://meet.google.com/abc-xyz-demo', 'scheduled', NULL),
    ('40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 'LLM Research Statement Review', NOW() + INTERVAL '4 days', NOW() + INTERVAL '4 days 1 hour', 'UTC', 'google_meet', 'https://meet.google.com/llm-research-demo', 'scheduled', NULL),
    ('40000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000007', 'Threat Modeling & Cloudflare Zero Trust', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days' + INTERVAL '45 minutes', 'UTC', 'google_meet', 'https://meet.google.com/sec-session-demo', 'completed', NOW() - INTERVAL '5 days'),
    ('40000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000006', 'Quant Interview Mock & Probability Breakdown', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days' + INTERVAL '1 hour', 'UTC', 'google_meet', 'https://meet.google.com/quant-prep-demo', 'completed', NOW() - INTERVAL '10 days')
ON CONFLICT (id) DO NOTHING;

-- 5. Conversations & Messages
INSERT INTO public.conversations (id, mentorship_request_id, student_id, mentor_id)
VALUES
    ('50000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001'),
    ('50000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004')
ON CONFLICT (mentorship_request_id) DO NOTHING;

INSERT INTO public.messages (conversation_id, sender_id, body, created_at)
VALUES
    ('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Hi Priya! Thank you so much for accepting my mentorship request. I have prepared a slide deck with the distributed cache architecture we discussed.', NOW() - INTERVAL '1 day'),
    ('50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Hello Aarav! Happy to help. Please review raft consensus and cache invalidation strategies prior to our call on Tuesday. See you on Google Meet!', NOW() - INTERVAL '20 hours');

-- 6. Feedback Records
INSERT INTO public.feedback (id, session_id, student_id, mentor_id, rating, review, moderation_status)
VALUES
    ('60000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000007', 5, 'Chloe was extraordinarily insightful! She walked me through how Cloudflare analyzes traffic at the edge and gave actionable pointers on landing an AppSec internship.', 'approved'),
    ('60000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000006', 5, 'Lucas gave the most practical quantitative finance interview advice I have ever received. He explained exactly what hiring desks look for in math problem-solving.', 'approved')
ON CONFLICT (id) DO NOTHING;

-- 7. Career Opportunities
INSERT INTO public.opportunities (id, posted_by, title, company, company_logo_url, description, opportunity_type, location, work_mode, required_skills, application_url, deadline, moderation_status)
VALUES
    ('70000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Software Engineering Intern - Cloud Platforms', 'Google', 'https://www.google.com/favicon.ico', 'Join our Cloud Spanner and Kubernetes core teams. 12-week summer internship for undergraduates in CS or related fields.', 'internship', 'Sunnyvale, CA', 'hybrid', ARRAY['Go', 'C++', 'Distributed Systems', 'Algorithms'], 'https://careers.google.com/jobs/results/demo', NOW() + INTERVAL '30 days', 'approved'),
    ('70000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 'Associate Product Manager (APM) - 2026 Cohort', 'Stripe', 'https://stripe.com/favicon.ico', 'Rotational APM program across payments infrastructure, billing, and developer platform APIs.', 'full_time', 'San Francisco, CA / New York, NY', 'hybrid', ARRAY['Product Strategy', 'Analytics', 'SQL', 'User Research'], 'https://stripe.com/jobs/demo', NOW() + INTERVAL '45 days', 'approved'),
    ('70000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', 'AI Alignment & Safety Research Fellow', 'Anthropic', 'https://anthropic.com/favicon.ico', 'Work directly with research scientists on interpretability, constitutional AI, and evaluations.', 'fellowship', 'San Francisco, CA', 'on_site', ARRAY['PyTorch', 'Transformers', 'Linear Algebra', 'Python'], 'https://anthropic.com/careers/demo', NOW() + INTERVAL '20 days', 'approved'),
    ('70000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000007', 'Junior Security Analyst - Edge Infrastructure', 'Cloudflare', 'https://cloudflare.com/favicon.ico', 'Monitor real-time threat telemetry, mitigate automated bot campaigns, and assist in incident response.', 'full_time', 'Austin, TX', 'remote', ARRAY['Linux', 'Networking', 'Python', 'Wireshark', 'Bash'], 'https://cloudflare.com/careers/demo', NOW() + INTERVAL '60 days', 'approved'),
    ('70000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000008', 'Robotics Systems & Autopilot Engineering Intern', 'Tesla', 'https://tesla.com/favicon.ico', 'Hands-on embedded robotics software development on real vehicle hardware test rigs.', 'internship', 'Palo Alto, CA', 'on_site', ARRAY['C++', 'ROS2', 'Control Theory', 'Linux RT'], 'https://tesla.com/careers/demo', NOW() + INTERVAL '25 days', 'approved')
ON CONFLICT (id) DO NOTHING;

-- 8. Events & Registrations
INSERT INTO public.events (id, title, description, category, starts_at, ends_at, timezone, location, meeting_url, capacity, organizer_id, status, registered_count)
VALUES
    ('80000000-0000-0000-0000-000000000001', 'Apex Alumni Tech Summit: Navigating AI in 2026', 'Join alumni leaders from Google, Anthropic, and Microsoft for a 2-hour panel on the future of software engineering in the era of generative intelligence.', 'Panel Discussion', NOW() + INTERVAL '5 days 18 hours', NOW() + INTERVAL '5 days 20 hours', 'UTC', 'Virtual Auditorium & Apex Hall A', 'https://meet.google.com/summit-apex-2026', 250, '00000000-0000-0000-0000-000000000001', 'published', 84),
    ('80000000-0000-0000-0000-000000000002', 'Mastering the FAANG System Design Interview', 'Live interactive breakdown of URL shorteners, distributed caches, and rate limiters with Priya Sharma (Staff Eng @ Google).', 'Workshop', NOW() + INTERVAL '9 days 17 hours', NOW() + INTERVAL '9 days 19 hours', 'UTC', 'Zoom Webinar Room 1', 'https://zoom.us/j/demo-faang-prep', 150, '10000000-0000-0000-0000-000000000001', 'published', 62),
    ('80000000-0000-0000-0000-000000000003', 'Annual Spring Engineering & Fintech Career Fair', 'Meet top recruiters and alumni engineers from over 35 partner companies. Bring updated resumes and portfolios.', 'Career Fair', NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days 6 hours', 'UTC', 'Campus Student Union Grand Hall', NULL, 500, '00000000-0000-0000-0000-000000000002', 'published', 210)
ON CONFLICT (id) DO NOTHING;

-- 9. Community Posts (LinkedIn Style)
INSERT INTO public.community_posts (id, author_id, content, post_type, likes_count, comments_count, created_at)
VALUES
    ('90000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Excited to announce our team at Google Cloud is hiring summer 2026 interns! As an Apex alumna (CS 2016), I love seeing applications from our campus. Check out the opportunities tab and reach out for a referral or resume review session.', 'hiring', 48, 12, NOW() - INTERVAL '1 day'),
    ('90000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 'Advice for undergraduates thinking about AI/ML research: do not just read papers—reproduce them. Build a minimal transformer from scratch in PyTorch, write a 2-page synthesis on failure modes, and put it on GitHub. That will teach you 10x more than certifications.', 'advice', 89, 24, NOW() - INTERVAL '2 days'),
    ('90000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'Huge shoutout to the AlumniConnect platform! Had an incredible 1-on-1 mentorship session with Priya Sharma on distributed systems caching. Highly recommend every junior book a slot with our mentors.', 'milestone', 34, 6, NOW() - INTERVAL '12 hours')
ON CONFLICT (id) DO NOTHING;

-- 10. Notifications
INSERT INTO public.notifications (recipient_id, type, title, body, created_at)
VALUES
    ('20000000-0000-0000-0000-000000000001', 'session_scheduled', 'Mentorship Session Confirmed! 📅', 'Priya Sharma confirmed your session for Distributed Systems Architecture.', NOW() - INTERVAL '1 day'),
    ('20000000-0000-0000-0000-000000000001', 'announcement', 'Spring Career Fair Open for Registration', 'The 2026 Annual Career Fair is now published. Check the Events tab to reserve your spot.', NOW() - INTERVAL '2 days')
ON CONFLICT DO NOTHING;
