"use client";

import { useState, useCallback, useEffect } from "react";
import { RefreshCw, ShieldAlert, ShieldCheck, Shield, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SpamScoreResult, SpamIssue } from "@/lib/spam-score";

interface SpamScoreIndicatorProps {
  /**
   * If campaignId exists, runs via /api/campaigns/[id]/spam-check.
   * Otherwise falls back to local calculation for unsaved drafts.
   */
  campaignId?: string;
  subjectLine: string;
  htmlContent: string;
  /** Optional callback so parent UIs can block send when spam score is high. */
  onScoreChange?: (score: number | null) => void;
}

function scoreColor(score: number) {
  if (score <= 3) return "text-green-600";
  if (score <= 6) return "text-amber-500";
  return "text-red-600";
}

function scoreBg(score: number) {
  if (score <= 3) return "bg-green-50 border-green-200";
  if (score <= 6) return "bg-amber-50 border-amber-200";
  return "bg-red-50 border-red-200";
}

function ScoreIcon({ score }: { score: number }) {
  if (score <= 3) return <ShieldCheck className="h-5 w-5 text-green-600" />;
  if (score <= 6) return <Shield className="h-5 w-5 text-amber-500" />;
  return <ShieldAlert className="h-5 w-5 text-red-600" />;
}

function severityDot(severity: SpamIssue["severity"]) {
  if (severity === "high") return "bg-red-500";
  if (severity === "medium") return "bg-amber-400";
  return "bg-gray-300";
}

export function SpamScoreIndicator({
  campaignId,
  subjectLine,
  htmlContent,
  onScoreChange,
}: SpamScoreIndicatorProps) {
  const [result, setResult] = useState<SpamScoreResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setResult(null);
    onScoreChange?.(null);
  }, [campaignId, subjectLine, htmlContent, onScoreChange]);

  const runCheck = useCallback(async () => {
    setLoading(true);
    try {
      let res: SpamScoreResult;

      if (campaignId) {
        const apiRes = await fetch(`/api/campaigns/${campaignId}/spam-check`, {
          method: "POST",
        });
        if (!apiRes.ok) {
          throw new Error("Failed to run spam check");
        }
        res = await apiRes.json();
      } else {
        // Dynamic import keeps lib/spam-score out of the initial client bundle
        const { calculateSpamScore } = await import("@/lib/spam-score");
        res = calculateSpamScore({ subjectLine, htmlContent });
      }

      setResult(res);
      onScoreChange?.(res.score);
    } catch {
      onScoreChange?.(null);
    } finally {
      setLoading(false);
    }
  }, [campaignId, subjectLine, htmlContent, onScoreChange]);

  // Not yet checked
  if (!result) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Spam score</p>
        <Button variant="outline" size="sm" onClick={runCheck} disabled={loading || !htmlContent.trim()}>
          {loading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <ShieldAlert className="h-4 w-4 mr-2" />
          )}
          Check spam score
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Spam score</p>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={runCheck} disabled={loading}>
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>

      {/* Score badge */}
      <div className={`flex items-center gap-2 rounded-md border px-3 py-2 ${scoreBg(result.score)}`}>
        <ScoreIcon score={result.score} />
        <span className={`text-lg font-bold tabular-nums ${scoreColor(result.score)}`}>
          {result.score}
          <span className="text-xs font-normal text-muted-foreground">/10</span>
        </span>
        <span className="text-xs ml-auto">
          {result.score <= 3 && "Looks good"}
          {result.score > 3 && result.score <= 6 && "Could improve"}
          {result.score > 6 && "Likely flagged"}
        </span>
      </div>

      {/* Issues list */}
      {result.issues.length > 0 && (
        <ul className="space-y-1 max-h-48 overflow-y-auto">
          {result.issues.map((issue, i) => (
            <li key={i} className="flex items-start gap-2 text-xs">
              <span className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${severityDot(issue.severity)}`} />
              <span className="text-muted-foreground">{issue.message}</span>
              <span className="ml-auto shrink-0 tabular-nums text-muted-foreground/60">+{issue.points}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
