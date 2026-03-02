"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Publication {
  id: string;
  name: string;
  description: string | null;
}

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  publishedAt: Date | null;
  viewCount: number;
  likeCount: number;
  commentCount: number;
}

interface Pagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasMore: boolean;
}

type FilterType = "latest" | "top" | "discussions";

export default function AllPostsPage() {
  const [publication, setPublication] = useState<Publication | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterType>("latest");
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const response = await fetch(`/api/public/posts?page=${currentPage}&limit=20`);
        const data = await response.json();
        
        if (data.publication) {
          setPublication(data.publication);
          setPosts(data.posts || []);
          setPagination(data.pagination);
        }
      } catch {
        // Silently fail - page will show empty state
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [currentPage]);

  const getFilteredPosts = () => {
    switch (activeFilter) {
      case "top":
        // Sort by engagement: views + likes * 2 + comments * 3
        return [...posts].sort((a, b) => {
          const scoreA = a.viewCount + (a.likeCount * 2) + (a.commentCount * 3);
          const scoreB = b.viewCount + (b.likeCount * 2) + (b.commentCount * 3);
          return scoreB - scoreA;
        });
      case "discussions":
        // Filter posts with comments and sort by comment count
        return [...posts]
          .filter(post => post.commentCount > 0)
          .sort((a, b) => b.commentCount - a.commentCount);
      case "latest":
      default:
        return posts;
    }
  };

  const filteredPosts = getFilteredPosts();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!publication) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No newsletter available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            {/* Left Spacer for balance */}
            <div className="w-20" />

            {/* Center - Publication Name */}
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Mail className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-lg text-gray-900">{publication.name}</span>
            </Link>

            {/* Right - Actions */}
            <div className="flex items-center space-x-3">
              <Link href="/auth/signin" className="text-sm text-gray-600 hover:text-gray-900">
                Sign in
              </Link>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center space-x-6 py-2 border-t">
            <Link href="/" className="text-sm text-gray-600 hover:text-gray-900 pb-2">
              Home
            </Link>
            <Link href="/posts" className="text-sm font-medium text-gray-900 border-b-2 border-primary pb-2">
              All Posts
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link 
            href="/" 
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>

          {/* Page Title */}
          <h1 className="text-3xl md:text-4xl font-bold mb-2">All Posts</h1>

          {/* Filter Tabs */}
          <div className="flex items-center space-x-1 mb-8 bg-gray-100 rounded-lg p-1 inline-flex">
            <button
              onClick={() => setActiveFilter("latest")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeFilter === "latest"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Latest
            </button>
            <button
              onClick={() => setActiveFilter("top")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeFilter === "top"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Top
            </button>
            <button
              onClick={() => setActiveFilter("discussions")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeFilter === "discussions"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Discussions
            </button>
          </div>

          {/* Posts List */}
          {filteredPosts.length > 0 ? (
            <>
              <div className="space-y-0">
                {filteredPosts.map((post, index) => (
                  <Link
                    key={post.id}
                    href={`/posts/${post.slug}`}
                    className={`group flex items-start space-x-4 py-6 bg-white hover:bg-gray-50 px-6 transition-colors ${
                      index !== filteredPosts.length - 1 ? "border-b border-gray-200" : ""
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <h2 className="font-bold text-xl text-gray-900 group-hover:text-primary mb-2">
                        {post.title}
                      </h2>
                      {post.excerpt && (
                        <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                          {post.excerpt}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 uppercase">
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                              month: "long",
                              day: "numeric",
                              year: "numeric"
                            })
                          : ""}
                      </p>
                    </div>
                    {/* Thumbnail */}
                    <div className="w-32 h-24 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
                      <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100"></div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8 pt-6 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  
                  <span className="text-sm text-gray-600 px-4">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => p + 1)}
                    disabled={!pagination.hasMore}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg">
              <p className="text-gray-500">No posts available yet. Check back soon!</p>
            </div>
          )}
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
    </div>
  );
}

