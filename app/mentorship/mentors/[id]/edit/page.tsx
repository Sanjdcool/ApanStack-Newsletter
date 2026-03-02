"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Save,
  Loader2,
  X,
  Plus,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const EXPERTISE_OPTIONS = [
  "Software Engineering",
  "Product Management",
  "UX/UI Design",
  "Data Science",
  "Machine Learning",
  "DevOps",
  "Cloud Architecture",
  "Frontend Development",
  "Backend Development",
  "Mobile Development",
  "Startup Founding",
  "Leadership",
  "Career Growth",
  "Interview Prep",
  "Marketing",
  "Sales",
  "Finance",
  "Entrepreneurship",
  "Content Writing",
  "Public Speaking",
];

const INDUSTRY_OPTIONS = [
  "Technology",
  "Finance",
  "Healthcare",
  "E-commerce",
  "SaaS",
  "AI/ML",
  "Fintech",
  "Education",
  "Media",
  "Gaming",
  "Consulting",
  "Startup",
  "Enterprise",
  "Non-profit",
];

const SESSION_DURATIONS = [
  { value: 30, label: "30 min" },
  { value: 45, label: "45 min" },
  { value: 60, label: "60 min" },
  { value: 90, label: "90 min" },
];

const CURRENCY_OPTIONS = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
  { code: "BRL", symbol: "R$", name: "Brazilian Real" },
  { code: "MXN", symbol: "$", name: "Mexican Peso" },
  { code: "CHF", symbol: "CHF", name: "Swiss Franc" },
  { code: "SEK", symbol: "kr", name: "Swedish Krona" },
  { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar" },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface MentorProfile {
  id: string;
  userId: string;
  headline: string | null;
  bio: string | null;
  expertise: string[];
  industries: string[];
  yearsExperience: number;
  hourlyRate: number;
  currency: string;
  sessionDurations: number[];
  isAvailable: boolean;
  acceptingMentees: boolean;
  timezone: string | null;
  availabilitySlots: Record<string, { start: string; end: string }> | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  twitterUrl: string | null;
  calendlyUrl: string | null;
  currentRole: string | null;
  currentCompany: string | null;
}

