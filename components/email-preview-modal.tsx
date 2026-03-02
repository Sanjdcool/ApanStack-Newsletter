"use client";

import { useState, useCallback, useEffect } from "react";
import { X, Smartphone, Monitor, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmailPreviewModalProps {
  campaignId?: string;
  subject?: string;
  previewText?: string;
  htmlContent?: string;
  fromName?: string;
  onClose: () => void;
}

export function EmailPreviewModal({
  campaignId,
  subject: initialSubject = "",
  previewText: initialPreviewText = "",
  htmlContent: initialHtmlContent = "",
  fromName: initialFromName = "",
  onClose,
}: EmailPreviewModalProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<"idle" | "success" | "error">("idle");
  const [subject, setSubject] = useState(initialSubject);
  const [previewText, setPreviewText] = useState(initialPreviewText);
  const [htmlContent, setHtmlContent] = useState(initialHtmlContent);
  const [fromName, setFromName] = useState(initialFromName);
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Fetch from preview API when campaignId is available but no inline content
  useEffect(() => {
    if (campaignId && !initialHtmlContent) {
      setLoadingPreview(true);
      fetch(`/api/campaigns/${campaignId}/preview`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) {
            setHtmlContent(data.html || "");
            setSubject(data.subjectLine || subject);
            setPreviewText(data.previewText || previewText);
            setFromName(data.fromName || fromName);
          }
        })
        .finally(() => setLoadingPreview(false));
    }
  }, [campaignId, initialHtmlContent, fromName, previewText, subject]);

  const handleSendTest = useCallback(async () => {
    setSending(true);
    setSendStatus("idle");
    try {
      const res = await fetch("/api/campaigns/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectLine: subject,
          previewText,
          htmlContent,
          fromName,
        }),
      });
      if (!res.ok) throw new Error("Send failed");
      setSendStatus("success");
    } catch {
      setSendStatus("error");
    } finally {
      setSending(false);
    }
  }, [subject, previewText, htmlContent, fromName]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-background rounded-xl shadow-2xl flex flex-col w-full max-w-3xl max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div>
            <h2 className="font-semibold text-lg">Email Preview</h2>
            <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-md">
              <span className="font-medium">{fromName}</span>
              {" · "}
              {subject || <span className="italic">No subject</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Viewport toggle */}
            <div className="flex rounded-md border overflow-hidden">
              <button
                onClick={() => setIsMobile(false)}
                className={`p-2 text-sm flex items-center gap-1.5 transition-colors ${
                  !isMobile
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
                aria-label="Desktop preview"
              >
                <Monitor className="h-4 w-4" />
                <span className="hidden sm:inline text-xs">Desktop</span>
              </button>
              <button
                onClick={() => setIsMobile(true)}
                className={`p-2 text-sm flex items-center gap-1.5 transition-colors ${
                  isMobile
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
                aria-label="Mobile preview"
              >
                <Smartphone className="h-4 w-4" />
                <span className="hidden sm:inline text-xs">Mobile</span>
              </button>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close preview">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Preview area */}
        <div className="flex-1 overflow-auto bg-muted/40 flex items-start justify-center p-6">
          <div
            className="bg-white rounded-md shadow-sm overflow-hidden transition-all duration-300"
            style={{ width: isMobile ? 375 : 600 }}
          >
            {loadingPreview ? (
              <div className="flex items-center justify-center h-40 text-muted-foreground text-sm gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading preview...
              </div>
            ) : htmlContent ? (
              <iframe
                srcDoc={htmlContent}
                // sandbox prevents script execution while allowing inline styles
                sandbox="allow-same-origin"
                title="Email preview"
                style={{
                  width: "100%",
                  height: isMobile ? 640 : 700,
                  border: "none",
                  display: "block",
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
                No content yet — write your email first.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t gap-3">
          <div className="text-xs text-muted-foreground">
            {isMobile ? "375px" : "600px"} viewport
            {previewText && (
              <span className="ml-2 italic truncate max-w-xs hidden sm:inline">
                Preview: {previewText}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {sendStatus === "success" && (
              <span className="text-xs text-green-600 font-medium">Test sent!</span>
            )}
            {sendStatus === "error" && (
              <span className="text-xs text-red-500 font-medium">Send failed</span>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleSendTest}
              disabled={sending || !htmlContent}
            >
              {sending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Send test email
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
