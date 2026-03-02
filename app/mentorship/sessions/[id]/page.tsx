"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  ArrowLeft,
  CheckCircle2,
  Video,
  MessageCircle,
  Star,
  ExternalLink,
  XCircle,
  AlertCircle,
  Edit,
  RotateCcw,
} from "lucide-react";

interface Session {
  id: string;
  type: string;
  status: string;
  scheduledAt: string;
  duration: number;
  price: number;
  currency: string;
  meetingUrl: string | null;
  menteeNotes: string | null;
  mentorNotes: string | null;
  createdAt: string;
  mentor: {
    id: string;
    headline: string | null;
    user: {
      id: string;
      name: string | null;
      image: string | null;
    };
  };
  mentee: {
    id: string;
    headline: string | null;
    user: {
      id: string;
      name: string | null;
      image: string | null;
    };
  };
  review: {
    id: string;
    overallRating: number;
    comment: string | null;
  } | null;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
  PENDING: {
    bg: "bg-yellow-100 dark:bg-yellow-900/50",
    text: "text-yellow-700 dark:text-yellow-300",
    icon: Clock,
  },
  CONFIRMED: {
    bg: "bg-blue-100 dark:bg-blue-900/50",
    text: "text-blue-700 dark:text-blue-300",
    icon: CheckCircle2,
  },
  COMPLETED: {
    bg: "bg-green-100 dark:bg-green-900/50",
    text: "text-green-700 dark:text-green-300",
    icon: CheckCircle2,
  },
  CANCELLED: {
    bg: "bg-red-100 dark:bg-red-900/50",
    text: "text-red-700 dark:text-red-300",
    icon: XCircle,
  },
  NO_SHOW: {
    bg: "bg-gray-100 dark:bg-gray-800",
    text: "text-gray-700 dark:text-gray-300",
    icon: AlertCircle,
  },
};

