"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Users,
  Calendar,
  Clock,
  BookOpen,
  Filter,
  ChevronDown,
  ArrowRight,
  Star,
  Tag,
} from "lucide-react";

interface GroupProgram {
  id: string;
  title: string;
  shortDescription: string | null;
  description: string;
  coverImage: string | null;
  topics: string[];
  learningOutcomes: string[];
  maxParticipants: number;
  price: number;
  currency: string;
  startDate: string;
  endDate: string;
  totalSessions: number;
  status: string;
  mentor: {
    id: string;
    averageRating: number;
    reviewCount: number;
    user: {
      id: string;
      name: string | null;
      image: string | null;
    };
  };
  _count: {
    enrollments: number;
  };
}

const TOPIC_OPTIONS = [
  "Product Management",
  "Engineering Leadership",
  "Career Growth",
  "Startup Fundamentals",
  "Data Science",
  "UX Design",
  "Marketing",
  "Public Speaking",
  "Interview Prep",
  "System Design",
];

export default function ProgramsPage() {
  const { data: session } = useSession();
  const [programs, setPrograms] = useState<GroupProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  useEffect(() => {
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/mentorship/programs?limit=50");
      if (res.ok) {
        const data = await res.json();
        setPrograms(data.programs || []);
      }
    } catch (error) {
      console.error("Error fetching programs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (selectedTopics.length) params.append("topic", selectedTopics[0]);
      if (selectedStatus !== "all") params.append("status", selectedStatus);

      const res = await fetch(`/api/mentorship/programs?${params}`);
      if (res.ok) {
        const data = await res.json();
        setPrograms(data.programs || []);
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "UPCOMING":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300";
      case "ENROLLING":
        return "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300";
      case "ACTIVE":
        return "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300";
      case "COMPLETED":
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const filteredPrograms = programs.filter((program) => {
    if (selectedTopics.length > 0) {
      const hasMatchingTopic = program.topics.some((t) =>
        selectedTopics.some((st) => t.toLowerCase().includes(st.toLowerCase()))
      );
      if (!hasMatchingTopic) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-medium mb-6">
              <Users className="h-4 w-4" />
              Learn Together
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Group Mentorship Programs
            </h1>
            <p className="text-lg sm:text-xl text-indigo-100 mb-8">
              Join cohort-based programs and learn alongside peers with expert guidance
            </p>

            {/* Search Bar */}
            <div className="max-w-xl mx-auto">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search programs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="pl-12 h-12 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-0"
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  className="h-12 px-6 bg-white text-indigo-600 hover:bg-indigo-50"
                >
                  Search
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filters */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="text-gray-600 dark:text-gray-400"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              <ChevronDown
                className={`h-4 w-4 ml-2 transition-transform ${showFilters ? "rotate-180" : ""}`}
              />
            </Button>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
              >
                <option value="all">All</option>
                <option value="ENROLLING">Enrolling</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="ACTIVE">Active</option>
              </select>
            </div>
          </div>

          {showFilters && (
            <div className="p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Topics
              </label>
              <div className="flex flex-wrap gap-2">
                {TOPIC_OPTIONS.map((topic) => (
                  <button
                    key={topic}
                    onClick={() =>
                      setSelectedTopics((prev) =>
                        prev.includes(topic)
                          ? prev.filter((t) => t !== topic)
                          : [...prev, topic]
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      selectedTopics.includes(topic)
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600 dark:text-gray-400">
            {filteredPrograms.length} program{filteredPrograms.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* Programs Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="h-48 bg-gray-200 dark:bg-gray-800" />
                <div className="p-5">
                  <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/4 mb-3" />
                  <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-3/4 mb-3" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-full mb-2" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPrograms.length === 0 ? (
          <div className="text-center py-16">
            <Users className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No programs found
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Try adjusting your filters or check back later for new programs
            </p>
            <Button
              onClick={() => {
                setSelectedTopics([]);
                setSelectedStatus("all");
                setSearchQuery("");
                fetchPrograms();
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map((program) => (
              <Link
                key={program.id}
                href={`/mentorship/programs/${program.id}`}
                className="group block"
              >
                <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-lg transition-all h-full flex flex-col">
                  {/* Cover Image */}
                  {program.coverImage ? (
                    <div className="h-48 overflow-hidden">
                      <Image
                        src={program.coverImage}
                        alt={program.title}
                        width={400}
                        height={192}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                  ) : (
                    <div className="h-48 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <BookOpen className="h-16 w-16 text-white/30" />
                    </div>
                  )}

                  <div className="p-5 flex-1 flex flex-col">
                    {/* Status & Enrollment */}
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor(
                          program.status
                        )}`}
                      >
                        {program.status}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {program._count.enrollments}/{program.maxParticipants} enrolled
                      </span>
                    </div>

                    {/* Title & Description */}
                    <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 mb-2">
                      {program.title}
                    </h3>
                    {program.shortDescription && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
                        {program.shortDescription}
                      </p>
                    )}

                    {/* Topics */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {program.topics.slice(0, 3).map((topic) => (
                        <span
                          key={topic}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs rounded"
                        >
                          <Tag className="h-3 w-3" />
                          {topic}
                        </span>
                      ))}
                      {program.topics.length > 3 && (
                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs rounded">
                          +{program.topics.length - 3}
                        </span>
                      )}
                    </div>

                    {/* Meta Info */}
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(program.startDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {program.totalSessions} sessions
                      </span>
                    </div>

                    {/* Footer */}
                    <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {program.mentor.user.image ? (
                            <Image
                              src={program.mentor.user.image}
                              alt={program.mentor.user.name || ""}
                              width={32}
                              height={32}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-sm font-bold text-gray-400">
                              {program.mentor.user.name?.[0] || "M"}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {program.mentor.user.name}
                          </p>
                          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                            <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                            {program.mentor.averageRating.toFixed(1)}
                          </div>
                        </div>
                      </div>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatCurrency(program.price, program.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-3xl p-12">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Want to Host Your Own Program?
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Share your expertise with a group of learners. Create a cohort-based program and build
              your community.
            </p>
            <Link href="/mentorship/become-mentor">
              <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
                Become a Mentor
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
