"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { Heart, MessageCircle, Repeat2, Share2, Send, MoreHorizontal, Link2, UserPlus, UserMinus, ImageDown, VolumeX, Ban, Flag, X, Check, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDistanceToNow } from "date-fns";
import html2canvas from "html2canvas";

interface Comment {
  id: string;
  authorName: string;
  authorEmail: string;
  authorImage: string | null;
  content: string;
  createdAt: string;
  replies: Comment[];
}

interface EngagementBarProps {
  postId: string;
  postSlug?: string;
  initialLikeCount: number;
  initialCommentCount: number;
  initialRestackCount: number;
  publicationName: string;
  publicationId?: string;
}

export default function EngagementBar({
  postId,
  postSlug,
  initialLikeCount,
  initialCommentCount,
  initialRestackCount,
  publicationName,
  publicationId,
}: EngagementBarProps) {
  const { data: session } = useSession();
  const [liked, setLiked] = useState(false);
  const [restacked, setRestacked] = useState(false);
  const [following, setFollowing] = useState(false);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [commentCount, setCommentCount] = useState(initialCommentCount);
  const [restackCount, setRestackCount] = useState(initialRestackCount);
  const [showComments, setShowComments] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [commentName, setCommentName] = useState("");
  const [commentEmail, setCommentEmail] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copied, setCopied] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);
  const [activeCommentMenu, setActiveCommentMenu] = useState<string | null>(null);
  const [reportingComment, setReportingComment] = useState<{ id: string; authorName: string; authorEmail: string } | null>(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [followedCommenters, setFollowedCommenters] = useState<Set<string>>(new Set());
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const commentMenuRef = useRef<HTMLDivElement>(null);

  // Helper to get current user's email (from session or localStorage)
  const getUserEmail = () => {
    return session?.user?.email || commentEmail || localStorage.getItem("subscriberEmail") || "";
  };

  // Helper to get current user's name (from session or localStorage)
  const getUserName = () => {
    return session?.user?.name || commentName || localStorage.getItem("subscriberName") || "";
  };

  // Check if user is logged in (via session)
  const isLoggedIn = !!session?.user;

  // Track post view on mount
  useEffect(() => {
    if (postSlug) {
      const email = session?.user?.email || localStorage.getItem("subscriberEmail");
      fetch("/api/posts/view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: postSlug, email }),
      }).catch(() => {});
    }
  }, [postSlug, session?.user?.email]);

  // Close more menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setShowMoreMenu(false);
      }
      if (commentMenuRef.current && !commentMenuRef.current.contains(event.target as Node)) {
        setActiveCommentMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Load user's engagement status on mount
  useEffect(() => {
    // Use session email if logged in, otherwise check localStorage
    const email = session?.user?.email || localStorage.getItem("subscriberEmail");
    const name = session?.user?.name || localStorage.getItem("subscriberName");
    
    if (email) {
      if (!session?.user?.email) {
        setCommentEmail(email);
      }
      // Check like status
      fetch(`/api/posts/${postId}/like?email=${encodeURIComponent(email)}`)
        .then((res) => res.json())
        .then((data) => setLiked(data.liked))
        .catch(() => {});
      // Check restack status
      fetch(`/api/posts/${postId}/restack?email=${encodeURIComponent(email)}`)
        .then((res) => res.json())
        .then((data) => setRestacked(data.restacked))
        .catch(() => {});
      // Check follow status
      if (publicationId) {
        fetch(`/api/users/follow?publicationId=${publicationId}&email=${encodeURIComponent(email)}`)
          .then((res) => res.json())
          .then((data) => setFollowing(data.following))
          .catch(() => {});
      }
    }

    if (name && !session?.user?.name) {
      setCommentName(name);
    }
  }, [postId, publicationId, session]);

  // Show action message temporarily
  const showActionMessage = (message: string) => {
    setActionMessage(message);
    setTimeout(() => setActionMessage(null), 3000);
  };

  // Check bookmark status on mount
  useEffect(() => {
    if (session?.user?.email) {
      fetch(`/api/bookmarks/${postId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => { if (data) setBookmarked(data.bookmarked); })
        .catch(() => {});
    }
  }, [postId, session?.user?.email]);

  const handleBookmark = async () => {
    if (!session?.user?.email) return;
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });
      if (res.ok) {
        const data = await res.json();
        setBookmarked(data.bookmarked);
        showActionMessage(data.bookmarked ? "Saved to library" : "Removed from library");
      }
    } catch {}
  };

  const handleLike = async () => {
    let email = getUserEmail();
    if (!email) {
      // Prompt for email only if not logged in
      const userEmail = prompt("Enter your email to like this post:");
      if (!userEmail) return;
      localStorage.setItem("subscriberEmail", userEmail);
      setCommentEmail(userEmail);
      email = userEmail;
    }

    try {
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (response.ok) {
        setLiked(data.liked);
        setLikeCount((prev) => (data.liked ? prev + 1 : prev - 1));
      }
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const handleRestack = async () => {
    let email = getUserEmail();
    if (!email) {
      const userEmail = prompt("Enter your email to restack this post:");
      if (!userEmail) return;
      localStorage.setItem("subscriberEmail", userEmail);
      setCommentEmail(userEmail);
      email = userEmail;
    }

    try {
      const response = await fetch(`/api/posts/${postId}/restack`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: getUserName() }),
      });

      const data = await response.json();
      if (response.ok) {
        setRestacked(data.restacked);
        setRestackCount((prev) => (data.restacked ? prev + 1 : prev - 1));
      }
    } catch (error) {
      console.error("Error restacking post:", error);
    }
  };

  const loadComments = async () => {
    setLoadingComments(true);
    try {
      const response = await fetch(`/api/posts/${postId}/comments`);
      const data = await response.json();
      setComments(data);
      
      // Check follow status for all commenters
      const email = getUserEmail();
      if (email && data.length > 0) {
        // Get unique commenter emails (including replies)
        const commenterEmails = new Set<string>();
        data.forEach((comment: Comment) => {
          if (comment.authorEmail) commenterEmails.add(comment.authorEmail);
          comment.replies?.forEach((reply: Comment) => {
            if (reply.authorEmail) commenterEmails.add(reply.authorEmail);
          });
        });
        
        // Check follow status for each commenter
        const followedSet = new Set<string>();
        await Promise.all(
          Array.from(commenterEmails).map(async (commenterEmail) => {
            try {
              const res = await fetch(`/api/users/follow?followedEmail=${encodeURIComponent(commenterEmail)}&email=${encodeURIComponent(email)}`);
              const result = await res.json();
              if (result.following) {
                followedSet.add(commenterEmail);
              }
            } catch {
              // Ignore errors for individual checks
            }
          })
        );
        setFollowedCommenters(followedSet);
      }
    } catch (error) {
      console.error("Error loading comments:", error);
    } finally {
      setLoadingComments(false);
    }
  };

  const toggleComments = () => {
    if (!showComments) {
      loadComments();
    }
    setShowComments(!showComments);
  };

  const handleSubmitComment = async (e: React.FormEvent, parentId?: string) => {
    e.preventDefault();
    const content = parentId ? replyContent : newComment;
    
    if (!content.trim()) return;
    
    // Use session data if logged in, otherwise use form values
    const authorName = getUserName();
    const authorEmail = getUserEmail();
    
    if (!authorName || !authorEmail) {
      alert("Please provide your name and email to comment");
      return;
    }

    // Save to localStorage for non-logged-in users
    if (!isLoggedIn) {
      localStorage.setItem("subscriberEmail", authorEmail);
      localStorage.setItem("subscriberName", authorName);
    }

    setSubmittingComment(true);
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          authorName,
          authorEmail,
          parentId: parentId || null,
        }),
      });

      if (response.ok) {
        const newCommentData = await response.json();
        if (parentId) {
          // Add reply to parent comment
          setComments((prev) =>
            prev.map((c) =>
              c.id === parentId
                ? { ...c, replies: [...c.replies, newCommentData] }
                : c
            )
          );
          setReplyContent("");
          setReplyingTo(null);
        } else {
          setComments((prev) => [newCommentData, ...prev]);
          setNewComment("");
        }
        setCommentCount((prev) => prev + 1);
      }
    } catch (error) {
      console.error("Error submitting comment:", error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleShare = () => {
    setShowShareModal(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showActionMessage("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const handleFollow = async () => {
    let email = getUserEmail();
    if (!email) {
      const userEmail = prompt("Enter your email to follow:");
      if (!userEmail) return;
      localStorage.setItem("subscriberEmail", userEmail);
      setCommentEmail(userEmail);
      email = userEmail;
    }

    try {
      const response = await fetch("/api/users/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicationId,
          email,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setFollowing(data.following);
        showActionMessage(data.following ? `Now following ${publicationName}` : `Unfollowed ${publicationName}`);
      }
    } catch (error) {
      console.error("Error following:", error);
    }
    setShowMoreMenu(false);
  };

  const handleSaveAsImage = async () => {
    try {
      // Find the article content element
      const articleElement = document.querySelector("article");
      if (!articleElement) {
        showActionMessage("Could not find content to save");
        return;
      }

      showActionMessage("Generating image...");
      
      const canvas = await html2canvas(articleElement as HTMLElement, {
        backgroundColor: "#ffffff",
        scale: 2,
        useCORS: true,
      });

      const link = document.createElement("a");
      link.download = `post-${postId}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      
      showActionMessage("Image saved!");
    } catch (error) {
      console.error("Error saving image:", error);
      showActionMessage("Failed to save image");
    }
    setShowMoreMenu(false);
  };

  const handleMute = async () => {
    let email = getUserEmail();
    if (!email) {
      const userEmail = prompt("Enter your email:");
      if (!userEmail) return;
      localStorage.setItem("subscriberEmail", userEmail);
      setCommentEmail(userEmail);
      email = userEmail;
    }

    try {
      const response = await fetch("/api/users/mute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          muterEmail: email,
          mutedEmail: publicationName, // In real app, this would be author's email
        }),
      });

      const data = await response.json();
      if (response.ok) {
        showActionMessage(data.muted ? "Notifications muted" : "Notifications unmuted");
      }
    } catch (error) {
      console.error("Error muting:", error);
    }
    setShowMoreMenu(false);
  };

  const handleBlock = async () => {
    let email = getUserEmail();
    if (!email) {
      const userEmail = prompt("Enter your email:");
      if (!userEmail) return;
      localStorage.setItem("subscriberEmail", userEmail);
      setCommentEmail(userEmail);
      email = userEmail;
    }

    const confirmed = confirm("Are you sure you want to block this author? You won't see their content anymore.");
    if (!confirmed) return;

    try {
      const response = await fetch("/api/users/block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blockerEmail: email,
          blockedEmail: publicationName, // In real app, this would be author's email
        }),
      });

      const data = await response.json();
      if (response.ok) {
        showActionMessage(data.blocked ? "Author blocked" : "Author unblocked");
      }
    } catch (error) {
      console.error("Error blocking:", error);
    }
    setShowMoreMenu(false);
  };

  const handleReport = () => {
    setShowMoreMenu(false);
    setShowReportModal(true);
  };

  // Commenter-specific actions
  const handleFollowCommenter = async (commenterEmail: string, commenterName: string) => {
    const email = getUserEmail();
    if (!email) {
      showActionMessage("Please sign in or leave a comment first to follow users");
      setActiveCommentMenu(null);
      return;
    }

    try {
      const response = await fetch("/api/users/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          followerEmail: email,
          followedEmail: commenterEmail,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        // Update the followed commenters state
        setFollowedCommenters(prev => {
          const newSet = new Set(prev);
          if (data.following) {
            newSet.add(commenterEmail);
          } else {
            newSet.delete(commenterEmail);
          }
          return newSet;
        });
        showActionMessage(data.following ? `Now following ${commenterName}` : `Unfollowed ${commenterName}`);
      }
    } catch (error) {
      console.error("Error following commenter:", error);
    }
    setActiveCommentMenu(null);
  };

  const handleMuteCommenter = async (commenterEmail: string, commenterName: string) => {
    const email = getUserEmail();
    if (!email) {
      showActionMessage("Please sign in or leave a comment first to mute users");
      setActiveCommentMenu(null);
      return;
    }

    try {
      const response = await fetch("/api/users/mute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          muterEmail: email,
          mutedEmail: commenterEmail,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        showActionMessage(data.muted ? `Muted ${commenterName}` : `Unmuted ${commenterName}`);
      }
    } catch (error) {
      console.error("Error muting commenter:", error);
    }
    setActiveCommentMenu(null);
  };

  const handleBlockCommenter = async (commenterEmail: string, commenterName: string) => {
    const email = getUserEmail();
    if (!email) {
      showActionMessage("Please sign in or leave a comment first to block users");
      setActiveCommentMenu(null);
      return;
    }

    const confirmed = confirm(`Are you sure you want to block ${commenterName}? You won't see their comments anymore.`);
    if (!confirmed) {
      setActiveCommentMenu(null);
      return;
    }

    try {
      const response = await fetch("/api/users/block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blockerEmail: email,
          blockedEmail: commenterEmail,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        showActionMessage(data.blocked ? `Blocked ${commenterName}` : `Unblocked ${commenterName}`);
      }
    } catch (error) {
      console.error("Error blocking commenter:", error);
    }
    setActiveCommentMenu(null);
  };

  const handleReportCommenter = (commentId: string, authorName: string, authorEmail: string) => {
    setActiveCommentMenu(null);
    setReportingComment({ id: commentId, authorName, authorEmail });
    setShowReportModal(true);
  };

  const submitReport = async () => {
    const email = getUserEmail();
    if (!email) {
      alert("Please sign in or provide your email to submit a report");
      return;
    }

    if (!reportReason) {
      alert("Please select a reason for your report");
      return;
    }

    setSubmittingReport(true);
    try {
      const response = await fetch(`/api/posts/${postId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporterEmail: email,
          reporterName: getUserName(),
          reason: reportReason,
          description: reportDescription,
          commentId: reportingComment?.id || null, // Include comment ID if reporting a comment
        }),
      });

      if (response.ok) {
        showActionMessage("Report submitted. Thank you for helping keep our community safe.");
        setShowReportModal(false);
        setReportReason("");
        setReportDescription("");
        setReportingComment(null);
      } else {
        const data = await response.json();
        alert(data.error || "Failed to submit report");
      }
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("Failed to submit report");
    } finally {
      setSubmittingReport(false);
    }
  };

  const formatCount = (count: number) => {
    if (count >= 1000) {
      return (count / 1000).toFixed(1) + "K";
    }
    return count.toString();
  };

  return (
    <div className="mt-8">
      {/* Action Message Toast */}
      {actionMessage && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4">
          <Check className="h-4 w-4 text-green-400" />
          {actionMessage}
        </div>
      )}

      {/* Engagement Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4 pb-4 border-b border-gray-200">
        {likeCount > 0 && <span>{formatCount(likeCount)} Likes</span>}
        {commentCount > 0 && <span>{commentCount} Replies</span>}
        {restackCount > 0 && <span>{restackCount} Restacks</span>}
      </div>

      {/* Engagement Actions */}
      <div className="flex items-center justify-between py-3 border-b border-gray-200">
        {/* Like Button */}
        <button
          onClick={handleLike}
          className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
            liked
              ? "text-red-500 bg-red-50 hover:bg-red-100"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} />
          <span className="text-sm font-medium">{likeCount > 0 ? formatCount(likeCount) : ""}</span>
        </button>

        {/* Comment Button */}
        <button
          onClick={toggleComments}
          className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
            showComments
              ? "text-primary bg-primary/10 hover:bg-primary/20"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <MessageCircle className="h-5 w-5" />
          <span className="text-sm font-medium">{commentCount > 0 ? commentCount : ""}</span>
        </button>

        {/* Restack Button */}
        <button
          onClick={handleRestack}
          className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
            restacked
              ? "text-green-500 bg-green-50 hover:bg-green-100"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Repeat2 className={`h-5 w-5 ${restacked ? "text-green-500" : ""}`} />
          <span className="text-sm font-medium">{restackCount > 0 ? restackCount : ""}</span>
        </button>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="flex items-center gap-2 px-4 py-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <Share2 className="h-5 w-5" />
        </button>

        {/* Bookmark Button */}
        {session?.user?.email && (
          <button
            onClick={handleBookmark}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
              bookmarked
                ? "text-blue-600 bg-blue-50 hover:bg-blue-100"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Bookmark className={`h-5 w-5 ${bookmarked ? "fill-current" : ""}`} />
          </button>
        )}

        {/* More Options Button */}
        <div className="relative" ref={moreMenuRef}>
          <button
            onClick={() => setShowMoreMenu(!showMoreMenu)}
            className="flex items-center gap-2 px-3 py-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>

          {/* Dropdown Menu */}
          {showMoreMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
              <button
                onClick={handleCopyLink}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Link2 className="h-4 w-4" />
                <span>Copy link</span>
              </button>

              <button
                onClick={handleFollow}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <UserPlus className="h-4 w-4" />
                <span>{following ? "Unfollow" : "Follow"}</span>
              </button>

              <button
                onClick={handleSaveAsImage}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <ImageDown className="h-4 w-4" />
                <span>Save as image</span>
              </button>

              <div className="h-px bg-gray-100 my-2" />

              <button
                onClick={handleMute}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <VolumeX className="h-4 w-4" />
                <span>Mute</span>
              </button>

              <button
                onClick={handleBlock}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-red-600 hover:bg-red-50 transition-colors"
              >
                <Ban className="h-4 w-4" />
                <span>Block</span>
              </button>

              <button
                onClick={handleReport}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-red-600 hover:bg-red-50 transition-colors"
              >
                <Flag className="h-4 w-4" />
                <span>Report</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-6 space-y-6">
          {/* Comment Input */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                {isLoggedIn && session?.user?.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || "User"}
                    width={40}
                    height={40}
                    className="w-10 h-10 object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-sm">
                    {getUserName() ? getUserName().charAt(0).toUpperCase() : "?"}
                  </span>
                )}
              </div>
              <form onSubmit={(e) => handleSubmitComment(e)} className="flex-1 space-y-3">
                {/* Only show name/email inputs if not logged in AND don't have stored values */}
                {!isLoggedIn && (!commentName || !commentEmail) && (
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      type="text"
                      placeholder="Your name"
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      className="bg-white text-gray-900 placeholder:text-gray-500"
                    />
                    <Input
                      type="email"
                      placeholder="Your email"
                      value={commentEmail}
                      onChange={(e) => setCommentEmail(e.target.value)}
                      className="bg-white text-gray-900 placeholder:text-gray-500"
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Leave a reply..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="flex-1 bg-white text-gray-900 placeholder:text-gray-500"
                  />
                  <Button type="submit" disabled={submittingComment || !newComment.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Comments List */}
          {loadingComments ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-gray-500 text-sm">Loading comments...</p>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No comments yet. Be the first to reply!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {comments.map((comment) => (
                <div key={comment.id} className="space-y-4">
                  {/* Main Comment */}
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                      {comment.authorImage ? (
                        <Image
                          src={comment.authorImage}
                          alt={comment.authorName}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white font-bold text-sm">
                          {comment.authorName.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">{comment.authorName}</span>
                          <span className="text-sm text-gray-500">
                            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        {/* Comment Action Menu */}
                        <div className="relative" ref={activeCommentMenu === comment.id ? commentMenuRef : null}>
                          <button
                            onClick={() => setActiveCommentMenu(activeCommentMenu === comment.id ? null : comment.id)}
                            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                          >
                            <MoreHorizontal className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                          </button>
                          {activeCommentMenu === comment.id && (
                            <div className="absolute right-0 top-8 bg-white rounded-lg shadow-xl border border-gray-200 py-1 min-w-[160px] z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                              <button
                                onClick={() => handleFollowCommenter(comment.authorEmail, comment.authorName)}
                                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700 text-sm"
                              >
                                {followedCommenters.has(comment.authorEmail) ? (
                                  <><UserMinus className="h-4 w-4" />Unfollow</>
                                ) : (
                                  <><UserPlus className="h-4 w-4" />Follow</>
                                )}
                              </button>
                              <div className="border-t border-gray-100 my-1" />
                              <button
                                onClick={() => handleMuteCommenter(comment.authorEmail, comment.authorName)}
                                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700 text-sm"
                              >
                                <VolumeX className="h-4 w-4" />
                                Mute
                              </button>
                              <button
                                onClick={() => handleBlockCommenter(comment.authorEmail, comment.authorName)}
                                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700 text-sm"
                              >
                                <Ban className="h-4 w-4" />
                                Block
                              </button>
                              <button
                                onClick={() => handleReportCommenter(comment.id, comment.authorName, comment.authorEmail)}
                                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-red-600 text-sm"
                              >
                                <Flag className="h-4 w-4" />
                                Report
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-700 leading-relaxed">{comment.content}</p>
                      <button
                        onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                        className="text-sm text-primary hover:underline mt-2"
                      >
                        Reply
                      </button>

                      {/* Reply Input */}
                      {replyingTo === comment.id && (
                        <form
                          onSubmit={(e) => handleSubmitComment(e, comment.id)}
                          className="mt-3 flex gap-2"
                        >
                          <Input
                            type="text"
                            placeholder={`Reply to ${comment.authorName}...`}
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            className="flex-1 bg-gray-50 text-gray-900 placeholder:text-gray-500"
                          />
                          <Button type="submit" size="sm" disabled={submittingComment || !replyContent.trim()}>
                            <Send className="h-4 w-4" />
                          </Button>
                        </form>
                      )}
                    </div>
                  </div>

                  {/* Replies */}
                  {comment.replies && comment.replies.length > 0 && (
                    <div className="ml-12 space-y-4 border-l-2 border-gray-100 pl-4">
                      {comment.replies.map((reply) => (
                        <div key={reply.id} className="flex gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                            {reply.authorImage ? (
                              <Image
                                src={reply.authorImage}
                                alt={reply.authorName}
                                width={32}
                                height={32}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                            ) : (
                              <span className="text-white font-bold text-xs">
                                {reply.authorName.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900 text-sm">{reply.authorName}</span>
                                <span className="text-xs text-gray-500">
                                  {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                                </span>
                              </div>
                              {/* Reply Action Menu */}
                              <div className="relative" ref={activeCommentMenu === reply.id ? commentMenuRef : null}>
                                <button
                                  onClick={() => setActiveCommentMenu(activeCommentMenu === reply.id ? null : reply.id)}
                                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                  <MoreHorizontal className="h-3 w-3 text-gray-400 hover:text-gray-600" />
                                </button>
                                {activeCommentMenu === reply.id && (
                                  <div className="absolute right-0 top-6 bg-white rounded-lg shadow-xl border border-gray-200 py-1 min-w-[160px] z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                                    <button
                                      onClick={() => handleFollowCommenter(reply.authorEmail, reply.authorName)}
                                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700 text-sm"
                                    >
                                      {followedCommenters.has(reply.authorEmail) ? (
                                        <><UserMinus className="h-4 w-4" />Unfollow</>
                                      ) : (
                                        <><UserPlus className="h-4 w-4" />Follow</>
                                      )}
                                    </button>
                                    <div className="border-t border-gray-100 my-1" />
                                    <button
                                      onClick={() => handleMuteCommenter(reply.authorEmail, reply.authorName)}
                                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700 text-sm"
                                    >
                                      <VolumeX className="h-4 w-4" />
                                      Mute
                                    </button>
                                    <button
                                      onClick={() => handleBlockCommenter(reply.authorEmail, reply.authorName)}
                                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700 text-sm"
                                    >
                                      <Ban className="h-4 w-4" />
                                      Block
                                    </button>
                                    <button
                                      onClick={() => handleReportCommenter(reply.id, reply.authorName, reply.authorEmail)}
                                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-red-600 text-sm"
                                    >
                                      <Flag className="h-4 w-4" />
                                      Report
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                            <p className="text-gray-700 text-sm">{reply.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowShareModal(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold mb-4 text-gray-900">Share this post</h3>
            <p className="text-gray-600 mb-6">Share with your friends and colleagues</p>

            <div className="space-y-3">
              <button
                onClick={handleCopyLink}
                className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="font-medium text-gray-900">{copied ? "Copied!" : "Copy Link"}</span>
                <Share2 className="h-5 w-5 text-gray-600" />
              </button>

              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "")}&text=${encodeURIComponent(`Check out this post from ${publicationName}!`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <span className="font-medium text-blue-600">Share on Twitter</span>
                <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <span className="font-medium text-blue-700">Share on LinkedIn</span>
                <svg className="h-5 w-5 text-blue-700" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>

              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <span className="font-medium text-blue-800">Share on Facebook</span>
                <svg className="h-5 w-5 text-blue-800" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
            </div>

            <button
              onClick={() => setShowShareModal(false)}
              className="w-full mt-6 text-gray-500 hover:text-gray-700 text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => { setShowReportModal(false); setReportingComment(null); }}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => { setShowReportModal(false); setReportingComment(null); }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Flag className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {reportingComment ? "Report Comment" : "Report Content"}
                </h3>
                <p className="text-sm text-gray-500">
                  {reportingComment 
                    ? `Report comment by ${reportingComment.authorName}` 
                    : "Help us understand the issue"}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for reporting
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-900 focus:ring-2 focus:ring-primary focus:border-primary"
                >
                  <option value="">Select a reason...</option>
                  <option value="SPAM">Spam or misleading</option>
                  <option value="HARASSMENT">Harassment or bullying</option>
                  <option value="HATE_SPEECH">Hate speech</option>
                  <option value="MISINFORMATION">Misinformation</option>
                  <option value="VIOLENCE">Violence or threats</option>
                  <option value="COPYRIGHT">Copyright violation</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional details (optional)
                </label>
                <textarea
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Provide more context about the issue..."
                  rows={3}
                  className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                />
              </div>

              {(!commentEmail) && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your email
                  </label>
                  <Input
                    type="email"
                    value={commentEmail}
                    onChange={(e) => setCommentEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="bg-gray-50 text-gray-900 placeholder:text-gray-500"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setShowReportModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={submitReport}
                  disabled={submittingReport || !reportReason}
                  className="flex-1 bg-red-600 hover:bg-red-700"
                >
                  {submittingReport ? "Submitting..." : "Submit Report"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