export default function SessionDetailPage() {
  const { data: authSession, status: authStatus } = useSession();
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const sessionId = params.id as string;
  const justBooked = searchParams.get("booked") === "true";

  const [sessionData, setSessionData] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (authStatus === "loading") return;
    if (authStatus === "unauthenticated") {
      router.push(`/auth/signin?callbackUrl=/mentorship/sessions/${sessionId}`);
      return;
    }
    fetchSession();
  }, [authStatus, sessionId]);

  const fetchSession = async () => {
    try {
      const res = await fetch(`/api/mentorship/sessions/${sessionId}`);
      if (!res.ok) {
        router.push("/mentorship/dashboard");
        return;
      }
      const data = await res.json();
      setSessionData(data.session);
    } catch (error) {
      console.error("Error fetching session:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSession = async () => {
    if (!confirm("Are you sure you want to cancel this session?")) return;

    try {
      const res = await fetch(`/api/mentorship/sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });

      if (res.ok) {
        fetchSession();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to cancel session");
      }
    } catch (error) {
      console.error("Error canceling session:", error);
    }
  };

  const handleConfirmSession = async () => {
    try {
      const res = await fetch(`/api/mentorship/sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CONFIRMED" }),
      });

      if (res.ok) {
        fetchSession();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to confirm session");
      }
    } catch (error) {
      console.error("Error confirming session:", error);
    }
  };

  const handleCompleteSession = async () => {
    try {
      const res = await fetch(`/api/mentorship/sessions/${sessionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "COMPLETED" }),
      });

      if (res.ok) {
        fetchSession();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to mark session complete");
      }
    } catch (error) {
      console.error("Error completing session:", error);
    }
  };

  const handleSubmitReview = async () => {
    if (!sessionData) return;

    try {
      setSubmittingReview(true);
      const res = await fetch("/api/mentorship/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionData.id,
          overallRating: reviewRating,
          comment: reviewComment,
        }),
      });

      if (res.ok) {
        setShowReviewModal(false);
        fetchSession();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to submit review");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
    } finally {
      setSubmittingReview(false);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
    };
  };

  if (authStatus === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Session not found
          </h1>
          <Link href="/mentorship/dashboard">
            <Button>Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isMentor = authSession?.user?.id === sessionData.mentor.user.id;
  const isMentee = authSession?.user?.id === sessionData.mentee.user.id;
  const otherParty = isMentor ? sessionData.mentee : sessionData.mentor;
  const statusInfo = STATUS_COLORS[sessionData.status] || STATUS_COLORS.PENDING;
  const StatusIcon = statusInfo.icon;
  const { date, time } = formatDateTime(sessionData.scheduledAt);
  const isPast = new Date(sessionData.scheduledAt) < new Date();
  const canReview = isMentee && sessionData.status === "COMPLETED" && !sessionData.review;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Success Banner */}
        {justBooked && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            <div>
              <p className="font-medium text-green-800 dark:text-green-200">
                Session booked successfully!
              </p>
              <p className="text-sm text-green-600 dark:text-green-400">
                You&apos;ll receive a confirmation email shortly.
              </p>
            </div>
          </div>
        )}

        {/* Back Link */}
        <Link
          href="/mentorship/dashboard"
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Session Card */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
              {/* Status Badge */}
              <div className="flex items-center justify-between mb-6">
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${statusInfo.bg} ${statusInfo.text}`}>
                  <StatusIcon className="h-4 w-4" />
                  <span className="font-medium">{sessionData.status}</span>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {sessionData.type.replace("_", " ")}
                </span>
              </div>

              {/* Session Details */}
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                    {otherParty.user.image ? (
                      <Image
                        src={otherParty.user.image}
                        alt={otherParty.user.name || ""}
                        width={48}
                        height={48}
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-400">
                        {otherParty.user.name?.[0] || "?"}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {isMentor ? "Mentee" : "Mentor"}
                    </p>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {otherParty.user.name}
                    </h2>
                    {otherParty.headline && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {otherParty.headline}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                      <Calendar className="h-4 w-4" />
                      <span className="text-sm">Date</span>
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">{date}</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm">Time</span>
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">{time}</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                      <Video className="h-4 w-4" />
                      <span className="text-sm">Duration</span>
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {sessionData.duration} minutes
                    </p>
                  </div>
                </div>

                {/* Meeting Link */}
                {sessionData.meetingUrl && sessionData.status === "CONFIRMED" && (
                  <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                    <p className="text-sm text-purple-700 dark:text-purple-300 mb-2">
                      Meeting Link
                    </p>
                    <a
                      href={sessionData.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:underline"
                    >
                      <Video className="h-4 w-4" />
                      Join Video Call
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                {/* Notes */}
                {sessionData.menteeNotes && (
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                      Session Notes
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                      {sessionData.menteeNotes}
                    </p>
                  </div>
                )}

                {/* Review */}
                {sessionData.review && (
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-medium text-gray-900 dark:text-white">
                        Your Review
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= sessionData.review!.overallRating
                              ? "text-yellow-500 fill-yellow-500"
                              : "text-gray-300 dark:text-gray-600"
                          }`}
                        />
                      ))}
                    </div>
                    {sessionData.review.comment && (
                      <p className="text-gray-600 dark:text-gray-400">
                        {sessionData.review.comment}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Actions</h3>
              <div className="flex flex-wrap gap-3">
                {/* Mentor Actions */}
                {isMentor && sessionData.status === "PENDING" && (
                  <>
                    <Button onClick={handleConfirmSession}>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Confirm Session
                    </Button>
                    <Button variant="outline" onClick={handleCancelSession}>
                      <XCircle className="h-4 w-4 mr-2" />
                      Decline
                    </Button>
                  </>
                )}

                {isMentor && sessionData.status === "CONFIRMED" && !isPast && (
                  <Button variant="outline" onClick={handleCancelSession}>
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel Session
                  </Button>
                )}

                {isMentor && sessionData.status === "CONFIRMED" && isPast && (
                  <Button onClick={handleCompleteSession}>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Mark as Completed
                  </Button>
                )}

                {/* Mentee Actions */}
                {isMentee && sessionData.status === "PENDING" && (
                  <Button variant="outline" onClick={handleCancelSession}>
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel Request
                  </Button>
                )}

                {isMentee && sessionData.status === "CONFIRMED" && !isPast && (
                  <>
                    <Button variant="outline">
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Reschedule
                    </Button>
                    <Button variant="outline" onClick={handleCancelSession}>
                      <XCircle className="h-4 w-4 mr-2" />
                      Cancel Session
                    </Button>
                  </>
                )}

                {canReview && (
                  <Button onClick={() => setShowReviewModal(true)}>
                    <Star className="h-4 w-4 mr-2" />
                    Leave a Review
                  </Button>
                )}

                <Button variant="outline">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Message {isMentor ? "Mentee" : "Mentor"}
                </Button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Session Details
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Type</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {sessionData.type.replace("_", " ")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Duration</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {sessionData.duration} min
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Price</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(sessionData.price, sessionData.currency)}
                    </span>
                  </div>
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Booked on{" "}
                      {new Date(sessionData.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Leave a Review
            </h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rating
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setReviewRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`h-8 w-8 transition-colors ${
                        star <= reviewRating
                          ? "text-yellow-500 fill-yellow-500"
                          : "text-gray-300 dark:text-gray-600 hover:text-yellow-400"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Comment (optional)
              </label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience..."
                rows={4}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowReviewModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitReview}
                disabled={submittingReview}
                className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
