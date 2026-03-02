"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTheme } from "@/components/theme-provider";
import {
  Trophy,
  Target,
  Briefcase,
  DollarSign,
  Clock,
  Users,
  ArrowRight,
  Search,
  Filter,
  Zap,
  Award,
  TrendingUp,
  ChevronRight,
  Star,
  Code,
  Megaphone,
  Palette,
  BarChart3,
  Lightbulb,
  Moon,
  Sun,
} from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string;
  companyName: string | null;
  isAnonymous: boolean;
  category: string;
  roleType: string;
  difficulty: string;
  rewardType: string;
  rewardDescription: string;
  cashReward: number | null;
  deadline: string | null;
  status: string;
  estimatedTime: number;
  viewCount: number;
  creator: {
    id: string;
    name: string;
    image: string | null;
  };
  publication: {
    id: string;
    name: string;
    logo: string | null;
  } | null;
  _count: {
    submissions: number;
  };
}

interface ChallengeRequest {
  id: string;
  title: string;
  description: string;
  roleType: string;
  skillLevel: string;
  skills: string[];
  completedCount: number;
  averageRating: number | null;
  successRate: number | null;
  user: {
    id: string;
    name: string;
    image: string | null;
  };
  _count: {
    responses: number;
  };
}

const categoryIcons: Record<string, React.ReactNode> = {
  SOFTWARE_ENGINEERING: <Code className="w-5 h-5" />,
  PRODUCT_MANAGEMENT: <Lightbulb className="w-5 h-5" />,
  MARKETING: <Megaphone className="w-5 h-5" />,
  DESIGN: <Palette className="w-5 h-5" />,
  DATA_SCIENCE: <BarChart3 className="w-5 h-5" />,
};

const difficultyColors: Record<string, string> = {
  BEGINNER: "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300",
  INTERMEDIATE: "bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300",
  ADVANCED: "bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300",
  EXPERT: "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300",
};

const rewardTypeIcons: Record<string, React.ReactNode> = {
  INTERVIEW: <Briefcase className="w-4 h-4" />,
  CASH: <DollarSign className="w-4 h-4" />,
  FREELANCE: <Users className="w-4 h-4" />,
  JOB_OFFER: <Award className="w-4 h-4" />,
};

// Sub-categories for each main category
const subCategories: Record<string, { value: string; label: string }[]> = {
  SOFTWARE_ENGINEERING: [
    { value: "FULL_STACK", label: "Full Stack Developer" },
    { value: "FRONTEND", label: "Frontend Developer" },
    { value: "BACKEND", label: "Backend Developer" },
    { value: "PYTHON", label: "Python Developer" },
    { value: "JAVASCRIPT", label: "JavaScript/TypeScript" },
    { value: "JAVA", label: "Java Developer" },
    { value: "MOBILE", label: "Mobile Developer" },
    { value: "DEVOPS", label: "DevOps Engineer" },
    { value: "CLOUD", label: "Cloud Engineer" },
    { value: "SECURITY", label: "Security Engineer" },
  ],
  PRODUCT_MANAGEMENT: [
    { value: "PRODUCT_MANAGER", label: "Product Manager" },
    { value: "PRODUCT_OWNER", label: "Product Owner" },
    { value: "TECHNICAL_PM", label: "Technical PM" },
    { value: "GROWTH_PM", label: "Growth PM" },
    { value: "PLATFORM_PM", label: "Platform PM" },
  ],
  MARKETING: [
    { value: "DIGITAL_MARKETING", label: "Digital Marketing" },
    { value: "CONTENT_MARKETING", label: "Content Marketing" },
    { value: "SEO", label: "SEO Specialist" },
    { value: "SOCIAL_MEDIA", label: "Social Media" },
    { value: "GROWTH_MARKETING", label: "Growth Marketing" },
    { value: "BRAND_MARKETING", label: "Brand Marketing" },
  ],
  DESIGN: [
    { value: "UI_DESIGN", label: "UI Designer" },
    { value: "UX_DESIGN", label: "UX Designer" },
    { value: "PRODUCT_DESIGN", label: "Product Designer" },
    { value: "GRAPHIC_DESIGN", label: "Graphic Designer" },
    { value: "MOTION_DESIGN", label: "Motion Designer" },
  ],
  DATA_SCIENCE: [
    { value: "DATA_ANALYST", label: "Data Analyst" },
    { value: "DATA_ENGINEER", label: "Data Engineer" },
    { value: "ML_ENGINEER", label: "ML Engineer" },
    { value: "AI_RESEARCHER", label: "AI Researcher" },
    { value: "BI_ANALYST", label: "BI Analyst" },
  ],
};

