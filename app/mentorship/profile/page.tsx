"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Target,
  BookOpen,
  Lightbulb,
  Briefcase,
  DollarSign,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Plus,
  X,
  Sparkles,
  User,
  Linkedin,
  Twitter,
  Globe,
  Instagram,
  Github,
} from "lucide-react";

const CAREER_STAGES = [
  { value: "STUDENT", label: "Student", description: "Currently studying" },
  { value: "EARLY_CAREER", label: "Early Career", description: "0-3 years experience" },
  { value: "MID_CAREER", label: "Mid Career", description: "3-8 years experience" },
  { value: "SENIOR", label: "Senior", description: "8+ years experience" },
  { value: "CAREER_CHANGE", label: "Career Changer", description: "Transitioning fields" },
  { value: "EXECUTIVE", label: "Executive", description: "Leadership role" },
];

const SKILL_SUGGESTIONS = [
  "Product Management",
  "Software Engineering",
  "Data Science",
  "UX Design",
  "Marketing",
  "Sales",
  "Leadership",
  "Public Speaking",
  "Career Planning",
  "Interview Prep",
  "Resume Writing",
  "Networking",
  "Machine Learning",
  "Frontend Development",
  "Backend Development",
  "System Design",
];

const INDUSTRY_SUGGESTIONS = [
  "Technology",
  "Finance",
  "Healthcare",
  "E-commerce",
  "Education",
  "Media",
  "Consulting",
  "Startups",
  "Enterprise",
  "Non-profit",
];

