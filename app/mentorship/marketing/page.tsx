"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    ArrowLeft,
    Share2,
    Copy,
    Check,
    Twitter,
    Linkedin,
    Facebook,
    Mail,
    Link2,
    QrCode,
    Download,
    ExternalLink,
    FileText,
    Mic,
    Award,
    Sparkles,
} from "lucide-react";

export default function MarketingHubPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [mentorProfile, setMentorProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    useEffect(() => {
        if (status === "authenticated") {
            fetchMentorProfile();
        }
    }, [status]);

    const fetchMentorProfile = async () => {
        try {
            const res = await fetch("/api/mentorship/mentors/me");
            if (res.ok) {
                const data = await res.json();
                setMentorProfile(data.mentor);
            }
        } catch (err) {
            console.error("Error fetching mentor profile:", err);
        } finally {
            setLoading(false);
        }
    };

    const profileUrl = mentorProfile
        ? `${typeof window !== "undefined" ? window.location.origin : ""}/mentorship/mentors/${mentorProfile.id}`
        : "";

    const copyToClipboard = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const shareUrls = {
        twitter: `https://twitter.com/intent/tweet?text=Book%20a%20mentorship%20session%20with%20me!&url=${encodeURIComponent(profileUrl)}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(profileUrl)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(profileUrl)}`,
    };

    const emailSignature = `
---
${session?.user?.name || "Your Name"}
Mentor on Letterstack
Book a session: ${profileUrl}
  `.trim();

    const socialBio = `💡 Open for mentoring sessions! Let's chat about your career goals.

Book a session with me: ${profileUrl}`;

    const linkedinAnnouncement = `🎉 Excited to share that I am now mentoring on Letterstack!

If you're looking for an experienced mentor to help you in your career, let's have a chat - I'm here to help! 🤝

Book a session with me:
${profileUrl}

#mentoring #careeradvice #personaldevelopment`;

    const websiteEmbed = `<a href="${profileUrl}" target="_blank">
  <img src="${typeof window !== "undefined" ? window.location.origin : ""}/api/og/mentor/${mentorProfile?.id}" alt="Book a Mentor Session" style="max-width: 100%;" />
</a>`;

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
            </div>
        );
    }

    if (!session) {
        router.push("/auth/signin?callbackUrl=/mentorship/marketing");
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/mentorship/dashboard"
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        <span className="text-indigo-600">Marketing</span> Hub
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Promote your mentorship profile and onboard in-platform marketing campaigns
                    </p>
                </div>

                {/* Profile Check Banner */}
                {!mentorProfile && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mb-8">
                        <p className="text-yellow-800 dark:text-yellow-200">
                            ⚠️ You need to{" "}
                            <Link href="/mentorship/become-mentor" className="underline font-medium">
                                complete your mentor profile
                            </Link>{" "}
                            to access all marketing features.
                        </p>
                    </div>
                )}

                {/* Share Profile */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6 mb-8">
                    <h2 className="font-semibold text-gray-900 dark:text-white mb-4">
                        Share Profile
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        Promote your mentorship profile and attract more mentees
                    </p>

                    {/* Social Sharing */}
                    <div className="mb-6">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            🌐 Social Media Sharing
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            Share your profile within your network to attract more mentees
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(shareUrls.facebook, "_blank")}
                            >
                                <Facebook className="h-4 w-4 mr-2" />
                                share on Facebook
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(shareUrls.twitter, "_blank")}
                            >
                                <Twitter className="h-4 w-4 mr-2" />
                                share on x
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(shareUrls.linkedin, "_blank")}
                            >
                                <Linkedin className="h-4 w-4 mr-2" />
                                share on LinkedIn
                            </Button>
                        </div>
                    </div>

                    {/* Profile Link */}
                    <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            🔗 Your Mentor Profile Link
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            Your direct profile link for sharing
                        </p>
                        <div className="flex gap-2">
                            <Input
                                value={profileUrl}
                                readOnly
                                className="flex-1 bg-gray-50 dark:bg-gray-800"
                            />
                            <Button
                                variant="outline"
                                onClick={() => copyToClipboard(profileUrl, "profile")}
                            >
                                {copiedField === "profile" ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Content Opportunities */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6 mb-8">
                    <h2 className="font-semibold text-gray-900 dark:text-white mb-2">
                        Content Opportunities
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                        Get featured in platform-marketed content to expand your reach
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                            <FileText className="h-6 w-6 text-indigo-600 mb-3" />
                            <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                                Thought Leadership Articles
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                Write articles showcasing your expertise for distribution on our blog and newsletter
                            </p>
                            <Button variant="outline" size="sm" className="w-full">
                                <Mail className="h-4 w-4 mr-2" />
                                Share in Blog
                            </Button>
                        </div>

                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                            <Award className="h-6 w-6 text-indigo-600 mb-3" />
                            <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                                Success Stories
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                Help us tell your success story with a short testimonial for our marketing materials
                            </p>
                            <Button variant="outline" size="sm" className="w-full">
                                <Sparkles className="h-4 w-4 mr-2" />
                                Participate Anytime
                            </Button>
                        </div>

                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                            <Mic className="h-6 w-6 text-indigo-600 mb-3" />
                            <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                                Mentor Spotlight Interview
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                Be in an interview to share your expertise and advice with our platform
                            </p>
                            <Button variant="outline" size="sm" className="w-full">
                                Apply for Mentor Spotlight
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Ready-to-Use Snippets */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6 mb-8">
                    <h2 className="font-semibold text-gray-900 dark:text-white mb-2">
                        Ready-to-Use Snippets
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                        Pre-formatted content for your CV, email signature, and social posts
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Email Signature */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Mail className="h-4 w-4 text-gray-400" />
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Email Signature
                                </p>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                Add to your email signature with branding on...
                            </p>
                            <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg text-sm whitespace-pre-line mb-2">
                                {emailSignature}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(emailSignature, "email")}
                            >
                                {copiedField === "email" ? (
                                    <>
                                        <Check className="h-4 w-4 mr-2 text-green-500" />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4 mr-2" />
                                        Copy email signature
                                    </>
                                )}
                            </Button>
                        </div>

                        {/* Social Media Bio */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Share2 className="h-4 w-4 text-gray-400" />
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Social Media Bio
                                </p>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                Use this in your Twitter/LinkedIn bio...
                            </p>
                            <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg text-sm whitespace-pre-line mb-2">
                                {socialBio}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(socialBio, "social")}
                            >
                                {copiedField === "social" ? (
                                    <>
                                        <Check className="h-4 w-4 mr-2 text-green-500" />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4 mr-2" />
                                        Copy Bio Snippet
                                    </>
                                )}
                            </Button>
                        </div>

                        {/* LinkedIn Announcement */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Linkedin className="h-4 w-4 text-gray-400" />
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    LinkedIn Announcement
                                </p>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                Share on your LinkedIn feed...
                            </p>
                            <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg text-sm whitespace-pre-line mb-2 max-h-32 overflow-y-auto">
                                {linkedinAnnouncement}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(linkedinAnnouncement, "linkedin")}
                            >
                                {copiedField === "linkedin" ? (
                                    <>
                                        <Check className="h-4 w-4 mr-2 text-green-500" />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4 mr-2" />
                                        Copy LinkedIn Post
                                    </>
                                )}
                            </Button>
                        </div>

                        {/* Website Embed */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Link2 className="h-4 w-4 text-gray-400" />
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Website Embed
                                </p>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                Add to your website or Personal site...
                            </p>
                            <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg text-xs font-mono whitespace-pre-wrap mb-2 max-h-32 overflow-y-auto">
                                {websiteEmbed}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(websiteEmbed, "embed")}
                            >
                                {copiedField === "embed" ? (
                                    <>
                                        <Check className="h-4 w-4 mr-2 text-green-500" />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4 mr-2" />
                                        Copy HTML Code
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Marketing Assets */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6">
                    <h2 className="font-semibold text-gray-900 dark:text-white mb-2">
                        Marketing Assets
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                        Download graphics and visuals to promote your mentor profile
                    </p>

                    {/* Size Tabs */}
                    <div className="flex gap-2 mb-6">
                        <Button variant="outline" size="sm" className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300">
                            English
                        </Button>
                        <Button variant="outline" size="sm">
                            Hindi / हिंदी
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Standard Banner */}
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Standard Banner
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                Optimized for emails and social posts.
                            </p>
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg h-24 flex items-center justify-center mb-3">
                                <div className="text-white text-center">
                                    <p className="font-bold">Get in Touch</p>
                                    <p className="text-xs opacity-80">./letterstack</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="flex-1">
                                    <Download className="h-4 w-4 mr-1" />
                                    Download
                                </Button>
                                <Button variant="outline" size="sm">
                                    <ExternalLink className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Medium Banner */}
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Medium Banner
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                Great for website headers and blogs etc.
                            </p>
                            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg h-24 flex items-center justify-center mb-3">
                                <div className="text-white text-center">
                                    <p className="text-xs">Get a mentor profile on</p>
                                    <p className="font-bold">./letterstack</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="flex-1">
                                    <Download className="h-4 w-4 mr-1" />
                                    Download
                                </Button>
                                <Button variant="outline" size="sm">
                                    Promote Card
                                </Button>
                            </div>
                        </div>

                        {/* QR Code */}
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                QR Code
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                Scannable QR code that links to your mentoring profile
                            </p>
                            <div className="bg-white rounded-lg h-24 flex items-center justify-center mb-3 border">
                                <QrCode className="h-16 w-16 text-gray-800" />
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="flex-1">
                                    <Download className="h-4 w-4 mr-1" />
                                    Download
                                </Button>
                                <Button variant="outline" size="sm">
                                    Promote Card
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