export default function EditMentorProfilePage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const router = useRouter();
  const mentorId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    headline: "",
    bio: "",
    expertise: [] as string[],
    industries: [] as string[],
    yearsExperience: 1,
    hourlyRate: 50,
    currency: "USD",
    sessionDurations: [60] as number[],
    isAvailable: true,
    acceptingMentees: true,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    availability: {} as Record<string, { start: string; end: string }>,
    linkedinUrl: "",
    portfolioUrl: "",
    twitterUrl: "",
    calendlyUrl: "",
    currentRole: "",
    currentCompany: "",
  });

  useEffect(() => {
    if (status === "authenticated") {
      fetchMentorProfile();
    }
  }, [status, mentorId]);

  const fetchMentorProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/mentorship/mentors/${mentorId}`);
      if (!res.ok) {
        if (res.status === 404) {
          router.push("/mentorship");
          return;
        }
        throw new Error("Failed to fetch profile");
      }
      const data = await res.json();
      const mentor: MentorProfile = data.mentor;

      // Check if user owns this profile
      if (mentor.userId !== session?.user?.id) {
        router.push(`/mentorship/mentors/${mentorId}`);
        return;
      }

      setFormData({
        headline: mentor.headline || "",
        bio: mentor.bio || "",
        expertise: mentor.expertise || [],
        industries: mentor.industries || [],
        yearsExperience: mentor.yearsExperience || 1,
        hourlyRate: mentor.hourlyRate || 50,
        currency: mentor.currency || "USD",
        sessionDurations: mentor.sessionDurations || [60],
        isAvailable: mentor.isAvailable ?? true,
        acceptingMentees: mentor.acceptingMentees ?? true,
        timezone: mentor.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
        availability: (mentor.availabilitySlots as Record<string, { start: string; end: string }>) || {},
        linkedinUrl: mentor.linkedinUrl || "",
        portfolioUrl: mentor.portfolioUrl || "",
        twitterUrl: mentor.twitterUrl || "",
        calendlyUrl: mentor.calendlyUrl || "",
        currentRole: mentor.currentRole || "",
        currentCompany: mentor.currentCompany || "",
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
      setError("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleExpertiseToggle = (expertise: string) => {
    setFormData((prev) => ({
      ...prev,
      expertise: prev.expertise.includes(expertise)
        ? prev.expertise.filter((e) => e !== expertise)
        : [...prev.expertise, expertise],
    }));
  };

  const handleIndustryToggle = (industry: string) => {
    setFormData((prev) => ({
      ...prev,
      industries: prev.industries.includes(industry)
        ? prev.industries.filter((i) => i !== industry)
        : [...prev.industries, industry],
    }));
  };

  const handleDurationToggle = (duration: number) => {
    setFormData((prev) => ({
      ...prev,
      sessionDurations: prev.sessionDurations.includes(duration)
        ? prev.sessionDurations.filter((d) => d !== duration)
        : [...prev.sessionDurations, duration].sort((a, b) => a - b),
    }));
  };

  const handleDayToggle = (day: string) => {
    setFormData((prev) => {
      const newAvailability = { ...prev.availability };
      if (newAvailability[day]) {
        delete newAvailability[day];
      } else {
        newAvailability[day] = { start: "09:00", end: "17:00" };
      }
      return { ...prev, availability: newAvailability };
    });
  };

  const handleDayTimeChange = (day: string, field: "start" | "end", value: string) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        [day]: {
          ...prev.availability[day],
          [field]: value,
        },
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Validation
    if (!formData.headline.trim()) {
      setError("Headline is required");
      return;
    }
    if (!formData.bio.trim() || formData.bio.length < 50) {
      setError("Bio must be at least 50 characters");
      return;
    }
    if (formData.expertise.length === 0) {
      setError("Please select at least one area of expertise");
      return;
    }
    if (formData.sessionDurations.length === 0) {
      setError("Please select at least one session duration");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(`/api/mentorship/mentors/${mentorId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: formData.headline,
          bio: formData.bio,
          expertise: formData.expertise,
          industries: formData.industries,
          yearsExperience: formData.yearsExperience,
          hourlyRate: formData.hourlyRate,
          currency: formData.currency,
          sessionDurations: formData.sessionDurations,
          isAvailable: formData.isAvailable,
          acceptingMentees: formData.acceptingMentees,
          timezone: formData.timezone,
          availabilitySlots: formData.availability,
          linkedinUrl: formData.linkedinUrl || null,
          portfolioUrl: formData.portfolioUrl || null,
          twitterUrl: formData.twitterUrl || null,
          calendlyUrl: formData.calendlyUrl || null,
          currentRole: formData.currentRole || null,
          currentCompany: formData.currentCompany || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to update profile");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/mentorship/mentors/${mentorId}`);
      }, 1500);
    } catch (err) {
      console.error("Error updating profile:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const getCurrencySymbol = (code: string) => {
    const currency = CURRENCY_OPTIONS.find((c) => c.code === code);
    return currency?.symbol || "$";
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/auth/signin");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              href={`/mentorship/mentors/${mentorId}`}
              className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Profile
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Edit Mentor Profile
          </h1>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            <p className="text-green-700 dark:text-green-300">
              Profile updated successfully! Redirecting...
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            <p className="text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Info */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Basic Information
            </h2>

            <div className="space-y-4">
              <div>
                <Label htmlFor="headline">Professional Headline *</Label>
                <Input
                  id="headline"
                  value={formData.headline}
                  onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                  placeholder="e.g., Senior Software Engineer at Google"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="currentRole">Current Role</Label>
                  <Input
                    id="currentRole"
                    value={formData.currentRole}
                    onChange={(e) => setFormData({ ...formData, currentRole: e.target.value })}
                    placeholder="e.g., Senior Engineer"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="currentCompany">Company</Label>
                  <Input
                    id="currentCompany"
                    value={formData.currentCompany}
                    onChange={(e) => setFormData({ ...formData, currentCompany: e.target.value })}
                    placeholder="e.g., Google"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="bio">Bio *</Label>
                <textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell mentees about yourself, your experience, and what you can help with..."
                  rows={5}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {formData.bio.length}/500 characters (min 50)
                </p>
              </div>

              <div>
                <Label htmlFor="yearsExperience">Years of Experience *</Label>
                <Input
                  id="yearsExperience"
                  type="number"
                  min={0}
                  max={50}
                  value={formData.yearsExperience}
                  onChange={(e) =>
                    setFormData({ ...formData, yearsExperience: parseInt(e.target.value) || 0 })
                  }
                  className="mt-1 w-32"
                />
              </div>
            </div>
          </div>

          {/* Expertise & Industries */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Expertise & Industries
            </h2>

            <div className="space-y-6">
              <div>
                <Label>Areas of Expertise *</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Select all that apply
                </p>
                <div className="flex flex-wrap gap-2">
                  {EXPERTISE_OPTIONS.map((expertise) => (
                    <button
                      key={expertise}
                      type="button"
                      onClick={() => handleExpertiseToggle(expertise)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        formData.expertise.includes(expertise)
                          ? "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-700"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-transparent hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                    >
                      {expertise}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Industries</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Select industries you have experience in
                </p>
                <div className="flex flex-wrap gap-2">
                  {INDUSTRY_OPTIONS.map((industry) => (
                    <button
                      key={industry}
                      type="button"
                      onClick={() => handleIndustryToggle(industry)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        formData.industries.includes(industry)
                          ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-transparent hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                    >
                      {industry}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Sessions */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Pricing & Sessions
            </h2>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <select
                    id="currency"
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {CURRENCY_OPTIONS.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} ({currency.symbol})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="hourlyRate">Hourly Rate *</Label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                      {getCurrencySymbol(formData.currency)}
                    </span>
                    <Input
                      id="hourlyRate"
                      type="number"
                      min={0}
                      value={formData.hourlyRate}
                      onChange={(e) =>
                        setFormData({ ...formData, hourlyRate: parseInt(e.target.value) || 0 })
                      }
                      className="pl-8"
                    />
                  </div>
                </div>
                <div>
                  <Label>Price Preview</Label>
                  <div className="mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
                    {formData.sessionDurations.map((duration) => (
                      <div key={duration} className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">{duration} min:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {getCurrencySymbol(formData.currency)}
                          {Math.round((formData.hourlyRate / 60) * duration)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <Label>Session Durations *</Label>
                <div className="flex flex-wrap gap-3 mt-2">
                  {SESSION_DURATIONS.map((duration) => (
                    <button
                      key={duration.value}
                      type="button"
                      onClick={() => handleDurationToggle(duration.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        formData.sessionDurations.includes(duration.value)
                          ? "bg-purple-600 text-white"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      {duration.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Availability */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Availability
            </h2>

            <div className="space-y-6">
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isAvailable}
                    onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-gray-700 dark:text-gray-300">Available for sessions</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.acceptingMentees}
                    onChange={(e) =>
                      setFormData({ ...formData, acceptingMentees: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-gray-700 dark:text-gray-300">Accepting new mentees</span>
                </label>
              </div>

              <div>
                <Label>Weekly Availability</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Select the days and times you&apos;re available
                </p>
                <div className="space-y-2">
                  {DAYS.map((day) => (
                    <div
                      key={day}
                      className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800"
                    >
                      <label className="flex items-center gap-2 w-32 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!formData.availability[day]}
                          onChange={() => handleDayToggle(day)}
                          className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        />
                        <span className="text-gray-700 dark:text-gray-300">{day}</span>
                      </label>
                      {formData.availability[day] && (
                        <div className="flex items-center gap-2">
                          <Input
                            type="time"
                            value={formData.availability[day].start}
                            onChange={(e) => handleDayTimeChange(day, "start", e.target.value)}
                            className="w-32"
                          />
                          <span className="text-gray-500">to</span>
                          <Input
                            type="time"
                            value={formData.availability[day].end}
                            onChange={(e) => handleDayTimeChange(day, "end", e.target.value)}
                            className="w-32"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="timezone">Timezone</Label>
                <Input
                  id="timezone"
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  placeholder="e.g., America/New_York"
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Social Links
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="linkedinUrl">LinkedIn Profile</Label>
                <Input
                  id="linkedinUrl"
                  type="url"
                  value={formData.linkedinUrl}
                  onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/yourprofile"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="twitterUrl">Twitter Handle</Label>
                <Input
                  id="twitterUrl"
                  value={formData.twitterUrl}
                  onChange={(e) => setFormData({ ...formData, twitterUrl: e.target.value })}
                  placeholder="@yourhandle"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="portfolioUrl">Personal Website</Label>
                <Input
                  id="portfolioUrl"
                  type="url"
                  value={formData.portfolioUrl}
                  onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                  placeholder="https://yourwebsite.com"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="calendlyUrl">Calendly URL</Label>
                <Input
                  id="calendlyUrl"
                  type="url"
                  value={formData.calendlyUrl}
                  onChange={(e) => setFormData({ ...formData, calendlyUrl: e.target.value })}
                  placeholder="https://calendly.com/yourprofile"
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-4">
            <Link href={`/mentorship/mentors/${mentorId}`}>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
