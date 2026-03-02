"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Mail, Star, Rocket, ArrowLeft, ArrowRight, Check, Sparkles, X, Zap, Gift, Clock, Users, BarChart3, Palette, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type OnboardingStep =
  | "experience"
  | "platform"
  | "list-size"
  | "publication"
  | "hear-about"
  | "pricing";

interface OnboardingData {
  hasExistingNewsletter: boolean | null;
  previousPlatform: string | null;
  emailListSize: string | null;
  newsletterName: string;
  websiteSlug: string;
  contentTags: string[];
  publishFrequency: string;
  howHeardAboutUs: string | null;
  selectedPlan: "free" | "growth" | "scale" | null;
}

const PLATFORMS = [
  { id: "substack", name: "Substack", hasImport: true },
  { id: "ghost", name: "Ghost", hasImport: true },
  { id: "wordpress", name: "WordPress", hasImport: true },
  { id: "mailchimp", name: "Mailchimp", hasImport: true },
  { id: "beehiiv", name: "Beehiiv", hasImport: true },
  { id: "convertkit", name: "ConvertKit", hasImport: false },
  { id: "mailerlite", name: "MailerLite", hasImport: false },
  { id: "buttondown", name: "Buttondown", hasImport: false },
  { id: "revue", name: "Revue", hasImport: false },
  { id: "other", name: "Other", hasImport: false },
];

const LIST_SIZES = [
  { value: "0-500", label: "0-500", description: "Just getting started" },
  { value: "500-2.5k", label: "500-2.5k", description: "Growing audience" },
  { value: "2.5k-10k", label: "2.5k-10k", description: "Established creator" },
  { value: "10k-50k", label: "10k-50k", description: "Scaling up" },
  { value: "50k-100k", label: "50k-100k", description: "Large audience" },
  { value: "100k+", label: "100k+", description: "Enterprise" },
];

const CONTENT_CATEGORIES = [
  "Technology", "Business & Startups", "Marketing", "Finance & Investing",
  "Lifestyle", "Health & Wellness", "Sports", "Entertainment",
  "Education", "Politics & News", "Science", "Art & Design",
  "Food & Cooking", "Travel", "Parenting", "Personal Development",
  "Crypto & Web3", "AI & Machine Learning", "Climate & Sustainability", "Gaming"
];

const PUBLISH_FREQUENCIES = [
  { value: "daily", label: "Daily", description: "For news & updates" },
  { value: "multiple-week", label: "2-3x per week", description: "Most popular" },
  { value: "weekly", label: "Weekly", description: "Consistent & manageable" },
  { value: "biweekly", label: "Every 2 weeks", description: "In-depth content" },
  { value: "monthly", label: "Monthly", description: "Long-form essays" },
  { value: "flexible", label: "When inspired", description: "No fixed schedule" },
];

const REFERRAL_SOURCES = [
  "Twitter/X", "LinkedIn", "YouTube", "Podcast", "Newsletter recommendation",
  "Search Engine", "TikTok", "Instagram", "Reddit", "Facebook",
  "Friend or colleague", "Blog or article", "Conference/Event", "Other"
];

const GROWTH_FEATURES = [
  { text: "Custom website & landing pages", included: true },
  { text: "Unlimited subscribers", included: true },
  { text: "Advanced analytics dashboard", included: true },
  { text: "Email automation sequences", included: true },
  { text: "Priority email support", included: true },
  { text: "Remove Apnastack branding", included: true },
];

