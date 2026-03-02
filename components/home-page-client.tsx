"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import SubscribeForm from "@/components/subscribe-form";
import { Search, Share2, ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { extractFirstImage, generateGradientPlaceholder } from "@/lib/image-utils";

const SubscribeModal = dynamic(() => import("@/components/subscribe-modal"), {
  ssr: false,
});

const SearchModal = dynamic(() => import("@/components/search-modal"), {
  ssr: false,
});

interface Publication {
  id: string;
  name: string;
  description: string | null;
  _count: {
    subscribers: number;
    posts: number;
  };
}

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  publishedAt: Date | string | null;
  contentHtml: string | null;
}

interface HomePageClientProps {
  publication: Publication;
  heroPost: Post | null;
  popularPosts: Post[];
  recentPosts: Post[];
}

export default function HomePageClient({
  publication,
  heroPost,
  popularPosts,
  recentPosts,
}: HomePageClientProps) {
  const [showModal, setShowModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    setShowShareModal(true);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const hasSeenModal = localStorage.getItem("hasSeenSubscribeModal");
    if (!hasSeenModal) {
      const timer = setTimeout(() => {
        setShowModal(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleCloseModal = () => {
    setShowModal(false);
    localStorage.setItem("hasSeenSubscribeModal", "true");
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            {/* Left - Empty for balance */}
            <div className="w-8 sm:w-20"></div>

            {/* Center - Publication Name with Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Mail className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-base sm:text-lg text-gray-900 max-w-[130px] sm:max-w-none truncate">
                {publication.name}
              </span>
            </Link>

            {/* Right - Actions */}
            <div className="flex items-center space-x-1 sm:space-x-3">
              <button
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                title="Search posts"
                onClick={() => setShowSearchModal(true)}
              >
                <Search className="h-5 w-5 text-gray-600" />
              </button>
              <button
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                title="Share newsletter"
                onClick={handleShare}
              >
                <Share2 className="h-5 w-5 text-gray-600" />
              </button>
              <Button size="sm" className="bg-primary hover:bg-primary/90" onClick={() => setShowModal(true)}>
                Subscribe
              </Button>
              <Link href="/auth/signin" className="hidden sm:inline text-sm text-gray-600 hover:text-gray-900">
                Sign in
              </Link>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center space-x-6 py-2 border-t overflow-x-auto whitespace-nowrap">
            <Link href="/" className="text-sm font-medium text-gray-900 border-b-2 border-primary pb-2">
              Home
            </Link>
            <Link href="/posts" className="text-sm text-gray-600 hover:text-gray-900 pb-2">
              All Posts
            </Link>
            <Link href="/mentorship" className="text-sm text-gray-600 hover:text-gray-900 pb-2 flex items-center gap-1">
              Mentorship
              <span className="text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">New</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section - Latest Post */}
      {heroPost && (
        <section className="container mx-auto px-4 py-6">
          <Link href={`/posts/${heroPost.slug}`} className="block group">
            <div className="relative rounded-xl overflow-hidden bg-gradient-to-r from-gray-700 to-gray-900 h-[400px]">
              <div className="absolute inset-0 bg-gradient-to-r from-gray-800/90 to-gray-900/70"></div>
              <div className="relative z-10 h-full flex flex-col justify-end p-8 text-white">
                <h1 className="text-3xl md:text-4xl font-bold mb-3 max-w-2xl group-hover:text-blue-300 transition-colors">
                  {heroPost.title}
                </h1>
                {heroPost.excerpt && (
                  <p className="text-gray-300 mb-4 max-w-xl">{heroPost.excerpt}</p>
                )}
                <div className="flex items-center space-x-2 text-sm">
                  <ArrowRight className="h-5 w-5" />
                  <span className="uppercase tracking-wider font-medium">Read the Latest</span>
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Most Popular Section */}
      {popularPosts.length > 0 && (
        <section className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Most Popular</h2>
            <Link href="/posts" className="text-sm text-gray-500 hover:text-gray-900 flex items-center">
              VIEW ALL
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularPosts.map((post) => {
              const imageUrl = extractFirstImage(post.contentHtml);
              const gradientBg = generateGradientPlaceholder(post.id);

              return (
                <Link
                  key={post.id}
                  href={`/posts/${post.slug}`}
                  className="group flex items-start space-x-3 p-3 rounded-lg hover:bg-white transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary line-clamp-2 text-sm">
                      {post.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                        : ""}{" "}
                      · {publication.name}
                    </p>
                  </div>
                  <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden relative">
                    {imageUrl ? (
                      <Image src={imageUrl} alt={post.title} fill sizes="64px" className="object-cover" />
                    ) : (
                      <div className="w-full h-full" style={{ background: gradientBg }} />
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Content Area */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Posts */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent posts</h2>
              <div className="flex items-center space-x-3">
                <button
                  className="p-2 hover:bg-white rounded-full transition-colors"
                  title="Search posts"
                  onClick={() => setShowSearchModal(true)}
                >
                  <Search className="h-5 w-5 text-gray-500" />
                </button>
                <Link href="/posts" className="text-sm text-gray-500 hover:text-gray-900">
                  VIEW ALL
                </Link>
              </div>
            </div>

            <div className="space-y-0">
              {recentPosts.map((post, index) => {
                const imageUrl = extractFirstImage(post.contentHtml);
                const gradientBg = generateGradientPlaceholder(post.id);

                return (
                  <Link
                    key={post.id}
                    href={`/posts/${post.slug}`}
                    className={`group flex items-start space-x-4 py-6 ${
                      index !== recentPosts.length - 1 ? "border-b border-gray-200" : ""
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary mb-2">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="text-gray-600 text-sm line-clamp-2 mb-2">{post.excerpt}</p>
                      )}
                      <p className="text-xs text-gray-500 uppercase">
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })
                          : ""}{" "}
                        · {publication.name}
                      </p>
                    </div>
                    <div className="w-32 h-24 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden relative">
                      {imageUrl ? (
                        <Image src={imageUrl} alt={post.title} fill sizes="128px" className="object-cover" />
                      ) : (
                        <div className="w-full h-full" style={{ background: gradientBg }} />
                      )}
                    </div>
                  </Link>
                );
              })}

              {recentPosts.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <p>No posts yet. Check back soon!</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Subscribe Form Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-primary/5 to-purple-500/5 p-6 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                    <Mail className="h-7 w-7 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 text-lg leading-tight truncate">{publication.name}</h3>
                    <p className="text-gray-500 text-sm mt-0.5 line-clamp-1">
                      {publication.description || "Newsletter"}
                    </p>
                  </div>
                </div>
              </div>
              <div id="subscribe" className="p-6 scroll-mt-20">
                <h4 className="font-semibold text-gray-900 text-base mb-1">Subscribe to get updates</h4>
                <p className="text-gray-500 text-sm mb-4">Free. Unsubscribe anytime.</p>
                <SubscribeForm />
              </div>
            </div>

            {/* Recommendations */}
            <div className="mt-6">
              <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wide mb-4">Recommendations</h3>
              <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-gradient-to-br from-primary via-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{publication.name}</p>
                    <p className="text-xs text-gray-500 truncate">{publication.description || "Newsletter"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8 mt-8 bg-white">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          <p>&copy; {new Date().getFullYear()} {publication.name}. All rights reserved.</p>
          <Link href="/auth/signin" className="text-primary hover:underline mt-2 inline-block">
            Publisher Login
          </Link>
        </div>
      </footer>

      {/* Subscribe Modal - Shows on first visit */}
      <SubscribeModal isOpen={showModal} onClose={handleCloseModal} />

      {/* Search Modal */}
      <SearchModal isOpen={showSearchModal} onClose={() => setShowSearchModal(false)} />

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowShareModal(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold mb-4 text-gray-900">Share {publication.name}</h3>
            <p className="text-gray-600 mb-6">Share this newsletter with your friends and colleagues</p>

            <div className="space-y-3">
              <button
                onClick={handleCopyLink}
                className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="font-medium text-gray-900">{copied ? "Copied!" : "Copy Link"}</span>
                <Share2 className="h-5 w-5 text-gray-600" />
              </button>

              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                  typeof window !== "undefined" ? window.location.href : ""
                )}&text=${encodeURIComponent(`Check out ${publication.name}!`)}`}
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
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                  typeof window !== "undefined" ? window.location.href : ""
                )}`}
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
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  typeof window !== "undefined" ? window.location.href : ""
                )}`}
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
              className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
