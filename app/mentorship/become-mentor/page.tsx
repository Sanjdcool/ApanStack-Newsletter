"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Star,
  Users,
  Video,
  DollarSign,
  Clock,
  Target,
  Briefcase,
  Award,
  Globe,
  Linkedin,
  Twitter,
  X,
  Plus,
  Sparkles,
  Instagram,
  Github,
  Upload,
  Trash2,
  Languages,
} from "lucide-react";

const STEPS = [
  { id: 1, title: "Professional Info", description: "Your expertise and background" },
  { id: 2, title: "Mentorship Details", description: "Session preferences and rates" },
  { id: 3, title: "Availability", description: "When you're available to mentor" },
  { id: 4, title: "Profile", description: "Bio and social links" },
];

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
  { value: 30, label: "30 minutes", description: "Quick consultations" },
  { value: 45, label: "45 minutes", description: "Focused discussions" },
  { value: 60, label: "60 minutes", description: "In-depth sessions" },
  { value: 90, label: "90 minutes", description: "Comprehensive mentoring" },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const LANGUAGE_OPTIONS = [
  "English",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Chinese (Mandarin)",
  "Japanese",
  "Korean",
  "Arabic",
  "Portuguese",
  "Russian",
  "Italian",
  "Dutch",
  "Swedish",
  "Other",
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

const getCurrencySymbol = (code: string) => {
  const currency = CURRENCY_OPTIONS.find((c) => c.code === code);
  return currency?.symbol || "$";
};

export default function BecomeMentorPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    // Step 1 - Professional Info
    headline: "",
    expertise: [] as string[],
    industries: [] as string[],
    yearsOfExperience: 1,
    company: "",
    jobTitle: "",
    profileImage: null as File | null,
    profileImagePreview: "",
    spokenLanguages: [] as string[],

    // Step 2 - Mentorship Details
    sessionTypes: ["VIDEO_CALL"] as string[],
    sessionDurations: [60] as number[],
    hourlyRate: 50,
    currency: "USD",

    // Step 3 - Availability
    availability: {} as Record<string, { start: string; end: string }>,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,

    // Step 4 - Profile & Social Links
    bio: "",
    introVideoUrl: "",
    linkedinUrl: "",
    twitterHandle: "",
    instagramUrl: "",
    githubUrl: "",
    websiteUrl: "",
    featuredContent: [] as Array<{ title: string; url: string }>,
    isDiscoverable: true,
    openToInquiries: true,
  });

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

  const handleLanguageToggle = (language: string) => {
    setFormData((prev) => ({
      ...prev,
      spokenLanguages: prev.spokenLanguages.includes(language)
        ? prev.spokenLanguages.filter((l) => l !== language)
        : [...prev.spokenLanguages, language],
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, profileImage: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, profileImagePreview: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddFeaturedContent = () => {
    setFormData((prev) => ({
      ...prev,
      featuredContent: [...prev.featuredContent, { title: "", url: "" }],
    }));
  };

  const handleRemoveFeaturedContent = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      featuredContent: prev.featuredContent.filter((_, i) => i !== index),
    }));
  };

  const handleFeaturedContentChange = (
    index: number,
    field: "title" | "url",
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      featuredContent: prev.featuredContent.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const validateStep = () => {
    setError("");

    if (step === 1) {
      if (!formData.headline.trim()) {
        setError("Please add a professional headline");
        return false;
      }
      if (formData.expertise.length === 0) {
        setError("Please select at least one area of expertise");
        return false;
      }
      if (formData.yearsOfExperience < 1) {
        setError("Please enter your years of experience");
        return false;
      }
    }

    if (step === 2) {
      if (formData.sessionDurations.length === 0) {
        setError("Please select at least one session duration");
        return false;
      }
      if (formData.hourlyRate < 0) {
        setError("Please enter a valid hourly rate");
        return false;
      }
    }

    if (step === 3) {
      if (Object.keys(formData.availability).length === 0) {
        setError("Please select at least one day of availability");
        return false;
      }
    }

    if (step === 4) {
      if (!formData.bio.trim() || formData.bio.length < 50) {
        setError("Please write a bio (at least 50 characters)");
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((prev) => Math.min(prev + 1, STEPS.length));
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/mentorship/mentors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: formData.headline,
          bio: formData.bio,
          profileImage: formData.profileImagePreview || undefined,
          spokenLanguages: formData.spokenLanguages,
          introVideoUrl: formData.introVideoUrl || undefined,
          expertise: formData.expertise,
          industries: formData.industries,
          yearsExperience: formData.yearsOfExperience,
          currentCompany: formData.company || undefined,
          currentRole: formData.jobTitle || undefined,
          sessionTypes: formData.sessionTypes,
          sessionDurations: formData.sessionDurations,
          hourlyRate: formData.hourlyRate,
          currency: formData.currency,
          availabilitySlots: formData.availability,
          timezone: formData.timezone,
          linkedinUrl: formData.linkedinUrl || undefined,
          twitterUrl: formData.twitterHandle || undefined,
          instagramUrl: formData.instagramUrl || undefined,
          githubUrl: formData.githubUrl || undefined,
          portfolioUrl: formData.websiteUrl || undefined,
          featuredContent: formData.featuredContent.length > 0 ? formData.featuredContent : undefined,
          isDiscoverable: formData.isDiscoverable,
          openToInquiries: formData.openToInquiries,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create mentor profile");
        return;
      }

      router.push(`/mentorship/mentors/${data.mentor.id}`);
    } catch (err) {
      console.error("Error creating mentor profile:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Sign in to become a mentor
          </h1>
          <Link href="/auth/signin?callbackUrl=/mentorship/become-mentor">
            <Button>Sign In</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Share Your Expertise, Empower Others
          </h1>
          <p className="text-lg text-indigo-100 max-w-2xl mx-auto">
            Join our community of mentors and help the next generation of professionals
            achieve their goals. Set your own rates and schedule.
          </p>
        </div>
      </div>

      {/* Benefits */}
      <div className="max-w-5xl mx-auto px-4 -mt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: DollarSign, label: "Set Your Rates", desc: "Earn on your terms" },
            { icon: Clock, label: "Flexible Schedule", desc: "Work when you want" },
            { icon: Users, label: "Build Community", desc: "Connect with mentees" },
            { icon: Award, label: "Grow Your Brand", desc: "Showcase expertise" },
          ].map((benefit, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-lg border border-gray-100 dark:border-gray-800 text-center"
            >
              <benefit.icon className="h-8 w-8 text-indigo-600 dark:text-indigo-400 mx-auto mb-2" />
              <h3 className="font-semibold text-gray-900 dark:text-white">{benefit.label}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Form Section */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          {STEPS.map((s, idx) => (
            <div key={s.id} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${step > s.id
                  ? "bg-green-500 text-white"
                  : step === s.id
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-200 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                  }`}
              >
                {step > s.id ? <CheckCircle2 className="h-5 w-5" /> : s.id}
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`w-12 md:w-20 h-1 mx-2 rounded ${step > s.id ? "bg-green-500" : "bg-gray-200 dark:bg-gray-800"
                    }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Title */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {STEPS[step - 1].title}
          </h2>
          <p className="text-gray-500 dark:text-gray-400">{STEPS[step - 1].description}</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Form Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 md:p-8 shadow-lg border border-gray-100 dark:border-gray-800">
          {/* Step 1: Professional Info */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="headline">Professional Headline *</Label>
                <Input
                  id="headline"
                  placeholder="e.g., Senior Software Engineer at Google"
                  value={formData.headline}
                  onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                  className="mt-1"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  A short description that appears on your mentor card
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    placeholder="Your company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="jobTitle">Job Title</Label>
                  <Input
                    id="jobTitle"
                    placeholder="Your role"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="experience">Years of Experience *</Label>
                <Input
                  id="experience"
                  type="number"
                  min={1}
                  max={50}
                  value={formData.yearsOfExperience}
                  onChange={(e) =>
                    setFormData({ ...formData, yearsOfExperience: parseInt(e.target.value) || 1 })
                  }
                  className="mt-1 w-32"
                />
              </div>

              <div>
                <Label>Areas of Expertise *</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Select all areas where you can provide mentorship
                </p>
                <div className="flex flex-wrap gap-2">
                  {EXPERTISE_OPTIONS.map((expertise) => (
                    <button
                      key={expertise}
                      type="button"
                      onClick={() => handleExpertiseToggle(expertise)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${formData.expertise.includes(expertise)
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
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
                  Select the industries you have experience in
                </p>
                <div className="flex flex-wrap gap-2">
                  {INDUSTRY_OPTIONS.map((industry) => (
                    <button
                      key={industry}
                      type="button"
                      onClick={() => handleIndustryToggle(industry)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${formData.industries.includes(industry)
                        ? "bg-purple-600 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                    >
                      {industry}
                    </button>
                  ))}
                </div>
              </div>

              {/* Profile Photo Upload */}
              <div>
                <Label>Profile Photo</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Upload a professional photo (optional)
                </p>
                <div className="flex items-center gap-4">
                  {formData.profileImagePreview ? (
                    <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                      <img
                        src={formData.profileImagePreview}
                        alt="Profile preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, profileImage: null, profileImagePreview: "" })}
                        className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="w-24 h-24 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center cursor-pointer hover:border-indigo-600 dark:hover:border-indigo-400 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <Upload className="h-6 w-6 text-gray-400" />
                    </label>
                  )}
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                      PNG, JPG up to 5MB
                    </p>
                  </div>
                </div>
              </div>

              {/* Spoken Languages */}
              <div>
                <Label>
                  <Languages className="h-4 w-4 inline mr-2" />
                  Spoken Languages
                </Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Select the languages you can conduct sessions in
                </p>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGE_OPTIONS.map((language) => (
                    <button
                      key={language}
                      type="button"
                      onClick={() => handleLanguageToggle(language)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${formData.spokenLanguages.includes(language)
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                    >
                      {language}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Mentorship Details */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <Label>Session Durations *</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Select the session lengths you want to offer
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {SESSION_DURATIONS.map((duration) => (
                    <button
                      key={duration.value}
                      type="button"
                      onClick={() => handleDurationToggle(duration.value)}
                      className={`p-4 rounded-xl border-2 text-left transition-colors ${formData.sessionDurations.includes(duration.value)
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {duration.label}
                        </span>
                        {formData.sessionDurations.includes(duration.value) && (
                          <CheckCircle2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {duration.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="currency">Currency *</Label>
                  <select
                    id="currency"
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {CURRENCY_OPTIONS.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} ({currency.symbol}) - {currency.name}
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
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Per hour in {formData.currency}
                  </p>
                </div>
                <div>
                  <Label>Price Preview</Label>
                  <div className="mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    {formData.sessionDurations.map((duration) => (
                      <div key={duration} className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">{duration} min:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {getCurrencySymbol(formData.currency)}{Math.round((formData.hourlyRate / 60) * duration)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-200">Pro tip</p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Consider starting with competitive rates to build your review base, then
                      adjust based on demand.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Availability */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <Label>Weekly Availability *</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Select the days and times you&apos;re available for sessions
                </p>
                <div className="space-y-3">
                  {DAYS.map((day) => (
                    <div
                      key={day}
                      className={`p-4 rounded-xl border transition-colors ${formData.availability[day]
                        ? "border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-gray-200 dark:border-gray-700"
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!formData.availability[day]}
                            onChange={() => handleDayToggle(day)}
                            className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="font-medium text-gray-900 dark:text-white">{day}</span>
                        </label>
                        {formData.availability[day] && (
                          <div className="flex items-center gap-2">
                            <Input
                              type="time"
                              value={formData.availability[day].start}
                              onChange={(e) => handleDayTimeChange(day, "start", e.target.value)}
                              className="w-28"
                            />
                            <span className="text-gray-500">to</span>
                            <Input
                              type="time"
                              value={formData.availability[day].end}
                              onChange={(e) => handleDayTimeChange(day, "end", e.target.value)}
                              className="w-28"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="timezone">Your Timezone</Label>
                <Input
                  id="timezone"
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  className="mt-1"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Auto-detected from your browser
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Profile & Social Links */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="bio">Bio *</Label>
                <textarea
                  id="bio"
                  rows={6}
                  placeholder="Tell potential mentees about yourself, your experience, and how you can help them..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="mt-1 w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {formData.bio.length}/500 characters (min 50)
                </p>
              </div>

              {/*  Intro Video */}
              <div>
                <Label htmlFor="introVideo">
                  <Video className="h-4 w-4 inline mr-2" />
                  Intro Video
                </Label>
                <Input
                  id="introVideo"
                  placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                  value={formData.introVideoUrl}
                  onChange={(e) => setFormData({ ...formData, introVideoUrl: e.target.value })}
                  className="mt-1"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Share a brief intro video about yourself (optional)
                </p>
              </div>

              {/* Social Links */}
              <div>
                <Label>Social Links</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Add links to your social profiles
                </p>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="linkedin">LinkedIn</Label>
                      <div className="relative mt-1">
                        <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="linkedin"
                          placeholder="https://linkedin.com/in/yourprofile"
                          value={formData.linkedinUrl}
                          onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="twitter">Twitter/X</Label>
                      <div className="relative mt-1">
                        <Twitter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="twitter"
                          placeholder="https://twitter.com/yourhandle"
                          value={formData.twitterHandle}
                          onChange={(e) => setFormData({ ...formData, twitterHandle: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="instagram">Instagram</Label>
                      <div className="relative mt-1">
                        <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="instagram"
                          placeholder="https://instagram.com/yourprofile"
                          value={formData.instagramUrl}
                          onChange={(e) => setFormData({ ...formData, instagramUrl: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="github">Github</Label>
                      <div className="relative mt-1">
                        <Github className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="github"
                          placeholder="https://github.com/yourprofile"
                          value={formData.githubUrl}
                          onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="website">Personal Website</Label>
                    <div className="relative mt-1">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="website"
                        placeholder="https://yourwebsite.com"
                        value={formData.websiteUrl}
                        onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Featured Content */}
              <div>
                <Label>Featured Content</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Showcase your work, articles, or resources (optional)
                </p>
                {formData.featuredContent.map((item, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      placeholder="Title"
                      value={item.title}
                      onChange={(e) => handleFeaturedContentChange(index, "title", e.target.value)}
                      className="flex-1"
                    />
                    <Input
                      placeholder="URL"
                      value={item.url}
                      onChange={(e) => handleFeaturedContentChange(index, "url", e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleRemoveFeaturedContent(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddFeaturedContent}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Featured Content
                </Button>
              </div>

              {/* Visibility Settings */}
              <div>
                <Label>Visibility</Label>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  Control who can see and contact you
                </p>
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg cursor-pointer">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Discoverable</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Allow others to find your profile
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.isDiscoverable}
                      onChange={(e) => setFormData({ ...formData, isDiscoverable: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg cursor-pointer">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Open to Inquiries</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Allow new session inquiries
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.openToInquiries}
                      onChange={(e) => setFormData({ ...formData, openToInquiries: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </label>
                </div>
              </div>

              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-200">
                      Almost there!
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Once you submit, your mentor profile will be live and you can start
                      accepting session requests.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
            {step > 1 ? (
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            ) : (
              <Link href="/mentorship">
                <Button variant="outline">Cancel</Button>
              </Link>
            )}

            {step < STEPS.length ? (
              <Button onClick={handleNext}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
              >
                {loading ? "Creating Profile..." : "Create Mentor Profile"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