export default function MenteeProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);

  // Form state
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [newGoal, setNewGoal] = useState("");
  const [skillsToLearn, setSkillsToLearn] = useState<string[]>([]);
  const [currentSkills, setCurrentSkills] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [careerStage, setCareerStage] = useState("");
  const [budgetMin, setBudgetMin] = useState<number | null>(null);
  const [budgetMax, setBudgetMax] = useState<number | null>(null);
  const [preferredSessionDuration, setPreferredSessionDuration] = useState<number | null>(null);
  const [preferredSessionType, setPreferredSessionType] = useState("");
  const [timezone, setTimezone] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [twitterHandle, setTwitterHandle] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.push("/auth/signin?callbackUrl=/mentorship/profile");
      return;
    }
    fetchProfile();
  }, [status]);

  const fetchProfile = async () => {
    try {
      // Fetch both the mentee profile and main user profile in parallel
      const [menteeRes, userRes] = await Promise.all([
        fetch("/api/mentorship/mentee"),
        fetch("/api/settings"), // Main profile endpoint
      ]);

      // Get main user profile data
      if (userRes.ok) {
        const userData = await userRes.json();
        // Pre-populate bio from main profile if not set
        if (userData.user?.bio && !bio) {
          setBio(userData.user.bio);
        }
        // Pre-populate timezone from main profile
        if (userData.user?.timezone && !timezone) {
          setTimezone(userData.user.timezone);
        }
      }

      // Get mentee profile data (overrides main profile if exists)
      if (menteeRes.ok) {
        const data = await menteeRes.json();
        if (data.menteeProfile) {
          setHasExistingProfile(true);
          const profile = data.menteeProfile;
          setHeadline(profile.headline || "");
          setBio(profile.bio || "");
          setGoals(profile.goals || []);
          setSkillsToLearn(profile.skillsToLearn || []);
          setCurrentSkills(profile.currentSkills || []);
          setIndustries(profile.industries || []);
          setCareerStage(profile.careerStage || "");
          setBudgetMin(profile.budgetMin);
          setBudgetMax(profile.budgetMax);
          setPreferredSessionDuration(profile.preferredDuration); // Note: schema uses preferredDuration
          setPreferredSessionType(profile.preferredSessionType || "");
          setTimezone(profile.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
          setLinkedinUrl(profile.linkedinUrl || "");
          setPortfolioUrl(profile.portfolioUrl || "");
          setTwitterHandle(profile.twitterHandle || "");
          setInstagramUrl(profile.instagramUrl || "");
          setGithubUrl(profile.githubUrl || "");
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/mentorship/mentee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline,
          bio,
          goals,
          skillsToLearn,
          currentSkills,
          industries,
          careerStage: careerStage || "EARLY_CAREER",
          budgetMin,
          budgetMax,
          preferredDuration: preferredSessionDuration,
          preferredSessionType: preferredSessionType || "ONE_ON_ONE",
          timezone: timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
          linkedinUrl,
          portfolioUrl,
          twitterHandle,
          instagramUrl,
          githubUrl,
        }),
      });

      if (res.ok) {
        router.push("/mentorship?profile=created");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to save profile");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const addGoal = () => {
    if (newGoal.trim() && !goals.includes(newGoal.trim())) {
      setGoals([...goals, newGoal.trim()]);
      setNewGoal("");
    }
  };

  const removeGoal = (goal: string) => {
    setGoals(goals.filter((g) => g !== goal));
  };

  const toggleSkill = (skill: string, list: "learn" | "current") => {
    if (list === "learn") {
      if (skillsToLearn.includes(skill)) {
        setSkillsToLearn(skillsToLearn.filter((s) => s !== skill));
      } else {
        setSkillsToLearn([...skillsToLearn, skill]);
      }
    } else {
      if (currentSkills.includes(skill)) {
        setCurrentSkills(currentSkills.filter((s) => s !== skill));
      } else {
        setCurrentSkills([...currentSkills, skill]);
      }
    }
  };

  const toggleIndustry = (industry: string) => {
    if (industries.includes(industry)) {
      setIndustries(industries.filter((i) => i !== industry));
    } else {
      setIndustries([...industries, industry]);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
      </div>
    );
  }

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-sm font-medium mb-4">
            <Sparkles className="h-4 w-4" />
            {hasExistingProfile ? "Update Your Profile" : "Create Your Profile"}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Tell Us About Your Goals
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Help us find the perfect mentors for your journey
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Step {step} of {totalSteps}
            </span>
            <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
              {Math.round(progress)}% complete
            </span>
          </div>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-8">
          {/* Step 1: Goals & Aspirations */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/50">
                  <Target className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Your Goals & Aspirations
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    What do you want to achieve with mentorship?
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="headline">Professional Headline</Label>
                <Input
                  id="headline"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g., Aspiring Product Manager | Software Engineer"
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label>Your Goals</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                  Add specific goals you want to achieve
                </p>
                <div className="flex gap-2 mb-3">
                  <Input
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    placeholder="e.g., Transition to product management"
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addGoal())}
                  />
                  <Button onClick={addGoal} variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {goals.map((goal) => (
                    <span
                      key={goal}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-sm"
                    >
                      {goal}
                      <button
                        onClick={() => removeGoal(goal)}
                        className="hover:text-purple-900 dark:hover:text-purple-100"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <Label>Career Stage</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                  {CAREER_STAGES.map((stage) => (
                    <button
                      key={stage.value}
                      onClick={() => setCareerStage(stage.value)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${careerStage === stage.value
                          ? "border-purple-600 bg-purple-50 dark:bg-purple-900/30 dark:border-purple-500"
                          : "border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-700"
                        }`}
                    >
                      <div className="font-medium text-gray-900 dark:text-white">
                        {stage.label}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {stage.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Skills */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-indigo-100 dark:bg-indigo-900/50">
                  <Lightbulb className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Skills & Expertise
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    What do you want to learn and what do you already know?
                  </p>
                </div>
              </div>

              <div>
                <Label>Skills You Want to Learn</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Select the skills you&apos;re looking to develop
                </p>
                <div className="flex flex-wrap gap-2">
                  {SKILL_SUGGESTIONS.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill, "learn")}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${skillsToLearn.includes(skill)
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                    >
                      {skillsToLearn.includes(skill) && (
                        <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5" />
                      )}
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Your Current Skills</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  What are you already good at?
                </p>
                <div className="flex flex-wrap gap-2">
                  {SKILL_SUGGESTIONS.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill, "current")}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${currentSkills.includes(skill)
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                    >
                      {currentSkills.includes(skill) && (
                        <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5" />
                      )}
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Industries of Interest</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {INDUSTRY_SUGGESTIONS.map((industry) => (
                    <button
                      key={industry}
                      onClick={() => toggleIndustry(industry)}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${industries.includes(industry)
                          ? "bg-purple-600 text-white"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                    >
                      {industries.includes(industry) && (
                        <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5" />
                      )}
                      {industry}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Preferences */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/50">
                  <Clock className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Session Preferences
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    How would you like to meet with mentors?
                  </p>
                </div>
              </div>

              <div>
                <Label>Budget Range (per hour)</Label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <Input
                      type="number"
                      placeholder="Min ($)"
                      value={budgetMin || ""}
                      onChange={(e) => setBudgetMin(e.target.value ? Number(e.target.value) : null)}
                    />
                  </div>
                  <div>
                    <Input
                      type="number"
                      placeholder="Max ($)"
                      value={budgetMax || ""}
                      onChange={(e) => setBudgetMax(e.target.value ? Number(e.target.value) : null)}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5">
                  Leave blank if you&apos;re flexible on budget
                </p>
              </div>

              <div>
                <Label>Preferred Session Duration</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {[30, 45, 60].map((duration) => (
                    <button
                      key={duration}
                      onClick={() => setPreferredSessionDuration(duration)}
                      className={`py-3 rounded-xl font-medium transition-colors ${preferredSessionDuration === duration
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                    >
                      {duration} min
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Session Type Preference</Label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {[
                    { value: "ONE_ON_ONE", label: "1-on-1" },
                    { value: "GROUP", label: "Group" },
                    { value: "ANY", label: "Any" },
                  ].map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setPreferredSessionType(type.value)}
                      className={`py-3 rounded-xl font-medium transition-colors ${preferredSessionType === type.value
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="timezone">Your Timezone</Label>
                <select
                  id="timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="mt-1.5 w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                >
                  <option value="">Select timezone</option>
                  <option value="America/New_York">Eastern Time (ET)</option>
                  <option value="America/Chicago">Central Time (CT)</option>
                  <option value="America/Denver">Mountain Time (MT)</option>
                  <option value="America/Los_Angeles">Pacific Time (PT)</option>
                  <option value="Europe/London">London (GMT)</option>
                  <option value="Europe/Paris">Central European (CET)</option>
                  <option value="Asia/Tokyo">Japan (JST)</option>
                  <option value="Asia/Kolkata">India (IST)</option>
                  <option value="Australia/Sydney">Australia Eastern (AEST)</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 4: Bio & Links */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/50">
                  <User className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    About You
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Help mentors understand your background
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="bio">Bio</Label>
                <textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell mentors about yourself, your background, and what you're looking for..."
                  rows={5}
                  className="mt-1.5 w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                />
              </div>

              <div>
                <Label htmlFor="linkedin">LinkedIn URL (optional)</Label>
                <Input
                  id="linkedin"
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/yourprofile"
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="portfolio">Portfolio/Website URL (optional)</Label>
                <div className="relative mt-1.5">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="portfolio"
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://yourwebsite.com"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="twitter">Twitter/X (optional)</Label>
                <div className="relative mt-1.5">
                  <Twitter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="twitter"
                    type="url"
                    value={twitterHandle}
                    onChange={(e) => setTwitterHandle(e.target.value)}
                    placeholder="https://twitter.com/yourhandle"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="instagram">Instagram (optional)</Label>
                <div className="relative mt-1.5">
                  <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="instagram"
                    type="url"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    placeholder="https://instagram.com/yourprofile"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="github">Github (optional)</Label>
                <div className="relative mt-1.5">
                  <Github className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="github"
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/yourprofile"
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="mt-8 p-4 bg-purple-50 dark:bg-purple-900/30 rounded-xl">
                <h3 className="font-medium text-gray-900 dark:text-white mb-3">
                  Profile Summary
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>{goals.length} goals defined</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>{skillsToLearn.length} skills to learn</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>{industries.length} industries of interest</span>
                  </div>
                  {careerStage && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span>
                        Career stage:{" "}
                        {CAREER_STAGES.find((s) => s.value === careerStage)?.label}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
            {step > 1 ? (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
            ) : (
              <Link href="/mentorship">
                <Button variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </Link>
            )}

            {step < totalSteps ? (
              <Button
                onClick={() => setStep(step + 1)}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
              >
                Next Step
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSave}
                disabled={saving}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
              >
                {saving ? (
                  "Saving..."
                ) : (
                  <>
                    {hasExistingProfile ? "Update Profile" : "Create Profile"}
                    <CheckCircle2 className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
