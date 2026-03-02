"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Trophy,
  Target,
  Briefcase,
  Sparkles,
  Check,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";

const skillLevels = [
  { value: "ENTRY", label: "Entry Level", desc: "0-2 years experience" },
  { value: "MID", label: "Mid Level", desc: "2-5 years experience" },
  { value: "SENIOR", label: "Senior Level", desc: "5+ years experience" },
];

const challengeTypes = [
  { value: "TECHNICAL", label: "Technical", icon: "💻" },
  { value: "PRODUCT", label: "Product", icon: "📦" },
  { value: "DESIGN", label: "Design", icon: "🎨" },
  { value: "MARKETING", label: "Marketing", icon: "📣" },
  { value: "BUSINESS", label: "Business", icon: "📊" },
  { value: "DATA", label: "Data", icon: "📈" },
  { value: "CONTENT", label: "Content", icon: "✍️" },
  { value: "OTHER", label: "Other", icon: "🔧" },
];

const popularSkills = [
  "JavaScript",
  "TypeScript",
  "Python",
  "React",
  "Node.js",
  "Data Analysis",
  "SQL",
  "Product Management",
  "UX Design",
  "Growth Marketing",
  "SEO",
  "Content Writing",
  "Machine Learning",
  "AWS",
  "System Design",
];

const popularIndustries = [
  "Tech",
  "Finance",
  "Healthcare",
  "E-commerce",
  "SaaS",
  "EdTech",
  "FinTech",
  "Media",
  "Gaming",
  "AI/ML",
];