const SCALE_FEATURES = [
  { text: "Everything in Growth", included: true },
  { text: "Monetization tools", included: true },
  { text: "Referral program", included: true },
  { text: "Team collaboration", included: false },
  { text: "API access", included: false },
  { text: "Dedicated support", included: false },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("experience");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<OnboardingData>({
    hasExistingNewsletter: null,
    previousPlatform: null,
    emailListSize: null,
    newsletterName: "",
    websiteSlug: "",
    contentTags: [],
    publishFrequency: "",
    howHeardAboutUs: null,
    selectedPlan: null,
  });

  // Redirect to signin if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin?callbackUrl=/onboarding");
    }
  }, [status, router]);

  // Auto-generate slug from newsletter name
  useEffect(() => {
    if (data.newsletterName) {
      const slug = data.newsletterName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .slice(0, 30);
      setData(prev => ({ ...prev, websiteSlug: slug }));
    }
  }, [data.newsletterName]);

  // Show loading while checking auth
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900" />
      </div>
    );
  }

  // Don't render if not authenticated
  if (status === "unauthenticated") {
    return null;
  }

  // Calculate progress
  const getProgress = () => {
    const steps: OnboardingStep[] = data.hasExistingNewsletter
      ? ["experience", "platform", "list-size", "publication", "hear-about", "pricing"]
      : ["experience", "publication", "hear-about", "pricing"];
    const currentIndex = steps.indexOf(currentStep);
    return ((currentIndex + 1) / steps.length) * 100;
  };

  // Navigation
  const goToNext = () => {
    if (currentStep === "experience") {
      if (data.hasExistingNewsletter) {
        setCurrentStep("platform");
      } else {
        setCurrentStep("publication");
      }
    } else if (currentStep === "platform") {
      setCurrentStep("list-size");
    } else if (currentStep === "list-size") {
      setCurrentStep("publication");
    } else if (currentStep === "publication") {
      setCurrentStep("hear-about");
    } else if (currentStep === "hear-about") {
      setCurrentStep("pricing");
    }
  };

  const goBack = () => {
    if (currentStep === "platform") {
      setCurrentStep("experience");
    } else if (currentStep === "list-size") {
      setCurrentStep("platform");
    } else if (currentStep === "publication") {
      if (data.hasExistingNewsletter) {
        setCurrentStep("list-size");
      } else {
        setCurrentStep("experience");
      }
    } else if (currentStep === "hear-about") {
      setCurrentStep("publication");
    } else if (currentStep === "pricing") {
      setCurrentStep("hear-about");
    }
  };

  const handleComplete = async (plan: "free" | "growth" | "scale" = "free") => {
    if (!data.newsletterName.trim()) {
      setError("Newsletter name is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, selectedPlan: plan }),
      });

      const result = await res.json();

      if (res.ok) {
        router.push("/dashboard");
      } else {
        setError(result.error || "Failed to complete onboarding");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    if (currentStep === "platform" || currentStep === "list-size" || currentStep === "hear-about") {
      goToNext();
    }
  };

  // Handle skipping the entire onboarding with defaults
  const handleSkipOnboarding = async () => {
    setLoading(true);
    setError("");

    const uniqueSuffix = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hasExistingNewsletter: false,
          previousPlatform: null,
          emailListSize: null,
          newsletterName: "My Newsletter",
          websiteSlug: `my-newsletter-${uniqueSuffix}`,
          contentTags: [],
          publishFrequency: "weekly",
          howHeardAboutUs: null,
          selectedPlan: "free",
        }),
      });

      if (res.ok) {
        router.push("/dashboard");
      } else {
        const result = await res.json();
        setError(result.error || "Failed to skip onboarding");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleContentTag = (tag: string) => {
    setData(prev => {
      if (prev.contentTags.includes(tag)) {
        return { ...prev, contentTags: prev.contentTags.filter(t => t !== tag) };
      } else if (prev.contentTags.length < 3) {
        return { ...prev, contentTags: [...prev.contentTags, tag] };
      }
      return prev;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 flex items-center justify-center px-4 py-8">
      {/* Background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-5">
        <div className="absolute top-20 left-10 w-32 h-32 border-2 border-gray-400 rotate-45 rounded-lg"></div>
        <div className="absolute top-40 right-20 w-24 h-24 border-2 border-gray-400 rotate-12 rounded-lg"></div>
        <div className="absolute bottom-20 left-1/4 w-20 h-20 border-2 border-gray-400 -rotate-12 rounded-lg"></div>
        <div className="absolute bottom-40 right-1/3 w-28 h-28 border-2 border-gray-400 rotate-45 rounded-lg"></div>
        <div className="absolute top-1/3 left-1/3 w-16 h-16 border-2 border-gray-400 rotate-6 rounded-lg"></div>
      </div>

      <div className="relative w-full max-w-3xl">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="bg-gray-900 dark:bg-white p-3 rounded-xl shadow-lg">
            <Mail className="h-8 w-8 text-white dark:text-gray-900" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8 max-w-md mx-auto">
          <div className="h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-pink-600 transition-all duration-500 ease-out"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className={`bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 ${currentStep === "pricing" ? "p-6 md:p-8" : "p-8"} min-h-[450px]`}>

          {/* Step 1: Experience - Enhanced */}
          {currentStep === "experience" && (
            <div className="space-y-8">
              <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
                  Welcome to Apnastack! 👋
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  Let&apos;s personalize your experience. Do you have an existing newsletter?
                </p>
              </div>

              <div className="space-y-4 max-w-lg mx-auto">
                <button
                  onClick={() => {
                    setData(prev => ({ ...prev, hasExistingNewsletter: true }));
                    goToNext();
                  }}
                  className="w-full flex items-center justify-between p-6 border-2 rounded-xl hover:border-pink-400 dark:hover:border-pink-600 hover:bg-pink-50 dark:hover:bg-pink-950/20 transition-all group"
                >
                  <div className="text-left">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white block">
                      Yes, I&apos;m migrating my newsletter
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      We&apos;ll help you import subscribers & content
                    </span>
                  </div>
                  <div className="p-3 bg-pink-100 dark:bg-pink-900/30 rounded-xl group-hover:bg-pink-200 dark:group-hover:bg-pink-900/50 transition-colors">
                    <Star className="h-6 w-6 text-pink-600 dark:text-pink-400" />
                  </div>
                </button>

                <button
                  onClick={() => {
                    setData(prev => ({ ...prev, hasExistingNewsletter: false }));
                    goToNext();
                  }}
                  className="w-full flex items-center justify-between p-6 border-2 rounded-xl hover:border-purple-400 dark:hover:border-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/20 transition-all group"
                >
                  <div className="text-left">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white block">
                      No, I&apos;m starting fresh
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Create your first newsletter from scratch
                    </span>
                  </div>
                  <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-colors">
                    <Rocket className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                </button>
              </div>

              <div className="flex justify-center pt-4">
                <Button
                  variant="ghost"
                  onClick={handleSkipOnboarding}
                  disabled={loading}
                  className="text-gray-400 hover:text-gray-600"
                >
                  {loading ? "Skipping..." : "Skip for now"}
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Platform - Enhanced */}
          {currentStep === "platform" && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
                  Where are you coming from?
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                  Select your current platform for a seamless migration experience
                </p>
              </div>

              <div className="flex flex-wrap gap-3 justify-center">
                {PLATFORMS.map((platform) => (
                  <button
                    key={platform.id}
                    onClick={() => setData(prev => ({ ...prev, previousPlatform: platform.id }))}
                    className={`flex items-center gap-2 px-5 py-3 border-2 rounded-xl transition-all ${data.previousPlatform === platform.id
                      ? "border-primary bg-primary/10 text-primary shadow-md"
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm"
                      }`}
                  >
                    <span className="font-medium">{platform.name}</span>
                    {platform.hasImport && (
                      <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">
                        Auto-import
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-8">
                <Button variant="ghost" onClick={goBack} className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={handleSkip} className="text-gray-400">
                    Skip
                  </Button>
                  <Button
                    onClick={goToNext}
                    disabled={!data.previousPlatform}
                    className="gap-2"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: List Size - Enhanced */}
          {currentStep === "list-size" && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
                  How many subscribers do you have?
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                  This helps us tailor your migration and recommend the right plan
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-xl mx-auto">
                {LIST_SIZES.map((size) => (
                  <button
                    key={size.value}
                    onClick={() => setData(prev => ({ ...prev, emailListSize: size.value }))}
                    className={`p-4 border-2 rounded-xl text-left transition-all ${data.emailListSize === size.value
                      ? "border-primary bg-primary/10 shadow-md"
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                  >
                    <span className="font-bold text-lg text-gray-900 dark:text-white block">
                      {size.label}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {size.description}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-6">
                <Button variant="ghost" onClick={goBack} className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={handleSkip} className="text-gray-400">
                    Skip
                  </Button>
                  <Button
                    onClick={goToNext}
                    disabled={!data.emailListSize}
                    className="gap-2"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Publication Details - Enhanced */}
          {currentStep === "publication" && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
                  {data.hasExistingNewsletter
                    ? "Set up your new home"
                    : "Create your newsletter"}
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                  {data.hasExistingNewsletter
                    ? "Configure your Apnastack publication"
                    : "Give your newsletter a name and identity"}
                </p>
              </div>

              <div className="space-y-5 max-w-lg mx-auto">
                <div className="space-y-2">
                  <Label htmlFor="newsletter-name" className="text-sm font-semibold">
                    Newsletter Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="newsletter-name"
                    value={data.newsletterName}
                    onChange={(e) => setData(prev => ({ ...prev, newsletterName: e.target.value }))}
                    placeholder="The Morning Brew, Not Boring, etc."
                    className="bg-background h-12 text-base"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website-url" className="text-sm font-semibold">
                    Your URL <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex">
                    <Input
                      id="website-url"
                      value={data.websiteSlug}
                      onChange={(e) => setData(prev => ({
                        ...prev,
                        websiteSlug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                      }))}
                      placeholder="your-newsletter"
                      className="rounded-r-none bg-background h-12"
                    />
                    <div className="px-4 flex items-center bg-muted border border-l-0 rounded-r-md text-sm text-muted-foreground font-medium">
                      .apnastack.com
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold">
                    Topics (select up to 3)
                  </Label>
                  <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto p-1">
                    {CONTENT_CATEGORIES.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleContentTag(tag)}
                        className={`px-3 py-1.5 text-sm border rounded-full transition-all ${data.contentTags.includes(tag)
                          ? "border-primary bg-primary/10 text-primary font-medium"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                          } ${data.contentTags.length >= 3 && !data.contentTags.includes(tag) ? "opacity-40 cursor-not-allowed" : ""}`}
                        disabled={data.contentTags.length >= 3 && !data.contentTags.includes(tag)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold">
                    Publishing frequency
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {PUBLISH_FREQUENCIES.map((freq) => (
                      <button
                        key={freq.value}
                        onClick={() => setData(prev => ({ ...prev, publishFrequency: freq.value }))}
                        className={`p-3 text-left border rounded-lg transition-all ${data.publishFrequency === freq.value
                          ? "border-primary bg-primary/10"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                          }`}
                      >
                        <span className="font-medium text-sm block">{freq.label}</span>
                        <span className="text-xs text-muted-foreground">{freq.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {error && (
                <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 p-3 rounded max-w-lg mx-auto">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between pt-4">
                <Button variant="ghost" onClick={goBack} className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button
                  onClick={goToNext}
                  disabled={!data.newsletterName.trim() || !data.websiteSlug.trim()}
                  className="gap-2"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 5: How did you hear about us - Enhanced */}
          {currentStep === "hear-about" && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
                  One quick question...
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                  How did you discover Apnastack?
                </p>
              </div>

              <div className="flex flex-wrap gap-2 justify-center max-w-xl mx-auto">
                {REFERRAL_SOURCES.map((source) => (
                  <button
                    key={source}
                    onClick={() => setData(prev => ({ ...prev, howHeardAboutUs: source }))}
                    className={`px-4 py-2.5 border-2 rounded-lg text-sm font-medium transition-all ${data.howHeardAboutUs === source
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                  >
                    {source}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-8">
                <Button variant="ghost" onClick={goBack} className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={handleSkip} className="text-gray-400">
                    Skip
                  </Button>
                  <Button
                    onClick={goToNext}
                    className="gap-2"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Step 6: Pricing - New Step */}
          {currentStep === "pricing" && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  One last step...
                </h1>
                <p className="text-gray-500 dark:text-gray-400">
                  Choose the plan that fits your needs. Start free, upgrade anytime.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Growth Plan */}
                <div className="relative border-2 border-pink-200 dark:border-pink-800 rounded-2xl p-5 bg-gradient-to-b from-pink-50/50 to-white dark:from-pink-950/20 dark:to-gray-900">
                  <div className="absolute -top-3 left-4">
                    <span className="bg-pink-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                      RECOMMENDED
                    </span>
                  </div>

                  <div className="flex items-start justify-between mb-4 mt-2">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Growth Plan
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Everything you need to grow
                      </p>
                    </div>
                    <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg">
                      <Sparkles className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                    </div>
                  </div>

                  <div className="space-y-2 mb-5">
                    {GROWTH_FEATURES.map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-pink-600 dark:text-pink-400 flex-shrink-0" />
                        <span className="text-gray-700 dark:text-gray-300">{feature.text}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-pink-100/50 dark:bg-pink-900/20 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Gift className="h-4 w-4 text-pink-600" />
                      <span className="text-xs font-bold text-pink-700 dark:text-pink-400">BONUS</span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Free migration assistance
                    </p>
                    <p className="text-xs text-gray-500">
                      We&apos;ll help transfer your subscribers
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">From $29/mo</span>
                    <Button
                      onClick={() => handleComplete("growth")}
                      disabled={loading}
                      className="bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100"
                    >
                      {loading ? "Creating..." : "Get Started"}
                    </Button>
                  </div>
                </div>

                {/* Free Plan */}
                <div className="border-2 border-gray-200 dark:border-gray-700 rounded-2xl p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Start Free
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Try Apnastack risk-free
                      </p>
                    </div>
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                      <Zap className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                  </div>

                  <div className="space-y-2 mb-5">
                    {SCALE_FEATURES.map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        {feature.included ? (
                          <Check className="h-4 w-4 text-purple-600 dark:text-purple-400 flex-shrink-0" />
                        ) : (
                          <X className="h-4 w-4 text-gray-300 dark:text-gray-600 flex-shrink-0" />
                        )}
                        <span className={feature.included ? "text-gray-700 dark:text-gray-300" : "text-gray-400 dark:text-gray-500"}>
                          {feature.text}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                    <span className="text-sm text-gray-500">No credit card required</span>
                    <Button
                      variant="outline"
                      onClick={() => handleComplete("free")}
                      disabled={loading}
                    >
                      {loading ? "Creating..." : "Start Free"}
                    </Button>
                  </div>
                </div>
              </div>

              {error && (
                <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 p-3 rounded">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <Button variant="ghost" onClick={goBack} className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Trust Badges */}
        {currentStep === "pricing" && (
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Trusted by 10,000+ newsletter creators worldwide
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
