"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, FileText, Rss, Loader2 } from "lucide-react";

interface PostImportClientProps {
  publicationId: string;
}

export default function PostImportClient({ publicationId }: PostImportClientProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [rssUrl, setRssUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [importMethod, setImportMethod] = useState<"file" | "rss">("file");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type
      const validTypes = [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
        "text/plain"
      ];
      
      if (!validTypes.includes(selectedFile.type)) {
        setError("Please upload a Word document (.docx) or text file (.txt)");
        setFile(null);
        return;
      }
      
      setFile(selectedFile);
      setError("");
    }
  };

  const handleFileImport = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      setError("Please select a file to upload");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("publicationId", publicationId);

      const response = await fetch("/api/posts/import", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Successfully imported! Created ${data.createdCount} post(s).`);
        setFile(null);
        
        // Redirect to posts after 2 seconds
        setTimeout(() => {
          router.push("/dashboard/posts");
        }, 2000);
      } else {
        setError(data.error || "Failed to import file");
      }
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRssImport = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!rssUrl.trim()) {
      setError("Please enter an RSS feed URL");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/posts/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rssUrl: rssUrl.trim(),
          publicationId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`Successfully imported ${data.createdCount} post(s) from RSS feed!`);
        setRssUrl("");
        
        // Redirect to posts after 2 seconds
        setTimeout(() => {
          router.push("/dashboard/posts");
        }, 2000);
      } else {
        setError(data.error || "Failed to import RSS feed");
      }
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Import Method Selection */}
      <div className="flex gap-4 mb-6">
        <Button
          variant={importMethod === "file" ? "default" : "outline"}
          onClick={() => setImportMethod("file")}
          className="flex-1"
        >
          <FileText className="mr-2 h-4 w-4" />
          File Upload
        </Button>
        <Button
          variant={importMethod === "rss" ? "default" : "outline"}
          onClick={() => setImportMethod("rss")}
          className="flex-1"
        >
          <Rss className="mr-2 h-4 w-4" />
          RSS Feed
        </Button>
      </div>

      {/* File Import */}
      {importMethod === "file" && (
        <Card>
          <CardHeader>
            <CardTitle>Upload Document</CardTitle>
            <CardDescription>
              Import posts from Word documents or text files
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleFileImport} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file">Select File</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".doc,.docx,.txt"
                  onChange={handleFileChange}
                />
                <p className="text-xs text-muted-foreground">
                  Supported formats: Word (.docx), Text (.txt)
                </p>
              </div>

              {file && (
                <div className="p-3 bg-muted rounded-lg flex items-center gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
                  {error}
                </div>
              )}

              {success && (
                <div className="text-sm text-green-600 bg-green-50 p-3 rounded">
                  {success}
                </div>
              )}

              <Button type="submit" disabled={loading || !file}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Import File
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* RSS Import */}
      {importMethod === "rss" && (
        <Card>
          <CardHeader>
            <CardTitle>Import from RSS Feed</CardTitle>
            <CardDescription>
              Import posts from an RSS or Atom feed URL
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRssImport} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="rssUrl">RSS Feed URL</Label>
                <Input
                  id="rssUrl"
                  type="url"
                  value={rssUrl}
                  onChange={(e) => setRssUrl(e.target.value)}
                  placeholder="https://example.com/feed.xml"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Enter the URL of an RSS or Atom feed to import posts
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Import Notes:</h4>
                <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
                  <li>Posts will be imported as drafts</li>
                  <li>You can review and edit before publishing</li>
                  <li>Images and formatting will be preserved when possible</li>
                  <li>Duplicate posts will be skipped</li>
                </ul>
              </div>

              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
                  {error}
                </div>
              )}

              {success && (
                <div className="text-sm text-green-600 bg-green-50 p-3 rounded">
                  {success}
                </div>
              )}

              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Rss className="mr-2 h-4 w-4" />
                    Import from RSS
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Help Section */}
      <Card>
        <CardHeader>
          <CardTitle>Import Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div>
            <h4 className="font-medium text-foreground mb-1">File Import:</h4>
            <p>Upload Word documents or text files. The first line will be used as the post title.</p>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-1">RSS Import:</h4>
            <p>Provide a valid RSS or Atom feed URL. All posts from the feed will be imported as drafts.</p>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-1">After Import:</h4>
            <p>All imported posts will appear as drafts. Review and publish them from the Posts page.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
