// ============================================================================
// AlumniConnect Database TypeScript Definitions
// ============================================================================

export type UserRole = 'student' | 'mentor' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'pending';
export type ProfileVisibility = 'public' | 'network' | 'private';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type RequestStatus = 'pending' | 'accepted' | 'declined' | 'cancelled' | 'completed';
export type SessionStatus = 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
export type OpportunityType = 'internship' | 'full_time' | 'part_time' | 'fellowship' | 'other';
export type WorkMode = 'remote' | 'hybrid' | 'on_site';
export type ModerationStatus = 'pending' | 'approved' | 'rejected' | 'archived';

export interface Profile {
  id: string;
  full_name: string;
  email?: string;
  role: UserRole;
  avatar_path?: string;
  headline?: string;
  bio?: string;
  institution: string;
  department: string;
  graduation_year?: number;
  location?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  profile_visibility: ProfileVisibility;
  profile_completion: number;
  account_status: AccountStatus;
  skills?: string[];
  target_role?: string;
  created_at: string;
  updated_at: string;
}

export interface MentorProfile {
  profile_id: string;
  current_company: string;
  designation: string;
  industry: string;
  years_of_experience: number;
  expertise: string[];
  skills: string[];
  mentoring_topics: string[];
  availability: {
    days: string[];
    time_window: string;
    mode: string;
    notice_period_days?: number;
  };
  maximum_active_mentees: number;
  verification_status: VerificationStatus;
  verification_notes?: string;
  verified_at?: string;
  verified_by?: string;
  average_rating: number;
  total_reviews: number;
  total_sessions_completed: number;
  created_at: string;
  updated_at: string;
}

export interface MentorWithProfile extends Profile {
  mentor_profiles: MentorProfile;
}

export interface MentorshipRequest {
  id: string;
  student_id: string;
  mentor_id: string;
  topic: string;
  description: string;
  preferred_start_at: string;
  status: RequestStatus;
  mentor_response?: string;
  created_at: string;
  updated_at: string;
  student?: Profile;
  mentor?: Profile & { mentor_profiles?: MentorProfile };
}

export interface MentorshipSession {
  id: string;
  request_id: string;
  student_id: string;
  mentor_id: string;
  title: string;
  start_at: string;
  end_at: string;
  timezone: string;
  meeting_method: 'google_meet' | 'zoom' | 'teams' | 'in_person' | 'other';
  meeting_url?: string;
  location_description?: string;
  agenda?: string;
  status: SessionStatus;
  cancellation_reason?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
  student?: Profile;
  mentor?: Profile;
}

export interface Conversation {
  id: string;
  mentorship_request_id?: string;
  student_id: string;
  mentor_id: string;
  last_message_at: string;
  created_at: string;
  student?: Profile;
  mentor?: Profile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at?: string;
  created_at: string;
  sender?: Profile;
}

export interface Notification {
  id: string;
  recipient_id: string;
  type: string;
  title: string;
  body: string;
  related_entity_type?: string;
  related_entity_id?: string;
  read_at?: string;
  created_at: string;
}

export interface Opportunity {
  id: string;
  posted_by?: string;
  title: string;
  company: string;
  company_logo_url?: string;
  description: string;
  opportunity_type: OpportunityType;
  location: string;
  work_mode: WorkMode;
  required_skills: string[];
  application_url: string;
  deadline?: string;
  moderation_status: ModerationStatus;
  moderation_notes?: string;
  created_at: string;
  updated_at: string;
  poster?: Profile;
  is_saved?: boolean;
}

export type ApplicationStage = 'saved' | 'applied' | 'interviewing' | 'offered' | 'rejected';

export interface JobApplicationTracker {
  id: string;
  user_id: string;
  opportunity_id?: string;
  company: string;
  position: string;
  location?: string;
  stage: ApplicationStage;
  applied_date?: string;
  interview_date?: string;
  notes?: string;
  salary?: string;
  created_at: string;
  updated_at: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: string;
  starts_at: string;
  ends_at: string;
  timezone: string;
  location: string;
  meeting_url?: string;
  cover_image_url?: string;
  capacity: number;
  organizer_id?: string;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  registered_count: number;
  created_at: string;
  updated_at: string;
  is_registered?: boolean;
}

