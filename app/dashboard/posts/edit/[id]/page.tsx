"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { useAutosave } from "@/hooks/use-autosave";

// Dynamic import for code splitting - RichTextEditor is a large component
const RichTextEditor = dynamic(() => import("@/components/ui/rich-text-editor"), {
  loading: () => <div className="h-[400px] border rounded-md animate-pulse bg-muted" />,
  ssr: false,
});

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [postId, setPostId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  // Track whether initial data has loaded before starting autosave
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Unwrap params and fetch the post data
    const init = async () => {
      const { id } = await params;
      setPostId(id);
    };
    init();
  }, [params]);

  useEffect(() => {
    if (!postId) return;
    
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${postId}`);
        if (!response.ok) {
          throw new Error("Failed to fetch post");
        }
        const post = await response.json();
        setTitle(post.title);
        setExcerpt(post.excerpt || "");
        setContent(post.contentHtml || "");
        setStatus(post.status === "PUBLISHED" ? "published" : "draft");
        setInitialized(true);
      } catch {
        setError("Failed to load post");
      } finally {
        setFetching(false);
      }
    };

    fetchPost();
  }, [postId]);

  // Autosave — only fires after initial data is loaded so we don't overwrite with blanks
  const autosaveData = useMemo(
    () => (initialized ? { title, excerpt, content } : null),
    [initialized, title, excerpt, content]
  );

  const performAutosave = useCallback(
    async (data: { title: string; excerpt: string; content: string } | null) => {
      if (!data || !postId || !data.title.trim()) return;
      const res = await fetch(`/api/posts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: data.title, excerpt: data.excerpt, content: data.content }),
      });
      if (!res.ok) throw new Error("Autosave failed");
    },
    [postId]
  );

  const { status: autosaveStatus } = useAutosave(autosaveData, performAutosave);

  // Warn user when leaving with unsaved (autosave actively working)
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (autosaveStatus === "saving" || autosaveStatus === "idle") {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [autosaveStatus]);

  const handleSubmit = async (postStatus: "draft" | "published") => {
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          excerpt,
          content,
          status: postStatus,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update post");
      }

      router.push("/dashboard/posts");
      router.refresh();
    } catch {
      setError("Failed to update post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading post...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <DashboardHeader />

      <div className="flex flex-1">
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 bg-background">
          <div className="mb-8">
            <Button variant="ghost" size="sm" asChild className="mb-4">
              <Link href="/dashboard/posts">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Posts
              </Link>
            </Button>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold">Edit Post</h1>
              {initialized && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                  {autosaveStatus === "saving" && (
                    <><Loader2 className="h-3 w-3 animate-spin" /> Saving...</>
                  )}
                  {autosaveStatus === "saved" && (
                    <><CheckCircle2 className="h-3 w-3 text-green-500" /> Saved</>
                  )}
                  {autosaveStatus === "error" && (
                    <><AlertCircle className="h-3 w-3 text-red-500" /> Save failed</>
                  )}
                </span>
              )}
            </div>
            <p className="text-muted-foreground">Update your newsletter post</p>
          </div>

          <div className="max-w-4xl">
            <Card>
              <CardHeader>
                <CardTitle>Post Details</CardTitle>
                <CardDescription>Update the details for your newsletter post</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Post Title</Label>
                  <Input
                    id="title"
                    placeholder="Enter your post title..."
                    className="text-lg"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="excerpt">Excerpt</Label>
                  <Input
                    id="excerpt"
                    placeholder="A brief summary of your post..."
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Content</Label>
                  <RichTextEditor
                    content={content}
                    onChange={setContent}
                    placeholder="Start writing your post... You can paste images directly!"
                  />
                </div>

                {error && (
                  <div className="text-sm text-red-500 bg-red-50 p-3 rounded">
                    {error}
                  </div>
                )}

                <div className="flex gap-4">
                  <Button 
                    onClick={() => handleSubmit("draft")} 
                    disabled={loading}
                    variant="outline"
                  >
                    {loading ? "Saving..." : "Save as Draft"}
                  </Button>
                  <Button 
                    onClick={() => handleSubmit("published")} 
                    disabled={loading}
                  >
                    {loading ? "Publishing..." : "Publish"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
