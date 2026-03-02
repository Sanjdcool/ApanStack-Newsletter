"use client";

import { useState } from "react";
import Link from "next/link";
import UserSettingsMenu from "@/components/user-settings-menu";
import NotificationBell from "@/components/notification-bell";
import ReaderSidebar from "@/components/reader-sidebar";
import { Search, FileText, ChevronDown, Info } from "lucide-react";
import { format } from "date-fns";

interface Post {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    publishedAt: Date | null;
    createdAt: Date;
}

interface Subscription {
    id: string;
    publication: {
        id: string;
        name: string;
    };
}

interface StatsClientProps {
    posts: Post[];
    userName: string;
    userEmail: string;
    userImage: string | null;
    subscriptions: Subscription[];
}

type TabType = "stories" | "audience";
type SortOption = "latest" | "oldest" | "most-viewed" | "least-viewed" | "most-read" | "least-read";

export default function StatsClient({
    posts,
    userName,
    userEmail,
    userImage,
    subscriptions,
}: StatsClientProps) {
    const [activeTab, setActiveTab] = useState<TabType>("stories");
    const [monthPeriod, setMonthPeriod] = useState("January 2026");
    const [showMonthDropdown, setShowMonthDropdown] = useState(false);
    const [sortBy, setSortBy] = useState<SortOption>("latest");
    const [showSortDropdown, setShowSortDropdown] = useState(false);

    // Generate available months from posts
    const availableMonths = posts.length > 0
        ? Array.from(new Set(posts.map(p => {
            const date = new Date(p.publishedAt || p.createdAt);
            return format(date, "MMMM yyyy");
        }))).slice(0, 12)
        : ["January 2026"];

    // Sort posts based on selected option
    const sortedPosts = [...posts].sort((a, b) => {
        switch (sortBy) {
            case "latest":
                return new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime();
            case "oldest":
                return new Date(a.publishedAt || a.createdAt).getTime() - new Date(b.publishedAt || b.createdAt).getTime();
            case "most-viewed":
            case "least-viewed":
            case "most-read":
            case "least-read":
                // Mock sorting - in real app, sort by actual metrics
                return 0;
            default:
                return 0;
        }
    });

    const sortOptions: { value: SortOption; label: string }[] = [
        { value: "latest", label: "Latest" },
        { value: "oldest", label: "Oldest" },
        { value: "most-viewed", label: "Most viewed" },
        { value: "least-viewed", label: "Least viewed" },
        { value: "most-read", label: "Most read" },
        { value: "least-read", label: "Least read" },
    ];

    // Mock stats data (in real app, this would come from analytics)
    const monthlyStats = {
        presentations: posts.length,
        views: posts.length * 15,
        reads: posts.length * 8,
        followers: 0,
        subscribers: subscriptions.length,
    };

    return (
        <div className="min-h-screen bg-white text-gray-900">
            {/* Top Navigation Bar */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
                <div className="px-4">
                    <div className="flex items-center justify-between h-14">
                        {/* Left - Logo */}
                        <Link href="/home" className="flex items-center gap-2">
                            <div className="w-8 h-8 flex items-center justify-center">
                                <span className="text-2xl font-serif font-bold">M</span>
                            </div>
                            <span className="font-semibold text-gray-900 hidden sm:inline">Letterstack</span>
                        </Link>

                        {/* Center - Search */}
                        <div className="flex-1 max-w-md mx-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search"
                                    className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
                                />
                            </div>
                        </div>

                        {/* Right - Icons */}
                        <div className="flex items-center gap-3">
                            <Link
                                href="/dashboard/posts/new"
                                className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <FileText className="h-4 w-4" />
                                <span>Write</span>
                            </Link>
                            <NotificationBell userId={userEmail} />
                            <UserSettingsMenu
                                userName={userName}
                                userEmail={userEmail}
                                userImage={userImage}
                            />
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Left Sidebar */}
                <ReaderSidebar subscriptions={subscriptions} />

                {/* Main Content */}
                <main className="flex-1 px-8 py-8 max-w-5xl">
                    {/* Page Header */}
                    <h1 className="text-4xl font-bold mb-8">Stats</h1>

                    {/* Tabs */}
                    <div className="border-b border-gray-200 mb-8">
                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => setActiveTab("stories")}
                                className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === "stories"
                                    ? "border-gray-900 text-gray-900"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                Stories
                            </button>
                            <button
                                onClick={() => setActiveTab("audience")}
                                className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === "audience"
                                    ? "border-gray-900 text-gray-900"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                Audience
                            </button>
                        </div>
                    </div>

                    {activeTab === "stories" ? (
                        <>
                            {/* Monthly Section */}
                            <div className="mb-12">
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold mb-1">Monthly</h2>
                                        <p className="text-sm text-gray-500">
                                            January 1, 2026 · Today (UTC) · Updated hourly
                                        </p>
                                    </div>
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowMonthDropdown(!showMonthDropdown)}
                                            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-full text-sm hover:bg-gray-50"
                                        >
                                            {posts.length > 0 ? monthPeriod : "No activity yet"}
                                            <ChevronDown className="h-4 w-4" />
                                        </button>
                                        {showMonthDropdown && (
                                            <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-10">
                                                {availableMonths.map((month) => (
                                                    <button
                                                        key={month}
                                                        onClick={() => {
                                                            setMonthPeriod(month);
                                                            setShowMonthDropdown(false);
                                                        }}
                                                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between"
                                                    >
                                                        {month}
                                                        {month === monthPeriod && (
                                                            <span className="text-green-600">✓</span>
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Stats Cards */}
                                <div className="grid grid-cols-5 gap-4 mb-8">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold mb-1">{monthlyStats.presentations}</div>
                                        <div className="text-sm text-gray-500 flex items-center justify-center gap-1">
                                            Presentations
                                            <Info className="h-3 w-3" />
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-3xl font-bold mb-1">{monthlyStats.views}</div>
                                        <div className="text-sm text-gray-500">Views</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-3xl font-bold mb-1">{monthlyStats.reads}</div>
                                        <div className="text-sm text-gray-500">Reads</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-3xl font-bold mb-1">{monthlyStats.followers}</div>
                                        <div className="text-sm text-gray-500">Followers</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-3xl font-bold mb-1">{monthlyStats.subscribers}</div>
                                        <div className="text-sm text-gray-500">Subscribers</div>
                                    </div>
                                </div>

                                {/* Chart Placeholder */}
                                <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
                                    <div className="h-64 flex items-end justify-between gap-2">
                                        {Array.from({ length: 30 }).map((_, i) => {
                                            const height = Math.random() * 100;
                                            return (
                                                <div
                                                    key={i}
                                                    className="flex-1 bg-green-200 rounded-t hover:bg-green-300 transition-colors cursor-pointer"
                                                    style={{ height: `${height}%` }}
                                                />
                                            );
                                        })}
                                    </div>
                                    <div className="flex justify-between mt-4 text-xs text-gray-500">
                                        <span>Jan 1</span>
                                        <span>Jan 8</span>
                                        <span>Jan 15</span>
                                        <span>Jan 22</span>
                                        <span>Jan 29</span>
                                    </div>
                                    <div className="flex items-center justify-end gap-4 mt-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                            <span className="text-gray-600">Views</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                                            <span className="text-gray-600">Reads</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Lifetime Section */}
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold mb-1">Lifetime</h2>
                                        <p className="text-sm text-gray-500">
                                            December 21, 2025 - Today (UTC) · Updated daily
                                        </p>
                                    </div>
                                    <div className="relative">
                                        <button
                                            onClick={() => setShowSortDropdown(!showSortDropdown)}
                                            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-full text-sm hover:bg-gray-50"
                                        >
                                            {sortOptions.find(opt => opt.value === sortBy)?.label}
                                            <ChevronDown className="h-4 w-4" />
                                        </button>
                                        {showSortDropdown && (
                                            <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-10">
                                                {sortOptions.map((option) => (
                                                    <button
                                                        key={option.value}
                                                        onClick={() => {
                                                            setSortBy(option.value);
                                                            setShowSortDropdown(false);
                                                        }}
                                                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between"
                                                    >
                                                        {option.label}
                                                        {option.value === sortBy && (
                                                            <span className="text-green-600">✓</span>
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Stories Table */}
                                {posts.length > 0 ? (
                                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                                        {/* Table Header */}
                                        <div className="bg-gray-50 border-b border-gray-200 px-6 py-3 flex items-center text-sm font-medium text-gray-700">
                                            <div className="flex-1">Story</div>
                                            <div className="w-32 text-right">Presentations</div>
                                            <div className="w-24 text-right">Views</div>
                                            <div className="w-24 text-right">Reads</div>
                                        </div>

                                        {/* Table Rows */}
                                        {sortedPosts.map((post, index) => {
                                            const presentations = index * 3 + 1;
                                            const views = presentations * 12;
                                            const reads = presentations * 5;
                                            const readTime = post.excerpt
                                                ? Math.ceil(post.excerpt.split(' ').length / 200)
                                                : 1;

                                            return (
                                                <div
                                                    key={post.id}
                                                    className="border-b border-gray-100 last:border-b-0 px-6 py-4 hover:bg-gray-50 transition-colors"
                                                >
                                                    <div className="flex items-center">
                                                        <div className="flex-1">
                                                            <Link
                                                                href={`/posts/${post.slug}`}
                                                                className="font-medium text-gray-900 hover:underline block mb-1"
                                                            >
                                                                {post.title}
                                                            </Link>
                                                            <div className="text-sm text-gray-500">
                                                                {readTime} min read ·{" "}
                                                                {post.publishedAt
                                                                    ? format(new Date(post.publishedAt), "MMM d, yyyy")
                                                                    : format(new Date(post.createdAt), "MMM d, yyyy")
                                                                }{" "}
                                                                ·{" "}
                                                                <Link
                                                                    href={`/posts/${post.slug}`}
                                                                    className="text-green-600 hover:text-green-700"
                                                                >
                                                                    View story
                                                                </Link>
                                                            </div>
                                                        </div>
                                                        <div className="w-32 text-right font-medium">{presentations}</div>
                                                        <div className="w-24 text-right">{views}</div>
                                                        <div className="w-24 text-right">{reads}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center py-16 border border-gray-200 rounded-lg">
                                        <p className="text-gray-500">No published stories yet</p>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        /* Audience Tab */
                        <div>
                            {/* Lifetime Section */}
                            <div className="mb-12">
                                <div className="mb-6">
                                    <h2 className="text-2xl font-bold mb-1">Lifetime</h2>
                                    <p className="text-sm text-gray-500">
                                        June 17, 2021 · Today (UTC) · Updated daily
                                    </p>
                                </div>

                                {/* Lifetime Stats */}
                                <div className="grid grid-cols-2 gap-8 mb-12">
                                    <div>
                                        <div className="text-5xl font-bold mb-2">
                                            {subscriptions.length}
                                        </div>
                                        <div className="text-sm text-gray-500 flex items-center gap-1 mb-1">
                                            Followers
                                            <Info className="h-3 w-3" />
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            0 from last month
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-5xl font-bold mb-2">0</div>
                                        <div className="text-sm text-gray-500 flex items-center gap-1 mb-1">
                                            Email Subscribers
                                            <Info className="h-3 w-3" />
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            0 from last month
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Audience Growth Section */}
                            <div className="mb-12">
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold mb-1">Audience Growth</h2>
                                        <p className="text-sm text-gray-500">
                                            January 1, 2026 - Today (UTC) · Updated daily
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-full text-sm hover:bg-gray-50">
                                            2026
                                            <ChevronDown className="h-4 w-4" />
                                        </button>
                                        <button className="px-4 py-2 border border-gray-200 rounded-full text-sm hover:bg-gray-50">
                                            Download CSV
                                        </button>
                                    </div>
                                </div>

                                {/* Followers Section */}
                                <div className="mb-12">
                                    <h3 className="text-xl font-bold mb-2">Followers</h3>
                                    <p className="text-sm text-gray-500 mb-6">
                                        Readers who follow you on Medium. This excludes deactivated, deleted, or suspended users.
                                    </p>

                                    <div className="grid grid-cols-2 gap-8 mb-6">
                                        <div>
                                            <div className="text-4xl font-bold mb-1">0</div>
                                            <div className="text-sm text-gray-500">Followers</div>
                                        </div>
                                        <div>
                                            <div className="text-4xl font-bold mb-1">0</div>
                                            <div className="text-sm text-gray-500">From previous month</div>
                                        </div>
                                    </div>

                                    {/* Followers Chart */}
                                    <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
                                        <div className="h-64 flex items-end justify-between gap-4 relative">
                                            {/* Y-axis labels */}
                                            <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-400">
                                                <span>6</span>
                                                <span>4</span>
                                                <span>2</span>
                                                <span>0</span>
                                            </div>

                                            {/* Chart area */}
                                            <div className="flex-1 ml-8 h-full relative">
                                                <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                                                    <polyline
                                                        fill="rgba(34, 197, 94, 0.1)"
                                                        stroke="rgb(34, 197, 94)"
                                                        strokeWidth="2"
                                                        points="0,50 100,80 200,100 300,150 400,180 500,190 600,200"
                                                    />
                                                </svg>
                                            </div>
                                        </div>
                                        <div className="flex justify-between mt-4 text-xs text-gray-500 ml-8">
                                            <span>Jan</span>
                                            <span>Feb</span>
                                            <span>Mar</span>
                                            <span>Apr</span>
                                            <span>May</span>
                                            <span>Jun</span>
                                        </div>
                                        <div className="flex items-center justify-end gap-2 mt-4">
                                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                            <span className="text-sm text-gray-600">Followers</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Subscribers Section */}
                                <div>
                                    <h3 className="text-xl font-bold mb-2">Subscribers</h3>
                                    <p className="text-sm text-gray-500 mb-6">
                                        Readers who have opted to receive emails from you. This excludes unsubscribed, deactivated, deleted, or suspended users.
                                    </p>

                                    <div className="grid grid-cols-2 gap-8 mb-6">
                                        <div>
                                            <div className="text-4xl font-bold mb-1">0</div>
                                            <div className="text-sm text-gray-500">Subscribers</div>
                                        </div>
                                        <div>
                                            <div className="text-4xl font-bold mb-1">0</div>
                                            <div className="text-sm text-gray-500">From previous month</div>
                                        </div>
                                    </div>

                                    {/* Subscribers Chart */}
                                    <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
                                        <div className="h-64 flex items-end justify-between gap-4 relative">
                                            {/* Y-axis labels */}
                                            <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-400">
                                                <span>1</span>
                                                <span>0</span>
                                            </div>

                                            {/* Chart area */}
                                            <div className="flex-1 ml-8 h-full relative">
                                                <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                                                    <line
                                                        x1="0" y1="200"
                                                        x2="600" y2="200"
                                                        stroke="rgb(34, 197, 94)"
                                                        strokeWidth="2"
                                                    />
                                                    {/* Data point markers */}
                                                    <circle cx="0" cy="200" r="4" fill="rgb(34, 197, 94)" />
                                                    <circle cx="120" cy="200" r="4" fill="rgb(34, 197, 94)" />
                                                    <circle cx="240" cy="200" r="4" fill="rgb(34, 197, 94)" />
                                                    <circle cx="360" cy="200" r="4" fill="rgb(34, 197, 94)" />
                                                    <circle cx="480" cy="200" r="4" fill="rgb(34, 197, 94)" />
                                                    <circle cx="600" cy="200" r="4" fill="rgb(34, 197, 94)" />
                                                </svg>

                                                {/* Tooltip */}
                                                <div className="absolute top-1/2 left-1/3 transform -translate-y-1/2 bg-white border border-gray-200 rounded px-3 py-2 shadow-lg text-sm">
                                                    <div className="font-medium">March 2025</div>
                                                    <div className="text-gray-500 text-xs">No data available for this date yet.</div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex justify-between mt-4 text-xs text-gray-500 ml-8">
                                            <span>Jan</span>
                                            <span>Feb</span>
                                            <span>Mar</span>
                                            <span>Apr</span>
                                            <span>May</span>
                                            <span>Jun</span>
                                        </div>
                                        <div className="flex items-center justify-end gap-2 mt-4">
                                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                            <span className="text-sm text-gray-600">Subscribers</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