export interface FeedbackItem {
  id: string;
  session_id: string;
  student_id: string;
  mentor_id: string;
  rating: number;
  review: string;
  moderation_status: string;
  created_at: string;
  student?: Profile;
}

export interface CommunityPost {
  id: string;
  author_id: string;
  content: string;
  media_url?: string;
  post_type: 'general' | 'milestone' | 'advice' | 'hiring' | 'question' | 'project';
  likes_count: number;
  comments_count: number;
  reposts_count?: number;
  created_at: string;
  author?: Profile;
  is_liked?: boolean;
  user_reaction?: LinkedInReactionType;
  reactions_summary?: Record<LinkedInReactionType, number>;
  comments?: PostComment[];
  is_saved?: boolean;
  tags?: string[];
  poll?: {
    question: string;
    options: { id: string; label: string; votes: string[] }[];
  };
}

export interface PostComment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
  author?: Profile;
}

export interface AuditLog {
  id: string;
  actor_id?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  metadata: Record<string, unknown>;
  ip_address?: string;
  created_at: string;
  actor?: Profile;
}


// ----------------------------------------------------------------------------
// Advanced ASIP Productivity Features: Resume Reviews, Interview Prep, Polls
// ----------------------------------------------------------------------------

export interface ResumeReview {
  id: string;
  student_id: string;
  title: string;
  target_role: string;
  resume_url: string;
  notes?: string;
  status: 'pending_review' | 'reviewed';
  mentor_id?: string;
  feedback_text?: string;
  rating?: number;
  rubric?: {
    impact_metrics: number; // 1-5
    formatting_clarity: number; // 1-5
    technical_depth: number; // 1-5
    role_relevance: number; // 1-5
  };
  created_at: string;
  reviewed_at?: string;
  student?: Profile;
  mentor?: Profile;
}

export interface InterviewQuestion {
  id: string;
  company: string;
  role_category: 'System Design' | 'Frontend' | 'Machine Learning' | 'Quant Finance' | 'DevOps & Cloud' | 'Behavioral';
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prompt: string;
  key_points: string[];
  sample_framework: string;
  suggested_mentor_topic: string;
  author_id?: string;
  practice_count: number;
}

