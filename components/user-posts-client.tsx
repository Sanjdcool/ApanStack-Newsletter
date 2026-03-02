"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import UserSettingsMenu from "@/components/user-settings-menu";
import NotificationBell from "@/components/notification-bell";
import ReaderSidebar from "@/components/reader-sidebar";
import {
    Search,
    MoreHorizontal,
    FileText,
    Upload
} from "lucide-react";
import { format } from "date-fns";

interface Post {
    id: string;
    title: string;
    excerpt: string | null;
    slug: string;
    status: string;
    publishedAt: Date | null;
    scheduledAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

interface Subscription {
    id: string;
    publication: {
        id: string;
        name: string;
    };
}

interface UserPostsClientProps {
    posts: Post[];
    publicationName: string;
    userName: string;
    userEmail: string;
    userImage: string | null;
    subscriptions: Subscription[];
}

type TabType = "drafts" | "scheduled" | "published" | "unlisted" | "submissions";

export default function UserPostsClient({
    posts,
    publicationName,
    userName,
    userEmail,
    userImage,
    subscriptions,
}: UserPostsClientProps) {
    const [activeTab, setActiveTab] = useState<TabType>("drafts");

    // Filter posts based on active tab
    const filteredPosts = useMemo(() => {
        switch (activeTab) {
            case "published":
                return posts.filter((p) => p.status === "PUBLISHED");
            case "scheduled":
                return posts.filter((p) => p.status === "SCHEDULED");
            case "drafts":
                return posts.filter((p) => p.status === "DRAFT");
            case "submissions":
                return []; // Submissions tab shows import UI
            default:
                return posts;
        }
    }, [posts, activeTab]);

    // Count posts by status
    const counts = useMemo(() => ({
        all: posts.length,
        published: posts.filter((p) => p.status === "PUBLISHED").length,
        scheduled: posts.filter((p) => p.status === "SCHEDULED").length,
        drafts: posts.filter((p) => p.status === "DRAFT").length,
    }), [posts]);

    const tabs: { key: TabType; label: string; count?: number }[] = [
        { key: "drafts", label: "Drafts", count: counts.drafts },
        { key: "scheduled", label: "Scheduled" },
        { key: "published", label: "Published", count: counts.published },
        { key: "unlisted", label: "Unlisted" },
        { key: "submissions", label: "Submissions" },
    ];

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
                <main className="flex-1 px-8 py-8 max-w-4xl">
                    {/* Page Header */}
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-4xl font-bold">Stories</h1>
                        <Button variant="outline" className="rounded-full border-gray-900 text-gray-900 hover:bg-gray-100">
                            Import a story
                        </Button>
                    </div>

                    {/* Horizontal Tabs */}
                    <div className="border-b border-gray-200 mb-6">
                        <div className="flex items-center gap-6">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`pb-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${activeTab === tab.key
                                            ? "border-gray-900 text-gray-900"
                                            : "border-transparent text-gray-500 hover:text-gray-700"
                                        }`}
                                >
                                    {tab.label}
                                    {tab.count !== undefined && tab.count > 0 && (
                                        <span className="text-gray-400">{tab.count}</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tab Content */}
                    {activeTab === "submissions" ? (
                        /* Submissions/Import Section */
                        <div className="text-center py-16">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Upload className="h-8 w-8 text-gray-400" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">Import your stories</h3>
                            <p className="text-gray-500 mb-6 max-w-md mx-auto">
                                Import stories from other platforms. We support importing from Medium, Substack, and other newsletter platforms.
                            </p>
                            <Button className="bg-gray-900 hover:bg-gray-800 text-white rounded-full">
                                Start importing
                            </Button>
                        </div>
                    ) : (
                        /* Posts List */
                        <div>
                            {/* Table Header */}
                            <div className="flex items-center text-sm text-gray-500 py-2 mb-4">
                                <span className="flex-1">Latest</span>
                                <span className="w-32 text-right">Publication</span>
                                <span className="w-24 text-right">Status</span>
                                <span className="w-10"></span>
                            </div>

                            {filteredPosts.length > 0 ? (
                                <div className="space-y-2">
                                    {filteredPosts.map((post) => (
                                        <div
                                            key={post.id}
                                            className="flex items-start gap-4 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors group"
                                        >
                                            {/* Post Thumbnail */}
                                            <div className="w-16 h-16 bg-gray-100 rounded flex-shrink-0 flex items-center justify-center">
                                                <FileText className="h-6 w-6 text-gray-400" />
                                            </div>

                                            {/* Post Info */}
                                            <div className="flex-1 min-w-0">
                                                <Link
                                                    href={`/dashboard/posts/edit/${post.id}`}
                                                    className="font-semibold text-gray-900 hover:underline block truncate"
                                                >
                                                    {post.title || "Untitled"}
                                                </Link>
                                                <p className="text-sm text-gray-500 mt-1">
                                                    {post.excerpt
                                                        ? `${Math.ceil(post.excerpt.split(' ').length / 200)} min read (${post.excerpt.split(' ').length} words)`
                                                        : "No content yet"
                                                    }
                                                    {" · "}
                                                    Updated {format(new Date(post.updatedAt), "MMM d")}
                                                </p>
                                            </div>

                                            {/* Publication */}
                                            <div className="w-32 text-right text-sm text-gray-500">
                                                {publicationName}
                                            </div>

                                            {/* Status */}
                                            <div className="w-24 text-right">
                                                {post.status === "PUBLISHED" && (
                                                    <span className="text-sm text-gray-500">Published</span>
                                                )}
                                                {post.status === "SCHEDULED" && (
                                                    <span className="text-sm text-blue-600">Scheduled</span>
                                                )}
                                                {post.status === "DRAFT" && (
                                                    <span className="text-sm text-gray-400">Draft</span>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <button className="w-10 p-2 opacity-0 group-hover:opacity-100 hover:bg-gray-200 rounded transition-all">
                                                <MoreHorizontal className="h-4 w-4 text-gray-500" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <FileText className="h-8 w-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold mb-2">
                                        {activeTab === "published" && "No published stories"}
                                        {activeTab === "scheduled" && "No scheduled stories"}
                                        {activeTab === "drafts" && "No drafts"}
                                        {activeTab === "unlisted" && "No unlisted stories"}
                                    </h3>
                                    <p className="text-gray-500 mb-4">
                                        {activeTab === "drafts"
                                            ? "Start writing your first story"
                                            : "Stories will appear here when available"
                                        }
                                    </p>
                                    <Link href="/dashboard/posts/new">
                                        <Button className="bg-green-600 hover:bg-green-700 text-white rounded-full">
                                            Write a story
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
