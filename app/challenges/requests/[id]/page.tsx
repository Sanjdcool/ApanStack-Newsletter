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
  TrendingUp,
  MessageSquare,
  Building,
  Calendar,
  Send,
  Check,
  X,
  Moon,
  Sun,
} from "lucide-react";

interface ChallengeRequest {
  id: string;
  title: string;
  description: string;
  roleType: string;
  skillLevel: string;
  challengeTypes: string[];
  skills: string[];
  industries: string[];
  isActive: boolean;
  completedCount: number;
  averageRating: number | null;
  successRate: number | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    image: string | null;
    jobSeekerProfile?: {
      headline: string | null;
      skills: string[];
      experienceYears: number | null;
    } | null;
  };
  responses: Response[];
}

interface Response {
  id: string;
  message: string;
  companyName: string | null;
  proposedReward: string | null;
  deadline: string | null;
  status: string;
  createdAt: string;
  responder: {
    id: string;
    name: string;
    image: string | null;
  };
  challenge: {
    id: string;
    title: string;
    rewardType: string;
    rewardDescription: string;
  } | null;
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300",
  ACCEPTED: "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300",
  DECLINED: "bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300",
  EXPIRED: "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400",
};

export default function ChallengeRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [request, setRequest] = useState<ChallengeRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [showRespondForm, setShowRespondForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [responseData, setResponseData] = useState({
    message: "",
    companyName: "",
    proposedReward: "",
    deadline: "",
  });

  useEffect(() => {
    fetchRequest();
  }, [id]);

  const fetchRequest = async (retryCount = 0) => {
    try {
      console.log("Fetching challenge request:", id, "attempt:", retryCount + 1);
      const res = await fetch(`/api/challenges/requests/${id}`);
      if (res.ok) {
        const data = await res.json();
        setRequest(data.challengeRequest);
        setIsOwner(data.isOwner);
        setError(null);
      } else if (res.status === 404 && retryCount < 3) {
        // Retry a few times in case of database propagation delay
        console.log("Request not found, retrying in 500ms...");
        await new Promise(resolve => setTimeout(resolve, 500));
        return fetchRequest(retryCount + 1);
      } else {
        const errorText = await res.text();
        console.error("Error fetching request:", res.status, errorText);
        setError(`Error ${res.status}: ${errorText}`);
      }
    } catch (error) {
      console.error("Error fetching request:", error);
      setError(error instanceof Error ? error.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      router.push("/auth/signin");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/challenges/requests/${id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: responseData.message,
          companyName: responseData.companyName || null,
          proposedReward: responseData.proposedReward || null,
          deadline: responseData.deadline || null,
        }),
      });

      if (res.ok) {
        setShowRespondForm(false);
        setResponseData({ message: "", companyName: "", proposedReward: "", deadline: "" });
        fetchRequest();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to send response");
      }
    } catch (error) {
      console.error("Error responding:", error);
      alert("Failed to send response");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResponseAction = async (responseId: string, status: string) => {
    try {
      const res = await fetch(`/api/challenges/requests/${id}/respond`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responseId, status }),
      });

      if (res.ok) {
        fetchRequest();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to update response");
      }
    } catch (error) {
      console.error("Error updating response:", error);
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

  if (!request) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-600 dark:text-gray-400 mb-4">
            Request Not Found
          </h2>
          {error && (
            <p className="text-sm text-red-500 dark:text-red-400 mb-4 max-w-md">
              {error}
            </p>
          )}
          <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
            ID: {id}
          </p>
          <Link href="/challenges" className="text-indigo-600 dark:text-indigo-400 hover:underline">
            Back to Challenges
          </Link>
        </div>
      </div>
    );
  }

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

          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {request.user.name?.charAt(0) || "U"}
            </div>
            <div>
              <h1 className="text-2xl font-bold mb-1 text-gray-900 dark:text-white">{request.user.name}</h1>
              <p className="text-gray-600 dark:text-gray-400">{request.roleType}</p>
              <div className="flex items-center gap-4 mt-2 text-sm">
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded font-medium text-gray-900 dark:text-gray-200">
                  {request.skillLevel}
                </span>
                {request.averageRating && (
                  <span className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400">
                    <Star className="w-4 h-4 fill-current" />
                    {request.averageRating.toFixed(1)}/5
                  </span>
                )}
                <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                  <TrendingUp className="w-4 h-4" />
                  {request.completedCount} completed
                </span>
                {request.successRate && (
                  <span className="text-gray-500 dark:text-gray-400">
                    {request.successRate.toFixed(0)}% success rate
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Challenge Request */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                <Trophy className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Challenge Request
              </h2>
              <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-lg p-4 border border-indigo-100 dark:border-indigo-800 mb-4">
                <p className="text-lg font-medium text-indigo-900 dark:text-indigo-200">
                  &quot;{request.title}&quot;
                </p>
              </div>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{request.description}</p>
            </div>

            {/* Challenge Types */}
            {request.challengeTypes.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Open to Challenges In</h2>
                <div className="flex flex-wrap gap-2">
                  {request.challengeTypes.map((type) => (
                    <span
                      key={type}
                      className="px-3 py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 rounded-full text-sm"
                    >
                      {type.replace("_", " ")}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Respond Form */}
            {showRespondForm && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Send a Challenge</h2>
                <form onSubmit={handleRespond} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                      Your Message *
                    </label>
                    <textarea
                      value={responseData.message}
                      onChange={(e) =>
                        setResponseData({ ...responseData, message: e.target.value })
                      }
                      className="w-full p-3 border dark:border-gray-600 rounded-lg h-32 resize-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                      placeholder="Describe the challenge you'd like to propose..."
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                        Company Name (optional)
                      </label>
                      <input
                        type="text"
                        value={responseData.companyName}
                        onChange={(e) =>
                          setResponseData({ ...responseData, companyName: e.target.value })
                        }
                        className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                        placeholder="Your company"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                        Proposed Reward
                      </label>
                      <input
                        type="text"
                        value={responseData.proposedReward}
                        onChange={(e) =>
                          setResponseData({ ...responseData, proposedReward: e.target.value })
                        }
                        className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                        placeholder="e.g., Interview + $500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                      Deadline (optional)
                    </label>
                    <input
                      type="date"
                      value={responseData.deadline}
                      onChange={(e) =>
                        setResponseData({ ...responseData, deadline: e.target.value })
                      }
                      className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {submitting ? "Sending..." : "Send Challenge"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRespondForm(false)}
                      className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Responses */}
            {request.responses.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                  <MessageSquare className="w-5 h-5 text-gray-400" />
                  Responses ({request.responses.length})
                </h2>
                <div className="space-y-4">
                  {request.responses.map((response) => (
                    <div
                      key={response.id}
                      className={`p-4 rounded-lg border ${
                        response.status === "ACCEPTED"
                          ? "bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800"
                          : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-white font-bold">
                            {response.responder.name?.charAt(0) || "C"}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{response.responder.name}</p>
                            {response.companyName && (
                              <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                <Building className="w-3 h-3" />
                                {response.companyName}
                              </p>
                            )}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            statusColors[response.status] || "bg-gray-100 dark:bg-gray-700"
                          }`}
                        >
                          {response.status}
                        </span>
                      </div>

                      <p className="text-gray-700 dark:text-gray-300 mb-3">{response.message}</p>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        {response.proposedReward && (
                          <span className="flex items-center gap-1">
                            <Trophy className="w-4 h-4" />
                            {response.proposedReward}
                          </span>
                        )}
                        {response.deadline && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(response.deadline).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* Actions for owner */}
                      {isOwner && response.status === "PENDING" && (
                        <div className="flex gap-2 mt-4 pt-4 border-t dark:border-gray-600">
                          <button
                            onClick={() => handleResponseAction(response.id, "ACCEPTED")}
                            className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
                          >
                            <Check className="w-4 h-4" />
                            Accept
                          </button>
                          <button
                            onClick={() => handleResponseAction(response.id, "DECLINED")}
                            className="flex items-center gap-1 px-4 py-2 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-300 rounded-lg text-sm font-medium hover:bg-red-200 dark:hover:bg-red-900/70"
                          >
                            <X className="w-4 h-4" />
                            Decline
                          </button>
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
            {/* Skills */}
            {request.skills.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {request.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Industries */}
            {request.industries.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Industries</h3>
                <div className="flex flex-wrap gap-2">
                  {request.industries.map((industry) => (
                    <span
                      key={industry}
                      className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-900 dark:text-gray-200"
                    >
                      {industry}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Button */}
            {!isOwner && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
                <button
                  onClick={() => {
                    if (!session) {
                      router.push("/auth/signin");
                    } else {
                      setShowRespondForm(true);
                    }
                  }}
                  className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Send Challenge
                </button>
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-3">
                  Propose a challenge for this candidate
                </p>
              </div>
            )}

            {/* Posted Date */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Posted {new Date(request.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
