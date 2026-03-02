"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageSquarePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Toast } from "@/components/ui/toast";

type FeedbackKind = "BUG" | "FEATURE" | "NPS";

export default function DashboardFeedbackFab() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<FeedbackKind>("FEATURE");
  const [score, setScore] = useState<number | null>(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [open]);

  const handleSubmit = async () => {
    if (!body.trim()) {
      setError("Please add some feedback before submitting.");
      return;
    }

    if (feedbackType === "NPS" && score === null) {
      setError("Please select an NPS score from 0 to 10.");
      return;
    }

    const payload = {
      type: feedbackType,
      body: body.trim(),
      page: pathname || "/dashboard",
      ...(feedbackType === "NPS" && score !== null ? { score } : {}),
    };

    try {
      setSubmitting(true);
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not submit feedback");
      }

      setError("");
      setBody("");
      setScore(null);
      setFeedbackType("FEATURE");
      setOpen(false);
      setToastMessage("Feedback submitted. Thank you.");
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Could not submit feedback";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-40">
        <Button onClick={() => setOpen(true)} className="shadow-lg">
          <MessageSquarePlus className="mr-2 h-4 w-4" />
          Give Feedback
        </Button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden="true" />

          <div className="relative w-full max-w-xl rounded-xl border bg-background p-6 shadow-2xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 rounded-md p-2 text-muted-foreground hover:bg-muted"
              aria-label="Close feedback modal"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-xl font-semibold">Give Feedback</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tell us what is working and what needs improvement.
            </p>

            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">Type</p>
              <div className="flex flex-wrap gap-2">
                {(["FEATURE", "BUG", "NPS"] as FeedbackKind[]).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setFeedbackType(kind)}
                    className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                      feedbackType === kind
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    {kind}
                  </button>
                ))}
              </div>
            </div>

            {feedbackType === "NPS" && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium">NPS score</p>
                <div className="grid grid-cols-6 gap-2 sm:grid-cols-11">
                  {Array.from({ length: 11 }, (_, i) => i).map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setScore(value)}
                      className={`rounded-md border px-2 py-2 text-sm font-medium transition-colors ${
                        score === value
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4">
              <p className="mb-2 text-sm font-medium">Details</p>
              <Textarea
                placeholder="Describe the issue, friction, or requested feature..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? "Saving..." : "Save Feedback"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toastMessage} show={!!toastMessage} onClose={() => setToastMessage("")} />
    </>
  );
}
