"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/components/theme-provider";
import {
  Search,
  Star,
  Clock,
  Users,
  BookOpen,
  Sparkles,
  Filter,
  ChevronDown,
  MessageCircle,
  Calendar,
  Award,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Zap,
  Target,
  Moon,
  Sun,
} from "lucide-react";

interface MentorProfile {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  headline: string | null;
  expertise: string[];
  industries: string[];
  yearsExperience: number;
  hourlyRate: number;
  currency: string;
  sessionDurations: number[];
  averageRating: number;
  reviewCount: number;
  totalSessions: number;
  isVerified: boolean;
  isFeatured: boolean;
}

interface MatchedMentor {
  mentor: MentorProfile;
  matchScore: number;
  matchReasons: string[];
}

interface GroupProgram {
  id: string;
  title: string;
  shortDescription: string | null;
  coverImage: string | null;
  topics: string[];
  maxParticipants: number;
  price: number;
  currency: string;
  startDate: string;
  status: string;
  mentor: {
    user: { name: string | null; image: string | null };
  };
  _count: { enrollments: number };
}

const EXPERTISE_OPTIONS = [
  "Product Management",
  "Software Engineering",
  "Data Science",
  "UX Design",
  "Marketing",
  "Sales",
  "Finance",
  "Leadership",
  "Career Coaching",
  "Entrepreneurship",
  "Content Creation",
  "AI/ML",
  "DevOps",
  "Frontend Development",
  "Backend Development",
  "Mobile Development",
];

const INDUSTRY_OPTIONS = [
  "Technology",
  "Finance",
  "Healthcare",
  "E-commerce",
  "Media",
  "Education",
  "Consulting",
  "Startups",
  "Enterprise",
  "Non-profit",
];

