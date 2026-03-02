import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface MentorScore {
  mentor: any;
  score: number;
  matchReasons: string[];
}

// Calculate similarity between two string arrays (Jaccard Index)
function calculateArraySimilarity(arr1: string[], arr2: string[]): number {
  if (arr1.length === 0 || arr2.length === 0) return 0;
  
  const set1 = new Set(arr1.map(s => s.toLowerCase()));
  const set2 = new Set(arr2.map(s => s.toLowerCase()));
  
  const intersection = [...set1].filter(x => set2.has(x)).length;
  const union = new Set([...set1, ...set2]).size;
  
  return intersection / union;
}

// Calculate partial matches (one array contains items from another)
function calculatePartialMatches(mentorSkills: string[], menteeGoals: string[]): string[] {
  const matches: string[] = [];
  const mentorSkillsLower = mentorSkills.map(s => s.toLowerCase());
  
  menteeGoals.forEach(goal => {
    const goalLower = goal.toLowerCase();
    mentorSkillsLower.forEach((skill, index) => {
      if (skill.includes(goalLower) || goalLower.includes(skill)) {
        matches.push(mentorSkills[index]);
      }
    });
  });
  
  return [...new Set(matches)];
}

// GET - Get mentor matches for current mentee
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "10");

    // Get mentee profile
    const menteeProfile = await prisma.menteeProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!menteeProfile) {
      return NextResponse.json(
        { error: "Create a mentee profile first to get matches" },
        { status: 400 }
      );
    }

    // Get all available mentors
    const mentors = await prisma.mentorProfile.findMany({
      where: {
        isAvailable: true,
        acceptingMentees: true,
        userId: { not: session.user.id }, // Exclude self
      },
      include: {
        user: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    // Score each mentor
    const scoredMentors: MentorScore[] = mentors.map(mentor => {
      let score = 0;
      const matchReasons: string[] = [];

      // 1. Expertise vs Skills to Learn (Weight: 35%)
      const expertiseMatch = calculateArraySimilarity(
        mentor.expertise,
        menteeProfile.skillsToLearn
      );
      const partialExpertiseMatches = calculatePartialMatches(
        mentor.expertise,
        menteeProfile.skillsToLearn
      );
      
      if (expertiseMatch > 0) {
        score += expertiseMatch * 35;
        if (partialExpertiseMatches.length > 0) {
          matchReasons.push(`Expert in: ${partialExpertiseMatches.slice(0, 3).join(", ")}`);
        }
      }

      // 2. Industry Match (Weight: 20%)
      const industryMatch = calculateArraySimilarity(
        mentor.industries,
        menteeProfile.industries
      );
      if (industryMatch > 0) {
        score += industryMatch * 20;
        const matchedIndustries = mentor.industries.filter(i => 
          menteeProfile.industries.some(mi => mi.toLowerCase() === i.toLowerCase())
        );
        if (matchedIndustries.length > 0) {
          matchReasons.push(`Works in: ${matchedIndustries.slice(0, 2).join(", ")}`);
        }
      }

      // 3. Budget Match (Weight: 15%)
      if (menteeProfile.budgetMin !== null && menteeProfile.budgetMax !== null) {
        if (mentor.hourlyRate >= menteeProfile.budgetMin && 
            mentor.hourlyRate <= menteeProfile.budgetMax) {
          score += 15;
          matchReasons.push("Within your budget");
        } else if (mentor.hourlyRate < menteeProfile.budgetMin) {
          score += 10; // Below budget is still okay
        }
      } else {
        score += 7.5; // Neutral if no budget preference
      }

      // 4. Session Duration Preference (Weight: 10%)
      if (menteeProfile.preferredDuration) {
        if (mentor.sessionDurations.includes(menteeProfile.preferredDuration)) {
          score += 10;
          matchReasons.push(`Offers ${menteeProfile.preferredDuration}min sessions`);
        }
      } else {
        score += 5; // Neutral if no preference
      }

      // 5. Experience Level (Weight: 10%)
      // More experienced mentors get slight boost
      if (mentor.yearsExperience >= 10) {
        score += 10;
        matchReasons.push(`${mentor.yearsExperience}+ years experience`);
      } else if (mentor.yearsExperience >= 5) {
        score += 7;
      } else if (mentor.yearsExperience >= 2) {
        score += 4;
      }

      // 6. Rating & Reviews (Weight: 10%)
      if (mentor.reviewCount > 0) {
        const ratingScore = (mentor.averageRating / 5) * 10;
        score += ratingScore;
        if (mentor.averageRating >= 4.5) {
          matchReasons.push(`⭐ ${mentor.averageRating.toFixed(1)} rating (${mentor.reviewCount} reviews)`);
        }
      }

      // Bonus points
      
      // Verified mentor bonus
      if (mentor.isVerified) {
        score += 5;
        matchReasons.push("✓ Verified mentor");
      }

      // Featured mentor bonus
      if (mentor.isFeatured) {
        score += 3;
      }

      // Has completed many sessions (proven track record)
      if (mentor.totalSessions >= 50) {
        score += 5;
        matchReasons.push(`${mentor.totalSessions}+ sessions completed`);
      } else if (mentor.totalSessions >= 20) {
        score += 3;
      }

      // Response time bonus (if tracked)
      if (mentor.responseTime && mentor.responseTime <= 24) {
        score += 2;
        matchReasons.push("Usually responds within 24h");
      }

      return {
        mentor,
        score: Math.min(score, 100), // Cap at 100
        matchReasons: matchReasons.slice(0, 5), // Top 5 reasons
      };
    });

    // Sort by score and take top matches
    const topMatches = scoredMentors
      .filter(m => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    // Format response
    const matches = topMatches.map(({ mentor, score, matchReasons }) => ({
      mentor: {
        id: mentor.id,
        userId: mentor.userId,
        user: mentor.user,
        headline: mentor.headline,
        expertise: mentor.expertise,
        industries: mentor.industries,
        yearsExperience: mentor.yearsExperience,
        hourlyRate: mentor.hourlyRate,
        currency: mentor.currency,
        sessionDurations: mentor.sessionDurations,
        averageRating: mentor.averageRating,
        reviewCount: mentor.reviewCount,
        totalSessions: mentor.totalSessions,
        isVerified: mentor.isVerified,
        isFeatured: mentor.isFeatured,
      },
      matchScore: Math.round(score),
      matchReasons,
    }));

    return NextResponse.json({
      matches,
      menteeProfile: {
        goals: menteeProfile.goals,
        skillsToLearn: menteeProfile.skillsToLearn,
        industries: menteeProfile.industries,
        careerStage: menteeProfile.careerStage,
      },
    });
  } catch (error) {
    console.error("Error calculating matches:", error);
    return NextResponse.json(
      { error: "Failed to calculate matches" },
      { status: 500 }
    );
  }
}

// POST - Get matches with custom criteria (for exploration)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      skillsToLearn,
      industries,
      budgetMin,
      budgetMax,
      preferredSessionDuration,
      limit = 10,
    } = body;

    // Build query filters
    const where: any = {
      isAvailable: true,
      acceptingMentees: true,
      userId: { not: session.user.id },
    };

    // Apply hard filters
    if (budgetMax) {
      where.hourlyRate = { lte: budgetMax };
    }

    if (preferredSessionDuration) {
      where.sessionDurations = { has: preferredSessionDuration };
    }

    const mentors = await prisma.mentorProfile.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    // Score mentors based on provided criteria
    const scoredMentors: MentorScore[] = mentors.map(mentor => {
      let score = 0;
      const matchReasons: string[] = [];

      // Expertise match
      if (skillsToLearn && skillsToLearn.length > 0) {
        const expertiseMatch = calculateArraySimilarity(mentor.expertise, skillsToLearn);
        const partialMatches = calculatePartialMatches(mentor.expertise, skillsToLearn);
        
        if (expertiseMatch > 0 || partialMatches.length > 0) {
          score += expertiseMatch * 40;
          if (partialMatches.length > 0) {
            matchReasons.push(`Expert in: ${partialMatches.slice(0, 3).join(", ")}`);
          }
        }
      }

      // Industry match
      if (industries && industries.length > 0) {
        const industryMatch = calculateArraySimilarity(mentor.industries, industries);
        if (industryMatch > 0) {
          score += industryMatch * 25;
          const matchedIndustries = mentor.industries.filter((i: string) => 
            industries.some((mi: string) => mi.toLowerCase() === i.toLowerCase())
          );
          if (matchedIndustries.length > 0) {
            matchReasons.push(`Industry: ${matchedIndustries.slice(0, 2).join(", ")}`);
          }
        }
      }

      // Budget match
      if (budgetMin !== undefined && budgetMax !== undefined) {
        if (mentor.hourlyRate >= budgetMin && mentor.hourlyRate <= budgetMax) {
          score += 15;
          matchReasons.push("Within budget");
        }
      }

      // Rating boost
      if (mentor.reviewCount > 0 && mentor.averageRating >= 4) {
        score += (mentor.averageRating / 5) * 10;
        matchReasons.push(`⭐ ${mentor.averageRating.toFixed(1)} rating`);
      }

      // Experience boost
      if (mentor.yearsExperience >= 5) {
        score += 10;
        matchReasons.push(`${mentor.yearsExperience}+ years experience`);
      }

      return {
        mentor,
        score: Math.min(score, 100),
        matchReasons: matchReasons.slice(0, 4),
      };
    });

    const topMatches = scoredMentors
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    const matches = topMatches.map(({ mentor, score, matchReasons }) => ({
      mentor: {
        id: mentor.id,
        userId: mentor.userId,
        user: mentor.user,
        headline: mentor.headline,
        expertise: mentor.expertise,
        industries: mentor.industries,
        yearsExperience: mentor.yearsExperience,
        hourlyRate: mentor.hourlyRate,
        currency: mentor.currency,
        sessionDurations: mentor.sessionDurations,
        averageRating: mentor.averageRating,
        reviewCount: mentor.reviewCount,
        totalSessions: mentor.totalSessions,
        isVerified: mentor.isVerified,
      },
      matchScore: Math.round(score),
      matchReasons,
    }));

    return NextResponse.json({ matches });
  } catch (error) {
    console.error("Error calculating custom matches:", error);
    return NextResponse.json(
      { error: "Failed to calculate matches" },
      { status: 500 }
    );
  }
}
