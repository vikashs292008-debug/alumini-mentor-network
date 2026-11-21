// ============================================================================
// Transparent Rule-Based Mentor Recommendation Engine
// ============================================================================

import { Profile, MentorProfile } from '../types/database';

export interface MentorRecommendation {
  profile: Profile;
  mentorProfile: MentorProfile;
  matchScore: number; // 0 to 100
  matchReasons: string[];
  capacityAvailable: boolean;
}

export interface StudentPreferences {
  department?: string;
  targetIndustry?: string;
  interests?: string[];
  mentoringTopics?: string[];
  preferredMode?: string;
}

export function calculateMentorRecommendations(
  studentProfile: Profile,
  mentorPairs: { profile: Profile; mentorProfile: MentorProfile }[],
  preferences?: StudentPreferences
): MentorRecommendation[] {
  const studentDept = preferences?.department || studentProfile.department || '';
  const targetIndustry = preferences?.targetIndustry?.toLowerCase() || '';
  const searchInterests = (preferences?.interests || []).map((i) => i.toLowerCase());
  const requestedTopics = (preferences?.mentoringTopics || []).map((t) => t.toLowerCase());

  return mentorPairs
    .filter((m) => m.mentorProfile.verification_status === 'approved')
    .map(({ profile, mentorProfile }) => {
      let score = 40; // baseline for verified mentor
      const reasons: string[] = [];

      // 1. Department / Alma Mater Alignment (weight: +15)
      if (
        studentDept &&
        profile.department &&
        studentDept.toLowerCase().includes(profile.department.toLowerCase().slice(0, 8))
      ) {
        score += 15;
        reasons.push(`Same department alumnus (${profile.department})`);
      }

      // 2. Industry Alignment (weight: +15)
      if (targetIndustry && mentorProfile.industry.toLowerCase().includes(targetIndustry)) {
        score += 15;
        reasons.push(`Works in your target industry: ${mentorProfile.industry}`);
      }

      // 3. Skills & Expertise overlap (weight: up to +20)
      const mentorSkills = [
        ...mentorProfile.skills.map((s) => s.toLowerCase()),
        ...mentorProfile.expertise.map((e) => e.toLowerCase()),
      ];
      let skillMatches = 0;
      searchInterests.forEach((interest) => {
        if (mentorSkills.some((s) => s.includes(interest))) {
          skillMatches++;
        }
      });
      if (skillMatches > 0) {
        const bonus = Math.min(20, skillMatches * 7);
        score += bonus;
        reasons.push(`${skillMatches} matching skill/interest tags`);
      }

      // 4. Mentoring Topics overlap (weight: up to +15)
      const mentorTopics = mentorProfile.mentoring_topics.map((t) => t.toLowerCase());
      let topicMatches = 0;
      requestedTopics.forEach((topic) => {
        if (mentorTopics.some((t) => t.includes(topic))) {
          topicMatches++;
        }
      });
      if (topicMatches > 0) {
        score += 15;
        reasons.push(`Offers requested mentoring topic: ${mentorProfile.mentoring_topics[0]}`);
      }

      // 5. Mentor Rating & Track Record (weight: up to +10)
      if (mentorProfile.average_rating >= 4.8) {
        score += 10;
        reasons.push(`Highly rated mentor (${mentorProfile.average_rating} ⭐ from ${mentorProfile.total_reviews} reviews)`);
      } else if (mentorProfile.average_rating >= 4.5) {
        score += 5;
      }

      // 6. Experience tier
      if (mentorProfile.years_of_experience >= 8) {
        score += 5;
        reasons.push(`Senior leadership experience (${mentorProfile.years_of_experience}+ years)`);
      }

      const capacityAvailable = (mentorProfile.maximum_active_mentees || 5) > 0;
      if (!capacityAvailable) {
        score = Math.max(10, score - 25);
      }

      // Fallback reason if none triggered
      if (reasons.length === 0) {
        reasons.push(`Verified mentor at ${mentorProfile.current_company}`);
      }

      const finalScore = Math.min(99, Math.max(30, score));

      return {
        profile,
        mentorProfile,
        matchScore: finalScore,
        matchReasons: reasons,
        capacityAvailable,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
