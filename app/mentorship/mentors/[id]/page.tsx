"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Star,
  Clock,
  Users,
  BookOpen,
  MessageCircle,
  Calendar,
  Award,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Globe,
  Linkedin,
  MapPin,
  Building,
  Briefcase,
  ChevronRight,
  Play,
  Heart,
  Share2,
  ThumbsUp,
  Loader2,
  Pencil,
} from "lucide-react";

interface MentorProfile {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
    bio: string | null;
  };
  headline: string | null;
  bio: string | null;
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
  isAvailable: boolean;
  acceptingMentees: boolean;
  linkedinUrl: string | null;
  websiteUrl: string | null;
  calendlyUrl: string | null;
  timezone: string | null;
  languages: string[];
  responseTimeHours: number | null;
  completionRate: number;
  reviews?: Review[];
  groupPrograms?: GroupProgram[];
  mentorshipPlans?: MentorshipPlan[];
}

interface Review {
  id: string;
  overallRating: number;
  knowledgeRating: number | null;
  communicationRating: number | null;
  helpfulnessRating: number | null;
  comment: string | null;
  createdAt: string;
  wouldRecommend: boolean;
  mentorResponse: string | null;
  mentee: {
    user: { name: string | null; image: string | null };
  };
  session: {
    type: string;
    scheduledAt: string;
    duration: number;
  } | null;
}

interface GroupProgram {
  id: string;
  title: string;
  shortDescription: string | null;
  price: number;
  currency: string;
  startDate: string;
  status: string;
  maxParticipants: number;
  _count: { enrollments: number };
}

interface MentorshipPlan {
  id: string;
  title: string;
  shortDescription: string | null;
  price: number;
  currency: string;
  durationWeeks: number;
  sessionsIncluded: number;
}

interface RatingBreakdown {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

export default function MentorProfilePage() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const mentorId = params.id as string;

  const [mentor, setMentor] = useState<MentorProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [ratingBreakdown, setRatingBreakdown] = useState<RatingBreakdown | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"about" | "reviews" | "programs" | "plans">("about");
  const [isSaved, setIsSaved] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  useEffect(() => {
    fetchMentor();
  }, [mentorId]);

