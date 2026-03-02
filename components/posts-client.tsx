"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  MoreHorizontal,
  FileText,
  Upload
} from "lucide-react";
import { format } from "date-fns";

interface Post {
  id: string;
  title: string;
  excerpt: string | null;
  slug: string;
  status: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface PostsClientProps {
  posts: Post[];
  publicationName?: string;
}

type TabType = "all" | "drafts" | "scheduled" | "published" | "unlisted";

const FILTER_MAP: Record<string, TabType> = {
  published: "published",
  scheduled: "scheduled",
  draft: "drafts",
  drafts: "drafts",
};

export default function PostsClient({
  posts,
  publicationName = "My Publication",
}: PostsClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const filterParam = searchParams.get("filter") || "";
  const initialTab: TabType = FILTER_MAP[filterParam] || "all";
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    const url = tab === "all" ? "/dashboard/posts" : `/dashboard/posts?filter=${tab}`;
    router.replace(url, { scroll: false });
  };

  // Filter posts based on active tab
  const filteredPosts = useMemo(() => {
    switch (activeTab) {
      case "published":
        return posts.filter((p) => p.status === "PUBLISHED");
      case "scheduled":
        return posts.filter((p) => p.status === "SCHEDULED");
      case "drafts":
        return posts.filter((p) => p.status === "DRAFT");
      case "unlisted":
        return posts.filter((p) => p.status === "UNLISTED");
      case "all":
      default:
        return posts;
    }
  }, [posts, activeTab]);

  // Count posts by status
  const counts = useMemo(() => ({
    all: posts.length,
    published: posts.filter((p) => p.status === "PUBLISHED").length,
    scheduled: posts.filter((p) => p.status === "SCHEDULED").length,
    drafts: posts.filter((p) => p.status === "DRAFT").length,
  }), [posts]);

  const tabs: { key: TabType; label: string; count?: number }[] = [
    { key: "all", label: "All", count: counts.all },
    { key: "drafts", label: "Drafts", count: counts.drafts },
    { key: "scheduled", label: "Scheduled" },
    { key: "published", label: "Published", count: counts.published },
    { key: "unlisted", label: "Unlisted" },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Posts</h1>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/posts/import">
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
          </Link>
          <Link href="/dashboard/posts/new">
            <Button size="sm">
              <FileText className="h-4 w-4 mr-2" />
              New post
            </Button>
          </Link>
        </div>
      </div>

      {/* Horizontal Tabs */}
      <div className="border-b border-border mb-6">
        <div className="flex items-center gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`pb-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${activeTab === tab.key
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="text-muted-foreground">{tab.count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div>
          {/* Table Header */}
          <div className="flex items-center text-sm text-muted-foreground py-2 mb-4">
            <span className="flex-1">Latest</span>
            <span className="w-32 text-right">Publication</span>
            <span className="w-24 text-right">Status</span>
            <span className="w-10"></span>
          </div>

          {filteredPosts.length > 0 ? (
            <div className="space-y-2">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-start gap-4 py-4 border-b border-border hover:bg-muted/50 transition-colors group"
                >
                  <div className="w-16 h-16 bg-muted rounded flex-shrink-0 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-muted-foreground" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/dashboard/posts/edit/${post.id}`}
                      className="font-semibold text-foreground hover:underline block truncate"
                    >
                      {post.title || "Untitled"}
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1">
                      {post.excerpt
                        ? `${Math.ceil(post.excerpt.split(' ').length / 200)} min read`
                        : "No content yet"
                      }
                      {" · "}
                      Updated {format(new Date(post.updatedAt), "MMM d")}
                    </p>
                  </div>

                  <div className="w-32 text-right text-sm text-muted-foreground">
                    {publicationName}
                  </div>

                  <div className="w-24 text-right">
                    {post.status === "PUBLISHED" && (
                      <span className="text-sm text-green-600 dark:text-green-400">Published</span>
                    )}
                    {post.status === "SCHEDULED" && (
                      <span className="text-sm text-blue-600 dark:text-blue-400">Scheduled</span>
                    )}
                    {post.status === "DRAFT" && (
                      <span className="text-sm text-muted-foreground">Draft</span>
                    )}
                  </div>

                  <button className="w-10 p-2 opacity-0 group-hover:opacity-100 hover:bg-muted rounded transition-all">
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                {activeTab === "all" && "No posts yet"}
                {activeTab === "published" && "No published posts"}
                {activeTab === "scheduled" && "No scheduled posts"}
                {activeTab === "drafts" && "No drafts"}
                {activeTab === "unlisted" && "No unlisted posts"}
              </h3>
              <p className="text-muted-foreground mb-4">
                {activeTab === "drafts"
                  ? "Start writing your first post"
                  : "Posts will appear here"
                }
              </p>
              <Link href="/dashboard/posts/new">
                <Button>Write a post</Button>
              </Link>
            </div>
          )}
      </div>
    </>
  );
}
