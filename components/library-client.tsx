"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import UserSettingsMenu from "@/components/user-settings-menu";
import NotificationBell from "@/components/notification-bell";
import ReaderSidebar from "@/components/reader-sidebar";
import { Search, Bookmark, FileText, Loader2, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Subscription {
    id: string;
    publication: {
        id: string;
        name: string;
    };
}

interface BookmarkedPost {
    id: string;
    post: {
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        coverImage: string | null;
        publishedAt: string | null;
        publication: { id: string; name: string; logo: string | null; slug: string };
    };
    createdAt: string;
}

interface LibraryClientProps {
    userName: string;
    userEmail: string;
    userImage: string | null;
    subscriptions: Subscription[];
}

type TabType = "saved" | "reading-history" | "responses";

export default function LibraryClient({
    userName,
    userEmail,
    userImage,
    subscriptions,
}: LibraryClientProps) {
    const [activeTab, setActiveTab] = useState<TabType>("saved");
    const [bookmarks, setBookmarks] = useState<BookmarkedPost[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/bookmarks")
            .then((res) => (res.ok ? res.json() : { bookmarks: [] }))
            .then((data) => setBookmarks(data.bookmarks || []))
            .finally(() => setLoading(false));
    }, []);

    const removeBookmark = async (postId: string) => {
        await fetch("/api/bookmarks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ postId }),
        });
        setBookmarks((prev) => prev.filter((b) => b.post.id !== postId));
    };

    const tabs: { key: TabType; label: string }[] = [
        { key: "saved", label: `Saved (${bookmarks.length})` },
        { key: "reading-history", label: "Reading history" },
        { key: "responses", label: "Responses" },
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
                        <h1 className="text-4xl font-bold">Your library</h1>
                        <Button className="bg-green-600 hover:bg-green-700 text-white rounded-full px-5">
                            New list
                        </Button>
                    </div>

                    {/* Horizontal Tabs */}
                    <div className="border-b border-gray-200 mb-8">
                        <div className="flex items-center gap-6">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === tab.key
                                        ? "border-gray-900 text-gray-900"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Banner Card */}
                    {bookmarks.length === 0 && !loading && activeTab === "saved" && (
                        <div className="bg-green-600 rounded-lg p-6 mb-8 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">
                                    Save stories to read later
                                </h3>
                                <p className="text-white/80 text-sm">
                                    Bookmark any post and it will appear here.
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                                <Bookmark className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    )}

                    {/* Content */}
                    {loading ? (
                        <div className="flex justify-center py-16">
                            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                        </div>
                    ) : activeTab === "saved" ? (
                        bookmarks.length > 0 ? (
                            <div className="space-y-4">
                                {bookmarks.map((bm) => (
                                    <div
                                        key={bm.id}
                                        className="flex gap-4 p-4 rounded-lg border hover:bg-gray-50 group transition-colors"
                                    >
                                        {bm.post.coverImage && (
                                            <Image
                                                src={bm.post.coverImage}
                                                alt=""
                                                width={120}
                                                height={80}
                                                className="rounded-md object-cover shrink-0"
                                            />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-gray-500 mb-1">
                                                {bm.post.publication.name}
                                            </p>
                                            <Link
                                                href={`/posts/${bm.post.slug}`}
                                                className="text-lg font-semibold hover:underline line-clamp-1"
                                            >
                                                {bm.post.title}
                                            </Link>
                                            {bm.post.excerpt && (
                                                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                                    {bm.post.excerpt}
                                                </p>
                                            )}
                                            <p className="text-xs text-gray-400 mt-2">
                                                Saved {formatDistanceToNow(new Date(bm.createdAt), { addSuffix: true })}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => removeBookmark(bm.post.id)}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 self-start"
                                            title="Remove bookmark"
                                        >
                                            <X className="h-4 w-4 text-gray-400 hover:text-gray-700" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-gray-500">No saved posts yet</p>
                            </div>
                        )
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-500">Coming soon</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