  const fetchMentor = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/mentorship/mentors/${mentorId}`);
      if (!res.ok) {
        if (res.status === 404) {
          router.push("/mentorship");
          return;
        }
        throw new Error("Failed to fetch mentor");
      }
      const data = await res.json();
      setMentor(data.mentor);
      if (data.mentor.sessionDurations?.length > 0) {
        setSelectedDuration(data.mentor.sessionDurations[0]);
      }

      // Fetch reviews separately
      const reviewsRes = await fetch(`/api/mentorship/reviews?mentorId=${mentorId}&limit=10`);
      if (reviewsRes.ok) {
        const reviewsData = await reviewsRes.json();
        setReviews(reviewsData.reviews || []);
        setRatingBreakdown(reviewsData.ratingBreakdown);
      }
    } catch (error) {
      console.error("Error fetching mentor:", error);
    } finally {
      setLoading(false);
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

  const calculateSessionPrice = (hourlyRate: number, durationMinutes: number) => {
    return (hourlyRate * durationMinutes) / 60;
  };

  const handleSendMessage = async () => {
    if (!session?.user) {
      router.push("/auth/signin?callbackUrl=" + encodeURIComponent(window.location.pathname));
      return;
    }

    if (!mentor?.user?.id) return;

    setIsSendingMessage(true);
    try {
      // Create or get existing direct conversation
      const response = await fetch("/api/chat/direct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: mentor.user.id }),
      });

      if (!response.ok) {
        throw new Error("Failed to create conversation");
      }

      const { conversation } = await response.json();

      // Navigate to chat with the conversation selected
      router.push(`/dashboard/chat?tab=direct&conversation=${conversation.id}`);
    } catch (error) {
      console.error("Error creating conversation:", error);
      alert("Failed to start conversation. Please try again.");
    } finally {
      setIsSendingMessage(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-24 mb-8" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-24 h-24 rounded-2xl bg-gray-200 dark:bg-gray-800" />
                    <div className="flex-1">
                      <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-1/3 mb-2" />
                      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-2/3 mb-4" />
                      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 h-fit">
                <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/2 mb-4" />
                <div className="h-12 bg-gray-200 dark:bg-gray-800 rounded w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Mentor not found
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            This mentor profile doesn&apos;t exist or has been removed.
          </p>
          <Link href="/mentorship">
            <Button>Browse Mentors</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOwnProfile = session?.user?.id === mentor.userId;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back Link */}
        <Link
          href="/mentorship"
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Mentors
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Header */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="relative flex-shrink-0">
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                    {mentor.user.image ? (
                      <Image
                        src={mentor.user.image}
                        alt={mentor.user.name || "Mentor"}
                        width={128}
                        height={128}
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-400">
                        {mentor.user.name?.[0] || "M"}
                      </div>
                    )}
                  </div>
                  {mentor.isVerified && (
                    <div className="absolute -bottom-2 -right-2 bg-blue-500 rounded-xl p-1.5">
                      <CheckCircle2 className="h-5 w-5 text-white" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                        {mentor.user.name}
                      </h1>
                      {mentor.headline && (
                        <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">
                          {mentor.headline}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {isOwnProfile && (
                        <Link href={`/mentorship/mentors/${mentor.id}/edit`}>
                          <Button variant="outline" size="sm">
                            <Pencil className="h-4 w-4 mr-1" />
                            Edit Profile
                          </Button>
                        </Link>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsSaved(!isSaved)}
                        className={isSaved ? "text-red-500 border-red-500" : ""}
                      >
                        <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 mt-4">
                    {mentor.isFeatured && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300 text-sm font-medium rounded-full">
                        <Award className="h-3.5 w-3.5" />
                        Featured Mentor
                      </span>
                    )}
                    {mentor.isAvailable && mentor.acceptingMentees && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 text-sm font-medium rounded-full">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Accepting Mentees
                      </span>
                    )}
                    {mentor.responseTimeHours && mentor.responseTimeHours <= 24 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-sm font-medium rounded-full">
                        <Clock className="h-3.5 w-3.5" />
                        Usually responds in {mentor.responseTimeHours}h
                      </span>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex flex-wrap gap-6 mt-4">
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {mentor.averageRating.toFixed(1)}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">
                        ({mentor.reviewCount} reviews)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <MessageCircle className="h-5 w-5" />
                      <span>{mentor.totalSessions} sessions</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <Briefcase className="h-5 w-5" />
                      <span>{mentor.yearsExperience}+ years experience</span>
                    </div>
                  </div>

                  {/* Links */}
                  <div className="flex items-center gap-4 mt-4">
                    {mentor.linkedinUrl && (
                      <a
                        href={mentor.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"
                      >
                        <Linkedin className="h-5 w-5" />
                      </a>
                    )}
                    {mentor.websiteUrl && (
                      <a
                        href={mentor.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                      >
                        <Globe className="h-5 w-5" />
                      </a>
                    )}
                    {mentor.timezone && (
                      <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                        <MapPin className="h-4 w-4" />
                        {mentor.timezone}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <div className="border-b border-gray-100 dark:border-gray-800">
                <nav className="flex -mb-px">
                  {[
                    { id: "about", label: "About" },
                    { id: "reviews", label: `Reviews (${mentor.reviewCount})` },
                    { id: "programs", label: "Programs" },
                    { id: "plans", label: "Plans" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === tab.id
                          ? "border-purple-600 text-purple-600 dark:border-purple-400 dark:text-purple-400"
                          : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {/* About Tab */}
                {activeTab === "about" && (
                  <div className="space-y-6">
                    {mentor.bio && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                          About
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                          {mentor.bio}
                        </p>
                      </div>
                    )}

                    {mentor.expertise && mentor.expertise.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Expertise
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {mentor.expertise.map((exp) => (
                          <span
                            key={exp}
                            className="px-3 py-1.5 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-sm"
                          >
                            {exp}
                          </span>
                        ))}
                      </div>
                    </div>
                    )}

                    {mentor.industries && mentor.industries.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Industries
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {mentor.industries.map((ind) => (
                          <span
                            key={ind}
                            className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg text-sm"
                          >
                            {ind}
                          </span>
                        ))}
                      </div>
                    </div>
                    )}

                    {mentor.languages && mentor.languages.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                          Languages
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {mentor.languages.map((lang) => (
                            <span
                              key={lang}
                              className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm"
                            >
                              {lang}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Reviews Tab */}
                {activeTab === "reviews" && (
                  <div className="space-y-6">
                    {ratingBreakdown && (
                      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6">
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <div className="text-4xl font-bold text-gray-900 dark:text-white">
                              {mentor.averageRating.toFixed(1)}
                            </div>
                            <div className="flex items-center gap-1 mt-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${
                                    star <= Math.round(mentor.averageRating)
                                      ? "text-yellow-500 fill-yellow-500"
                                      : "text-gray-300 dark:text-gray-600"
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              {mentor.reviewCount} reviews
                            </div>
                          </div>
                          <div className="flex-1 space-y-2">
                            {[5, 4, 3, 2, 1].map((rating) => {
                              const count = ratingBreakdown[rating as keyof RatingBreakdown];
                              const percentage =
                                mentor.reviewCount > 0
                                  ? (count / mentor.reviewCount) * 100
                                  : 0;
                              return (
                                <div key={rating} className="flex items-center gap-2">
                                  <span className="text-sm text-gray-600 dark:text-gray-400 w-3">
                                    {rating}
                                  </span>
                                  <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                                  <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-yellow-500 rounded-full"
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                  <span className="text-sm text-gray-500 dark:text-gray-400 w-8">
                                    {count}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {reviews.length === 0 ? (
                      <div className="text-center py-12">
                        <MessageCircle className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                        <p className="text-gray-600 dark:text-gray-400">No reviews yet</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {reviews.map((review) => (
                          <div
                            key={review.id}
                            className="border-b border-gray-100 dark:border-gray-800 last:border-0 pb-6 last:pb-0"
                          >
                            <div className="flex items-start gap-4">
                              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                                {review.mentee.user.image ? (
                                  <Image
                                    src={review.mentee.user.image}
                                    alt={review.mentee.user.name || "Mentee"}
                                    width={40}
                                    height={40}
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-sm font-bold text-gray-400">
                                    {review.mentee.user.name?.[0] || "?"}
                                  </div>
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <span className="font-medium text-gray-900 dark:text-white">
                                      {review.mentee.user.name}
                                    </span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                                      {formatDate(review.createdAt)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Star
                                        key={star}
                                        className={`h-4 w-4 ${
                                          star <= review.overallRating
                                            ? "text-yellow-500 fill-yellow-500"
                                            : "text-gray-300 dark:text-gray-600"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>

                                {review.session && (
                                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    {review.session.duration}min {review.session.type.toLowerCase()}{" "}
                                    session
                                  </p>
                                )}

                                {review.comment && (
                                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                                    {review.comment}
                                  </p>
                                )}

                                {review.wouldRecommend && (
                                  <div className="flex items-center gap-1 mt-2 text-sm text-green-600 dark:text-green-400">
                                    <ThumbsUp className="h-3.5 w-3.5" />
                                    Would recommend
                                  </div>
                                )}

                                {review.mentorResponse && (
                                  <div className="mt-4 pl-4 border-l-2 border-purple-200 dark:border-purple-800">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                      Mentor Response:
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                      {review.mentorResponse}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Programs Tab */}
                {activeTab === "programs" && (
                  <div>
                    {mentor.groupPrograms && mentor.groupPrograms.length > 0 ? (
                      <div className="space-y-4">
                        {mentor.groupPrograms.map((program) => (
                          <Link
                            key={program.id}
                            href={`/mentorship/programs/${program.id}`}
                            className="block p-4 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-purple-200 dark:hover:border-purple-800 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300">
                                  {program.status}
                                </span>
                                <h4 className="font-semibold text-gray-900 dark:text-white mt-2">
                                  {program.title}
                                </h4>
                                {program.shortDescription && (
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    {program.shortDescription}
                                  </p>
                                )}
                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                  <span>Starts {formatDate(program.startDate)}</span>
                                  <span>
                                    {program._count.enrollments}/{program.maxParticipants} enrolled
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-semibold text-gray-900 dark:text-white">
                                  {formatCurrency(program.price, program.currency)}
                                </span>
                                <ChevronRight className="h-5 w-5 text-gray-400 mt-2 ml-auto" />
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Users className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                        <p className="text-gray-600 dark:text-gray-400">
                          No group programs available
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Plans Tab */}
                {activeTab === "plans" && (
                  <div>
                    {mentor.mentorshipPlans && mentor.mentorshipPlans.length > 0 ? (
                      <div className="space-y-4">
                        {mentor.mentorshipPlans.map((plan) => (
                          <Link
                            key={plan.id}
                            href={`/mentorship/plans/${plan.id}`}
                            className="block p-4 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-purple-200 dark:hover:border-purple-800 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold text-gray-900 dark:text-white">
                                  {plan.title}
                                </h4>
                                {plan.shortDescription && (
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    {plan.shortDescription}
                                  </p>
                                )}
                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                  <span>{plan.durationWeeks} weeks</span>
                                  <span>{plan.sessionsIncluded} sessions included</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-semibold text-gray-900 dark:text-white">
                                  {formatCurrency(plan.price, plan.currency)}
                                </span>
                                <ChevronRight className="h-5 w-5 text-gray-400 mt-2 ml-auto" />
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <BookOpen className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                        <p className="text-gray-600 dark:text-gray-400">
                          No mentorship plans available
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Booking */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 space-y-6">
              {/* Booking Card */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(mentor.hourlyRate, mentor.currency)}
                  </div>
                  <div className="text-gray-500 dark:text-gray-400">per hour</div>
                </div>

                {/* Duration Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Session Duration
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(mentor.sessionDurations || [30, 60]).map((duration) => (
                      <button
                        key={duration}
                        onClick={() => setSelectedDuration(duration)}
                        className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                          selectedDuration === duration
                            ? "bg-purple-600 text-white"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                      >
                        {duration}min
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Display */}
                {selectedDuration && (
                  <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Session price</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(
                          calculateSessionPrice(mentor.hourlyRate, selectedDuration),
                          mentor.currency
                        )}
                      </span>
                    </div>
                  </div>
                )}

                {/* Book Button */}
                {isOwnProfile ? (
                  <Link href="/mentorship/dashboard">
                    <Button className="w-full" variant="outline">
                      View Dashboard
                    </Button>
                  </Link>
                ) : mentor.isAvailable && mentor.acceptingMentees ? (
                  <Link
                    href={`/mentorship/book/${mentor.id}${
                      selectedDuration ? `?duration=${selectedDuration}` : ""
                    }`}
                  >
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700">
                      <Calendar className="h-4 w-4 mr-2" />
                      Book a Session
                    </Button>
                  </Link>
                ) : (
                  <Button className="w-full" disabled>
                    Not Accepting Bookings
                  </Button>
                )}

                {/* Quick Message */}
                {!isOwnProfile && (
                  <Button 
                    variant="outline" 
                    className="w-full mt-3"
                    onClick={handleSendMessage}
                    disabled={isSendingMessage}
                  >
                    {isSendingMessage ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <MessageCircle className="h-4 w-4 mr-2" />
                    )}
                    {isSendingMessage ? "Opening Chat..." : "Send Message"}
                  </Button>
                )}

                {/* Calendly Link */}
                {mentor.calendlyUrl && (
                  <a
                    href={mentor.calendlyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-3"
                  >
                    <Button variant="outline" className="w-full">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Calendar
                    </Button>
                  </a>
                )}
              </div>

              {/* Quick Stats */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Quick Stats</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Response rate</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {mentor.completionRate}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Total sessions</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {mentor.totalSessions}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Experience</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {mentor.yearsExperience}+ years
                    </span>
                  </div>
                  {mentor.responseTimeHours && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Avg. response</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {mentor.responseTimeHours}h
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
