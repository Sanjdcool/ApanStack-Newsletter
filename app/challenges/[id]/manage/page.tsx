"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/theme-provider";
import {
  ArrowLeft,
  Star,
  Trophy,
  Check,
  X,
  ExternalLink,
  Clock,
  Users,
  Edit,
  Trash2,
  Save,
  AlertCircle,
  Moon,
  Sun,
  Award,
  Eye,
  MessageSquare,
} from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string;
  status: string;
  deadline: string | null;
  rewardType: string;
  rewardDescription: string;
  cashReward: number | null;
  viewCount: number;
  submissionCount: number;
  _count: {
    submissions: number;
  };
}

interface Submission {
  id: string;
  title: string | null;
  content: string | null;
  summary: string | null;
  externalUrl: string | null;
  status: string;
  rating: number | null;
  feedback: string | null;
  isWinner: boolean;
  awardType: string | null;
  submittedAt: string;
  submitter: {
    id: string;
    name: string;
    image: string | null;
  };
  post: {
    id: string;
    title: string;
    slug: string;
    publication: {
      slug: string;
      name: string;
    };
  } | null;
}

const statusOptions = [
  { value: "PENDING", label: "Pending Review", color: "bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300" },
  { value: "UNDER_REVIEW", label: "Under Review", color: "bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300" },
  { value: "SHORTLISTED", label: "Shortlisted", color: "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300" },
  { value: "ACCEPTED", label: "Accepted", color: "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300" },
  { value: "REJECTED", label: "Rejected", color: "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300" },
];

const challengeStatusOptions = [
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "CLOSED", label: "Closed" },
  { value: "COMPLETED", label: "Completed" },
];

