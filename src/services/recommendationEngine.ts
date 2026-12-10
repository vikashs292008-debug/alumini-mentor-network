// ============================================================================
// ATRIA COMMUNITY 2.0 — Explainable Deterministic Mentor Recommendation Engine
// Matches students with verified alumni mentors across skills, career goals,
// industry, topics, department, availability, experience, and rating.
// ============================================================================

import { Profile, MentorProfile } from '../types/database';

export interface ScoreBreakdown {
  skillsFit: number;       // max 30
  goalIndustryFit: number; // max 20
  topicFit: number;        // max 15
  departmentFit: number;   // max 15
  availabilityFit: number; // max 10
  trackRecordFit: number;  // max 10
}

export interface MentorRecommendation {
  profile: Profile;
  mentorProfile: MentorProfile;
  matchScore: number; // 0 to 100
  matchLabel: 'High Alignment' | 'Strong Match' | 'Recommended Fit' | 'Verified Mentor';
  matchReasons: string[];
  matchedSkills: string[];
  recommendedGrowthSkills: string[];
  scoreBreakdown: ScoreBreakdown;
  capacityAvailable: boolean;
}

export interface StudentPreferences {
  department?: string;
  targetIndustry?: string;
  targetRole?: string;
  interests?: string[];
  skills?: string[];
  mentoringTopics?: string[];
  preferredMode?: string;
}

