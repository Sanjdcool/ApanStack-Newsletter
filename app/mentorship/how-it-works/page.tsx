"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import {
  ArrowLeft,
  ArrowRight,
  Target,
  Sparkles,
  Calendar,
  MessageCircle,
  Star,
  CheckCircle2,
  Users,
  Award,
  Clock,
  Shield,
  Zap,
  Heart,
  Moon,
  Sun,
  BookOpen,
  TrendingUp,
  DollarSign,
} from "lucide-react";

export default function HowItWorksPage() {
  const { theme, toggleTheme } = useTheme();

  const forMentees = [
    {
      step: 1,
      icon: Target,
      title: "Set Your Goals",
      description:
        "Tell us about your career aspirations, skills you want to develop, and the type of guidance you're looking for. Our AI will help match you with the right mentors.",
    },
    {
      step: 2,
      icon: Sparkles,
      title: "Get Matched",
      description:
        "Our smart matching algorithm analyzes your profile and goals to suggest mentors who can best help you succeed. Browse profiles, read reviews, and find your perfect match.",
    },
    {
      step: 3,
      icon: Calendar,
      title: "Book Sessions",
      description:
        "Schedule 1:1 sessions at times that work for both of you. Choose from various session lengths and formats - video calls, chat sessions, or async feedback.",
    },
    {
      step: 4,
      icon: TrendingUp,
      title: "Grow & Succeed",
      description:
        "Meet regularly with your mentor, get actionable feedback, and track your progress. Build lasting relationships that accelerate your career growth.",
    },
  ];

  const forMentors = [
    {
      step: 1,
      icon: BookOpen,
      title: "Create Your Profile",
      description:
        "Showcase your expertise, experience, and the areas where you can provide the most value. Set your availability and pricing.",
    },
    {
      step: 2,
      icon: Users,
      title: "Get Discovered",
      description:
        "Your profile appears in our marketplace where thousands of professionals are looking for guidance. Our AI helps match you with compatible mentees.",
    },
    {
      step: 3,
      icon: MessageCircle,
      title: "Connect & Mentor",
      description:
        "Accept booking requests, conduct sessions, and share your knowledge. Use our built-in tools for video calls, notes, and resource sharing.",
    },
    {
      step: 4,
      icon: DollarSign,
      title: "Earn & Impact",
      description:
        "Get paid for your time while making a real difference in someone's career. Build your reputation through reviews and testimonials.",
    },
  ];

  const benefits = [
    {
      icon: Shield,
      title: "Safe & Secure",
      description: "All sessions are conducted through our secure platform with built-in payment protection.",
    },
    {
      icon: Clock,
      title: "Flexible Scheduling",
      description: "Book sessions that fit your schedule with mentors across different time zones.",
    },
    {
      icon: Heart,
      title: "Satisfaction Guaranteed",
      description: "Not happy with a session? We offer a money-back guarantee for your first booking.",
    },
    {
      icon: Zap,
      title: "AI-Powered Matching",
      description: "Our smart algorithm finds mentors who truly understand your goals and challenges.",
    },
  ];

  const faqs = [
    {
      question: "How much does mentorship cost?",
      answer:
        "Pricing varies by mentor and is set by them individually. Rates typically range from $50 to $300+ per hour depending on experience and expertise. You can filter by price range when browsing mentors.",
    },
    {
      question: "How do I know if a mentor is right for me?",
      answer:
        "Each mentor profile includes their background, expertise areas, reviews from past mentees, and average ratings. You can also message mentors before booking to discuss your goals.",
    },
    {
      question: "What happens if I need to cancel a session?",
      answer:
        "You can cancel or reschedule sessions up to 24 hours before the scheduled time for a full refund. Late cancellations may be subject to partial charges.",
    },
    {
      question: "How do video sessions work?",
      answer:
        "Sessions are conducted through our built-in video platform - no additional software needed. Just click the join button at your scheduled time.",
    },
    {
      question: "Can I become a mentor?",
      answer:
        "Yes! If you have professional experience and expertise to share, you can apply to become a mentor. We review all applications to ensure quality.",
    },
    {
      question: "What topics can I get help with?",
      answer:
        "Our mentors cover a wide range of topics including career transitions, technical skills, leadership, entrepreneurship, product management, design, marketing, and more.",
    },
  ];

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

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Link
            href="/mentorship"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Mentorship
          </Link>

          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              How Mentorship Works
            </h1>
            <p className="text-xl text-white/90 mb-8">
              Connect with experienced professionals who can help you navigate your career,
              develop new skills, and achieve your goals.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/mentorship/mentors">
                <Button
                  size="lg"
                  className="bg-white text-indigo-600 hover:bg-gray-100"
                >
                  Find a Mentor
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/mentorship/become-mentor">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white/10"
                >
                  Become a Mentor
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* For Mentees Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 rounded-full text-sm font-medium mb-4">
            <Users className="w-4 h-4" />
            For Mentees
          </span>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Start Your Growth Journey
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Getting started with mentorship is easy. Follow these steps to find guidance
            and accelerate your career.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {forMentees.map((item) => (
            <div
              key={item.step}
              className="relative bg-white dark:bg-gray-800 rounded-2xl p-6 border dark:border-gray-700 hover:shadow-lg transition-shadow"
            >
              <div className="absolute -top-4 left-6 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                {item.step}
              </div>
              <div className="pt-4">
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* For Mentors Section */}
      <section className="bg-white dark:bg-gray-800 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 rounded-full text-sm font-medium mb-4">
              <Award className="w-4 h-4" />
              For Mentors
            </span>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Share Your Expertise
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Turn your experience into impact. Help others grow while building your personal
              brand and earning extra income.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {forMentors.map((item) => (
              <div
                key={item.step}
                className="relative bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 border dark:border-gray-700 hover:shadow-lg transition-shadow"
              >
                <div className="absolute -top-4 left-6 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                  {item.step}
                </div>
                <div className="pt-4">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/50 rounded-xl flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Why Choose Our Platform
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            We&apos;ve built the best experience for meaningful mentorship connections
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="text-center p-6"
            >
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <benefit.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {benefit.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-white dark:bg-gray-800 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Everything you need to know about our mentorship platform
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 border dark:border-gray-700"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {faq.question}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-8 lg:p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who are already growing through mentorship.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/mentorship/mentors">
              <Button
                size="lg"
                className="bg-white text-indigo-600 hover:bg-gray-100"
              >
                Find a Mentor
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/mentorship/become-mentor">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10"
              >
                Become a Mentor
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
