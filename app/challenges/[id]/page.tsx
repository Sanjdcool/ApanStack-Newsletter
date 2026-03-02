"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/theme-provider";
import {
  ArrowLeft,
  Clock,
  Users,
  DollarSign,
  Briefcase,
  Award,
  Calendar,
  Target,
  CheckCircle,
  Send,
  ExternalLink,
  Star,
  Trophy,
  Building,
  Eye,
  Moon,
  Sun,
  Edit,
} from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string;
  problemStatement: string;
  evaluationCriteria: string;
  companyName: string | null;
  companyLogo: string | null;
  companyUrl: string | null;
  isAnonymous: boolean;
  category: string;
  roleType: string;
  difficulty: string;
  skills: string[];
  industries: string[];
  minSkillLevel: string;
  estimatedTime: number;
  wordLimit: number | null;
  rewardType: string;
  rewardDescription: string;
  cashReward: number | null;
  status: string;
  deadline: string | null;
  maxSubmissions: number | null;
  viewCount: number;
  submissionCount: number;
  creator: {
    id: string;
    name: string;
    image: string | null;
  };
  publication: {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
  } | null;
  submissions: Submission[];
  _count: {
    submissions: number;
  };
}

interface Submission {
  id: string;
  title: string | null;
  status: string;
  rating: number | null;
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
    };
  } | null;
}

const difficultyColors: Record<string, string> = {
  BEGINNER: "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300",
  INTERMEDIATE: "bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300",
  ADVANCED: "bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300",
  EXPERT: "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300",
};

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300",
  UNDER_REVIEW: "bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300",
  SHORTLISTED: "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300",
  ACCEPTED: "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300",
  REJECTED: "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300",
  WINNER: "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300",
};

