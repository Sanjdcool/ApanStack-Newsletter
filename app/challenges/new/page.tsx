"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Trophy,
  DollarSign,
  Briefcase,
  Award,
  Users,
  Calendar,
  Clock,
  FileText,
  Plus,
  X,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";

const categories = [
  { value: "SOFTWARE_ENGINEERING", label: "Software Engineering" },
  { value: "PRODUCT_MANAGEMENT", label: "Product Management" },
  { value: "MARKETING", label: "Marketing" },
  { value: "DESIGN", label: "Design" },
  { value: "DATA_SCIENCE", label: "Data Science" },
  { value: "SALES", label: "Sales" },
  { value: "OPERATIONS", label: "Operations" },
  { value: "FINANCE", label: "Finance" },
  { value: "CONTENT", label: "Content" },
  { value: "OTHER", label: "Other" },
];

const difficulties = [
  { value: "BEGINNER", label: "Beginner", desc: "Entry-level, 0-2 years experience" },
  { value: "INTERMEDIATE", label: "Intermediate", desc: "Mid-level, 2-5 years experience" },
  { value: "ADVANCED", label: "Advanced", desc: "Senior-level, 5+ years experience" },
  { value: "EXPERT", label: "Expert", desc: "Staff/Principal level" },
];

const rewardTypes = [
  { value: "INTERVIEW", label: "Job Interview", icon: Briefcase },
  { value: "CASH", label: "Cash Prize", icon: DollarSign },
  { value: "FREELANCE", label: "Freelance Contract", icon: Users },
  { value: "JOB_OFFER", label: "Direct Job Offer", icon: Award },
  { value: "INTERNSHIP", label: "Internship", icon: Trophy },
  { value: "CERTIFICATE", label: "Certificate", icon: FileText },
];