export default function ManageChallengePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: session, status } = useSession();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"submissions" | "settings">("submissions");
  const [updating, setUpdating] = useState<string | null>(null);
  const [editingStatus, setEditingStatus] = useState<string>("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      fetchData();
    }
  }, [id, status]);

  const fetchData = async () => {
    try {
      const [challengeRes, submissionsRes] = await Promise.all([
        fetch(`/api/challenges/${id}`),
        fetch(`/api/challenges/${id}/submissions`),
      ]);

      if (challengeRes.ok) {
        const data = await challengeRes.json();
        if (!data.isOwner) {
          router.push(`/challenges/${id}`);
          return;
        }
        setChallenge(data.challenge);
        setEditingStatus(data.challenge.status);
      } else {
        router.push("/challenges");
        return;
      }

      if (submissionsRes.ok) {
        const data = await submissionsRes.json();
        setSubmissions(data.submissions || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateSubmission = async (submissionId: string, updates: Record<string, unknown>) => {
    setUpdating(submissionId);
    try {
      const res = await fetch(`/api/challenges/submissions/${submissionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        fetchData();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to update submission");
      }
    } catch (error) {
      console.error("Error updating submission:", error);
      alert("Failed to update submission");
    } finally {
      setUpdating(null);
    }
  };

  const updateChallenge = async (updates: Record<string, unknown>) => {
    try {
      const res = await fetch(`/api/challenges/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        fetchData();
        alert("Challenge updated successfully");
      } else {
        const error = await res.json();
        alert(error.error || "Failed to update challenge");
      }
    } catch (error) {
      console.error("Error updating challenge:", error);
      alert("Failed to update challenge");
    }
  };

  const deleteChallenge = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/challenges/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.push("/challenges");
      } else {
        const error = await res.json();
        alert(error.error || "Failed to delete challenge");
      }
    } catch (error) {
      console.error("Error deleting challenge:", error);
      alert("Failed to delete challenge");
    } finally {
      setDeleting(false);
    }
  };

  const markAsWinner = async (submissionId: string, awardType: string = "WINNER") => {
    await updateSubmission(submissionId, { isWinner: true, awardType, status: "ACCEPTED" });
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="max-w-6xl mx-auto animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4" />
          <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-6" />
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded mb-6" />
        </div>
      </div>
    );
  }

  if (!session) {
    router.push("/auth/signin");
    return null;
  }

  if (!challenge) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-600 dark:text-gray-400 mb-4">
            Challenge Not Found
          </h2>
          <Link href="/challenges" className="text-indigo-600 dark:text-indigo-400 hover:underline">
            Back to Challenges
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Theme Toggle */}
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

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            href={`/challenges/${id}`}
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Challenge
          </Link>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Manage Challenge
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {challenge.title}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Eye className="w-4 h-4" />
                {challenge.viewCount} views
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Users className="w-4 h-4" />
                {submissions.length} submissions
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mt-6">
            <button
              onClick={() => setActiveTab("submissions")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === "submissions"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Submissions ({submissions.length})
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === "settings"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              <Edit className="w-4 h-4 inline mr-2" />
              Settings
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "submissions" ? (
          <div className="space-y-6">
            {submissions.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border dark:border-gray-700 text-center">
                <MessageSquare className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                  No Submissions Yet
                </h3>
                <p className="text-gray-500 dark:text-gray-500">
                  Submissions will appear here once candidates start submitting solutions.
                </p>
              </div>
            ) : (
              submissions.map((submission) => (
                <div
                  key={submission.id}
                  className={`bg-white dark:bg-gray-800 rounded-xl p-6 border ${
                    submission.isWinner
                      ? "border-amber-300 dark:border-amber-600 ring-2 ring-amber-100 dark:ring-amber-900/50"
                      : "border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    {/* Submitter Info */}
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {submission.submitter.name?.charAt(0) || "U"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {submission.submitter.name}
                          </h3>
                          {submission.isWinner && (
                            <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 rounded text-xs font-medium">
                              <Trophy className="w-3 h-3" />
                              {submission.awardType || "Winner"}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Submitted {new Date(submission.submittedAt).toLocaleDateString()} at{" "}
                          {new Date(submission.submittedAt).toLocaleTimeString()}
                        </p>

                        {/* Submission Content */}
                        <div className="mt-3 space-y-2">
                          {submission.title && (
                            <p className="font-medium text-gray-900 dark:text-white">
                              {submission.title}
                            </p>
                          )}
                          {submission.summary && (
                            <p className="text-gray-700 dark:text-gray-300 text-sm">
                              {submission.summary}
                            </p>
                          )}
                          {submission.content && (
                            <details className="mt-2">
                              <summary className="cursor-pointer text-sm text-indigo-600 dark:text-indigo-400">
                                View full submission
                              </summary>
                              <p className="mt-2 text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                                {submission.content}
                              </p>
                            </details>
                          )}
                          {submission.post && (
                            <Link
                              href={`/posts/${submission.post.publication.slug}/${submission.post.slug}`}
                              className="inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                              target="_blank"
                            >
                              <ExternalLink className="w-3 h-3" />
                              View linked post: {submission.post.title}
                            </Link>
                          )}
                          {submission.externalUrl && (
                            <a
                              href={submission.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" />
                              View external link
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-3 lg:items-end">
                      {/* Status Selector */}
                      <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-500 dark:text-gray-400">Status:</label>
                        <select
                          value={submission.status}
                          onChange={(e) => updateSubmission(submission.id, { status: e.target.value })}
                          disabled={updating === submission.id}
                          className="px-3 py-1.5 border dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                        >
                          {statusOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-500 dark:text-gray-400">Rating:</label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => updateSubmission(submission.id, { rating: star })}
                              disabled={updating === submission.id}
                              className="p-1 hover:scale-110 transition-transform"
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  submission.rating && star <= submission.rating
                                    ? "text-yellow-400 fill-current"
                                    : "text-gray-300 dark:text-gray-600"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Winner Button */}
                      {!submission.isWinner && (
                        <button
                          onClick={() => markAsWinner(submission.id)}
                          disabled={updating === submission.id}
                          className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 disabled:opacity-50"
                        >
                          <Trophy className="w-4 h-4" />
                          Mark as Winner
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          /* Settings Tab */
          <div className="space-y-6">
            {/* Challenge Status */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Challenge Status
              </h2>
              <div className="flex flex-wrap items-center gap-4">
                <select
                  value={editingStatus}
                  onChange={(e) => setEditingStatus(e.target.value)}
                  className="px-4 py-2 border dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                >
                  {challengeStatusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => updateChallenge({ status: editingStatus })}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
                >
                  <Save className="w-4 h-4" />
                  Update Status
                </button>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                Changing the status to &quot;Closed&quot; or &quot;Completed&quot; will prevent new submissions.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Quick Stats
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{challenge.viewCount}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Views</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{submissions.length}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Submissions</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {submissions.filter((s) => s.status === "SHORTLISTED" || s.status === "ACCEPTED").length}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Shortlisted</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {submissions.filter((s) => s.isWinner).length}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Winners</p>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-red-200 dark:border-red-900">
              <h2 className="text-lg font-semibold mb-4 text-red-600 dark:text-red-400 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Danger Zone
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Once you delete a challenge, there is no going back. All submissions will also be deleted.
              </p>
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg font-medium hover:bg-red-200 dark:hover:bg-red-900/70"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Challenge
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={deleteChallenge}
                    disabled={deleting}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50"
                  >
                    {deleting ? "Deleting..." : "Confirm Delete"}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