export default function ChallengeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [submitData, setSubmitData] = useState({
    content: "",
    summary: "",
    externalUrl: "",
  });

  useEffect(() => {
    fetchChallenge();
  }, [id]);

  const fetchChallenge = async () => {
    try {
      const res = await fetch(`/api/challenges/${id}`);
      if (res.ok) {
        const data = await res.json();
        setChallenge(data.challenge);
        setIsOwner(data.isOwner);
        setHasSubmitted(data.hasSubmitted);
      }
    } catch (error) {
      console.error("Error fetching challenge:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      router.push("/auth/signin");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/challenges/${id}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: submitData.content,
          summary: submitData.summary,
          externalUrl: submitData.externalUrl || null,
        }),
      });

      if (res.ok) {
        setHasSubmitted(true);
        setShowSubmitForm(false);
        fetchChallenge();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to submit");
      }
    } catch (error) {
      console.error("Error submitting:", error);
      alert("Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="max-w-4xl mx-auto animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4" />
          <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-6" />
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded mb-6" />
        </div>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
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

  const isOpen = challenge.status === "OPEN" || challenge.status === "IN_PROGRESS";
  const deadlinePassed = challenge.deadline && new Date(challenge.deadline) < new Date();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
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

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            href="/challenges"
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Challenges
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                difficultyColors[challenge.difficulty] || "bg-gray-100 dark:bg-gray-700"
              }`}
            >
              {challenge.difficulty}
            </span>
            <span className="text-gray-500 dark:text-gray-400">{challenge.roleType}</span>
            <span className="text-gray-500 dark:text-gray-400">•</span>
            <span className="text-gray-500 dark:text-gray-400">{challenge.category.replace("_", " ")}</span>
          </div>

          <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">{challenge.title}</h1>

          <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {challenge.estimatedTime} hours estimated
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {challenge._count.submissions} submissions
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {challenge.viewCount} views
            </span>
            {challenge.deadline && (
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Deadline: {new Date(challenge.deadline).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">About This Challenge</h2>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{challenge.description}</p>
            </div>

            {/* Problem Statement */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                The Challenge
              </h2>
              <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-lg p-4 border border-indigo-100 dark:border-indigo-800">
                <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{challenge.problemStatement}</p>
              </div>
            </div>

            {/* Evaluation Criteria */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                Evaluation Criteria
              </h2>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {challenge.evaluationCriteria}
              </p>
            </div>

            {/* Skills */}
            {challenge.skills.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {challenge.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-900 dark:text-gray-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Submit Form */}
            {showSubmitForm && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Submit Your Solution</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                      Your Approach (Summary)
                    </label>
                    <textarea
                      value={submitData.summary}
                      onChange={(e) =>
                        setSubmitData({ ...submitData, summary: e.target.value })
                      }
                      className="w-full p-3 border dark:border-gray-600 rounded-lg h-24 resize-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                      placeholder="Briefly describe your approach..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                      Your Solution
                    </label>
                    <textarea
                      value={submitData.content}
                      onChange={(e) =>
                        setSubmitData({ ...submitData, content: e.target.value })
                      }
                      className="w-full p-3 border dark:border-gray-600 rounded-lg h-48 resize-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                      placeholder="Write your detailed solution here..."
                      required
                    />
                    {challenge.wordLimit && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Word limit: {challenge.wordLimit} words
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                      External Link (optional)
                    </label>
                    <input
                      type="url"
                      value={submitData.externalUrl}
                      onChange={(e) =>
                        setSubmitData({ ...submitData, externalUrl: e.target.value })
                      }
                      className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                      placeholder="https://..."
                    />
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Link to your newsletter post, GitHub repo, or other relevant content
                    </p>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {submitting ? "Submitting..." : "Submit Solution"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSubmitForm(false)}
                      className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Submissions */}
            {challenge.submissions.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                  Submissions ({challenge.submissions.length})
                </h2>
                <div className="space-y-4">
                  {challenge.submissions.map((submission) => (
                    <div
                      key={submission.id}
                      className={`p-4 rounded-lg border ${
                        submission.isWinner ? "bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800" : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold">
                            {submission.submitter.name?.charAt(0) || "U"}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{submission.submitter.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(submission.submittedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {submission.isWinner && (
                            <span className="flex items-center gap-1 px-2 py-1 bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 rounded text-sm font-medium">
                              <Trophy className="w-4 h-4" />
                              {submission.awardType || "Winner"}
                            </span>
                          )}
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              statusColors[submission.status] || "bg-gray-100 dark:bg-gray-700"
                            }`}
                          >
                            {submission.status.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                      {submission.post && (
                        <Link
                          href={`/posts/${submission.post.publication.slug}/${submission.post.slug}`}
                          className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          {submission.post.title}
                        </Link>
                      )}
                      {submission.rating && (
                        <div className="flex items-center gap-1 mt-2">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < submission.rating!
                                  ? "text-yellow-400 fill-current"
                                  : "text-gray-300 dark:text-gray-600"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Reward Card */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-4">Reward</h3>
              <div className="flex items-center gap-3 mb-4">
                {challenge.rewardType === "CASH" ? (
                  <DollarSign className="w-8 h-8" />
                ) : challenge.rewardType === "INTERVIEW" ? (
                  <Briefcase className="w-8 h-8" />
                ) : (
                  <Award className="w-8 h-8" />
                )}
                <div>
                  <p className="font-bold text-xl">
                    {challenge.rewardType === "CASH" && challenge.cashReward
                      ? `$${challenge.cashReward}`
                      : challenge.rewardType.replace("_", " ")}
                  </p>
                </div>
              </div>
              <p className="text-white/90 text-sm">{challenge.rewardDescription}</p>
            </div>

            {/* Company Info */}
            {!challenge.isAnonymous && challenge.companyName && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Posted by</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <Building className="w-6 h-6 text-gray-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{challenge.companyName}</p>
                    {challenge.companyUrl && (
                      <a
                        href={challenge.companyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Visit website
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Action Button */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              {isOwner ? (
                <Link
                  href={`/challenges/${challenge.id}/manage`}
                  className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-2"
                >
                  <Edit className="w-5 h-5" />
                  Manage Challenge
                </Link>
              ) : hasSubmitted ? (
                <div className="text-center">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="font-semibold text-green-700 dark:text-green-400">Submitted!</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Your submission is being reviewed
                  </p>
                </div>
              ) : isOpen && !deadlinePassed ? (
                <button
                  onClick={() => {
                    if (!session) {
                      router.push("/auth/signin");
                    } else {
                      setShowSubmitForm(true);
                    }
                  }}
                  className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Submit Solution
                </button>
              ) : (
                <div className="text-center text-gray-500 dark:text-gray-400">
                  <p className="font-medium">
                    {deadlinePassed ? "Deadline Passed" : "Challenge Closed"}
                  </p>
                </div>
              )}
            </div>

            {/* Quick Info */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Quick Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Status</span>
                  <span className="font-medium text-gray-900 dark:text-white">{challenge.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Min Level</span>
                  <span className="font-medium text-gray-900 dark:text-white">{challenge.minSkillLevel}</span>
                </div>
                {challenge.wordLimit && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Word Limit</span>
                    <span className="font-medium text-gray-900 dark:text-white">{challenge.wordLimit}</span>
                  </div>
                )}
                {challenge.maxSubmissions && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Max Submissions</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {challenge._count.submissions} / {challenge.maxSubmissions}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