export default function NewChallengeRequestPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    roleType: "",
    skillLevel: "MID",
    challengeTypes: [] as string[],
    skills: [] as string[],
    industries: [] as string[],
    customSkill: "",
    customIndustry: "",
  });

  const toggleArrayItem = (array: string[], item: string) => {
    return array.includes(item)
      ? array.filter((i) => i !== item)
      : [...array, item];
  };

  const handleSubmit = async () => {
    if (!session) {
      router.push("/auth/signin");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/challenges/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          roleType: formData.roleType,
          skillLevel: formData.skillLevel,
          challengeTypes: formData.challengeTypes,
          skills: formData.skills,
          industries: formData.industries,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Small delay to ensure database propagation
        await new Promise(resolve => setTimeout(resolve, 500));
        router.push(`/challenges/requests/${data.challengeRequest.id}`);
      } else {
        const error = await res.json();
        alert(error.error || "Failed to create request");
      }
    } catch (error) {
      console.error("Error creating request:", error);
      alert("Failed to create request");
    } finally {
      setSubmitting(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) {
    router.push("/auth/signin");
    return null;
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.title.trim().length >= 10 && formData.roleType.trim().length > 0;
      case 2:
        return formData.description.trim().length >= 50;
      case 3:
        return formData.challengeTypes.length > 0 && formData.skills.length > 0;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/challenges"
            className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Back</span>
          </Link>

          <h1 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Challenge Me Request
          </h1>

          <div className="flex items-center gap-3">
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
            <span className="text-sm text-gray-500 dark:text-gray-400">Step {step} of 4</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-gray-100 dark:bg-gray-700">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Tell Us About Your Challenge Request</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Create a compelling headline that will attract companies to challenge you
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700 space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                  Challenge Me Headline *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder='e.g., "Challenge me to build your MVP in 48 hours"'
                />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {formData.title.length}/100 characters (minimum 10)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">
                  Role/Title You&apos;re Seeking *
                </label>
                <input
                  type="text"
                  value={formData.roleType}
                  onChange={(e) => setFormData({ ...formData, roleType: e.target.value })}
                  className="w-full p-3 border dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="e.g., Senior Frontend Engineer, Product Manager"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-3 text-gray-900 dark:text-white">Experience Level *</label>
                <div className="grid gap-3">
                  {skillLevels.map((level) => (
                    <button
                      key={level.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, skillLevel: level.value })}
                      className={`p-4 border rounded-lg text-left transition-all ${
                        formData.skillLevel === level.value
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 ring-2 ring-indigo-600"
                          : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-700"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{level.label}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{level.desc}</p>
                        </div>
                        {formData.skillLevel === level.value && (
                          <Check className="w-5 h-5 text-indigo-600" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Description */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Describe What You&apos;re Looking For</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Help companies understand what kind of challenges excite you
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-white">Your Pitch *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-4 border dark:border-gray-600 rounded-lg h-64 resize-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                placeholder={`Tell companies about yourself and what you're looking for:

• What's your background and expertise?
• What kind of challenges interest you most?
• What problems do you love solving?
• What makes you stand out?
• What are you hoping to achieve?`}
              />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {formData.description.length}/2000 characters (minimum 50)
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Challenge Types & Skills */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">What Challenges Interest You?</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Select challenge types and highlight your skills
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700 space-y-6">
              <div>
                <label className="block text-sm font-medium mb-3 text-gray-900 dark:text-white">
                  Challenge Types You&apos;re Open To *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {challengeTypes.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          challengeTypes: toggleArrayItem(formData.challengeTypes, type.value),
                        })
                      }
                      className={`p-3 border rounded-lg text-center transition-all ${
                        formData.challengeTypes.includes(type.value)
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30"
                          : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-700"
                      }`}
                    >
                      <span className="text-2xl block mb-1">{type.icon}</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-3 text-gray-900 dark:text-white">Your Skills *</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {popularSkills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          skills: toggleArrayItem(formData.skills, skill),
                        })
                      }
                      className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                        formData.skills.includes(skill)
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-500"
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.customSkill}
                    onChange={(e) => setFormData({ ...formData, customSkill: e.target.value })}
                    className="flex-1 p-2 border dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="Add a custom skill..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && formData.customSkill.trim()) {
                        e.preventDefault();
                        setFormData({
                          ...formData,
                          skills: [...formData.skills, formData.customSkill.trim()],
                          customSkill: "",
                        });
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (formData.customSkill.trim()) {
                        setFormData({
                          ...formData,
                          skills: [...formData.skills, formData.customSkill.trim()],
                          customSkill: "",
                        });
                      }
                    }}
                    className="px-4 py-2 bg-gray-100 dark:bg-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-500"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-3 text-gray-900 dark:text-white">
                  Industries You&apos;re Interested In
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {popularIndustries.map((industry) => (
                    <button
                      key={industry}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          industries: toggleArrayItem(formData.industries, industry),
                        })
                      }
                      className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                        formData.industries.includes(industry)
                          ? "bg-purple-600 text-white"
                          : "bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-500"
                      }`}
                    >
                      {industry}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.customIndustry}
                    onChange={(e) =>
                      setFormData({ ...formData, customIndustry: e.target.value })
                    }
                    className="flex-1 p-2 border dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="Add a custom industry..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && formData.customIndustry.trim()) {
                        e.preventDefault();
                        setFormData({
                          ...formData,
                          industries: [...formData.industries, formData.customIndustry.trim()],
                          customIndustry: "",
                        });
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (formData.customIndustry.trim()) {
                        setFormData({
                          ...formData,
                          industries: [...formData.industries, formData.customIndustry.trim()],
                          customIndustry: "",
                        });
                      }
                    }}
                    className="px-4 py-2 bg-gray-100 dark:bg-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-500"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Review Your Request</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Make sure everything looks good before publishing
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 overflow-hidden">
              {/* Preview Header */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-6 text-white">
                <h3 className="text-xl font-bold mb-1">{formData.title}</h3>
                <p className="opacity-90">{formData.roleType}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-white/20 rounded-full text-sm">
                  {skillLevels.find((l) => l.value === formData.skillLevel)?.label}
                </span>
              </div>

              <div className="p-6 space-y-6">
                {/* Description */}
                <div>
                  <h4 className="font-semibold text-gray-500 dark:text-gray-400 text-sm uppercase mb-2">
                    About
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{formData.description}</p>
                </div>

                {/* Challenge Types */}
                <div>
                  <h4 className="font-semibold text-gray-500 dark:text-gray-400 text-sm uppercase mb-2">
                    Open to Challenges In
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {formData.challengeTypes.map((type) => (
                      <span
                        key={type}
                        className="px-3 py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 rounded-full text-sm"
                      >
                        {challengeTypes.find((t) => t.value === type)?.icon}{" "}
                        {challengeTypes.find((t) => t.value === type)?.label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <h4 className="font-semibold text-gray-500 dark:text-gray-400 text-sm uppercase mb-2">
                    Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Industries */}
                {formData.industries.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-500 dark:text-gray-400 text-sm uppercase mb-2">
                      Industries
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {formData.industries.map((industry) => (
                        <span
                          key={industry}
                          className="px-3 py-1 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-full text-sm"
                        >
                          {industry}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-2 px-6 py-3 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Publish Request
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
