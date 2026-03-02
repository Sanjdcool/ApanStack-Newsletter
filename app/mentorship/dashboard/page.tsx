"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  Users,
  Star,
  Video,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  BookOpen,
  TrendingUp,
  DollarSign,
  UserPlus,
  Settings,
  Plus,
} from "lucide-react";

type Tab = "overview" | "sessions" | "mentees" | "programs" | "reviews";

interface DashboardData {
  mentorProfile: any | null;
  menteeProfile: any | null;
  upcomingSessions: any[];
  pastSessions: any[];
  pendingRequests: any[];
  myMentees: any[];
  enrolledPrograms: any[];
  hostedPrograms: any[];
  recentReviews: any[];
  stats: {
    totalSessions: number;
    completedSessions: number;
    totalEarnings: number;
    averageRating: number;
    totalReviews: number;
    enrolledPrograms: number;
    activeMentees: number;
    pendingRequests: number;
  };
}

export default function MentorshipDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData>({
    mentorProfile: null,
    menteeProfile: null,
    upcomingSessions: [],
    pastSessions: [],
    pendingRequests: [],
    myMentees: [],
    enrolledPrograms: [],
    hostedPrograms: [],
    recentReviews: [],
    stats: {
      totalSessions: 0,
      completedSessions: 0,
      totalEarnings: 0,
      averageRating: 0,
      totalReviews: 0,
      enrolledPrograms: 0,
      activeMentees: 0,
      pendingRequests: 0,
    },
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin?callbackUrl=/mentorship/dashboard");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user) {
      fetchDashboardData();
    }
  }, [session]);

  const fetchDashboardData = async () => {
    try {
      // Fetch sessions (as mentee)
      const sessionsRes = await fetch("/api/mentorship/sessions?limit=20");
      const sessionsData = sessionsRes.ok ? await sessionsRes.json() : { sessions: [] };

      // Fetch mentor profile if exists
      const mentorRes = await fetch("/api/mentorship/mentors?userId=" + session?.user?.id);
      const mentorData = mentorRes.ok ? await mentorRes.json() : null;
      const mentorProfile = mentorData?.mentors?.find(
        (m: any) => m.user.id === session?.user?.id
      );

      // Fetch programs enrolled in
      const enrolledRes = await fetch("/api/mentorship/programs?enrolled=true");
      const enrolledData = enrolledRes.ok ? await enrolledRes.json() : { programs: [] };

      // Fetch hosted programs (if mentor)
      let hostedPrograms: any[] = [];
      let myMentees: any[] = [];
      let pendingRequests: any[] = [];

      if (mentorProfile) {
        const hostedRes = await fetch(
          `/api/mentorship/programs?mentorId=${mentorProfile.id}`
        );
        const hostedData = hostedRes.ok ? await hostedRes.json() : { programs: [] };
        hostedPrograms = hostedData.programs || [];

        // Fetch mentees (people who have had sessions with this mentor)
        try {
          const menteesRes = await fetch(`/api/mentorship/sessions?mentorId=${mentorProfile.id}&role=mentor`);
          if (menteesRes.ok) {
            const menteesData = await menteesRes.json();
            const sessionsAsMentor = menteesData.sessions || [];
            // Get unique mentees from sessions
            const menteeMap = new Map();
            sessionsAsMentor.forEach((s: any) => {
              if (s.mentee && !menteeMap.has(s.mentee.id)) {
                menteeMap.set(s.mentee.id, {
                  ...s.mentee,
                  lastSession: s.scheduledAt,
                  sessionCount: 1,
                });
              } else if (s.mentee) {
                const existing = menteeMap.get(s.mentee.id);
                existing.sessionCount++;
                if (new Date(s.scheduledAt) > new Date(existing.lastSession)) {
                  existing.lastSession = s.scheduledAt;
                }
              }
            });
            myMentees = Array.from(menteeMap.values());

            // Get pending booking requests
            pendingRequests = sessionsAsMentor.filter(
              (s: any) => s.status === "PENDING"
            );
          }
        } catch (e) {
          console.error("Error fetching mentee data:", e);
        }
      }

      // Fetch recent reviews
      const reviewsRes = await fetch("/api/mentorship/reviews?limit=5");
      const reviewsData = reviewsRes.ok ? await reviewsRes.json() : { reviews: [] };

      // Parse sessions
      const allSessions = sessionsData.sessions || [];
      const now = new Date();
      const upcomingSessions = allSessions
        .filter(
          (s: any) =>
            new Date(s.scheduledAt) > now &&
            s.status !== "CANCELLED" &&
            s.status !== "COMPLETED"
        )
        .sort(
          (a: any, b: any) =>
            new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
        );
      const pastSessions = allSessions
        .filter(
          (s: any) => new Date(s.scheduledAt) <= now || s.status === "COMPLETED"
        )
        .sort(
          (a: any, b: any) =>
            new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime()
        );

      // Calculate stats
      const completedSessions = allSessions.filter(
        (s: any) => s.status === "COMPLETED"
      ).length;
      const totalEarnings = mentorProfile
        ? allSessions
          .filter((s: any) => s.status === "COMPLETED" && s.mentor?.id === mentorProfile.id)
          .reduce((sum: number, s: any) => sum + (s.price || 0), 0)
        : 0;

      setData({
        mentorProfile,
        menteeProfile: null, // Could fetch separately if needed
        upcomingSessions,
        pastSessions,
        pendingRequests,
        myMentees,
        enrolledPrograms: enrolledData.programs || [],
        hostedPrograms,
        recentReviews: reviewsData.reviews || [],
        stats: {
          totalSessions: allSessions.length,
          completedSessions,
          totalEarnings,
          averageRating: mentorProfile?.averageRating || 0,
          totalReviews: mentorProfile?.reviewCount || 0,
          enrolledPrograms: (enrolledData.programs || []).length,
          activeMentees: myMentees.length,
          pendingRequests: pendingRequests.length,
        },
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getSessionStatusColor = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300";
      case "COMPLETED":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300";
      case "CANCELLED":
        return "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  // Build tabs based on whether user is a mentor
  const baseTabs = [
    { id: "overview", label: "Overview", icon: TrendingUp },
    { id: "sessions", label: "Sessions", icon: Video },
  ];

  // Add Mentees tab only for mentors
  if (data.mentorProfile) {
    baseTabs.push({ id: "mentees", label: "My Mentees", icon: Users });
  }

  baseTabs.push(
    { id: "programs", label: "Programs", icon: BookOpen },
    { id: "reviews", label: "Reviews", icon: Star }
  );

  const tabs = baseTabs;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Mentorship Dashboard
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              {data.mentorProfile
                ? "Manage your mentees, sessions, and reviews"
                : "Manage your mentorship sessions, programs, and reviews"
              }
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {data.mentorProfile ? (
              <>
                <Link href={`/mentorship/mentors/${data.mentorProfile.id}`}>
                  <Button variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    View Mentor Profile
                  </Button>
                </Link>
                <Link href={`/mentorship/mentors/${data.mentorProfile.id}/edit`}>
                  <Button variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </Link>
              </>
            ) : (
              <Link href="/mentorship/become-mentor">
                <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Become a Mentor
                </Button>
              </Link>
            )}
            <Link href="/mentorship/mentors">
              <Button variant="outline">Browse Mentors</Button>
            </Link>
          </div>
        </div>

        {/* Pending Requests Alert for Mentors */}
        {data.mentorProfile && data.pendingRequests.length > 0 && (
          <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <div>
                  <p className="font-medium text-yellow-800 dark:text-yellow-200">
                    You have {data.pendingRequests.length} pending session request{data.pendingRequests.length > 1 ? 's' : ''}
                  </p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    Review and respond to booking requests from mentees
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab("sessions")}
                className="border-yellow-300 text-yellow-700 hover:bg-yellow-100 dark:border-yellow-700 dark:text-yellow-300 dark:hover:bg-yellow-900/50"
              >
                View Requests
              </Button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${activeTab === tab.id
                ? "bg-indigo-600 text-white"
                : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg">
                    <Video className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Total Sessions</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {data.stats.totalSessions}
                </p>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
                    <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Completed</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {data.stats.completedSessions}
                </p>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
                    <BookOpen className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Programs</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {data.stats.enrolledPrograms}
                </p>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-yellow-100 dark:bg-yellow-900/50 rounded-lg">
                    <Star className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Avg Rating</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {data.stats.averageRating > 0
                    ? data.stats.averageRating.toFixed(1)
                    : "-"}
                </p>
              </div>
            </div>

            {/* Quick Links for Mentors */}
            {data.mentorProfile && (
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4">
                <h3 className="font-medium text-gray-900 dark:text-white mb-3">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Link
                    href="/mentorship/plans"
                    className="flex items-center gap-2 p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span className="text-sm font-medium">My Plans</span>
                  </Link>
                  <Link
                    href="/mentorship/payouts"
                    className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
                  >
                    <DollarSign className="h-4 w-4" />
                    <span className="text-sm font-medium">Payouts</span>
                  </Link>
                  <Link
                    href="/mentorship/marketing"
                    className="flex items-center gap-2 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors"
                  >
                    <TrendingUp className="h-4 w-4" />
                    <span className="text-sm font-medium">Marketing</span>
                  </Link>
                  <Link
                    href={`/mentorship/mentors/${data.mentorProfile.id}/edit`}
                    className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Settings className="h-4 w-4" />
                    <span className="text-sm font-medium">Settings</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Upcoming Sessions */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  Upcoming Sessions
                </h2>
                <button
                  onClick={() => setActiveTab("sessions")}
                  className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  View All <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {data.upcomingSessions.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.upcomingSessions.slice(0, 5).map((sess) => (
                    <Link
                      key={sess.id}
                      href={`/mentorship/sessions/${sess.id}`}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {sess.mentor?.user?.image ? (
                            <Image
                              src={sess.mentor.user.image}
                              alt={sess.mentor.user.name || ""}
                              width={48}
                              height={48}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-400">
                              {sess.mentor?.user?.name?.[0] || "M"}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {sess.title || `Session with ${sess.mentor?.user?.name}`}
                          </p>
                          <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {formatDate(sess.scheduledAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {formatTime(sess.scheduledAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 text-xs font-medium rounded-full ${getSessionStatusColor(
                          sess.status
                        )}`}
                      >
                        {sess.status}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Calendar className="h-10 w-10 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    No upcoming sessions scheduled
                  </p>
                  <Link href="/mentorship">
                    <Button variant="outline">Find a Mentor</Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Enrolled Programs */}
            {data.enrolledPrograms.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                  <h2 className="font-semibold text-gray-900 dark:text-white">
                    Your Programs
                  </h2>
                  <button
                    onClick={() => setActiveTab("programs")}
                    className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    View All <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.enrolledPrograms.slice(0, 3).map((program) => (
                    <Link
                      key={program.id}
                      href={`/mentorship/programs/${program.id}`}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                          <BookOpen className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {program.title}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            by {program.mentor?.user?.name}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {program.totalSessions} sessions
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === "sessions" && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  Upcoming Sessions ({data.upcomingSessions.length})
                </h2>
              </div>
              {data.upcomingSessions.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.upcomingSessions.map((sess) => (
                    <Link
                      key={sess.id}
                      href={`/mentorship/sessions/${sess.id}`}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {sess.mentor?.user?.image ? (
                            <Image
                              src={sess.mentor.user.image}
                              alt={sess.mentor.user.name || ""}
                              width={48}
                              height={48}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-400">
                              {sess.mentor?.user?.name?.[0] || "M"}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {sess.title || `Session with ${sess.mentor?.user?.name}`}
                          </p>
                          <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                            <span>{formatDate(sess.scheduledAt)}</span>
                            <span>{formatTime(sess.scheduledAt)}</span>
                            <span>{sess.duration} min</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2.5 py-1 text-xs font-medium rounded-full ${getSessionStatusColor(
                            sess.status
                          )}`}
                        >
                          {sess.status}
                        </span>
                        <ArrowRight className="h-5 w-5 text-gray-400" />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  No upcoming sessions
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  Past Sessions ({data.pastSessions.length})
                </h2>
              </div>
              {data.pastSessions.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.pastSessions.slice(0, 10).map((sess) => (
                    <Link
                      key={sess.id}
                      href={`/mentorship/sessions/${sess.id}`}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {sess.mentor?.user?.image ? (
                            <Image
                              src={sess.mentor.user.image}
                              alt={sess.mentor.user.name || ""}
                              width={48}
                              height={48}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-400">
                              {sess.mentor?.user?.name?.[0] || "M"}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {sess.title || `Session with ${sess.mentor?.user?.name}`}
                          </p>
                          <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                            <span>{formatDate(sess.scheduledAt)}</span>
                            <span>{sess.duration} min</span>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 text-xs font-medium rounded-full ${getSessionStatusColor(
                          sess.status
                        )}`}
                      >
                        {sess.status}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  No past sessions
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mentees Tab - Only for Mentors */}
        {activeTab === "mentees" && data.mentorProfile && (
          <div className="space-y-6">
            {/* Active Mentees */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  Your Mentees ({data.myMentees.length})
                </h2>
              </div>
              {data.myMentees.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.myMentees.map((mentee) => (
                    <div
                      key={mentee.id}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {mentee.user?.image ? (
                            <Image
                              src={mentee.user.image}
                              alt={mentee.user.name || ""}
                              width={48}
                              height={48}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-400">
                              {mentee.user?.name?.[0] || "M"}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {mentee.user?.name || "Anonymous"}
                          </p>
                          <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                            <span>{mentee.sessionCount} session{mentee.sessionCount !== 1 ? 's' : ''}</span>
                            <span>Last: {formatDate(mentee.lastSession)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // Create or navigate to chat with mentee
                            fetch("/api/chat/direct", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ targetUserId: mentee.user?.id }),
                            })
                              .then((res) => res.json())
                              .then((data) => {
                                if (data.conversation) {
                                  router.push(`/dashboard/chat?tab=direct&conversation=${data.conversation.id}`);
                                }
                              })
                              .catch(console.error);
                          }}
                        >
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Message
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Users className="h-10 w-10 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400 mb-2">
                    No mentees yet
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500">
                    When someone books a session with you, they&apos;ll appear here
                  </p>
                </div>
              )}
            </div>

            {/* Mentor Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Active Mentees</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {data.stats.activeMentees}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Sessions</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {data.stats.totalSessions}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Avg Rating</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-1">
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  {data.stats.averageRating > 0 ? data.stats.averageRating.toFixed(1) : "-"}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Earnings</div>
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  ${data.stats.totalEarnings}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Programs Tab */}
        {activeTab === "programs" && (
          <div className="space-y-6">
            {/* Mentor's Programs */}
            {data.mentorProfile && (
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                  <h2 className="font-semibold text-gray-900 dark:text-white">
                    Programs You Host ({data.hostedPrograms.length})
                  </h2>
                  <Link href="/mentorship/programs/create">
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Program
                    </Button>
                  </Link>
                </div>
                {data.hostedPrograms.length > 0 ? (
                  <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {data.hostedPrograms.map((program) => (
                      <Link
                        key={program.id}
                        href={`/mentorship/programs/${program.id}`}
                        className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <BookOpen className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {program.title}
                            </p>
                            <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                              <span>
                                {program._count?.enrollments || 0}/{program.maxParticipants} enrolled
                              </span>
                              <span>{program.totalSessions} sessions</span>
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 text-xs font-medium rounded-full ${program.status === "ENROLLING"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                            : program.status === "ACTIVE"
                              ? "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300"
                              : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                            }`}
                        >
                          {program.status}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                    You haven&apos;t created any programs yet
                  </div>
                )}
              </div>
            )}

            {/* Enrolled Programs */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  Enrolled Programs ({data.enrolledPrograms.length})
                </h2>
                <Link href="/mentorship/programs">
                  <Button variant="outline" size="sm">
                    Browse Programs
                  </Button>
                </Link>
              </div>
              {data.enrolledPrograms.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.enrolledPrograms.map((program) => (
                    <Link
                      key={program.id}
                      href={`/mentorship/programs/${program.id}`}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                          <BookOpen className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {program.title}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            by {program.mentor?.user?.name}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  You haven&apos;t enrolled in any programs yet
                </div>
              )}
            </div>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === "reviews" && (
          <div className="space-y-6">
            {data.mentorProfile && (
              <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-gray-900 dark:text-white">
                      {data.stats.averageRating > 0
                        ? data.stats.averageRating.toFixed(1)
                        : "-"}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-5 w-5 ${star <= Math.round(data.stats.averageRating)
                            ? "text-yellow-500 fill-yellow-500"
                            : "text-gray-300 dark:text-gray-600"
                            }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {data.stats.totalReviews} reviews
                    </p>
                  </div>
                  <div className="flex-1 border-l border-gray-100 dark:border-gray-800 pl-6">
                    <p className="text-gray-600 dark:text-gray-400">
                      Your mentor rating is based on feedback from your mentees after completed sessions.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  Recent Reviews
                </h2>
              </div>
              {data.recentReviews.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.recentReviews.map((review) => (
                    <div key={review.id} className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                          {review.mentee?.user?.image ? (
                            <Image
                              src={review.mentee.user.image}
                              alt={review.mentee.user.name || ""}
                              width={40}
                              height={40}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-sm font-bold text-gray-400">
                              {review.mentee?.user?.name?.[0] || "?"}
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-medium text-gray-900 dark:text-white">
                              {review.mentee?.user?.name}
                            </p>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${star <= review.rating
                                    ? "text-yellow-500 fill-yellow-500"
                                    : "text-gray-300 dark:text-gray-600"
                                    }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-gray-600 dark:text-gray-400">{review.comment}</p>
                          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                            {formatDate(review.createdAt)}
                          </p>
                          {review.mentorResponse && (
                            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                <span className="font-medium">Your response:</span>{" "}
                                {review.mentorResponse}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  No reviews yet
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