export default function MentorshipPage() {
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [mentors, setMentors] = useState<MentorProfile[]>([]);
  const [matchedMentors, setMatchedMentors] = useState<MatchedMentor[]>([]);
  const [programs, setPrograms] = useState<GroupProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [hasMenteeProfile, setHasMenteeProfile] = useState(false);

  // Filters
  const [selectedExpertise, setSelectedExpertise] = useState<string[]>([]);
  const [selectedIndustry, setSelectedIndustry] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [sortBy, setSortBy] = useState("rating");

  useEffect(() => {
    fetchData();
  }, [session]);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch mentors
      const mentorsRes = await fetch("/api/mentorship/mentors?limit=12");
      if (mentorsRes.ok) {
        const data = await mentorsRes.json();
        setMentors(data.mentors || []);
      }

      // Fetch group programs
      const programsRes = await fetch("/api/mentorship/programs?limit=6");
      if (programsRes.ok) {
        const data = await programsRes.json();
        setPrograms(data.programs || []);
      }

      // If user is logged in, try to get matches
      if (session?.user) {
        try {
          const matchRes = await fetch("/api/mentorship/match?limit=6");
          if (matchRes.ok) {
            const data = await matchRes.json();
            setMatchedMentors(data.matches || []);
            setHasMenteeProfile(true);
          }
        } catch {
          // User might not have a mentee profile yet
          setHasMenteeProfile(false);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (selectedExpertise.length) params.append("expertise", selectedExpertise.join(","));
      if (selectedIndustry.length) params.append("industry", selectedIndustry.join(","));
      if (priceRange[0] > 0) params.append("minRate", priceRange[0].toString());
      if (priceRange[1] < 500) params.append("maxRate", priceRange[1].toString());
      params.append("sortBy", sortBy);

      const res = await fetch(`/api/mentorship/mentors?${params}`);
      if (res.ok) {
        const data = await res.json();
        setMentors(data.mentors || []);
      }
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950">
      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="fixed top-4 right-4 z-50 p-2 rounded-lg bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 hover:scale-110 transition-transform"
        aria-label="Toggle theme"
      >
        {theme === "dark" ? (
          <Sun className="w-5 h-5 text-yellow-500" />
        ) : (
          <Moon className="w-5 h-5 text-gray-600" />
        )}
      </button>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-indigo-600/10 dark:from-purple-600/20 dark:to-indigo-600/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              AI-Powered Mentor Matching
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 dark:text-white mb-6">
              Find Your Perfect{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">
                Mentor
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-8">
              Connect with industry experts who&apos;ve walked your path. Get personalized guidance,
              accelerate your career, and achieve your goals faster.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search by skill, industry, or name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="pl-12 h-14 text-lg rounded-xl border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  className="h-14 px-8 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                >
                  Search
                </Button>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowFilters(!showFilters)}
                className="mt-3 text-gray-600 dark:text-gray-400"
              >
                <Filter className="h-4 w-4 mr-2" />
                Advanced Filters
                <ChevronDown
                  className={`h-4 w-4 ml-2 transition-transform ${showFilters ? "rotate-180" : ""}`}
                />
              </Button>
            </div>

            {/* Filters Panel */}
            {showFilters && (
              <div className="mt-6 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 text-left">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Expertise
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {EXPERTISE_OPTIONS.slice(0, 6).map((exp) => (
                        <button
                          key={exp}
                          onClick={() =>
                            setSelectedExpertise((prev) =>
                              prev.includes(exp)
                                ? prev.filter((e) => e !== exp)
                                : [...prev, exp]
                            )
                          }
                          className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                            selectedExpertise.includes(exp)
                              ? "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-700"
                              : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-transparent"
                          }`}
                        >
                          {exp}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Industry
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {INDUSTRY_OPTIONS.slice(0, 5).map((ind) => (
                        <button
                          key={ind}
                          onClick={() =>
                            setSelectedIndustry((prev) =>
                              prev.includes(ind)
                                ? prev.filter((i) => i !== ind)
                                : [...prev, ind]
                            )
                          }
                          className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                            selectedIndustry.includes(ind)
                              ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700"
                              : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-transparent"
                          }`}
                        >
                          {ind}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Sort By
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    >
                      <option value="rating">Highest Rated</option>
                      <option value="sessions">Most Sessions</option>
                      <option value="price_low">Price: Low to High</option>
                      <option value="price_high">Price: High to Low</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Users, label: "Active Mentors", value: "500+" },
            { icon: MessageCircle, label: "Sessions Completed", value: "10K+" },
            { icon: Star, label: "Avg. Rating", value: "4.9" },
            { icon: TrendingUp, label: "Success Stories", value: "2K+" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 text-center"
            >
              <stat.icon className="h-6 w-6 mx-auto text-purple-600 dark:text-purple-400 mb-2" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Matched Mentors Section */}
      {session && matchedMentors.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                  AI-Powered Matches
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Recommended For You
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Based on your goals and preferences
              </p>
            </div>
            <Link href="/mentorship/matches">
              <Button variant="outline">
                View All Matches
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matchedMentors.slice(0, 3).map(({ mentor, matchScore, matchReasons }) => (
              <Link
                key={mentor.id}
                href={`/mentorship/mentors/${mentor.id}`}
                className="group block"
              >
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:border-purple-200 dark:hover:border-purple-800 transition-all">
                  {/* Match Score Badge */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700">
                          {mentor.user.image ? (
                            <Image
                              src={mentor.user.image}
                              alt={mentor.user.name || "Mentor"}
                              width={56}
                              height={56}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xl font-bold text-gray-400">
                              {mentor.user.name?.[0] || "M"}
                            </div>
                          )}
                        </div>
                        {mentor.isVerified && (
                          <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1">
                            <CheckCircle2 className="h-3 w-3 text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400">
                          {mentor.user.name}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
                          {mentor.headline}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/50 rounded-full">
                      <Zap className="h-3 w-3 text-green-600 dark:text-green-400" />
                      <span className="text-xs font-medium text-green-700 dark:text-green-300">
                        {matchScore}% match
                      </span>
                    </div>
                  </div>

                  {/* Match Reasons */}
                  <div className="space-y-1.5 mb-4">
                    {matchReasons.slice(0, 3).map((reason, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                      >
                        <Target className="h-3.5 w-3.5 text-purple-500" />
                        {reason}
                      </div>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        {mentor.averageRating.toFixed(1)}
                      </span>
                      <span>{mentor.totalSessions} sessions</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(mentor.hourlyRate, mentor.currency)}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">/hr</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Create Profile CTA for non-mentees */}
      {session && !hasMenteeProfile && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 text-white">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold mb-2">Get AI-Powered Mentor Recommendations</h3>
                <p className="text-purple-100">
                  Tell us about your goals and we&apos;ll match you with the perfect mentors
                </p>
              </div>
              <Link href="/mentorship/profile">
                <Button className="bg-white text-purple-600 hover:bg-purple-50">
                  Create Your Profile
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* All Mentors Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Browse Mentors</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Explore our community of experienced mentors
            </p>
          </div>
          <Link href="/mentorship/mentors">
            <Button variant="outline">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 animate-pulse"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-2" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                  </div>
                </div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {mentors.map((mentor) => (
              <Link
                key={mentor.id}
                href={`/mentorship/mentors/${mentor.id}`}
                className="group block"
              >
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:border-purple-200 dark:hover:border-purple-800 transition-all h-full">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700">
                        {mentor.user.image ? (
                          <Image
                            src={mentor.user.image}
                            alt={mentor.user.name || "Mentor"}
                            width={48}
                            height={48}
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-400">
                            {mentor.user.name?.[0] || "M"}
                          </div>
                        )}
                      </div>
                      {mentor.isVerified && (
                        <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-0.5">
                          <CheckCircle2 className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 truncate">
                        {mentor.user.name}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {mentor.headline}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {mentor.expertise.slice(0, 2).map((exp) => (
                      <span
                        key={exp}
                        className="px-2 py-0.5 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-xs rounded-full"
                      >
                        {exp}
                      </span>
                    ))}
                    {mentor.expertise.length > 2 && (
                      <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-xs rounded-full">
                        +{mentor.expertise.length - 2}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-0.5">
                        <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                        {mentor.averageRating.toFixed(1)}
                      </span>
                      <span>({mentor.reviewCount})</span>
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(mentor.hourlyRate, mentor.currency)}
                      <span className="text-xs text-gray-500">/hr</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Group Programs Section */}
      {programs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                  Group Learning
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Group Mentorship Programs
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Learn together with a cohort of peers
              </p>
            </div>
            <Link href="/mentorship/programs">
              <Button variant="outline">
                View All Programs
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map((program) => (
              <Link
                key={program.id}
                href={`/mentorship/programs/${program.id}`}
                className="group block"
              >
                <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all">
                  {program.coverImage ? (
                    <div className="h-40 overflow-hidden">
                      <Image
                        src={program.coverImage}
                        alt={program.title}
                        width={400}
                        height={160}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                  ) : (
                    <div className="h-40 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <BookOpen className="h-12 w-12 text-white/50" />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-medium rounded-full">
                        {program.status}
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {program._count.enrollments}/{program.maxParticipants} enrolled
                      </span>
                    </div>

                    <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 mb-2">
                      {program.title}
                    </h3>

                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
                      {program.shortDescription}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {program.topics.slice(0, 3).map((topic) => (
                        <span
                          key={topic}
                          className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700">
                          {program.mentor.user.image ? (
                            <Image
                              src={program.mentor.user.image}
                              alt={program.mentor.user.name || "Mentor"}
                              width={24}
                              height={24}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-400">
                              {program.mentor.user.name?.[0] || "M"}
                            </div>
                          )}
                        </div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {program.mentor.user.name}
                        </span>
                      </div>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(program.price, program.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Become a Mentor CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900 rounded-3xl p-8 lg:p-12 text-center">
          <Award className="h-16 w-16 mx-auto text-yellow-400 mb-6" />
          <h2 className="text-3xl font-bold text-white mb-4">Share Your Expertise</h2>
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
            Join our community of mentors and help others grow while building your personal brand
            and earning extra income.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/mentorship/become-mentor">
              <Button
                size="lg"
                className="bg-white text-gray-900 hover:bg-gray-100"
              >
                Become a Mentor
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/mentorship/how-it-works">
              <Button
                size="lg"
                variant="outline"
                className="border-gray-900 text-gray-900 hover:bg-gray-900/10 dark:border-white dark:text-white dark:hover:bg-white/10"
              >
                Learn How It Works
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-gray-200 dark:border-gray-800">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">How It Works</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Get started in minutes
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: 1,
              icon: Target,
              title: "Set Your Goals",
              description:
                "Tell us about your career goals, skills you want to learn, and preferences.",
            },
            {
              step: 2,
              icon: Sparkles,
              title: "Get Matched",
              description:
                "Our AI algorithm finds the perfect mentors based on your unique needs.",
            },
            {
              step: 3,
              icon: Calendar,
              title: "Book & Learn",
              description:
                "Schedule sessions, join group programs, and accelerate your growth.",
            },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="relative inline-block mb-6">
                <div className="w-16 h-16 rounded-2xl bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center">
                  <item.icon className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-purple-600 text-white text-sm font-bold flex items-center justify-center">
                  {item.step}
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {item.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
