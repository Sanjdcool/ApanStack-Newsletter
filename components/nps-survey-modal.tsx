"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface NpsSurveyModalProps {
  userId: string;
  createdAtIso: string;
}

type SurveyStatus = {
  status: "dismissed" | "submitted";
  snoozeUntil?: number;
  updatedAt: number;
};

const DAYS_MS = 24 * 60 * 60 * 1000;
const PROMPT_AFTER_DAYS = 7;
const SNOOZE_DAYS = 3;

export default function NpsSurveyModal({ userId, createdAtIso }: NpsSurveyModalProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const storageKey = useMemo(() => `creator_nps_status_${userId}`, [userId]);

  useEffect(() => {
    const createdAt = new Date(createdAtIso).getTime();
    if (Number.isNaN(createdAt)) return;

    const eligibleAt = createdAt + PROMPT_AFTER_DAYS * DAYS_MS;
    if (Date.now() < eligibleAt) return;

    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as SurveyStatus;
        if (parsed.status === "submitted") return;
        if (parsed.status === "dismissed" && parsed.snoozeUntil && Date.now() < parsed.snoozeUntil) {
          return;
        }
      }
    } catch {
      // Ignore malformed localStorage and continue opening modal.
    }

    setIsOpen(true);
  }, [createdAtIso, storageKey]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const persistStatus = (status: SurveyStatus) => {
    localStorage.setItem(storageKey, JSON.stringify(status));
  };

  const handleDismiss = () => {
    persistStatus({
      status: "dismissed",
      snoozeUntil: Date.now() + SNOOZE_DAYS * DAYS_MS,
      updatedAt: Date.now(),
    });
    setIsOpen(false);
  };

  const handleSubmit = async () => {
    if (score === null) {
      setError("Please select a score from 0 to 10.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "NPS",
          score,
          body: comment.trim(),
          page: pathname || "/dashboard",
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit feedback");
      }

      persistStatus({
        status: "submitted",
        updatedAt: Date.now(),
      });

      setSubmitted(true);
      setTimeout(() => {
        setIsOpen(false);
      }, 1200);
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Failed to submit feedback";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleDismiss} aria-hidden="true" />

      <div className="relative w-full max-w-2xl rounded-xl border bg-background p-6 shadow-2xl">
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-3 rounded-md p-2 text-muted-foreground hover:bg-muted"
          aria-label="Close NPS survey"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-8 text-center">
            <h2 className="text-xl font-semibold">Thanks for the feedback</h2>
            <p className="mt-2 text-sm text-muted-foreground">We use this to improve creator onboarding.</p>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-semibold">How likely are you to recommend Letterstack?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              0 means not at all likely, 10 means extremely likely.
            </p>

            <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-11">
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
                  aria-pressed={score === value}
                >
                  {value}
                </button>
              ))}
            </div>

            <p className="mt-4 text-sm text-muted-foreground">What is the main reason for your score? (optional)</p>
            <Textarea
              className="mt-2"
              placeholder="Share one thing that worked or felt difficult..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

            <div className="mt-6 flex items-center justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleDismiss}>
                Ask me later
              </Button>
              <Button type="button" onClick={handleSubmit} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit feedback"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
