"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Loader2, AlertCircle } from "lucide-react";

export interface ChecklistItem {
  id: string;
  label: string;
  passed: boolean;
  loading?: boolean;
  critical: boolean; // if true, blocks sending until passed
}

interface CampaignChecklistProps {
  subject: string;
  htmlContent: string;
  /** Latest spam score (0-10). Null means not checked yet. */
  spamScore: number | null;
  /** Pass in whether preview has been viewed */
  previewReviewed: boolean;
  /** Number of active subscribers; pass -1 while loading */
  subscriberCount: number;
  /** Called whenever the critical-blocking state changes */
  onBlockedChange: (blocked: boolean) => void;
}

export function CampaignChecklist({
  subject,
  htmlContent,
  spamScore,
  previewReviewed,
  subscriberCount,
  onBlockedChange,
}: CampaignChecklistProps) {
  const hasSubject = subject.trim().length > 0;
  const hasContent = htmlContent.replace(/<[^>]*>/g, "").trim().length > 10;
  const requiresSpamCheck = hasSubject && hasContent;

  const items: ChecklistItem[] = [
    {
      id: "subject",
      label: "Subject line is set",
      passed: hasSubject,
      critical: true,
    },
    {
      id: "subject-length",
      label: "Subject line is under 70 characters",
      passed: hasSubject && subject.length <= 70,
      critical: false,
    },
    {
      id: "content",
      label: "Email body has content",
      passed: hasContent,
      critical: true,
    },
    {
      id: "spam-score",
      label: "Spam score is under 5",
      passed: !requiresSpamCheck || (spamScore !== null && spamScore < 5),
      critical: true,
    },
    {
      id: "subscribers",
      label: "Publication has at least 1 subscriber",
      passed: subscriberCount > 0,
      loading: subscriberCount === -1,
      critical: true,
    },
    {
      id: "preview",
      label: "Preview has been reviewed",
      passed: previewReviewed,
      critical: false,
    },
  ];

  const blocked = items.some((item) => item.critical && !item.passed && !item.loading);

  // Notify parent on every change
  useEffect(() => {
    onBlockedChange(blocked);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocked]);

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Pre-send checklist
      </p>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-2 text-sm">
            {item.loading ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />
            ) : item.passed ? (
              <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
            ) : item.critical ? (
              <XCircle className="h-4 w-4 text-red-500 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
            )}
            <span
              className={
                item.passed
                  ? "text-foreground"
                  : item.critical
                  ? "text-red-600"
                  : "text-muted-foreground"
              }
            >
              {item.label}
            </span>
          </li>
        ))}
      </ul>
      {blocked && (
        <p className="text-xs text-red-500 mt-1">
          Fix the issues above before sending.
        </p>
      )}
    </div>
  );
}