export interface InterviewAttempt {
  id: string;
  question_id: string;
  user_id: string;
  notes_solution: string;
  status: 'draft' | 'completed' | 'shared_with_mentor';
  created_at: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface CommunityPoll {
  id: string;
  author_id: string;
  question: string;
  options: PollOption[];
  total_votes: number;
  user_voted_option_id?: string;
  created_at: string;
  author?: Profile;
}

export interface AlumniBadge {
  id: string;
  user_id: string;
  badge_type: 'top_mentor' | 'faang_alum' | 'super_responder' | '10_sessions' | 'career_champion';
  title: string;
  description: string;
  icon_name: string;
  awarded_at: string;
}

// ----------------------------------------------------------------------------
// LinkedIn Professional Suite: Connections, Reactions, Work Experience & Recommendations
// ----------------------------------------------------------------------------

export type LinkedInReactionType = 'like' | 'celebrate' | 'support' | 'love' | 'insightful' | 'funny';

export interface LinkedInConnection {
  id: string;
  requester_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'ignored';
  created_at: string;
  note?: string;
  requester?: Profile;
  receiver?: Profile;
}

export interface WorkExperience {
  id: string;
  user_id: string;
  title: string;
  company: string;
  company_logo?: string;
  location?: string;
  work_mode?: 'On-site' | 'Hybrid' | 'Remote';
  employment_type?: 'Full-time' | 'Internship' | 'Contract' | 'Part-time';
  start_date: string;
  end_date?: string;
  is_current: boolean;
  description?: string;
  skills?: string[];
}

export interface EducationItem {
  id: string;
  user_id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_year: number;
  end_year?: number;
  grade?: string;
  activities?: string;
  description?: string;
}

export interface SkillItem {
  name: string;
  endorsements_count: number;
  endorsed_by: string[]; // user IDs
}

export interface RecommendationItem {
  id: string;
  author_id: string;
  recipient_id: string;
  relationship: string;
  text: string;
  created_at: string;
  author?: Profile;
}

export interface CompanyChapter {
  id: string;
  name: string;
  domain: string;
  logo: string;
  industry: string;
  headquarters: string;
  description: string;
  alumni_count: number;
  open_roles_count: number;
  key_alumni: {
    name: string;
    role: string;
    avatar: string;
    batch: string;
  }[];
}

// ----------------------------------------------------------------------------
// Phase 2: Advanced Productivity & Career Ecosystem Interfaces
// ----------------------------------------------------------------------------

export interface StudentTask {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in_progress' | 'review' | 'completed';
  due_date?: string;
  category: 'Placement' | 'Academics' | 'Mentorship' | 'Coding' | 'Personal';
  tags: string[];
  subtasks: { id: string; title: string; completed: boolean }[];
  assigned_by_mentor_id?: string;
  mentor_name?: string;
  created_at: string;
  updated_at: string;
}

export interface CareerGoal {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'long_term';
  progress: number; // 0 to 100
  target_date?: string;
  milestones: { id: string; title: string; completed: boolean }[];
  shared_with_mentor: boolean;
  status: 'active' | 'completed' | 'paused';
  created_at: string;
}

export interface HabitItem {
  id: string;
  user_id: string;
  title: string;
  category: 'Coding' | 'Algorithms' | 'Research' | 'System Design' | 'Soft Skills' | 'Health';
  streak: number;
  best_streak: number;
  completion_history: Record<string, boolean>; // 'YYYY-MM-DD': true
  created_at: string;
}

export interface FocusSession {
  id: string;
  user_id: string;
  duration_minutes: number;
  session_type: 'pomodoro' | 'short_break' | 'long_break';
  task_title?: string;
  completed_at: string;
}

export interface KnowledgeNote {
  id: string;
  user_id: string;
  folder_id?: string;
  title: string;
  content: string;
  tags: string[];
  is_pinned: boolean;
  is_favorite: boolean;
  shared_with_mentor: boolean;
  created_at: string;
  updated_at: string;
}

export interface NoteFolder {
  id: string;
  user_id: string;
  name: string;
  color?: string;
  created_at: string;
}

export interface DailyPlanSchedule {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  career_goal: string;
  available_hours: number;
  time_blocks: {
    id: string;
    time: string;
    activity: string;
    category: string;
    duration_minutes: number;
    completed: boolean;
  }[];
  created_at: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  description: string;
  duration_weeks: number;
  required_skills: string[];
  practical_projects: string[];
  recommended_resources: string[];
  status: 'locked' | 'in_progress' | 'completed';
  mentor_review_notes?: string;
}

export interface CareerRoadmap {
  id: string;
  user_id: string;
  target_career: string;
  current_skills: string[];
  estimated_duration_months: number;
  milestones: RoadmapMilestone[];
  created_at: string;
  updated_at: string;
}

export interface GamificationProfile {
  user_id: string;
  total_xp: number;
  current_level: number;
  learning_streak_days: number;
  weekly_productivity_score: number;
  badges_earned: string[];
}

// Phase 3: Enterprise Career & Referral Ecosystem Interfaces
export type ReferralStatus =
  | 'requested'
  | 'alumni_reviewed'
  | 'submitted_to_hr'
  | 'interview_scheduled'
  | 'offered'
  | 'rejected';

export interface AlumniReferralRequest {
  id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  mentor_id: string;
  mentor_name: string;
  mentor_company: string;
  mentor_avatar?: string;
  job_title: string;
  job_req_id: string;
  job_url: string;
  pitch: string;
  resume_url: string;
  status: ReferralStatus;
  feedback?: string;
  created_at: string;
  updated_at: string;
}

export interface StudentProject {
  id: string;
  student_id: string;
  student_name: string;
  student_department: string;
  student_avatar?: string;
  title: string;
  tagline: string;
  description: string;
  category: 'Web' | 'AI & ML' | 'Cloud & Systems' | 'Mobile' | 'Cybersecurity' | 'Hardware & IoT';
  tags: string[];
  github_url: string;
  demo_url?: string;
  upvotes: number;
  upvoted_by: string[];
  alumni_endorsed: boolean;
  endorsed_by?: string;
  featured: boolean;
  created_at: string;
}

export interface StartupPitch {
  id: string;
  founder_id: string;
  founder_name: string;
  founder_role: string;
  startup_name: string;
  tagline: string;
  stage: 'Idea' | 'MVP' | 'Pre-Seed' | 'Seed' | 'Revenue';
  domain: string;
  looking_for_roles: string[];
  equity_or_comp: string;
  interested_user_ids: string[];
  is_sample?: boolean;
  created_at: string;
}

export interface CareerDoubtAnswer {
  id: string;
  mentor_id: string;
  mentor_name: string;
  mentor_role: string;
  body: string;
  upvotes: number;
  created_at: string;
}

export interface CareerDoubt {
  id: string;
  category: 'Placements' | 'CGPA & Backlogs' | 'Internships' | 'Startup vs MNC' | 'Higher Studies' | 'Mental Health';
  question: string;
  upvotes: number;
  answers: CareerDoubtAnswer[];
  is_resolved: boolean;
  is_sample?: boolean;
  created_at: string;
}

export interface DiscussionRoom {
  id: string;
  slug: string;
  title: string;
  description: string;
  topic: string;
  member_count: number;
}

export interface DiscussionMessage {
  id: string;
  room_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  body: string;
  upvotes: number;
  created_at: string;
}

export interface MeetingSummary {
  id: string;
  session_title: string;
  mentor_name: string;
  student_name: string;
  mentor_consent: boolean;
  student_consent: boolean;
  summary_markdown: string;
  action_items: string[];
  created_at: string;
}

export interface SkillExchangeOffer {
  id: string;
  creator_id: string;
  creator_name: string;
  creator_role: 'student' | 'mentor' | 'admin';
  offering_skill: string;
  seeking_skill: string;
  description: string;
  status: 'open' | 'matched' | 'completed';
  matched_with_name?: string;
  is_sample?: boolean;
  created_at: string;
}

export interface AlumniStoryMilestone {
  year: string;
  role: string;
  company: string;
  highlight: string;
}

export interface AlumniStory {
  id: string;
  alumni_name: string;
  graduation_year: number;
  department: string;
  current_role: string;
  current_company: string;
  city: string;
  headline: string;
  avatar_path?: string;
  milestones: AlumniStoryMilestone[];
  is_sample?: boolean;
}

export interface OnboardingPreference {
  user_id: string;
  interests: string[];
  skills: string[];
  dream_companies: string[];
  target_role: string;
  completed_at: string;
}

export interface CampusSquad {
  id: string;
  name: string;
  focus_area: 'DSA & CP' | 'AI & ML' | 'Full Stack' | 'System Design' | 'Startup & Hackathon';
  description: string;
  schedule: string;
  creator_id: string;
  creator_name: string;
  member_ids: string[];
  created_at: string;
}

export interface PlacementDrive {
  id: string;
  company: string;
  role: string;
  ctc_lpa: string;
  min_cgpa: number;
  drive_date: string;
  work_mode: 'On-Campus' | 'Virtual' | 'Hybrid';
  status: 'Upcoming' | 'Registrations Open' | 'Completed';
  eligible_branches: string[];
  registered_user_ids: string[];
  notes?: string;
  created_by: string;
  created_at: string;
}

// ----------------------------------------------------------------------------
// ATRIA COMMUNITY 2.0 Domain Entities
// ----------------------------------------------------------------------------

export interface UserPreferences {
  user_id: string;
  theme: 'light' | 'dark' | 'system';
  profile_visibility: ProfileVisibility;
  email_notifications: boolean;
  session_reminders: boolean;
  opportunity_alerts: boolean;
  weekly_digest: boolean;
  updated_at: string;
}

export interface MentorshipActionItem {
  id: string;
  session_id?: string;
  student_id: string;
  mentor_id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  due_date?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ContentReport {
  id: string;
  reporter_id: string;
  target_type: 'post' | 'comment' | 'opportunity' | 'user' | 'project';
  target_id: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  created_at: string;
}

export interface LearningResource {
  id: string;
  title: string;
  url: string;
  skill_tag: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  recommended_by_name?: string;
}
