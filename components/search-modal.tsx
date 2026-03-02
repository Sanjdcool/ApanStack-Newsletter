"use client";

import { useState, useEffect } from "react";
import { X, Search } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { extractFirstImage, generateGradientPlaceholder } from "@/lib/image-utils";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  publishedAt: Date | null;
  contentHtml: string | null;
}

interface Publication {
  id: string;
  name: string;
  description: string | null;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<Post[]>([]);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [publication, setPublication] = useState<Publication | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch recent posts and publication info when modal opens
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      
      // Fetch recent posts for default view
      const fetchRecentData = async () => {
        try {
          const response = await fetch("/api/public/homepage");
          const data = await response.json();
          if (data.publication) {
            setPublication(data.publication);
            setRecentPosts(data.recentPosts?.slice(0, 6) || []);
          }
        } catch {
          // Silently fail - search will still work
        }
      };
      
      fetchRecentData();
      
      // Focus on input when modal opens
      setTimeout(() => {
        const input = document.getElementById("search-input");
        if (input) input.focus();
      }, 100);
    } else {
      document.body.style.overflow = "unset";
      setSearchQuery("");
      setResults([]);
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    const searchPosts = async () => {
      if (searchQuery.trim().length < 2) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        const data = await response.json();
        setResults(data.posts || []);
      } catch {
        // Silently fail - search will show no results
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(() => {
      searchPosts();
    }, 300);

    return () => clearTimeout(debounce);
  }, [searchQuery]);

  if (!isOpen) return null;

  const displayPosts = searchQuery.trim().length >= 2 ? results : recentPosts;
  const showingSearchResults = searchQuery.trim().length >= 2;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-20"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          onClose();
        }
      }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Search Header */}
        <div className="sticky top-0 bg-white border-b p-4 z-10">
          <h2 id="search-modal-title" className="sr-only">Search posts and people</h2>
          <div className="flex items-center space-x-3 bg-gray-100 rounded-lg px-3">
            <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
            <Input
              id="search-input"
              type="text"
              placeholder="Search people and posts"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 border-0 bg-transparent focus-visible:ring-0 text-base text-gray-900 placeholder:text-gray-500"
              aria-label="Search for posts and people"
              autoComplete="off"
            />
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              aria-label="Close search modal"
            >
              <X className="h-5 w-5 text-gray-500" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Search Results */}
        <div className="overflow-y-auto max-h-[calc(80vh-80px)] p-4">
          {/* People Section - Show publication as author */}
          {publication && !showingSearchResults && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">PEOPLE</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50">
                  <div className="w-10 h-10 bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-semibold text-sm">
                      {publication.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-gray-900">{publication.name}</p>
                    {publication.description && (
                      <p className="text-sm text-gray-500 truncate">{publication.description}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Posts Section */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">
              {showingSearchResults ? "SEARCH RESULTS" : "RECENT POSTS"}
            </h3>
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : displayPosts.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  {showingSearchResults ? "No posts found" : "No recent posts"}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {displayPosts.map((post) => {
                  const imageUrl = extractFirstImage(post.contentHtml);
                  const gradientBg = generateGradientPlaceholder(post.id);
                  
                  return (
                    <Link
                      key={post.id}
                      href={`/posts/${post.slug}`}
                      onClick={onClose}
                      className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="relative w-16 h-16 flex-shrink-0 rounded overflow-hidden">
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={post.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className={`w-full h-full ${gradientBg}`} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-medium text-sm text-gray-900 line-clamp-2 mb-1">
                          {post.title}
                        </h4>
                        {post.excerpt && (
                          <p className="text-xs text-gray-500 line-clamp-1">{post.excerpt}</p>
                        )}
                        {post.publishedAt && (
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(post.publishedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


