"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Users,
  Calendar,
  Clock,
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  Star,
  Video,
  MessageCircle,
  Award,
  Target,
  PlayCircle,
  FileText,
  Share2,
} from "lucide-react";

interface GroupProgram {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  coverImage: string | null;
  topics: string[];
  learningOutcomes: string[];
  prerequisites: string[];
  targetAudience: string | null;
  maxParticipants: number;
  minParticipants: number;
  price: number;
  currency: string;
  startDate: string;
  endDate: string;
  totalSessions: number;
  sessionDuration: number;
  schedule: any;
  status: string;
  hasPrivateChat: boolean;
  hasResourceLibrary: boolean;
  mentor: {
    id: string;
    headline: string | null;
    bio: string | null;
    expertise: string[];
    averageRating: number;
    reviewCount: number;
    totalSessions: number;
    isVerified: boolean;
    user: {
      id: string;
      name: string | null;
      image: string | null;
      bio: string | null;
    };
  };
  enrollments: {
    id: string;
    status: string;
    mentee: {
      user: {
        id: string;
        name: string | null;
        image: string | null;
      };
    };
  }[];
  sessions: {
    id: string;
    scheduledAt: string;
    duration: number;
    status: string;
  }[];
  _count: {
    enrollments: number;
  };
}

export default function ProgramDetailPage() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const programId = params.id as string;

  const [program, setProgram] = useState<GroupProgram | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    fetchProgram();
  }, [programId]);

  const fetchProgram = async () => {
    try {
      const res = await fetch(`/api/mentorship/programs/${programId}`);
      if (!res.ok) {
        router.push("/mentorship/programs");
        return;
      }
      const data = await res.json();
      setProgram(data.program);

      // Check if current user is enrolled
      if (session?.user?.id && data.program.enrollments) {
        const userEnrolled = data.program.enrollments.some(
          (e: any) => e.mentee.user.id === session?.user?.id
        );
        setIsEnrolled(userEnrolled);
      }
    } catch (error) {
      console.error("Error fetching program:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!session) {
      router.push(`/auth/signin?callbackUrl=/mentorship/programs/${programId}`);
      return;
    }

    try {
      setEnrolling(true);
      const res = await fetch(`/api/mentorship/programs/${programId}/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (res.ok) {
        setIsEnrolled(true);
        fetchProgram();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to enroll");
      }
    } catch (error) {
      console.error("Error enrolling:", error);
      alert("Failed to enroll");
    } finally {
      setEnrolling(false);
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
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatShortDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!program) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Program not found
          </h1>
          <Link href="/mentorship/programs">
            <Button>Browse Programs</Button>
          </Link>
        </div>
      </div>
    );
  }

  const spotsLeft = program.maxParticipants - program._count.enrollments;
  const isFull = spotsLeft <= 0;
  const canEnroll =
    !isEnrolled &&
    !isFull &&
    (program.status === "UPCOMING" || program.status === "ENROLLING") &&
    program.mentor.user.id !== session?.user?.id;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Cover Section */}
      <div className="relative">
        {program.coverImage ? (
          <div className="h-64 md:h-80 overflow-hidden">
            <Image
              src={program.coverImage}
              alt={program.title}
              width={1920}
              height={320}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
          </div>
        ) : (
          <div className="h-64 md:h-80 bg-gradient-to-br from-indigo-600 to-purple-700" />
        )}

        {/* Back Button */}
        <div className="absolute top-6 left-6">
          <Link
            href="/mentorship/programs"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 backdrop-blur text-white hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            All Programs
          </Link>
        </div>

        {/* Share Button */}
        <div className="absolute top-6 right-6">
          <Button
            variant="outline"
            size="sm"
            className="bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3 mb-4">
                <span
                  className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(
                    program.status
                  )}`}
                >
                  {program.status}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {program._count.enrollments}/{program.maxParticipants} enrolled
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {program.title}
              </h1>

              {program.shortDescription && (
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                  {program.shortDescription}
                </p>
              )}

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-center">
                  <Calendar className="h-5 w-5 mx-auto text-indigo-600 dark:text-indigo-400 mb-1" />
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {formatShortDate(program.startDate)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Start Date</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-center">
                  <Clock className="h-5 w-5 mx-auto text-indigo-600 dark:text-indigo-400 mb-1" />
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {program.totalSessions} sessions
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {program.sessionDuration}min each
                  </p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-center">
                  <Users className="h-5 w-5 mx-auto text-indigo-600 dark:text-indigo-400 mb-1" />
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {spotsLeft} spots left
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Max {program.maxParticipants}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-center">
                  <Video className="h-5 w-5 mx-auto text-indigo-600 dark:text-indigo-400 mb-1" />
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Live Sessions</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Group calls</p>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                About This Program
              </h2>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                  {program.description}
                </p>
              </div>
            </div>

            {/* What You'll Learn */}
            {program.learningOutcomes.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  What You&apos;ll Learn
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {program.learningOutcomes.map((outcome, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 dark:text-gray-400">{outcome}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Prerequisites */}
            {program.prerequisites.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Prerequisites
                </h2>
                <ul className="space-y-2">
                  {program.prerequisites.map((prereq, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-gray-600 dark:text-gray-400">
                      <Target className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                      {prereq}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Program Schedule */}
            {program.sessions.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Program Schedule
                </h2>
                <div className="space-y-3">
                  {program.sessions.map((sess, idx) => (
                    <div
                      key={sess.id}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-sm font-bold text-indigo-600 dark:text-indigo-400">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Session {idx + 1}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(sess.scheduledAt)}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {sess.duration} min
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Enrolled Participants Preview */}
            {program.enrollments.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Your Cohort
                </h2>
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-3">
                    {program.enrollments.slice(0, 8).map((enrollment) => (
                      <div
                        key={enrollment.id}
                        className="w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-gray-900 bg-gray-100 dark:bg-gray-800"
                      >
                        {enrollment.mentee.user.image ? (
                          <Image
                            src={enrollment.mentee.user.image}
                            alt={enrollment.mentee.user.name || ""}
                            width={40}
                            height={40}
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-sm font-bold text-gray-400">
                            {enrollment.mentee.user.name?.[0] || "?"}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  {program._count.enrollments > 8 && (
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                      +{program._count.enrollments - 8} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 space-y-6">
              {/* Enrollment Card */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-800">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(program.price, program.currency)}
                  </div>
                  <p className="text-gray-500 dark:text-gray-400">Full program access</p>
                </div>

                {isEnrolled ? (
                  <div className="text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded-full mb-4">
                      <CheckCircle2 className="h-5 w-5" />
                      You&apos;re Enrolled!
                    </div>
                    <Link href="/mentorship/dashboard">
                      <Button className="w-full">Go to Dashboard</Button>
                    </Link>
                  </div>
                ) : canEnroll ? (
                  <Button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  >
                    {enrolling ? "Enrolling..." : "Enroll Now"}
                  </Button>
                ) : isFull ? (
                  <Button disabled className="w-full">
                    Program Full
                  </Button>
                ) : (
                  <Button disabled className="w-full">
                    Enrollment Closed
                  </Button>
                )}

                {!isFull && spotsLeft <= 5 && (
                  <p className="text-center text-sm text-orange-600 dark:text-orange-400 mt-3">
                    Only {spotsLeft} spots left!
                  </p>
                )}

                {/* What's Included */}
                <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-4">
                    What&apos;s Included
                  </h3>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                      <PlayCircle className="h-5 w-5 text-green-500" />
                      {program.totalSessions} live group sessions
                    </li>
                    {program.hasPrivateChat && (
                      <li className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                        <MessageCircle className="h-5 w-5 text-green-500" />
                        Private cohort chat
                      </li>
                    )}
                    {program.hasResourceLibrary && (
                      <li className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                        <FileText className="h-5 w-5 text-green-500" />
                        Resource library access
                      </li>
                    )}
                    <li className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                      <Award className="h-5 w-5 text-green-500" />
                      Certificate of completion
                    </li>
                  </ul>
                </div>
              </div>

              {/* Mentor Card */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h3 className="font-medium text-gray-900 dark:text-white mb-4">Your Mentor</h3>
                <Link
                  href={`/mentorship/mentors/${program.mentor.id}`}
                  className="flex items-center gap-4 group"
                >
                  <div className="relative">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                      {program.mentor.user.image ? (
                        <Image
                          src={program.mentor.user.image}
                          alt={program.mentor.user.name || ""}
                          width={64}
                          height={64}
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-400">
                          {program.mentor.user.name?.[0] || "M"}
                        </div>
                      )}
                    </div>
                    {program.mentor.isVerified && (
                      <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-lg p-1">
                        <CheckCircle2 className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {program.mentor.user.name}
                    </h4>
                    {program.mentor.headline && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                        {program.mentor.headline}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-1 text-sm">
                      <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        {program.mentor.averageRating.toFixed(1)}
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500 dark:text-gray-400">
                        {program.mentor.totalSessions} sessions
                      </span>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Topics */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h3 className="font-medium text-gray-900 dark:text-white mb-4">Topics Covered</h3>
                <div className="flex flex-wrap gap-2">
                  {program.topics.map((topic) => (
                    <span
                      key={topic}
                      className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-sm rounded-lg"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