export function calculateMentorRecommendations(
  studentProfile: Profile,
  mentorPairs: { profile: Profile; mentorProfile: MentorProfile }[],
  preferences?: StudentPreferences
): MentorRecommendation[] {
  const studentDept = (preferences?.department || studentProfile.department || '').trim();
  const targetIndustry = (preferences?.targetIndustry || '').trim().toLowerCase();
  const targetRole = (preferences?.targetRole || studentProfile.target_role || '').trim().toLowerCase();
  const preferredMode = (preferences?.preferredMode || '').trim().toLowerCase();

  // Extract normalized student skills + interests + headline keywords
  const studentTerms = Array.from(
    new Set(
      [
        ...(preferences?.skills || []),
        ...(preferences?.interests || []),
        ...(studentProfile.skills || []),
      ]
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    )
  );

  const requestedTopics = (preferences?.mentoringTopics || [])
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  return mentorPairs
    .filter((m) => m.mentorProfile.verification_status === 'approved')
    .map(({ profile, mentorProfile }) => {
      const reasons: string[] = [];

      // 1. Skills & Expertise Overlap (up to +30)
      const rawMentorSkills = [...(mentorProfile.skills || []), ...(mentorProfile.expertise || [])];
      const matchedSkills: string[] = [];
      for (const mSkill of rawMentorSkills) {
        const mLower = mSkill.toLowerCase();
        const isHit =
          studentTerms.some((t) => mLower.includes(t) || t.includes(mLower)) ||
          (targetRole && mLower.includes(targetRole));
        if (isHit && !matchedSkills.includes(mSkill)) {
          matchedSkills.push(mSkill);
        }
      }
      const skillsFit = studentTerms.length === 0
        ? Math.min(18, rawMentorSkills.length * 4)
        : Math.min(30, matchedSkills.length * 8 + (matchedSkills.length > 0 ? 6 : 0));

      if (matchedSkills.length > 0) {
        reasons.push(`Shares ${matchedSkills.length} key skills: ${matchedSkills.slice(0, 3).join(', ')}`);
      }

      // Growth skills the mentor possesses that the student hasn't listed yet
      const recommendedGrowthSkills = rawMentorSkills
        .filter((s) => !matchedSkills.includes(s))
        .slice(0, 4);

      // 2. Career Goal & Industry Alignment (up to +20)
      let goalIndustryFit = 0;
      const roleAndCompany = `${mentorProfile.designation} ${mentorProfile.industry}`.toLowerCase();
      if (targetIndustry && mentorProfile.industry.toLowerCase().includes(targetIndustry)) {
        goalIndustryFit += 12;
        reasons.push(`Works directly in your target industry (${mentorProfile.industry})`);
      }
      if (targetRole) {
        const roleTokens = targetRole.split(/\s+/).filter((t) => t.length > 2);
        if (roleTokens.some((tok) => roleAndCompany.includes(tok) || rawMentorSkills.some((s) => s.toLowerCase().includes(tok)))) {
          goalIndustryFit += 8;
          reasons.push(`Role experience aligns with your "${preferences?.targetRole || studentProfile.target_role}" goal`);
        }
      }
      goalIndustryFit = Math.min(20, goalIndustryFit);

      // 3. Mentoring Topics Alignment (up to +15)
      let topicFit = 0;
      const mentorTopics = mentorProfile.mentoring_topics || [];
      const matchedTopics = requestedTopics.filter((req) =>
        mentorTopics.some((mt) => mt.toLowerCase().includes(req) || req.includes(mt.toLowerCase()))
      );
      if (matchedTopics.length > 0) {
        topicFit = Math.min(15, matchedTopics.length * 7 + 4);
        reasons.push(`Offers guidance on ${mentorTopics.slice(0, 2).join(' & ')}`);
      } else if (mentorTopics.length > 0) {
        topicFit = 5;
      }

      // 4. Department / Alma Mater Fit (up to +15)
      let departmentFit = 0;
      if (
        studentDept &&
        profile.department &&
        (studentDept.toLowerCase().includes(profile.department.toLowerCase().slice(0, 6)) ||
          profile.department.toLowerCase().includes(studentDept.toLowerCase().slice(0, 6)))
      ) {
        departmentFit = 15;
        reasons.push(`Fellow Atria ${profile.department} alumna/alumnus`);
      }

      // 5. Availability & Mentee Capacity Fit (up to +10)
      const capacityAvailable = (mentorProfile.maximum_active_mentees || 5) > 0;
      let availabilityFit = capacityAvailable ? 6 : 0;
      const mentorMode = (mentorProfile.availability?.mode || '').toLowerCase();
      if (preferredMode && mentorMode.includes(preferredMode)) {
        availabilityFit += 4;
        reasons.push(`Available in your preferred ${mentorMode} session format`);
      } else if ((mentorProfile.availability?.days || []).length > 0) {
        availabilityFit += 2;
      }
      availabilityFit = Math.min(10, availabilityFit);

      // 6. Track Record, Rating & Seniority (up to +10)
      let trackRecordFit = 0;
      if (mentorProfile.average_rating >= 4.7) {
        trackRecordFit += 6;
        reasons.push(`Rated ${mentorProfile.average_rating.toFixed(1)}/5 across ${mentorProfile.total_reviews || 1} reviews`);
      } else if (mentorProfile.average_rating >= 4.0) {
        trackRecordFit += 3;
      }
      if (mentorProfile.years_of_experience >= 5) {
        trackRecordFit += 4;
        reasons.push(`${mentorProfile.years_of_experience}+ years industry leadership experience`);
      }
      trackRecordFit = Math.min(10, trackRecordFit);

      // Deterministic weighted score
      const rawTotal =
        skillsFit +
        goalIndustryFit +
        topicFit +
        departmentFit +
        availabilityFit +
        trackRecordFit;

      // Baseline 25 for verified active mentors, clamped cleanly [25, 99]
      const finalScore = capacityAvailable
        ? Math.min(99, Math.max(25, Math.round(rawTotal)))
        : Math.min(75, Math.max(15, Math.round(rawTotal * 0.7)));

      const matchLabel: MentorRecommendation['matchLabel'] =
        finalScore >= 80
          ? 'High Alignment'
          : finalScore >= 60
          ? 'Strong Match'
          : finalScore >= 40
          ? 'Recommended Fit'
          : 'Verified Mentor';

      if (reasons.length === 0) {
        reasons.push(`Verified ${mentorProfile.designation} at ${mentorProfile.current_company}`);
      }

      return {
        profile,
        mentorProfile,
        matchScore: finalScore,
        matchLabel,
        matchReasons: reasons,
        matchedSkills,
        recommendedGrowthSkills,
        scoreBreakdown: {
          skillsFit,
          goalIndustryFit,
          topicFit,
          departmentFit,
          availabilityFit,
          trackRecordFit,
        },
        capacityAvailable,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
