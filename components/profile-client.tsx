"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  Users,
  FileText,
  Eye,
  MoreHorizontal,
  Copy,
  Share2,
  Mail,
  Heart,
  MessageCircle,
  Repeat2,
  Edit,
  ExternalLink,
  Check,
  Clock,
  Camera,
  Upload,
  X,
  Loader2,
} from "lucide-react";

interface ProfileClientProps {
  publication: {
    id: string;
    name: string;
    description: string;
    logoUrl: string | null;
    coverImageUrl: string | null;
    handle: string;
    subscriberCount: number;
    postCount: number;
    totalViews: number;
  };
  user: {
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
    publishedAt: string;
    likeCount: number;
    commentCount: number;
    restackCount: number;
  }>;
  likedPosts: Array<{
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    views: number;
    likeCount: number;
    publishedAt: string;
    likedAt: string;
    publication: {
      name: string;
      slug: string;
      logo: string | null;
    };
  }>;
  readPosts: Array<{
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    views: number;
    publishedAt: string;
    readAt: string;
    publication: {
      name: string;
      slug: string;
      logo: string | null;
    };
  }>;
}

export default function ProfileClient({
  publication,
  user,
  recentPosts,
  likedPosts,
  readPosts,
}: ProfileClientProps) {
  const [activeTab, setActiveTab] = useState<"activity" | "posts" | "likes" | "reads">("activity");
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Image upload states
  const [coverImage, setCoverImage] = useState(publication.coverImageUrl);
  const [logoImage, setLogoImage] = useState(publication.logoUrl);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [showCoverUrlInput, setShowCoverUrlInput] = useState(false);
  const [showLogoUrlInput, setShowLogoUrlInput] = useState(false);
  const [coverUrl, setCoverUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  
  const coverInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const profileUrl = typeof window !== "undefined" 
    ? `${window.location.origin}/u/${publication.handle}` 
    : `/u/${publication.handle}`;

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

  // Convert file to base64 data URL
  const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Handle cover image file selection
  const handleCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB");
      return;
    }

    setUploadingCover(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      await saveBrandingImage("coverImage", dataUrl);
      setCoverImage(dataUrl);
    } catch (error) {
      console.error("Error uploading cover image:", error);
      alert("Failed to upload image");
    } finally {
      setUploadingCover(false);
    }
  };

  // Handle logo file selection
  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB");
      return;
    }

    setUploadingLogo(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      await saveBrandingImage("logo", dataUrl);
      setLogoImage(dataUrl);
    } catch (error) {
      console.error("Error uploading logo:", error);
      alert("Failed to upload image");
    } finally {
      setUploadingLogo(false);
    }
  };

  // Handle URL-based image upload
  const handleCoverUrlSubmit = async () => {
    if (!coverUrl.trim()) return;

    setUploadingCover(true);
    try {
      await saveBrandingImage("coverImage", coverUrl);
      setCoverImage(coverUrl);
      setCoverUrl("");
      setShowCoverUrlInput(false);
    } catch (error) {
      console.error("Error saving cover URL:", error);
      alert("Failed to save image URL");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleLogoUrlSubmit = async () => {
    if (!logoUrl.trim()) return;

    setUploadingLogo(true);
    try {
      await saveBrandingImage("logo", logoUrl);
      setLogoImage(logoUrl);
      setLogoUrl("");
      setShowLogoUrlInput(false);
    } catch (error) {
      console.error("Error saving logo URL:", error);
      alert("Failed to save image URL");
    } finally {
      setUploadingLogo(false);
    }
  };

  // Save branding image to API
  const saveBrandingImage = async (field: "logo" | "coverImage", value: string) => {
    const response = await fetch("/api/branding", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Branding API error:", errorData);
      throw new Error(errorData.error || "Failed to save image");
    }
  };

  // Remove cover image
  const handleRemoveCover = async () => {
    setUploadingCover(true);
    try {
      await saveBrandingImage("coverImage", "");
      setCoverImage(null);
    } catch (error) {
      console.error("Error removing cover:", error);
    } finally {
      setUploadingCover(false);
    }
  };

  // Remove logo
  const handleRemoveLogo = async () => {
    setUploadingLogo(true);
    try {
      await saveBrandingImage("logo", "");
      setLogoImage(null);
    } catch (error) {
      console.error("Error removing logo:", error);
    } finally {
      setUploadingLogo(false);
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
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);

    if (diffSecs < 60) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffWeeks < 4) return `${diffWeeks}w ago`;
    if (diffMonths < 12) return `${diffMonths}mo ago`;
    return formatDate(dateString);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hidden file inputs */}
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        onChange={handleCoverFileChange}
        className="hidden"
      />
      <input
        ref={logoInputRef}
        type="file"
        accept="image/*"
        onChange={handleLogoFileChange}
        className="hidden"
      />

      {/* Cover Image / Banner */}
      <div className="relative h-48 md:h-64 bg-gradient-to-r from-primary/20 to-primary/10 group">
        {coverImage ? (
          <img
            src={coverImage}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600" />
        )}
        
        {/* Cover Image Overlay - shown on hover */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          {uploadingCover ? (
            <div className="flex items-center gap-2 px-4 py-2 bg-white/90 dark:bg-gray-900/90 rounded-md">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-sm font-medium">Uploading...</span>
            </div>
          ) : (
            <>
              <button
                onClick={() => coverInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-white/90 dark:bg-gray-900/90 rounded-md text-sm font-medium hover:bg-white dark:hover:bg-gray-900 transition-colors"
              >
                <Upload className="h-4 w-4" />
                Upload Image
              </button>
              <button
                onClick={() => setShowCoverUrlInput(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/90 dark:bg-gray-900/90 rounded-md text-sm font-medium hover:bg-white dark:hover:bg-gray-900 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                Image URL
              </button>
              {coverImage && (
                <button
                  onClick={handleRemoveCover}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500/90 text-white rounded-md text-sm font-medium hover:bg-red-500 transition-colors"
                >
                  <X className="h-4 w-4" />
                  Remove
                </button>
              )}
            </>
          )}
        </div>

        {/* Cover URL Input Modal */}
        {showCoverUrlInput && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-card rounded-lg p-4 w-full max-w-md shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-foreground">Enter Image URL</h3>
                <button
                  onClick={() => setShowCoverUrlInput(false)}
                  className="p-1 hover:bg-muted rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full px-3 py-2 border rounded-md bg-background text-foreground mb-3"
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowCoverUrlInput(false)}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted rounded-md"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCoverUrlSubmit}
                  disabled={!coverUrl.trim() || uploadingCover}
                  className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
                >
                  {uploadingCover ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Edit Cover Hint */}
        <div className="absolute bottom-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-black/50 rounded-md text-white text-sm opacity-0 group-hover:opacity-100 transition-opacity">
          <Camera className="h-4 w-4" />
          Click to change banner
        </div>
      </div>

      {/* Profile Info Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        <div className="bg-card rounded-xl border shadow-sm p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Logo/Avatar with Upload */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full border-4 border-card bg-muted flex items-center justify-center overflow-hidden">
                {logoImage ? (
                  <img
                    src={logoImage}
                    alt={publication.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-muted-foreground">
                    {publication.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              
              {/* Logo Upload Overlay */}
              <div 
                className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                onClick={() => !uploadingLogo && logoInputRef.current?.click()}
              >
                {uploadingLogo ? (
                  <Loader2 className="h-6 w-6 text-white animate-spin" />
                ) : (
                  <Camera className="h-6 w-6 text-white" />
                )}
              </div>

              {/* Logo Actions Dropdown */}
              <div className="absolute -bottom-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="relative">
                  <button
                    onClick={() => setShowLogoUrlInput(!showLogoUrlInput)}
                    className="p-1.5 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90"
                  >
                    <Edit className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Logo URL Input Popup */}
              {showLogoUrlInput && (
                <div className="absolute top-full left-0 mt-2 z-50">
                  <div className="bg-card rounded-lg p-3 shadow-xl border w-64">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">Profile Photo</span>
                      <button
                        onClick={() => setShowLogoUrlInput(false)}
                        className="p-0.5 hover:bg-muted rounded"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      <button
                        onClick={() => {
                          logoInputRef.current?.click();
                          setShowLogoUrlInput(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm bg-muted hover:bg-muted/80 rounded-md transition-colors"
                      >
                        <Upload className="h-4 w-4" />
                        Upload from device
                      </button>
                      <div className="relative">
                        <input
                          type="url"
                          value={logoUrl}
                          onChange={(e) => setLogoUrl(e.target.value)}
                          placeholder="Paste image URL..."
                          className="w-full px-3 py-2 text-sm border rounded-md bg-background"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handleLogoUrlSubmit}
                          disabled={!logoUrl.trim() || uploadingLogo}
                          className="flex-1 px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
                        >
                          Save URL
                        </button>
                        {logoImage && (
                          <button
                            onClick={() => {
                              handleRemoveLogo();
                              setShowLogoUrlInput(false);
                            }}
                            className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Name and Handle */}
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-foreground">{publication.name}</h1>
                <Link
                  href={`/u/${publication.handle}`}
                  target="_blank"
                  className="text-primary hover:underline flex items-center gap-1 text-sm"
                >
                  <ExternalLink className="h-3 w-3" />
                  View Public Page
                </Link>
              </div>
              <p className="text-muted-foreground">@{publication.handle}</p>
              {publication.description && (
                <p className="mt-2 text-foreground/80 line-clamp-2">{publication.description}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/settings"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
              >
                Edit Profile
              </Link>
              
              {/* Three-dot Menu */}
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
                      <Link
                        href="/dashboard/branding"
                        onClick={() => setShowMenu(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                        <span>Edit branding</span>
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6 flex flex-wrap gap-6 border-t pt-6">
            <Link
              href="/dashboard/profile/connections"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <Users className="h-5 w-5 text-muted-foreground" />
              <span className="font-semibold text-foreground">{formatNumber(publication.subscriberCount)}</span>
              <span className="text-muted-foreground hover:underline">subscribers</span>
            </Link>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <span className="font-semibold text-foreground">{publication.postCount}</span>
              <span className="text-muted-foreground">posts</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-muted-foreground" />
              <span className="font-semibold text-foreground">{formatNumber(publication.totalViews)}</span>
              <span className="text-muted-foreground">total views</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 bg-card rounded-xl border shadow-sm overflow-hidden">
          <div className="flex border-b">
            {[
              { id: "activity" as const, label: "Activity" },
              { id: "posts" as const, label: "Posts" },
              { id: "likes" as const, label: "Likes" },
              { id: "reads" as const, label: "Reads" },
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
            {activeTab === "activity" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
                {recentPosts.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-muted-foreground">No recent activity</p>
                    <Link
                      href="/dashboard/posts/new"
                      className="mt-4 inline-block px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90"
                    >
                      Create your first post
                    </Link>
                  </div>
                ) : (
                  recentPosts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/dashboard/posts/edit/${post.id}`}
                      className="block p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-foreground line-clamp-1">{post.title}</h4>
                          {post.excerpt && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{post.excerpt}</p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            {formatDate(post.publishedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 text-muted-foreground text-sm">
                          <span className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            {formatNumber(post.views)}
                          </span>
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
                    </Link>
                  ))
                )}
              </div>
            )}

            {activeTab === "posts" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground">All Posts</h3>
                  <Link
                    href="/dashboard/posts"
                    className="text-sm text-primary hover:underline"
                  >
                    Manage Posts →
                  </Link>
                </div>
                {recentPosts.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-muted-foreground">No posts yet</p>
                    <Link
                      href="/dashboard/posts/new"
                      className="mt-4 inline-block px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90"
                    >
                      Create your first post
                    </Link>
                  </div>
                ) : (
                  recentPosts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/dashboard/posts/edit/${post.id}`}
                      className="block p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-foreground line-clamp-1">{post.title}</h4>
                          <p className="text-xs text-muted-foreground mt-2">
                            {formatDate(post.publishedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 text-muted-foreground text-sm">
                          <span className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            {formatNumber(post.views)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}

            {activeTab === "likes" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground mb-4">Liked Posts</h3>
                {likedPosts.length === 0 ? (
                  <div className="text-center py-8">
                    <Heart className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-muted-foreground">
                      Posts you've liked will appear here.
                    </p>
                  </div>
                ) : (
                  likedPosts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/posts/${post.slug}`}
                      className="block p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        {/* Publication Logo */}
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                          {post.publication.logo ? (
                            <img
                              src={post.publication.logo}
                              alt={post.publication.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-bold text-muted-foreground">
                              {post.publication.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground mb-1">
                            {post.publication.name}
                          </p>
                          <h4 className="font-medium text-foreground line-clamp-1">{post.title}</h4>
                          {post.excerpt && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{post.excerpt}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Heart className="h-3 w-3 text-red-500 fill-red-500" />
                              Liked {formatRelativeTime(post.likedAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {formatNumber(post.views)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}

            {activeTab === "reads" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground mb-4">Reading History</h3>
                {readPosts.length === 0 ? (
                  <div className="text-center py-8">
                    <Eye className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-muted-foreground">
                      Your reading history will appear here.
                    </p>
                  </div>
                ) : (
                  readPosts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/posts/${post.slug}`}
                      className="block p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        {/* Publication Logo */}
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                          {post.publication.logo ? (
                            <img
                              src={post.publication.logo}
                              alt={post.publication.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-bold text-muted-foreground">
                              {post.publication.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground mb-1">
                            {post.publication.name}
                          </p>
                          <h4 className="font-medium text-foreground line-clamp-1">{post.title}</h4>
                          {post.excerpt && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{post.excerpt}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Read {formatRelativeTime(post.readAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {formatNumber(post.views)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/dashboard/posts/new"
            className="flex items-center gap-3 p-4 bg-card border rounded-xl hover:bg-muted/50 transition-colors"
          >
            <div className="p-2 bg-primary/10 rounded-lg">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-medium text-foreground">New Post</h4>
              <p className="text-sm text-muted-foreground">Create content</p>
            </div>
          </Link>
          <Link
            href="/dashboard/subscribers"
            className="flex items-center gap-3 p-4 bg-card border rounded-xl hover:bg-muted/50 transition-colors"
          >
            <div className="p-2 bg-green-500/10 rounded-lg">
              <Users className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <h4 className="font-medium text-foreground">Subscribers</h4>
              <p className="text-sm text-muted-foreground">Manage audience</p>
            </div>
          </Link>
          <Link
            href="/dashboard/campaigns"
            className="flex items-center gap-3 p-4 bg-card border rounded-xl hover:bg-muted/50 transition-colors"
          >
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <Mail className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <h4 className="font-medium text-foreground">Campaigns</h4>
              <p className="text-sm text-muted-foreground">Send newsletters</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
