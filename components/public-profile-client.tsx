"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  FileText,
  Eye,
  Heart,
  MessageCircle,
  Repeat2,
  Mail,
  ExternalLink,
  ArrowLeft,
  UserPlus,
  UserCheck,
  MoreHorizontal,
  Share2,
  Copy,
  Check,
  Calendar,
} from "lucide-react";

interface PublicProfileClientProps {
  publication: {
    id: string;
    name: string;
    handle: string;
    description: string;
    logoUrl: string | null;
    coverImageUrl: string | null;
    subscriberCount: number;
    followerCount: number;
    followingCount: number;
    postCount: number;
    totalViews: number;
  };
  author: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
  };
  recentPosts: Array<{
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    views: number;
    likeCount: number;
    commentCount: number;
    restackCount: number;
    publishedAt: string;
    ogImage?: string | null;
  }>;
  isFollowing: boolean;
  isOwnProfile: boolean;
  isLoggedIn: boolean;
  /** Active card types for this creator (e.g. ["MENTORSHIP", "PRODUCT"]) */
  activeCardTypes?: string[];
}

export default function PublicProfileClient({
  publication,
  author,
  recentPosts,
  isFollowing: initialIsFollowing,
  isOwnProfile,
  isLoggedIn,
  activeCardTypes = [],
}: PublicProfileClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"activity" | "posts" | "likes" | "reads">("activity");
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isLoadingFollow, setIsLoadingFollow] = useState(false);
  const [isLoadingMessage, setIsLoadingMessage] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const profileUrl = typeof window !== "undefined"
    ? `${window.location.origin}/u/${publication.handle}`
    : `/u/${publication.handle}`;

  const handleMessage = async () => {
    if (!isLoggedIn) {
      router.push("/auth/signin");
      return;
    }

    setIsLoadingMessage(true);
    try {
      // Create or get existing direct conversation
      const response = await fetch("/api/chat/direct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: author.id }),
      });

      if (!response.ok) {
        throw new Error("Failed to create conversation");
      }

      const { conversation } = await response.json();
      
      // Navigate to chat with the conversation selected
      router.push(`/dashboard/chat?tab=direct&conversation=${conversation.id}`);
    } catch (error) {
      console.error("Error creating conversation:", error);
    } finally {
      setIsLoadingMessage(false);
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return num.toString();
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return "just now";
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return formatDate(dateString);
  };

  const handleFollow = async () => {
    if (!isLoggedIn) {
      window.location.href = "/auth/signin";
      return;
    }

    setIsLoadingFollow(true);
    try {
      const response = await fetch("/api/users/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicationId: publication.id,
          action: isFollowing ? "unfollow" : "follow",
        }),
      });

      if (response.ok) {
        setIsFollowing(!isFollowing);
      }
    } catch (error) {
      console.error("Error following:", error);
    } finally {
      setIsLoadingFollow(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
    setShowMenu(false);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: publication.name,
          text: publication.description,
          url: profileUrl,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      handleCopyLink();
    }
    setShowMenu(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            href="/posts"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm">Back</span>
          </Link>
          <span className="font-semibold text-foreground">{publication.name}</span>
          <div className="w-16"></div>
        </div>
      </header>

      {/* Cover Image / Banner */}
      <div className="relative h-48 md:h-64 bg-gradient-to-r from-primary/20 to-primary/10">
        {publication.coverImageUrl ? (
          <img
            src={publication.coverImageUrl}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-green-400 via-green-500 to-green-600" />
        )}
      </div>

      {/* Profile Info Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        <div className="bg-card rounded-xl border shadow-sm p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Logo/Avatar */}
            <div className="w-24 h-24 rounded-full border-4 border-card bg-muted flex items-center justify-center overflow-hidden">
              {publication.logoUrl ? (
                <img
                  src={publication.logoUrl}
                  alt={publication.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-muted-foreground">
                  {publication.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            {/* Name and Handle */}
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-foreground">{publication.name}</h1>
              </div>
              <p className="text-muted-foreground">@{publication.handle}</p>
              {publication.description && (
                <p className="mt-2 text-foreground/80 line-clamp-2">{publication.description}</p>
              )}
              {/* Card type badges */}
              {activeCardTypes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {activeCardTypes.map((type) => {
                    const config: Record<string, { emoji: string; label: string; color: string }> = {
                      MENTORSHIP: { emoji: "👥", label: "Mentorship", color: "bg-blue-50 text-blue-700 border-blue-200" },
                      PROJECT: { emoji: "🚀", label: "Project", color: "bg-green-50 text-green-700 border-green-200" },
                      OPEN_TO_WORK: { emoji: "💼", label: "Open to Work", color: "bg-purple-50 text-purple-700 border-purple-200" },
                      PRODUCT: { emoji: "🛍️", label: "Product", color: "bg-orange-50 text-orange-700 border-orange-200" },
                      COMMUNITY: { emoji: "🌐", label: "Community", color: "bg-pink-50 text-pink-700 border-pink-200" },
                      CUSTOM: { emoji: "⭐", label: "Custom", color: "bg-gray-50 text-gray-700 border-gray-200" },
                    };
                    const c = config[type] ?? config.CUSTOM;
                    return (
                      <span
                        key={type}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${c.color}`}
                      >
                        <span aria-hidden>{c.emoji}</span>
                        {c.label}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {isOwnProfile ? (
                <Link
                  href="/dashboard/profile"
                  className="flex-1 sm:flex-none px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors text-center"
                >
                  Edit Profile
                </Link>
              ) : (
                <>
                  <button
                    onClick={handleFollow}
                    disabled={isLoadingFollow}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-md font-medium transition-colors ${
                      isFollowing
                        ? "bg-muted text-foreground hover:bg-muted/80"
                        : "bg-primary text-primary-foreground hover:bg-primary/90"
                    }`}
                  >
                    {isLoadingFollow ? (
                      <span className="animate-pulse">...</span>
                    ) : isFollowing ? (
                      <>
                        <UserCheck className="h-4 w-4" />
                        Following
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        Follow
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleMessage}
                    disabled={isLoadingMessage}
                    className="px-4 py-2 border rounded-md text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                  >
                    {isLoadingMessage ? "..." : "Message"}
                  </button>
                </>
              )}

              {/* Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                  <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
                </button>

                {showMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowMenu(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-card border rounded-lg shadow-lg z-50 py-1">
                      <button
                        onClick={handleCopyLink}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4 text-green-500" />
                            <span className="text-green-500">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Copy link</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={handleShare}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                      >
                        <Share2 className="h-4 w-4" />
                        <span>Share profile</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 flex flex-wrap gap-6 border-t pt-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <span className="font-semibold text-foreground">{formatNumber(publication.subscriberCount)}</span>
              <span className="text-muted-foreground">subscribers</span>
            </div>
            <Link
              href={`/u/${publication.handle}/followers`}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <span className="font-semibold text-foreground">{formatNumber(publication.followerCount)}</span>
              <span className="text-muted-foreground hover:underline">followers</span>
            </Link>
            <Link
              href={`/u/${publication.handle}/following`}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <span className="font-semibold text-foreground">{formatNumber(publication.followingCount)}</span>
              <span className="text-muted-foreground hover:underline">following</span>
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 bg-card rounded-xl border shadow-sm overflow-hidden">
          <div className="flex border-b">
            {[
              { id: "activity" as const, label: "Activity" },
              { id: "posts" as const, label: "Posts" },
              { id: "likes" as const, label: "Likes" },
              { id: "reads" as const, label: `Reads (${recentPosts.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "text-primary border-b-2 border-primary bg-primary/5"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {(activeTab === "activity" || activeTab === "posts") && (
              <div className="space-y-4">
                {recentPosts.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-muted-foreground">No posts yet</p>
                  </div>
                ) : (
                  recentPosts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/posts/${post.slug}`}
                      className="block p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        {/* Author Avatar */}
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                          {publication.logoUrl ? (
                            <img
                              src={publication.logoUrl}
                              alt={publication.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-bold text-muted-foreground">
                              {publication.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-foreground">{publication.name}</span>
                            <span className="text-muted-foreground">·</span>
                            <span className="text-sm text-muted-foreground">
                              {formatRelativeTime(post.publishedAt)}
                            </span>
                          </div>
                          <h4 className="font-medium text-foreground line-clamp-2">{post.title}</h4>
                          {post.excerpt && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{post.excerpt}</p>
                          )}
                          <div className="flex items-center gap-4 mt-3 text-muted-foreground text-sm">
                            <span className="flex items-center gap-1">
                              <Heart className="h-4 w-4" />
                              {post.likeCount}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageCircle className="h-4 w-4" />
                              {post.commentCount}
                            </span>
                            <span className="flex items-center gap-1">
                              <Repeat2 className="h-4 w-4" />
                              {post.restackCount}
                            </span>
                          </div>
                        </div>
                        {post.ogImage && (
                          <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={post.ogImage}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}

            {activeTab === "likes" && (
              <div className="text-center py-8">
                <Heart className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">Liked posts are private</p>
              </div>
            )}

            {activeTab === "reads" && (
              <div className="text-center py-8">
                <Eye className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">Reading history is private</p>
              </div>
            )}
          </div>
        </div>

        {/* Subscribe CTA */}
        {!isOwnProfile && (
          <div className="mt-6 mb-8 bg-card rounded-xl border shadow-sm p-6 text-center">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Mail className="h-7 w-7 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">
              Subscribe to {publication.name}
            </h3>
            <p className="text-muted-foreground mb-4">
              Get the latest posts delivered to your inbox
            </p>
            <Link
              href={`/?subscribe=${publication.handle}`}
              className="inline-flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
            >
              <Mail className="h-4 w-4" />
              Subscribe
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
