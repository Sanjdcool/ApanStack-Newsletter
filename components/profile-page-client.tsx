"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import UserSettingsMenu from "@/components/user-settings-menu";
import NotificationBell from "@/components/notification-bell";
import ReaderSidebar from "@/components/reader-sidebar";
import { Search, MoreHorizontal, FileText } from "lucide-react";

interface Publication {
    id: string;
    name: string;
    description: string | null;
}

interface Subscription {
    id: string;
    publication: Publication;
}

interface Post {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    publishedAt: Date | null;
}

interface User {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
    bio: string | null;
}

interface ProfilePageClientProps {
    user: User;
    publication: Publication | null;
    subscriptions: Subscription[];
    posts: Post[];
}

export default function ProfilePageClient({
    user,
    publication,
    subscriptions,
    posts,
}: ProfilePageClientProps) {
    const [activeTab, setActiveTab] = useState<"home" | "lists" | "about">("home");

    const getInitials = (name: string | null) => {
        if (!name) return "U";
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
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
                            <NotificationBell userId={user.email || undefined} />
                            <UserSettingsMenu
                                userName={user.name}
                                userEmail={user.email}
                                userImage={user.image}
                            />
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Left Sidebar */}
                <ReaderSidebar subscriptions={subscriptions} />

                {/* Main Content */}
                <main className="flex-1 px-8 py-8 max-w-3xl">
                    {/* Profile Header */}
                    <div className="mb-8">
                        <div className="flex items-start justify-between mb-6">
                            <h1 className="text-4xl font-bold">{user.name || "User"}</h1>
                            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <MoreHorizontal className="h-5 w-5 text-gray-400" />
                            </button>
                        </div>

                        {/* Profile Tabs */}
                        <div className="flex items-center gap-6 border-b border-gray-200">
                            <button
                                onClick={() => setActiveTab("home")}
                                className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === "home"
                                        ? "border-gray-900 text-gray-900"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                Home
                            </button>
                            <button
                                onClick={() => setActiveTab("lists")}
                                className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === "lists"
                                        ? "border-gray-900 text-gray-900"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                Lists
                            </button>
                            <button
                                onClick={() => setActiveTab("about")}
                                className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === "about"
                                        ? "border-gray-900 text-gray-900"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                About
                            </button>
                        </div>
                    </div>

                    {/* Tab Content */}
                    {activeTab === "home" && (
                        <div className="space-y-6">
                            {posts.length > 0 ? (
                                posts.map((post) => (
                                    <article
                                        key={post.id}
                                        className="border-b border-gray-100 pb-6"
                                    >
                                        <Link href={`/posts/${post.slug}`}>
                                            <h2 className="text-xl font-bold mb-2 hover:text-gray-600 transition-colors">
                                                {post.title}
                                            </h2>
                                            {post.excerpt && (
                                                <p className="text-gray-500 text-sm line-clamp-2 mb-3">
                                                    {post.excerpt}
                                                </p>
                                            )}
                                            <p className="text-xs text-gray-400">
                                                {post.publishedAt
                                                    ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                                                        month: "short",
                                                        day: "numeric",
                                                        year: "numeric",
                                                    })
                                                    : "Draft"}
                                            </p>
                                        </Link>
                                    </article>
                                ))
                            ) : (
                                <div className="text-center py-12">
                                    <p className="text-gray-500">No posts yet</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "lists" && (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No lists yet</p>
                        </div>
                    )}

                    {activeTab === "about" && (
                        <div className="py-6">
                            <p className="text-gray-600">
                                {user.bio || "No bio available"}
                            </p>
                            {publication && (
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <h3 className="font-semibold mb-2">Publication</h3>
                                    <p className="text-gray-500">{publication.name}</p>
                                </div>
                            )}
                        </div>
                    )}
                </main>

                {/* Right Sidebar - Following Section */}
                <aside className="w-80 flex-shrink-0 hidden xl:block border-l border-gray-100 px-6 py-8">
                    <div className="sticky top-20">
                        {/* Profile Card */}
                        <div className="mb-6">
                            <div className="flex flex-col items-center text-center mb-4">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary via-purple-500 to-pink-500 flex items-center justify-center mb-3 overflow-hidden">
                                    {user.image ? (
                                        <img
                                            src={user.image}
                                            alt={user.name || "User"}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-white text-2xl font-bold">
                                            {getInitials(user.name)}
                                        </span>
                                    )}
                                </div>
                                <h3 className="font-bold text-lg mb-1">{user.name || "User"}</h3>
                                <p className="text-sm text-gray-500 mb-4">
                                    {subscriptions.length} followers
                                </p>
                                <Link href="/dashboard/settings">
                                    <span className="text-green-600 hover:text-green-700 text-sm font-medium">
                                        Edit profile
                                    </span>
                                </Link>
                            </div>
                        </div>

                        {/* Following Section */}
                        {subscriptions.length > 0 && (
                            <div>
                                <h3 className="font-semibold mb-4">Following</h3>
                                <div className="space-y-3">
                                    {subscriptions.slice(0, 5).map((sub) => (
                                        <div key={sub.id} className="flex items-center justify-between">
                                            <Link
                                                href={`/publications/${sub.publication.id}`}
                                                className="flex items-center gap-3 flex-1 min-w-0"
                                            >
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                                                    <span className="text-xs font-bold text-white">
                                                        {sub.publication.name[0]}
                                                    </span>
                                                </div>
                                                <span className="text-sm font-medium truncate hover:text-gray-600 transition-colors">
                                                    {sub.publication.name}
                                                </span>
                                            </Link>
                                            <button className="p-1 hover:bg-gray-100 rounded">
                                                <MoreHorizontal className="h-4 w-4 text-gray-400" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                {subscriptions.length > 5 && (
                                    <Link
                                        href="/subscriptions"
                                        className="block mt-4 text-sm text-green-600 hover:text-green-700"
                                    >
                                        See all ({subscriptions.length})
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
}
