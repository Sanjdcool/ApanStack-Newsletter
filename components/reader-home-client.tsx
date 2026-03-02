"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Search,
    Heart,
    MessageCircle,
    Bookmark,
    FileText,
    MoreHorizontal,
} from "lucide-react";
import UserSettingsMenu from "@/components/user-settings-menu";
import NotificationBell from "@/components/notification-bell";
import ReaderSidebar from "@/components/reader-sidebar";

interface Post {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    publishedAt: Date | null;
    publication: {
        id: string;
        name: string;
        slug: string;
        logo: string | null;
    };
}

interface Publication {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
    description: string | null;
}

interface Subscription {
    id: string;
    publication: {
        id: string;
        name: string;
    };
}

interface ReaderHomeClientProps {
    userName: string | null;
    userEmail: string | null;
    userImage: string | null;
    posts: Post[];
    subscriptions: Subscription[];
    suggestedPublications: Publication[];
}

export default function ReaderHomeClient({
    userName,
    userEmail,
    userImage,
    posts,
    subscriptions,
    suggestedPublications,
}: ReaderHomeClientProps) {
    const [activeTab, setActiveTab] = useState<"home" | "subscriptions">("home");

    const formatTimeAgo = (date: Date | null) => {
        if (!date) return "";
        const now = new Date();
        const diffInMs = now.getTime() - new Date(date).getTime();
        const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));

        if (diffInHours < 24) {
            return `${diffInHours}h ago`;
        }
        const diffInDays = Math.floor(diffInHours / 24);
        return `${diffInDays}d ago`;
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
                            <span className="font-semibold text-gray-900 hidden sm:inline">
                                Letterstack
                            </span>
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
                            <NotificationBell userId={userEmail || ""} />
                            <UserSettingsMenu
                                userName={userName || ""}
                                userEmail={userEmail || ""}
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
                <main className="flex-1 px-8 py-8">
                    <div className="max-w-2xl">
                        {/* Activity Section */}
                        <section className="mb-12">
                            <h2 className="text-2xl font-bold mb-2">Activity</h2>
                            <p className="text-sm text-gray-500 mb-6">
                                Top posts from your {subscriptions.length} subscriptions
                            </p>

                            {posts.length === 0 ? (
                                <div className="text-center py-12 border border-gray-200 rounded-lg bg-gray-50">
                                    <p className="text-gray-500 mb-4">
                                        No posts yet from your subscriptions
                                    </p>
                                    <Link
                                        href="/posts"
                                        className="text-green-600 hover:text-green-700 font-medium"
                                    >
                                        Discover publications
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {posts.map((post) => (
                                        <article
                                            key={post.id}
                                            className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                                        >
                                            <div className="flex items-start gap-3 mb-3">
                                                {post.publication.logo ? (
                                                    <img
                                                        src={post.publication.logo}
                                                        alt={post.publication.name}
                                                        className="w-8 h-8 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                                                        <span className="text-white text-sm font-bold">
                                                            {post.publication.name.charAt(0)}
                                                        </span>
                                                    </div>
                                                )}
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Link
                                                            href={`/publications/${post.publication.slug}`}
                                                            className="font-medium text-gray-900 hover:underline"
                                                        >
                                                            {post.publication.name}
                                                        </Link>
                                                        <span className="text-gray-400">·</span>
                                                        <span className="text-gray-500">
                                                            {formatTimeAgo(post.publishedAt)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <button className="p-1 text-gray-400 hover:text-gray-600">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </button>
                                            </div>

                                            <Link href={`/posts/${post.slug}`}>
                                                <h3 className="text-lg font-bold text-gray-900 mb-1 hover:underline">
                                                    {post.title}
                                                </h3>
                                                {post.excerpt && (
                                                    <p className="text-gray-600 text-sm line-clamp-2">
                                                        {post.excerpt}
                                                    </p>
                                                )}
                                            </Link>

                                            <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                                                <button className="flex items-center gap-1 hover:text-red-500 transition-colors">
                                                    <Heart className="h-4 w-4" />
                                                    <span>Like</span>
                                                </button>
                                                <button className="flex items-center gap-1 hover:text-gray-700 transition-colors">
                                                    <MessageCircle className="h-4 w-4" />
                                                    <span>Comment</span>
                                                </button>
                                                <button className="flex items-center gap-1 hover:text-green-600 transition-colors">
                                                    <Bookmark className="h-4 w-4" />
                                                    <span>Restack</span>
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Your Library Section */}
                        <section className="mb-12">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-2xl font-bold">Your library</h2>
                                <Link
                                    href="/library"
                                    className="px-4 py-2 bg-green-600 text-white text-sm rounded-full hover:bg-green-700 transition-colors"
                                >
                                    New list
                                </Link>
                            </div>

                            <div className="border-b border-gray-200 mb-6">
                                <div className="flex gap-6">
                                    <button className="pb-3 text-sm font-medium border-b-2 border-gray-900 text-gray-900">
                                        Your lists
                                    </button>
                                    <button className="pb-3 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700">
                                        Saved lists
                                    </button>
                                    <button className="pb-3 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700">
                                        Reading history
                                    </button>
                                    <button className="pb-3 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700">
                                        Responses
                                    </button>
                                </div>
                            </div>

                            <div className="border border-gray-200 rounded-lg p-8 text-center bg-gray-50">
                                <Bookmark className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">Your lists will appear here</p>
                            </div>
                        </section>

                        {/* New Newsletters Section */}
                        {suggestedPublications.length > 0 && (
                            <section>
                                <h2 className="text-2xl font-bold mb-4">New Newsletters</h2>
                                <div className="space-y-3">
                                    {suggestedPublications.map((pub) => (
                                        <Link
                                            key={pub.id}
                                            href={`/publications/${pub.slug}`}
                                            className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                        >
                                            {pub.logo ? (
                                                <img
                                                    src={pub.logo}
                                                    alt={pub.name}
                                                    className="w-10 h-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                                                    <span className="text-white font-bold">
                                                        {pub.name.charAt(0)}
                                                    </span>
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-medium text-gray-900 truncate">
                                                    {pub.name}
                                                </h3>
                                                {pub.description && (
                                                    <p className="text-sm text-gray-500 truncate">
                                                        {pub.description}
                                                    </p>
                                                )}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