export default function NewChallengePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [skillInput, setSkillInput] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    problemStatement: "",
    evaluationCriteria: "",
    companyName: "",
    companyUrl: "",
    isAnonymous: false,
    category: "",
    roleType: "",
    difficulty: "INTERMEDIATE",
    skills: [] as string[],
    estimatedTime: 8,
    wordLimit: 1000,
    rewardType: "INTERVIEW",
    rewardDescription: "",
    cashReward: "",
    deadline: "",
    maxSubmissions: "",
  });

  const handleAddSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, skillInput.trim()],
      });
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((s) => s !== skill),
    });
  };

  const handleSubmit = async () => {
    if (!session) {
      router.push("/auth/signin");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          cashReward: formData.cashReward ? parseFloat(formData.cashReward) : null,
          maxSubmissions: formData.maxSubmissions ? parseInt(formData.maxSubmissions) : null,
          deadline: formData.deadline || null,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Small delay to ensure database propagation
        await new Promise(resolve => setTimeout(resolve, 500));
        router.push(`/challenges/${data.challenge.id}`);
      } else {
        const error = await res.json();
        alert(error.error || "Failed to create challenge");
      }
    } catch (error) {
      console.error("Error creating challenge:", error);
      alert("Failed to create challenge");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!session) {
    router.push("/auth/signin");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <Link
              href="/challenges"
              className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Challenges
            </Link>
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "light" ? (
                <Moon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              ) : (
                <Sun className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              )}
            </button>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Post a Challenge</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Create a real-world challenge to find top talent
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  step >= s
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                }`}
              >
                {s}
              </div>
              {s < 4 && (
                <div
                  className={`w-24 h-1 ${
                    step > s ? "bg-indigo-600" : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 p-6">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Basic Information</h2>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                  Challenge Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="e.g., Design a Scalable Notification System"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                  Brief Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full p-3 border dark:border-gray-600 rounded-lg h-24 resize-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="A brief overview of what this challenge is about..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                    Role Type *
                  </label>
                  <input
                    type="text"
                    value={formData.roleType}
                    onChange={(e) =>
                      setFormData({ ...formData, roleType: e.target.value })
                    }
                    className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="e.g., Backend Engineer, Product Manager"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {difficulties.map((diff) => (
                    <button
                      key={diff.value}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, difficulty: diff.value })
                      }
                      className={`p-3 border rounded-lg text-center transition-colors ${
                        formData.difficulty === diff.value
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600"
                          : "border-gray-200 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      }`}
                    >
                      <p className="font-medium text-sm">{diff.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Challenge Details */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Challenge Details</h2>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                  The Challenge / Problem Statement *
                </label>
                <textarea
                  value={formData.problemStatement}
                  onChange={(e) =>
                    setFormData({ ...formData, problemStatement: e.target.value })
                  }
                  className="w-full p-3 border dark:border-gray-600 rounded-lg h-40 resize-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="Describe the specific problem or task candidates need to solve..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                  Evaluation Criteria *
                </label>
                <textarea
                  value={formData.evaluationCriteria}
                  onChange={(e) =>
                    setFormData({ ...formData, evaluationCriteria: e.target.value })
                  }
                  className="w-full p-3 border dark:border-gray-600 rounded-lg h-32 resize-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="How will submissions be evaluated? What are you looking for?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                  Required Skills
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSkill())}
                    className="flex-1 p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="Add a skill and press Enter"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-full text-sm"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="hover:text-indigo-900 dark:hover:text-indigo-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                    Estimated Time (hours)
                  </label>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      value={formData.estimatedTime}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          estimatedTime: parseInt(e.target.value) || 8,
                        })
                      }
                      className="flex-1 p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      min="1"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                    Word Limit (optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      value={formData.wordLimit}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          wordLimit: parseInt(e.target.value) || 0,
                        })
                      }
                      className="flex-1 p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      min="0"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Reward */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Reward & Deadline</h2>

              <div>
                <label className="block text-sm font-medium mb-3 text-gray-900 dark:text-white">
                  Reward Type *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {rewardTypes.map((reward) => (
                    <button
                      key={reward.value}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, rewardType: reward.value })
                      }
                      className={`p-4 border rounded-lg text-center transition-colors ${
                        formData.rewardType === reward.value
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600"
                          : "border-gray-200 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      }`}
                    >
                      <reward.icon className="w-6 h-6 mx-auto mb-2" />
                      <p className="font-medium text-sm">{reward.label}</p>
                    </button>
                  ))}
                </div>
              </div>

              {formData.rewardType === "CASH" && (
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                    Cash Prize Amount ($)
                  </label>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      value={formData.cashReward}
                      onChange={(e) =>
                        setFormData({ ...formData, cashReward: e.target.value })
                      }
                      className="flex-1 p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                      placeholder="500"
                      min="0"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                  Reward Description *
                </label>
                <textarea
                  value={formData.rewardDescription}
                  onChange={(e) =>
                    setFormData({ ...formData, rewardDescription: e.target.value })
                  }
                  className="w-full p-3 border dark:border-gray-600 rounded-lg h-24 resize-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="Describe the reward in detail (e.g., 'Fast-track interview with hiring manager + $500 cash prize')"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                    Deadline (optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      value={formData.deadline}
                      onChange={(e) =>
                        setFormData({ ...formData, deadline: e.target.value })
                      }
                      className="flex-1 p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                    Max Submissions (optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      value={formData.maxSubmissions}
                      onChange={(e) =>
                        setFormData({ ...formData, maxSubmissions: e.target.value })
                      }
                      className="flex-1 p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                      placeholder="Unlimited"
                      min="1"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Company Info */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Company Information</h2>

              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={formData.isAnonymous}
                  onChange={(e) =>
                    setFormData({ ...formData, isAnonymous: e.target.checked })
                  }
                  className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500 bg-white dark:bg-gray-600"
                />
                <label htmlFor="anonymous" className="cursor-pointer">
                  <p className="font-medium text-gray-900 dark:text-white">Post Anonymously</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Company details will be hidden until you contact candidates
                  </p>
                </label>
              </div>

              {!formData.isAnonymous && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) =>
                        setFormData({ ...formData, companyName: e.target.value })
                      }
                      className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                      placeholder="Your company name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                      Company Website
                    </label>
                    <input
                      type="url"
                      value={formData.companyUrl}
                      onChange={(e) =>
                        setFormData({ ...formData, companyUrl: e.target.value })
                      }
                      className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                      placeholder="https://..."
                    />
                  </div>
                </>
              )}

              {/* Preview */}
              <div className="border-t dark:border-gray-700 pt-6 mt-6">
                <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Preview</h3>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded text-xs font-medium">
                      {formData.difficulty}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{formData.roleType}</span>
                  </div>
                  <h4 className="font-semibold text-lg mb-2 text-gray-900 dark:text-white">
                    {formData.title || "Challenge Title"}
                  </h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                    {formData.description || "Challenge description..."}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formData.estimatedTime}h
                    </span>
                    <span className="flex items-center gap-1">
                      {formData.rewardType === "CASH" ? (
                        <>
                          <DollarSign className="w-4 h-4" />
                          {formData.cashReward ? `$${formData.cashReward}` : "Cash"}
                        </>
                      ) : (
                        <>
                          <Briefcase className="w-4 h-4" />
                          {formData.rewardType.replace("_", " ")}
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t dark:border-gray-700">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-6 py-2 border dark:border-gray-600 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
              >
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={
                  (step === 1 && (!formData.title || !formData.category || !formData.roleType)) ||
                  (step === 2 && (!formData.problemStatement || !formData.evaluationCriteria)) ||
                  (step === 3 && !formData.rewardDescription)
                }
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? "Creating..." : "Post Challenge"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
