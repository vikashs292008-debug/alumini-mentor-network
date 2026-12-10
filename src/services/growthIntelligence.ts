// ============================================================================
// ATRIA GROWTH INTELLIGENCE — Pure Career Trajectory & Institutional Analytics
// Connected Student Development Engine:
// Profile -> Career Goal -> Skill-Gap Analysis -> Explainable Mentor Match ->
// Mentorship Session -> Mentor Action Plan -> Progress Tracking -> Career Outcome
// ============================================================================

import { AppState } from './demoStore';
import { calculateMentorRecommendations, MentorRecommendation } from './recommendationEngine';
import { Profile, UserRole } from '../types/database';

export interface RoleSkillBenchmark {
  role: string;
  industry: string;
  requiredSkills: string[];
}

export const ROLE_BENCHMARKS: RoleSkillBenchmark[] = [
  {
    role: 'Software Engineer',
    industry: 'Software & Technology',
    requiredSkills: ['Data Structures', 'TypeScript', 'React', 'SQL', 'System Design', 'Docker', 'Testing', 'Git'],
  },
  {
    role: 'AI / ML Engineer',
    industry: 'Artificial Intelligence',
    requiredSkills: ['Python', 'PyTorch', 'Machine Learning', 'LLM', 'SQL', 'Evaluation', 'Docker', 'Mathematics'],
  },
  {
    role: 'Backend & Cloud Engineer',
    industry: 'Cloud & Distributed Systems',
    requiredSkills: ['PostgreSQL', 'API Design', 'Docker', 'Kubernetes', 'Microservices', 'Redis', 'Go', 'CI/CD'],
  },
  {
    role: 'Frontend Engineer',
    industry: 'Web Platform & Product',
    requiredSkills: ['React', 'TypeScript', 'CSS', 'Accessibility', 'State Management', 'Performance', 'Testing'],
  },
  {
    role: 'Data Analyst',
    industry: 'Data & Analytics',
    requiredSkills: ['SQL', 'Python', 'Statistics', 'Data Visualization', 'Pandas', 'A/B Testing', 'ETL'],
  },
];

export interface GrowthStageStatus {
  step: number;
  title: string;
  summary: string;
  status: 'completed' | 'in_progress' | 'upcoming';
  ctaLabel: string;
  ctaPath: string;
}

export interface GrowthTimelineEvent {
  id: string;
  date: string;
  type: 'session' | 'action_item' | 'milestone' | 'project' | 'application' | 'goal';
  title: string;
  detail: string;
}

export interface GrowthIntelligenceReport {
  targetRole: string;
  readinessScore: number;
  scoreComponents: {
    profileClarity: number; // out of 25
    skillCoverage: number;  // out of 25
    executionProgress: number; // out of 25
    realWorldEvidence: number; // out of 25
  };
  acquiredSkills: string[];
  requiredSkills: string[];
  missingSkills: string[];
  topMentorRecommendation: MentorRecommendation | null;
  stages: GrowthStageStatus[];
  nextBestAction: {
    title: string;
    description: string;
    ctaLabel: string;
    ctaPath: string;
  };
  timeline: GrowthTimelineEvent[];
}

export interface InstitutionalImpactReport {
  totalStudents: number;
  verifiedMentors: number;
  pendingMentorVerifications: number;
  successfulMatches: number;
  matchAcceptanceRate: number;
  completedSessions: number;
  scheduledSessions: number;
  actionItemsCompleted: number;
  totalActionItems: number;
  applicationsTracked: number;
  verifiedOffers: number;
  averageRating: number;
  departmentParticipation: { department: string; students: number; mentors: number }[];
}

