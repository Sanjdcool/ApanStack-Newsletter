"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save, CheckCircle, Send, Eye, Calendar } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { SubjectLineEditor } from "@/components/subject-line-editor";
import { EmailPreviewModal } from "@/components/email-preview-modal";
import { ScheduleSendPicker } from "@/components/schedule-send-picker";
import { CampaignChecklist } from "@/components/campaign-checklist";
import { SpamScoreIndicator } from "@/components/spam-score-indicator";

// Dynamic import for code splitting - RichTextEditor is a large component
const RichTextEditor = dynamic(() => import("@/components/ui/rich-text-editor"), {
  loading: () => <div className="h-[400px] border rounded-md animate-pulse bg-muted" />,
  ssr: false,
});

export default function NewCampaignPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const campaignId = searchParams.get("id");
  
  const [subject, setSubject] = useState("");
  const [fromName, setFromName] = useState("");
  const [preview, setPreview] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [savedCampaignId, setSavedCampaignId] = useState<string | null>(campaignId);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSendConfirm, setShowSendConfirm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewReviewed, setPreviewReviewed] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState(-1);
  const [scheduledAt, setScheduledAt] = useState<string | null>(null);
  const [spamScore, setSpamScore] = useState<number | null>(null);
  const [checklistBlocked, setChecklistBlocked] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);

  // Fetch subscriber count for checklist
  useEffect(() => {
    fetch("/api/analytics/engagement-overview")
      .then((r) => r.json())
      .then((d) => setSubscriberCount(d.data?.activeSubscribers ?? 0))
      .catch(() => setSubscriberCount(0));
  }, []);

  // Load existing campaign if editing
  useEffect(() => {
    if (campaignId) {
      loadCampaign(campaignId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaignId]);

  // Track unsaved changes
  useEffect(() => {
    if (savedCampaignId && lastSaved) {
      setHasUnsavedChanges(true);
    }
  }, [subject, fromName, preview, content, savedCampaignId, lastSaved]);

  const loadCampaign = async (id: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/campaigns/${id}`);
      const data = await res.json();

      if (res.ok && data.campaign) {
        setSubject(data.campaign.subjectLine);
        setPreview(data.campaign.previewText || "");
        setFromName(data.campaign.fromName || "");
        setContent(data.campaign.htmlContent);
        setLastSaved(new Date(data.campaign.updatedAt));
        setHasUnsavedChanges(false);
      } else {
        setError(data.error || "Failed to load campaign");
      }
    } catch (err) {
      setError("Failed to load campaign");
    } finally {
      setLoading(false);
    }
  };

  // Calculate preview text metrics
  const previewMetrics = useMemo(() => {
    const length = preview.length;
    const mobileLimit = 50;
    const desktopLimit = 140;
    const optimalMin = 40;
    const optimalMax = 90;

    return {
      length,
      mobilePreview: preview.slice(0, mobileLimit) + (length > mobileLimit ? "..." : ""),
      desktopPreview: preview.slice(0, desktopLimit) + (length > desktopLimit ? "..." : ""),
      optimal: length >= optimalMin && length <= optimalMax,
      warning: length > desktopLimit ? "Preview text is too long for most email clients" : 
               length > 0 && length < 40 ? "Consider adding more text for better engagement" : null
    };
  }, [preview]);

  // Auto-generate preview text from content if empty
  const autoPreviewText = useMemo(() => {
    if (preview.trim()) return null;
    if (!content) return "Add preview text to improve email open rates";
    
    // Strip HTML tags and get first 90 characters
    const textContent = content.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    return textContent.slice(0, 90) + (textContent.length > 90 ? "..." : "");
  }, [content, preview]);

  const handleSendTest = async () => {
    if (!subject.trim()) {
      setError("Email subject is required");
      return;
    }

    setError("");
    setSuccess("");
    setSendingTest(true);

    try {
      const res = await fetch("/api/campaigns/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectLine: subject,
          previewText: preview,
          htmlContent: content,
          fromName,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(data.message || "Test email sent successfully!");
        setTimeout(() => setSuccess(""), 5000);
      } else {
        setError(data.error || "Failed to send test email");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setSendingTest(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!subject.trim()) {
      setError("Email subject is required");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: savedCampaignId,
          subjectLine: subject,
          previewText: preview,
          htmlContent: content,
          fromName,
          status: "DRAFT",
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSavedCampaignId(data.campaign.id);
        setLastSaved(new Date());
        setHasUnsavedChanges(false);
        setSuccess("Draft saved successfully!");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(data.error || "Failed to save draft");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Auto-save every 30 seconds if there are unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges || !subject.trim()) return;

    const autoSaveTimer = setTimeout(() => {
      handleSaveDraft();
    }, 30000);

    return () => clearTimeout(autoSaveTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasUnsavedChanges, subject, preview, content, fromName]);

  const handleScheduleSend = async () => {
    if (!subject.trim()) {
      setError("Email subject is required");
      return;
    }

    if (!content.trim()) {
      setError("Email content is required");
      return;
    }

    // Show confirmation dialog
    setShowSendConfirm(true);
  };

  const handleConfirmSend = async () => {
    setShowSendConfirm(false);
    setError("");
    setSuccess("");
    setSending(true);

    try {
      const res = await fetch("/api/campaigns/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: savedCampaignId,
          subjectLine: subject,
          previewText: preview,
          htmlContent: content,
          fromName,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(`✓ ${data.message}`);
        setTimeout(() => {
          router.push("/dashboard/campaigns");
        }, 2000);
      } else {
        setError(data.error || "Failed to send campaign");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Navigation */}
      <DashboardHeader />

      <div className="flex flex-1">
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 bg-background">
          <div className="mb-8">
            <Button variant="ghost" size="sm" asChild className="mb-4">
              <Link href="/dashboard/campaigns">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Campaigns
              </Link>
            </Button>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  {savedCampaignId ? "Edit Campaign" : "Create Campaign"}
                </h1>
                <p className="text-muted-foreground">Send an email campaign to your subscribers</p>
              </div>
              {lastSaved && (
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  {hasUnsavedChanges ? (
                    <>
                      <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse"></div>
                      <span>Unsaved changes</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>
                        Saved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="max-w-4xl">
            <Card>
              <CardHeader>
                <CardTitle>Campaign Details</CardTitle>
                <CardDescription>Configure your email campaign</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <SubjectLineEditor
                  value={subject}
                  onChange={setSubject}
                  fromName={fromName || "Your Newsletter"}
                />

                <div className="space-y-2">
                  <Label htmlFor="from-name">From Name</Label>
                  <Input
                    id="from-name"
                    placeholder="Your Name"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="preview">Preview Text</Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        Appears after the subject line in email clients
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`font-medium ${
                        previewMetrics.optimal ? "text-green-600" : 
                        preview.length > 140 ? "text-red-600" : 
                        preview.length > 0 ? "text-amber-600" : "text-muted-foreground"
                      }`}>
                        {previewMetrics.length}/140
                      </span>
                    </div>
                  </div>
                  
                  <Input
                    id="preview"
                    placeholder="Add preview text..."
                    value={preview}
                    onChange={(e) => setPreview(e.target.value.slice(0, 140))}
                    maxLength={140}
                  />

                  {previewMetrics.warning && (
                    <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 p-2 rounded">
                      ⚠ {previewMetrics.warning}
                    </div>
                  )}

                  {autoPreviewText && (
                    <div className="text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 p-2 rounded">
                      💡 <strong>Auto-preview:</strong> {autoPreviewText}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Email Content</Label>
                  <RichTextEditor
                    content={content}
                    onChange={setContent}
                    placeholder="Start writing your email campaign..."
                  />
                </div>

                {error && (
                  <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 p-3 rounded">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 p-3 rounded">
                    {success}
                  </div>
                )}

                <div className="flex gap-3 flex-wrap">
                  <Button onClick={handleSaveDraft} disabled={loading || sendingTest || sending} variant="outline">
                    <Save className="mr-2 h-4 w-4" />
                    {loading ? "Saving..." : "Save Draft"}
                  </Button>
                  <Button
                    onClick={() => { setShowPreview(true); setPreviewReviewed(true); }}
                    disabled={!content.trim()}
                    variant="outline"
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Preview
                  </Button>
                  <Button
                    onClick={() => setShowScheduler((v) => !v)}
                    variant="outline"
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {scheduledAt ? "Rescheduled" : "Schedule"}
                  </Button>
                  <Button 
                    onClick={handleScheduleSend} 
                    disabled={loading || sendingTest || sending || !subject.trim() || !content.trim() || checklistBlocked} 
                    variant="default"
                  >
                    <Send className="mr-2 h-4 w-4" />
                    {sending ? "Sending..." : "Send Now"}
                  </Button>
                </div>

                {/* Inline scheduler panel */}
                {showScheduler && (
                  <div className="rounded-lg border p-4 bg-muted/30">
                    <ScheduleSendPicker
                      campaignId={savedCampaignId ?? undefined}
                      subject={subject}
                      previewText={preview}
                      htmlContent={content}
                      fromName={fromName}
                      scheduledAt={scheduledAt}
                      onScheduled={(at, id) => {
                        setScheduledAt(at);
                        setSavedCampaignId(id);
                        setShowScheduler(false);
                      }}
                      onCancelled={() => setScheduledAt(null)}
                    />
                  </div>
                )}

                {/* Pre-send checklist */}
                <div className="rounded-lg border p-4 bg-muted/30">
                  <CampaignChecklist
                    subject={subject}
                    htmlContent={content}
                    spamScore={spamScore}
                    previewReviewed={previewReviewed}
                    subscriberCount={subscriberCount}
                    onBlockedChange={setChecklistBlocked}
                  />
                </div>

                {/* Spam score checker */}
                <div className="rounded-lg border p-4 bg-muted/30">
                  <SpamScoreIndicator
                    campaignId={savedCampaignId ?? undefined}
                    subjectLine={subject}
                    htmlContent={content}
                    onScoreChange={setSpamScore}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Email Preview Modal */}
      {showPreview && (
        <EmailPreviewModal
          campaignId={savedCampaignId ?? undefined}
          subject={subject}
          previewText={preview}
          htmlContent={content}
          fromName={fromName || "Your Newsletter"}
          onClose={() => setShowPreview(false)}
        />
      )}

      {/* Send Confirmation Modal */}
      {showSendConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background border border-border rounded-lg p-6 max-w-md mx-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-2">Send Campaign?</h3>
            <p className="text-muted-foreground mb-4">
              This will send your email campaign to all active subscribers.
            </p>
            <div className="bg-muted/50 dark:bg-muted/30 p-3 rounded mb-4">
              <p className="text-sm font-medium">{subject}</p>
              {preview && (
                <p className="text-xs text-muted-foreground mt-1">{preview}</p>
              )}
            </div>
            <div className="flex gap-3 justify-end">
              <Button 
                variant="outline" 
                onClick={() => setShowSendConfirm(false)}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleConfirmSend}
                disabled={sending}
              >
                {sending ? "Sending..." : "Send Campaign"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
