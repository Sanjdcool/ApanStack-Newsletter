"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Users, UserPlus, UserCheck } from "lucide-react";

interface ConnectionsClientProps {
  publication: {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
  };
  subscribers: Array<{
    id: string;
    email: string;
    name: string | null;
    handle: string | null;
    logo: string | null;
    subscribedAt: string;
  }>;
  followers: Array<{
    id: string;
    email: string;
    name: string | null;
    handle: string | null;
    logo: string | null;
    followedAt: string;
    isFollowingBack: boolean;
  }>;
  following: Array<{
    id: string;
    type: string;
    publicationId: string | null;
    email: string | null;
    name: string;
    logo: string | null;
    slug: string | null;
    followedAt: string;
  }>;
  counts: {
    subscribers: number;
    followers: number;
    following: number;
  };
  currentUserEmail: string;
}

export default function ConnectionsClient({
  publication,
  subscribers,
  followers,
  following,
  counts,
  currentUserEmail,
}: ConnectionsClientProps) {
  const [activeTab, setActiveTab] = useState<"subscribers" | "followers" | "following">("subscribers");
  const [followingStatus, setFollowingStatus] = useState<Record<string, boolean>>(() => {
    // Initialize following status for followers
    const status: Record<string, boolean> = {};
    followers.forEach((f) => {
      status[f.email] = f.isFollowingBack;
    });
    return status;
  });
  const [loadingFollow, setLoadingFollow] = useState<string | null>(null);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return num.toString();
  };

  const getInitials = (name: string | null, email: string): string => {
    if (name) {
      return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    }
    return email.charAt(0).toUpperCase();
  };

  const getDisplayName = (name: string | null, email: string): string => {
    if (name && name.trim()) return name;
    return email.split("@")[0];
  };

  const handleFollow = async (email: string) => {
    setLoadingFollow(email);
    try {
      const isCurrentlyFollowing = followingStatus[email];
      
      const response = await fetch("/api/users/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          followedEmail: email,
          email: currentUserEmail,
          action: isCurrentlyFollowing ? "unfollow" : "follow",
        }),
      });

      if (response.ok) {
        setFollowingStatus((prev) => ({
          ...prev,
          [email]: !isCurrentlyFollowing,
        }));
      }
    } catch (error) {
      console.error("Failed to follow/unfollow:", error);
    } finally {
      setLoadingFollow(null);
    }
  };

  const handleUnfollow = async (followId: string, email: string | null, publicationId: string | null) => {
    setLoadingFollow(followId);
    try {
      const response = await fetch("/api/users/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(publicationId ? { publicationId } : { followedEmail: email }),
          email: currentUserEmail,
          action: "unfollow",
        }),
      });

      if (response.ok) {
        // Refresh page to update the list
        window.location.reload();
      }
    } catch (error) {
      console.error("Failed to unfollow:", error);
    } finally {
      setLoadingFollow(null);
    }
  };

  // Generate random avatar colors
  const getAvatarColor = (str: string): string => {
    const colors = [
      "from-orange-400 to-orange-600",
      "from-green-400 to-green-600",
      "from-blue-400 to-blue-600",
      "from-purple-400 to-purple-600",
      "from-pink-400 to-pink-600",
      "from-teal-400 to-teal-600",
      "from-yellow-400 to-yellow-600",
      "from-red-400 to-red-600",
    ];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard/profile"
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                {publication.logo ? (
                  <img
                    src={publication.logo}
                    alt={publication.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-muted-foreground">
                    {publication.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h1 className="font-semibold text-foreground">{publication.name}</h1>
                <p className="text-sm text-muted-foreground">@{publication.slug}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b bg-card">
        <div className="max-w-2xl mx-auto">
          <div className="flex">
            <button
              onClick={() => setActiveTab("subscribers")}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === "subscribers"
                  ? "text-foreground border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground hover:border-muted"
              }`}
            >
              Subscribers
            </button>
            <button
              onClick={() => setActiveTab("followers")}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === "followers"
                  ? "text-foreground border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground hover:border-muted"
              }`}
            >
              Followers ({formatNumber(counts.followers)})
            </button>
            <button
              onClick={() => setActiveTab("following")}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === "following"
                  ? "text-foreground border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground hover:border-muted"
              }`}
            >
              Following
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Subscribers Tab */}
        {activeTab === "subscribers" && (
          <div className="space-y-1">
            {subscribers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No subscribers yet</p>
              </div>
            ) : (
              subscribers.map((subscriber) => (
                <div
                  key={subscriber.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  {/* Avatar - Clickable if has handle */}
                  {subscriber.handle ? (
                    <Link href={`/u/${subscriber.handle}`} className="flex-shrink-0">
                      <div className={`w-11 h-11 rounded-full ${subscriber.logo ? 'bg-muted' : `bg-gradient-to-br ${getAvatarColor(subscriber.email)}`} flex items-center justify-center overflow-hidden`}>
                        {subscriber.logo ? (
                          <img src={subscriber.logo} alt={subscriber.name || ''} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white font-semibold text-sm">
                            {getInitials(subscriber.name, subscriber.email)}
                          </span>
                        )}
                      </div>
                    </Link>
                  ) : (
                    <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getAvatarColor(subscriber.email)} flex items-center justify-center`}>
                      <span className="text-white font-semibold text-sm">
                        {getInitials(subscriber.name, subscriber.email)}
                      </span>
                    </div>
                  )}
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      {subscriber.handle ? (
                        <Link href={`/u/${subscriber.handle}`} className="font-medium text-foreground hover:underline">
                          {getDisplayName(subscriber.name, subscriber.email)}
                        </Link>
                      ) : (
                        <span className="font-medium text-foreground">
                          {getDisplayName(subscriber.name, subscriber.email)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {subscriber.handle ? `@${subscriber.handle}` : subscriber.email}
                    </p>
                  </div>

                  {/* Follow Button */}
                  <button
                    onClick={() => handleFollow(subscriber.email)}
                    disabled={loadingFollow === subscriber.email}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      followingStatus[subscriber.email]
                        ? "bg-muted text-foreground hover:bg-muted/80"
                        : "bg-foreground text-background hover:bg-foreground/90"
                    }`}
                  >
                    {loadingFollow === subscriber.email ? (
                      <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : followingStatus[subscriber.email] ? (
                      "Following"
                    ) : (
                      "Follow"
                    )}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Followers Tab */}
        {activeTab === "followers" && (
          <div className="space-y-1">
            {followers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No followers yet</p>
              </div>
            ) : (
              followers.map((follower) => (
                <div
                  key={follower.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  {/* Avatar - Clickable if has handle */}
                  {follower.handle ? (
                    <Link href={`/u/${follower.handle}`} className="flex-shrink-0">
                      <div className={`w-11 h-11 rounded-full ${follower.logo ? 'bg-muted' : `bg-gradient-to-br ${getAvatarColor(follower.email)}`} flex items-center justify-center overflow-hidden`}>
                        {follower.logo ? (
                          <img src={follower.logo} alt={follower.name || ''} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white font-semibold text-sm">
                            {getInitials(follower.name, follower.email)}
                          </span>
                        )}
                      </div>
                    </Link>
                  ) : (
                    <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getAvatarColor(follower.email)} flex items-center justify-center`}>
                      <span className="text-white font-semibold text-sm">
                        {getInitials(follower.name, follower.email)}
                      </span>
                    </div>
                  )}
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      {follower.handle ? (
                        <Link href={`/u/${follower.handle}`} className="font-medium text-foreground hover:underline">
                          {getDisplayName(follower.name, follower.email)}
                        </Link>
                      ) : (
                        <span className="font-medium text-foreground">
                          {getDisplayName(follower.name, follower.email)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {follower.handle ? `@${follower.handle}` : follower.email}
                    </p>
                  </div>

                  {/* Follow Back Button */}
                  <button
                    onClick={() => handleFollow(follower.email)}
                    disabled={loadingFollow === follower.email}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      followingStatus[follower.email]
                        ? "bg-muted text-foreground hover:bg-muted/80"
                        : "bg-foreground text-background hover:bg-foreground/90"
                    }`}
                  >
                    {loadingFollow === follower.email ? (
                      <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : followingStatus[follower.email] ? (
                      "Following"
                    ) : (
                      "Follow"
                    )}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Following Tab */}
        {activeTab === "following" && (
          <div className="space-y-1">
            {following.length === 0 ? (
              <div className="text-center py-12">
                <UserPlus className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">Not following anyone yet</p>
              </div>
            ) : (
              following.map((follow) => (
                <div
                  key={follow.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  {/* Avatar - Clickable if has slug */}
                  {follow.slug ? (
                    <Link href={`/u/${follow.slug}`} className="flex-shrink-0">
                      {follow.logo ? (
                        <div className="w-11 h-11 rounded-full bg-muted overflow-hidden">
                          <img
                            src={follow.logo}
                            alt={follow.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getAvatarColor(follow.email || follow.name)} flex items-center justify-center`}>
                          <span className="text-white font-semibold text-sm">
                            {follow.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </Link>
                  ) : (
                    follow.logo ? (
                      <div className="w-11 h-11 rounded-full bg-muted overflow-hidden">
                        <img
                          src={follow.logo}
                          alt={follow.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getAvatarColor(follow.email || follow.name)} flex items-center justify-center`}>
                        <span className="text-white font-semibold text-sm">
                          {follow.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )
                  )}
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      {follow.slug ? (
                        <Link href={`/u/${follow.slug}`} className="font-medium text-foreground hover:underline">
                          {follow.name}
                        </Link>
                      ) : (
                        <span className="font-medium text-foreground">
                          {follow.name}
                        </span>
                      )}
                      {follow.type === "publication" && (
                        <svg className="h-4 w-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {follow.slug ? `@${follow.slug}` : follow.email}
                    </p>
                  </div>

                  {/* Unfollow Button */}
                  <button
                    onClick={() => handleUnfollow(follow.id, follow.email, follow.publicationId)}
                    disabled={loadingFollow === follow.id}
                    className="px-4 py-1.5 rounded-full text-sm font-medium bg-muted text-foreground hover:bg-muted/80 transition-colors"
                  >
                    {loadingFollow === follow.id ? (
                      <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      "Following"
                    )}
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