function normalizeSkillList(raw: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const s of raw) {
    const clean = s.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

export function computeGrowthIntelligence(
  profile: Profile,
  state: AppState,
  overrideTargetRole?: string
): GrowthIntelligenceReport {
  const onboarding = (state.onboardingPreferences || {})[profile.id];
  const roadmap = state.roadmaps.find((r) => r.user_id === profile.id);
  const myGoals = state.goals.filter((g) => g.user_id === profile.id);
  const myTasks = state.tasks.filter((t) => t.user_id === profile.id);
  const myActionItems = (state.actionItems || []).filter((a) => a.student_id === profile.id);
  const mySessions = state.sessions.filter((s) => s.student_id === profile.id);
  const myRequests = state.requests.filter((r) => r.student_id === profile.id);
  const myProjects = state.projects.filter((p) => p.student_id === profile.id);
  const myApplications = state.applications.filter((a) => a.user_id === profile.id);
  const myEndorsements = (state.skillEndorsements || {})[profile.id] || [];

  const targetRole =
    (overrideTargetRole || '').trim() ||
    profile.target_role ||
    onboarding?.target_role ||
    roadmap?.target_career ||
    myGoals[0]?.title ||
    'Software Engineer';

  // Match benchmark
  const benchmark =
    ROLE_BENCHMARKS.find((b) =>
      targetRole.toLowerCase().includes(b.role.toLowerCase().split(' ')[0])
    ) || ROLE_BENCHMARKS[0];

  const acquiredSkills = normalizeSkillList([
    ...(profile.skills || []),
    ...(onboarding?.skills || []),
    ...(roadmap?.current_skills || []),
    ...myEndorsements.map((e) => e.name),
    ...myProjects.flatMap((p) => p.tags || []),
  ]);

  const acquiredLower = acquiredSkills.map((s) => s.toLowerCase());
  const matchedRequired = benchmark.requiredSkills.filter((req) =>
    acquiredLower.some((a) => a.includes(req.toLowerCase()) || req.toLowerCase().includes(a))
  );
  const missingSkills = benchmark.requiredSkills.filter((req) => !matchedRequired.includes(req));

  // Mentor Recommendations fed with student's real goals, skills & missing gaps
  const mentorPairs = state.mentorProfiles
    .map((mp) => {
      const p = state.profiles.find((prof) => prof.id === mp.profile_id);
      return p ? { profile: p, mentorProfile: mp } : null;
    })
    .filter((pair): pair is { profile: Profile; mentorProfile: (typeof state.mentorProfiles)[0] } => pair !== null);

  const recommendations = calculateMentorRecommendations(profile, mentorPairs, {
    department: profile.department,
    targetRole,
    targetIndustry: benchmark.industry,
    skills: normalizeSkillList([...acquiredSkills, ...missingSkills.slice(0, 3)]),
    interests: onboarding?.interests || [],
    mentoringTopics: mySessions.length === 0 ? ['Career Guidance', 'Resume Review'] : ['Mock Interviews', 'System Design'],
  });

  const topMentorRecommendation = recommendations[0] || null;

  // Transparent Readiness Breakdown (each pillar max 25 => total 100)
  const hasGoal = Boolean(onboarding?.target_role || roadmap?.target_career || myGoals.length > 0 || profile.target_role);
  const profileClarity = Math.min(
    25,
    (profile.profile_completion >= 70 ? 12 : 6) + (hasGoal ? 8 : 0) + (acquiredSkills.length >= 3 ? 5 : 0)
  );

  const skillCoverage = Math.min(
    25,
    Math.round((matchedRequired.length / Math.max(1, benchmark.requiredSkills.length)) * 25)
  );

  const completedMilestones = roadmap
    ? roadmap.milestones.filter((m) => m.status === 'completed').length
    : 0;
  const completedActions = myActionItems.filter((a) => a.status === 'completed').length + myTasks.filter((t) => t.status === 'completed').length;
  const executionProgress = Math.min(25, completedMilestones * 8 + completedActions * 3);

  const completedSessions = mySessions.filter((s) => s.status === 'completed').length;
  const realWorldEvidence = Math.min(
    25,
    completedSessions * 8 + myProjects.length * 6 + Math.min(5, myApplications.length * 2)
  );

  const readinessScore = Math.min(100, profileClarity + skillCoverage + executionProgress + realWorldEvidence);

  // Build 7 Connected Journey Stages
  const hasAcceptedMentor = myRequests.some((r) => r.status === 'accepted' || r.status === 'completed');
  const hasBookedOrDoneSession = mySessions.length > 0;
  const hasActionPlan = myActionItems.length > 0 || myTasks.length > 0 || Boolean(roadmap);

  const stages: GrowthStageStatus[] = [
    {
      step: 1,
      title: 'Profile & Career Goal',
      summary: `Target: ${targetRole}`,
      status: hasGoal ? 'completed' : 'in_progress',
      ctaLabel: hasGoal ? 'Update Goal' : 'Set Career Goal',
      ctaPath: '/career?tab=roadmap',
    },
    {
      step: 2,
      title: 'Skill-Gap Analysis',
      summary: `${matchedRequired.length}/${benchmark.requiredSkills.length} target skills covered`,
      status: missingSkills.length === 0 ? 'completed' : acquiredSkills.length > 0 ? 'in_progress' : 'upcoming',
      ctaLabel: 'Review Skills',
      ctaPath: '/career?tab=intelligence',
    },
    {
      step: 3,
      title: 'Mentor Match',
      summary: topMentorRecommendation
        ? `Top fit: ${topMentorRecommendation.profile.full_name} (${topMentorRecommendation.matchScore}%)`
        : 'Awaiting verified mentors',
      status: hasAcceptedMentor ? 'completed' : topMentorRecommendation ? 'in_progress' : 'upcoming',
      ctaLabel: topMentorRecommendation ? 'View Match' : 'Explore Mentors',
      ctaPath: topMentorRecommendation ? `/mentors/${topMentorRecommendation.profile.id}` : '/mentorship',
    },
    {
      step: 4,
      title: 'Mentorship Session',
      summary: `${completedSessions} completed • ${mySessions.filter((s) => s.status === 'scheduled').length} upcoming`,
      status: completedSessions > 0 ? 'completed' : hasBookedOrDoneSession ? 'in_progress' : 'upcoming',
      ctaLabel: 'Manage Sessions',
      ctaPath: '/mentorship?tab=sessions',
    },
    {
      step: 5,
      title: 'Action Plan',
      summary: `${myActionItems.length} mentor action items • ${myTasks.length} tasks`,
      status: completedActions > 0 ? 'completed' : hasActionPlan ? 'in_progress' : 'upcoming',
      ctaLabel: 'Open Action Plan',
      ctaPath: '/career?tab=execution',
    },
    {
      step: 6,
      title: 'Progress & Milestones',
      summary: roadmap ? `${completedMilestones}/${roadmap.milestones.length} milestones finished` : 'No roadmap generated yet',
      status: completedMilestones > 0 ? 'completed' : roadmap ? 'in_progress' : 'upcoming',
      ctaLabel: 'Track Milestones',
      ctaPath: '/career?tab=roadmap',
    },
    {
      step: 7,
      title: 'Career Outcome',
      summary: `${myApplications.length} opportunities tracked`,
      status: myApplications.some((a) => a.stage === 'offered')
        ? 'completed'
        : myApplications.length > 0
        ? 'in_progress'
        : 'upcoming',
      ctaLabel: 'Open Job Tracker',
      ctaPath: '/career?tab=opportunities',
    },
  ];

  // Next Best Action determination
  let nextBestAction = {
    title: 'Define your career goal & current skills',
    description: 'Set your target role and skills so Atria Growth Intelligence can compute accurate gaps and mentor matches.',
    ctaLabel: 'Configure Career GPS',
    ctaPath: '/career?tab=roadmap',
  };
  if (hasGoal && !hasAcceptedMentor && topMentorRecommendation) {
    nextBestAction = {
      title: `Connect with ${topMentorRecommendation.profile.full_name} (${topMentorRecommendation.matchScore}% match)`,
      description: topMentorRecommendation.matchReasons[0] || 'Verified alumni mentor aligned with your skill gaps.',
      ctaLabel: 'Request Mentorship',
      ctaPath: `/mentors/${topMentorRecommendation.profile.id}`,
    };
  } else if (hasAcceptedMentor && !hasBookedOrDoneSession) {
    nextBestAction = {
      title: 'Schedule your 1:1 mentorship consultation',
      description: 'Confirm an agenda and book an available slot to get tailored feedback.',
      ctaLabel: 'Book Session',
      ctaPath: '/mentorship?tab=sessions',
    };
  } else if (missingSkills.length > 0 && myTasks.filter((t) => t.status !== 'completed').length === 0) {
    nextBestAction = {
      title: `Close priority skill gap: ${missingSkills[0]}`,
      description: `Add "${missingSkills[0]}" to your Execution Studio or practice it in a campus capstone.`,
      ctaLabel: 'Open Execution Studio',
      ctaPath: '/career?tab=execution',
    };
  } else if (myApplications.length === 0) {
    nextBestAction = {
      title: 'Apply to verified opportunities matching your readiness',
      description: `Your readiness index is ${readinessScore}/100. Track target roles in your pipeline CRM.`,
      ctaLabel: 'Browse Opportunities',
      ctaPath: '/career?tab=opportunities',
    };
  }

  // Chronological Career Growth Timeline
  const timeline: GrowthTimelineEvent[] = [];

  mySessions.forEach((s) => {
    timeline.push({
      id: `tl-sess-${s.id}`,
      date: s.completed_at || s.start_at,
      type: 'session',
      title: `Session: ${s.title}`,
      detail: `Status: ${s.status.toUpperCase()}`,
    });
  });

  myActionItems
    .filter((a) => a.status === 'completed')
    .forEach((a) => {
      timeline.push({
        id: `tl-act-${a.id}`,
        date: a.completed_at || a.updated_at,
        type: 'action_item',
        title: `Completed Action Item: ${a.title}`,
        detail: 'Assigned by Alumni Mentor',
      });
    });

  myGoals.forEach((g) => {
    timeline.push({
      id: `tl-goal-${g.id}`,
      date: g.created_at,
      type: 'goal',
      title: `Career Goal: ${g.title}`,
      detail: `${g.progress}% complete`,
    });
  });

  if (roadmap) {
    roadmap.milestones
      .filter((m) => m.status === 'completed')
      .forEach((m) => {
        timeline.push({
          id: `tl-ms-${m.id}`,
          date: roadmap.updated_at,
          type: 'milestone',
          title: `Milestone Achieved: ${m.title}`,
          detail: m.required_skills.join(', '),
        });
      });
  }

  myProjects.forEach((p) => {
    timeline.push({
      id: `tl-proj-${p.id}`,
      date: p.created_at,
      type: 'project',
      title: `Capstone Shipped: ${p.title}`,
      detail: p.alumni_endorsed ? 'Alumni Endorsed' : `${p.upvotes} upvotes`,
    });
  });

  myApplications.forEach((app) => {
    timeline.push({
      id: `tl-app-${app.id}`,
      date: app.updated_at || app.created_at,
      type: 'application',
      title: `Application (${app.stage.toUpperCase()}): ${app.position}`,
      detail: app.company,
    });
  });

  timeline.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return {
    targetRole,
    readinessScore,
    scoreComponents: {
      profileClarity,
      skillCoverage,
      executionProgress,
      realWorldEvidence,
    },
    acquiredSkills,
    requiredSkills: benchmark.requiredSkills,
    missingSkills,
    topMentorRecommendation,
    stages,
    nextBestAction,
    timeline: timeline.slice(0, 12),
  };
}

export function computeInstitutionalImpact(state: AppState): InstitutionalImpactReport {
  const totalStudents = state.profiles.filter((p) => p.role === 'student' && p.account_status === 'active').length;
  const verifiedMentors = state.mentorProfiles.filter((m) => m.verification_status === 'approved').length;
  const pendingMentorVerifications = state.mentorProfiles.filter((m) => m.verification_status === 'pending').length;

  const successfulMatches = state.requests.filter((r) => r.status === 'accepted' || r.status === 'completed').length;
  const totalRequests = state.requests.length;
  const matchAcceptanceRate = totalRequests > 0 ? Math.round((successfulMatches / totalRequests) * 100) : 0;

  const completedSessions = state.sessions.filter((s) => s.status === 'completed').length;
  const scheduledSessions = state.sessions.filter((s) => s.status === 'scheduled').length;

  const actionItems = state.actionItems || [];
  const actionItemsCompleted = actionItems.filter((a) => a.status === 'completed').length;

  const applicationsTracked = state.applications.length;
  const verifiedOffers = state.applications.filter((a) => a.stage === 'offered').length;

  const avgRating =
    state.feedback.length > 0
      ? Number((state.feedback.reduce((sum, f) => sum + f.rating, 0) / state.feedback.length).toFixed(2))
      : 0;

  const deptMap = new Map<string, { students: number; mentors: number }>();
  state.profiles.forEach((p) => {
    const dept = p.department || 'General';
    const curr = deptMap.get(dept) || { students: 0, mentors: 0 };
    if (p.role === 'student') curr.students++;
    if (p.role === 'mentor') curr.mentors++;
    deptMap.set(dept, curr);
  });

  const departmentParticipation = Array.from(deptMap.entries())
    .map(([department, counts]) => ({ department, ...counts }))
    .sort((a, b) => b.students + b.mentors - (a.students + a.mentors));

  return {
    totalStudents,
    verifiedMentors,
    pendingMentorVerifications,
    successfulMatches,
    matchAcceptanceRate,
    completedSessions,
    scheduledSessions,
    actionItemsCompleted,
    totalActionItems: actionItems.length,
    applicationsTracked,
    verifiedOffers,
    averageRating: avgRating,
    departmentParticipation,
  };
}

export function getRoleHomePath(role: UserRole): string {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'mentor') return '/mentor/dashboard';
  return '/student/dashboard';
}
