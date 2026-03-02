"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Download, Briefcase, Search, Loader2 } from "lucide-react";

interface SettingsClientProps {
  userEmail: string;
  userName: string | null;
  isJobSeeker?: boolean;
  isHiring?: boolean;
}

export default function SettingsClient({ userEmail, userName, isJobSeeker: initialIsJobSeeker = false, isHiring: initialIsHiring = false }: SettingsClientProps) {
  const [newsletterName, setNewsletterName] = useState("");
  const [fromEmail, setFromEmail] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Job mode states
  const [isJobSeeker, setIsJobSeeker] = useState(initialIsJobSeeker);
  const [isHiring, setIsHiring] = useState(initialIsHiring);
  const [jobModeLoading, setJobModeLoading] = useState<"jobSeeker" | "hiring" | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/settings");
      const data = await response.json();

      if (data.publication) {
        setNewsletterName(data.publication.name || "");
        setFromEmail(data.publication.fromEmail || "");
        setDescription(data.publication.description || "");
      }
    } catch {
      // Silently fail - settings will use defaults
    }
  };

  const toggleJobMode = async (mode: "jobSeeker" | "hiring") => {
    setJobModeLoading(mode);
    try {
      const response = await fetch("/api/jobs/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          enabled: mode === "jobSeeker" ? !isJobSeeker : !isHiring
        }),
      });

      if (response.ok) {
        if (mode === "jobSeeker") {
          setIsJobSeeker(!isJobSeeker);
        } else {
          setIsHiring(!isHiring);
        }
        setSuccess(`${mode === "jobSeeker" ? "Job Seeker" : "Hiring"} mode ${mode === "jobSeeker" ? !isJobSeeker : !isHiring ? "enabled" : "disabled"}!`);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const data = await response.json();
        setError(data.error || "Failed to update mode");
      }
    } catch {
      setError("Failed to update mode");
    } finally {
      setJobModeLoading(null);
    }
  };

  const handlePublicationSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "publication",
          data: {
            name: newsletterName,
            fromEmail,
            description,
          }
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess("Settings updated successfully!");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(data.error || "Failed to update settings");
      }
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Newsletter Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Newsletter Settings</CardTitle>
          <CardDescription>Configure your newsletter details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePublicationSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newsletter-name">Newsletter Name</Label>
              <Input
                id="newsletter-name"
                value={newsletterName}
                onChange={(e) => setNewsletterName(e.target.value)}
                placeholder="My Awesome Newsletter"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="from-email">From Email</Label>
              <Input
                id="from-email"
                type="email"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                placeholder="newsletter@yourdomain.com"
              />
              <p className="text-xs text-muted-foreground">
                This email address will appear as the sender in your newsletters
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A brief description of your newsletter"
              />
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
              <Save className="mr-2 h-4 w-4" />
              {loading ? "Saving..." : "Save Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-sm text-muted-foreground">Name</Label>
            <p className="text-sm font-medium">{userName || "Not set"}</p>
          </div>
          <div>
            <Label className="text-sm text-muted-foreground">Email</Label>
            <p className="text-sm font-medium">{userEmail}</p>
          </div>
        </CardContent>
      </Card>

      {/* Jobs & Hiring Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Jobs & Hiring
          </CardTitle>
          <CardDescription>Configure your job marketplace preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Job Seeker Mode */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-blue-500" />
                <h3 className="font-semibold">Job Seeker Mode</h3>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Enable this to browse job listings and apply to positions posted by publishers.
                Your profile will be visible to hiring publishers.
              </p>
            </div>
            <Button
              variant={isJobSeeker ? "default" : "outline"}
              size="sm"
              onClick={() => toggleJobMode("jobSeeker")}
              disabled={jobModeLoading !== null}
              className="ml-4"
            >
              {jobModeLoading === "jobSeeker" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isJobSeeker ? (
                "Enabled"
              ) : (
                "Enable"
              )}
            </Button>
          </div>

          <div className="border-t pt-6">
            {/* Hiring Mode */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-green-500" />
                  <h3 className="font-semibold">Hiring Mode</h3>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Enable this to post job listings on your publication. You can embed jobs in
                  newsletters and receive applications from job seekers.
                </p>
              </div>
              <Button
                variant={isHiring ? "default" : "outline"}
                size="sm"
                onClick={() => toggleJobMode("hiring")}
                disabled={jobModeLoading !== null}
                className="ml-4"
              >
                {jobModeLoading === "hiring" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isHiring ? (
                  "Enabled"
                ) : (
                  "Enable"
                )}
              </Button>
            </div>
          </div>

          {(isJobSeeker || isHiring) && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex flex-wrap gap-2">
                {isJobSeeker && (
                  <Link href="/jobs">
                    <Button variant="outline" size="sm">
                      <Search className="h-4 w-4 mr-2" />
                      Browse Jobs
                    </Button>
                  </Link>
                )}
                {isHiring && (
                  <Link href="/dashboard/jobs">
                    <Button variant="outline" size="sm">
                      <Briefcase className="h-4 w-4 mr-2" />
                      Manage Job Listings
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Import / Export Section */}
      <Card>
        <CardHeader>
          <CardTitle>Import / Export</CardTitle>
          <CardDescription>Manage your data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold">Import posts</h3>
              <p className="text-sm text-muted-foreground">
                Import content from Word documents, text files, or RSS feeds
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/dashboard/posts/import">
                Import
              </Link>
            </Button>
          </div>

          <div className="flex items-start justify-between pt-4 border-t">
            <div>
              <h3 className="font-semibold">Export your data</h3>
              <p className="text-sm text-muted-foreground">
                Export your posts, subscriber list, and related data. We'll send you an email when your export is ready to download.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/dashboard/export">
                <Download className="mr-2 h-4 w-4" />
                New export
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
          <CardDescription>Irreversible actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Be careful with these actions. They cannot be undone.
            </p>
            <Button variant="destructive" disabled>
              Delete Account (Coming Soon)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