export default function ChallengesPage() {
  const { data: session, status } = useSession();
  const { theme, toggleTheme } = useTheme();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [challengeRequests, setChallengeRequests] = useState<ChallengeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"challenges" | "requests">("challenges");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [subCategoryFilter, setSubCategoryFilter] = useState("");
  const [challengeRoleFilter, setChallengeRoleFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");

  // Filters for Challenge Me Requests
  const [roleTypeFilter, setRoleTypeFilter] = useState("");
  const [skillLevelFilter, setSkillLevelFilter] = useState("");

  const isSessionLoading = status === "loading";

  // Reset sub-category when main category changes
  useEffect(() => {
    setSubCategoryFilter("");
  }, [categoryFilter]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [challengesRes, requestsRes] = await Promise.all([
        fetch("/api/challenges?limit=12&status=OPEN"),
        fetch("/api/challenges/requests?limit=12"),
      ]);

      if (challengesRes.ok) {
        const data = await challengesRes.json();
        setChallenges(data.challenges || []);
      }

      if (requestsRes.ok) {
        const data = await requestsRes.json();
        setChallengeRequests(data.requests || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredChallenges = challenges.filter((c) => {
    const matchesSearch =
      !searchQuery ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !categoryFilter || c.category === categoryFilter;
    const matchesSubCategory = !subCategoryFilter || c.roleType.toUpperCase().includes(subCategoryFilter);
    const matchesRoleType = !challengeRoleFilter || c.roleType.toLowerCase().includes(challengeRoleFilter.toLowerCase());
    const matchesDifficulty = !difficultyFilter || c.difficulty === difficultyFilter;
    return matchesSearch && matchesCategory && matchesSubCategory && matchesRoleType && matchesDifficulty;
  });

  const filteredRequests = challengeRequests.filter((r) => {
    const matchesSearch =
      !searchQuery ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.roleType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRoleType = !roleTypeFilter || r.roleType.toLowerCase().includes(roleTypeFilter.toLowerCase());
    const matchesSkillLevel = !skillLevelFilter || r.skillLevel === skillLevelFilter;
    return matchesSearch && matchesRoleType && matchesSkillLevel;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Theme Toggle Button */}
      <button
        onClick={toggleTheme}
        className="fixed top-4 right-4 z-50 p-2 rounded-lg bg-white dark:bg-gray-800 shadow-lg border dark:border-gray-700 hover:scale-110 transition-transform"
        aria-label="Toggle theme"
      >
        {theme === "dark" ? (
          <Sun className="w-5 h-5 text-yellow-500" />
        ) : (
          <Moon className="w-5 h-5 text-gray-600" />
        )}
      </button>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Flip Traditional Hiring
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Project Marketplace
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8">
              Prove your skills through real challenges. Get hired based on what
              you can do, not just your resume.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {isSessionLoading ? (
                // Show loading skeleton while session is being fetched
                <div className="flex gap-4">
                  <div className="h-12 w-48 bg-white/30 animate-pulse rounded-lg" />
                  <div className="h-12 w-40 bg-white/20 animate-pulse rounded-lg" />
                </div>
              ) : session ? (
                <>
                  <Link
                    href="/challenges/requests/new"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Target className="w-5 h-5" />
                    Find Projects
                  </Link>
                  <Link
                    href="/challenges/new"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-white/30 transition-colors border border-white/30"
                  >
                    <Trophy className="w-5 h-5" />
                    Post Project
                  </Link>
                </>
              ) : (
                <Link
                  href="/auth/signin"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center mb-12 text-gray-900 dark:text-white">How It Works</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {/* For Job Seekers */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-xl">
                  <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">For Job Seekers</h3>
              </div>
              <ul className="space-y-4 text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    1
                  </div>
                  <span>Post &quot;Project&quot; requests to attract companies</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    2
                  </div>
                  <span>Browse projects matching your expertise</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    3
                  </div>
                  <span>Submit solutions as newsletter articles</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    4
                  </div>
                  <span>Build portfolio automatically from completed projects</span>
                </li>
              </ul>
            </div>

            {/* For Recruiters */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/50 rounded-xl">
                  <Briefcase className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">For Recruiters</h3>
              </div>
              <ul className="space-y-4 text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    1
                  </div>
                  <span>Post real company projects as open assignments</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    2
                  </div>
                  <span>Define evaluation criteria and deadlines</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    3
                  </div>
                  <span>Set difficulty levels (Entry/Mid/Senior)</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    4
                  </div>
                  <span>Offer rewards: interviews, contracts, or cash prizes</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Tabs & Search */}
          <div className="flex flex-col gap-4 mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab("challenges")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === "challenges"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                >
                  <Trophy className="w-4 h-4 inline mr-2" />
                  Company Project
                </button>
                <button
                  onClick={() => setActiveTab("requests")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === "requests"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                >
                  <Target className="w-4 h-4 inline mr-2" />
                  Project Requests
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border dark:border-gray-600 rounded-lg w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                />
              </div>
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap gap-3">
              {activeTab === "challenges" ? (
                <>
                  {/* Category Filter */}
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">All Categories</option>
                    <option value="SOFTWARE_ENGINEERING">Software Engineering</option>
                    <option value="PRODUCT_MANAGEMENT">Product Management</option>
                    <option value="MARKETING">Marketing</option>
                    <option value="DESIGN">Design</option>
                    <option value="DATA_SCIENCE">Data Science</option>
                  </select>

                  {/* Sub-Category Filter - Only show when a category is selected */}
                  {categoryFilter && subCategories[categoryFilter] && (
                    <select
                      value={subCategoryFilter}
                      onChange={(e) => setSubCategoryFilter(e.target.value)}
                      className="px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="">All Sub-Categories</option>
                      {subCategories[categoryFilter].map((sub) => (
                        <option key={sub.value} value={sub.value}>
                          {sub.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {/* Role Type Filter for Company Challenges */}
                  <select
                    value={challengeRoleFilter}
                    onChange={(e) => setChallengeRoleFilter(e.target.value)}
                    className="px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">All Role Types</option>
                    <option value="backend">Backend Engineer</option>
                    <option value="frontend">Frontend Engineer</option>
                    <option value="full stack">Full Stack Developer</option>
                    <option value="python">Python Developer</option>
                    <option value="javascript">JavaScript Developer</option>
                    <option value="java">Java Developer</option>
                    <option value="mobile">Mobile Developer</option>
                    <option value="devops">DevOps Engineer</option>
                    <option value="cloud">Cloud Engineer</option>
                    <option value="data">Data Engineer</option>
                    <option value="ml">ML Engineer</option>
                    <option value="product">Product Manager</option>
                    <option value="designer">Designer</option>
                    <option value="marketing">Marketing</option>
                  </select>

                  {/* Difficulty Filter for Company Challenges */}
                  <select
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    className="px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">All Difficulty Levels</option>
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                    <option value="EXPERT">Expert</option>
                  </select>
                </>
              ) : (
                <>
                  {/* Role Type Filter for Challenge Me Requests */}
                  <select
                    value={roleTypeFilter}
                    onChange={(e) => setRoleTypeFilter(e.target.value)}
                    className="px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">All Role Types</option>
                    <option value="backend">Backend Engineer</option>
                    <option value="frontend">Frontend Engineer</option>
                    <option value="full stack">Full Stack Developer</option>
                    <option value="python">Python Developer</option>
                    <option value="javascript">JavaScript Developer</option>
                    <option value="mobile">Mobile Developer</option>
                    <option value="devops">DevOps Engineer</option>
                    <option value="data">Data Engineer</option>
                    <option value="ml">ML Engineer</option>
                    <option value="product">Product Manager</option>
                    <option value="design">Designer</option>
                    <option value="marketing">Marketing</option>
                  </select>

                  {/* Skill Level Filter for Challenge Me Requests */}
                  <select
                    value={skillLevelFilter}
                    onChange={(e) => setSkillLevelFilter(e.target.value)}
                    className="px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">All Skill Levels</option>
                    <option value="ENTRY">Entry Level</option>
                    <option value="MID">Mid Level</option>
                    <option value="SENIOR">Senior</option>
                    <option value="LEAD">Lead</option>
                    <option value="PRINCIPAL">Principal</option>
                  </select>
                </>
              )}

              {/* Clear Filters Button */}
              {(categoryFilter || subCategoryFilter || challengeRoleFilter || difficultyFilter || roleTypeFilter || skillLevelFilter) && (
                <button
                  onClick={() => {
                    setCategoryFilter("");
                    setSubCategoryFilter("");
                    setChallengeRoleFilter("");
                    setDifficultyFilter("");
                    setRoleTypeFilter("");
                    setSkillLevelFilter("");
                  }}
                  className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4" />
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-4" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : activeTab === "challenges" ? (
            <>
              {filteredChallenges.length === 0 ? (
                <div className="text-center py-16">
                  <Trophy className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                    No Project Yet
                  </h3>
                  <p className="text-gray-500 dark:text-gray-500 mb-6">
                    Be the first to post a Project for candidates!
                  </p>
                  {session && (
                    <Link
                      href="/challenges/new"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
                    >
                      Post Project
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredChallenges.map((challenge) => (
                    <Link
                      key={challenge.id}
                      href={`/challenges/${challenge.id}`}
                      className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 hover:shadow-lg transition-shadow p-6 group"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${difficultyColors[challenge.difficulty] || "bg-gray-100 dark:bg-gray-700"
                            }`}
                        >
                          {challenge.difficulty}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {challenge.roleType}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 text-gray-900 dark:text-white">
                        {challenge.title}
                      </h3>

                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                        {challenge.description}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {challenge.estimatedTime}h
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {challenge._count.submissions} submissions
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t dark:border-gray-700">
                        <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                          {rewardTypeIcons[challenge.rewardType]}
                          <span className="text-sm font-medium">
                            {challenge.rewardType === "CASH" && challenge.cashReward
                              ? `$${challenge.cashReward}`
                              : challenge.rewardType.replace("_", " ")}
                          </span>
                        </div>
                        {!challenge.isAnonymous && challenge.companyName && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {challenge.companyName}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {filteredRequests.length === 0 ? (
                <div className="text-center py-16">
                  <Target className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                    No Challenge Requests Yet
                  </h3>
                  <p className="text-gray-500 dark:text-gray-500 mb-6">
                    Post your &quot;Challenge Me&quot; request to attract companies!
                  </p>
                  {session && (
                    <Link
                      href="/challenges/requests/new"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
                    >
                      Post Challenge Request
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredRequests.map((request) => (
                    <Link
                      key={request.id}
                      href={`/challenges/requests/${request.id}`}
                      className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 hover:shadow-lg transition-shadow p-6 group"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold">
                          {request.user.name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">{request.user.name}</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{request.roleType}</p>
                        </div>
                      </div>

                      <h3 className="text-lg font-semibold mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 text-gray-900 dark:text-white">
                        &quot;{request.title}&quot;
                      </h3>

                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                        {request.description}
                      </p>

                      <div className="flex items-center gap-3 mb-4">
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-medium text-gray-900 dark:text-gray-200">
                          {request.skillLevel}
                        </span>
                        {request.skills.slice(0, 2).map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-1 bg-indigo-50 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 rounded text-xs"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t dark:border-gray-700 text-sm">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                            <TrendingUp className="w-4 h-4" />
                            {request.completedCount} completed
                          </span>
                          {request.averageRating && (
                            <span className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400">
                              <Star className="w-4 h-4 fill-current" />
                              {request.averageRating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <span className="text-gray-500 dark:text-gray-400">
                          {request._count.responses} responses
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}

          {/* View All Link */}
          <div className="text-center mt-8">
            <Link
              href={activeTab === "challenges" ? "/challenges/browse" : "/challenges/requests/browse"}
              className="inline-flex items-center gap-2 text-indigo-600 font-medium hover:text-indigo-700"
            >
              View All {activeTab === "challenges" ? "Projects" : "Requests"}
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Example Challenges Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center mb-4 text-gray-900 dark:text-white">Example Projects</h2>
          <p className="text-gray-600 dark:text-gray-400 text-center mb-12 max-w-2xl mx-auto">
            See how companies are using Projects to find top talent
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <div className="flex items-center gap-2 mb-4">
                <Code className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="font-medium text-gray-900 dark:text-white">Software Engineer</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 italic">
                &quot;Design a scalable notification system for 1M users&quot;
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-sm mb-4">
                Publish technical newsletter explaining architecture, database design,
                and code samples.
              </p>
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-medium text-sm">
                <DollarSign className="w-4 h-4" />
                $500 + Fast-track interview
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <div className="flex items-center gap-2 mb-4">
                <Megaphone className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <span className="font-medium text-gray-900 dark:text-white">Marketing Role</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 italic">
                &quot;Our SaaS product has 2% trial-to-paid conversion&quot;
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-sm mb-4">
                Write a 1000-word newsletter analyzing the problem and proposing a
                90-day growth strategy with metrics.
              </p>
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium text-sm">
                <Briefcase className="w-4 h-4" />
                Interview for Growth Marketing Manager
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <span className="font-medium text-gray-900 dark:text-white">Product Manager</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 italic">
                &quot;Users complain our checkout is confusing&quot;
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-sm mb-4">
                Newsletter with UX analysis, user research approach, and redesign
                recommendations.
              </p>
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-medium text-sm">
                <Award className="w-4 h-4" />
                Senior PM Interview
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
