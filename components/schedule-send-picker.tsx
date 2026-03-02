"use client";

import { useState, useCallback } from "react";
import { Calendar, Clock, X, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface ScheduleSendPickerProps {
  campaignId?: string;
  subject: string;
  previewText: string;
  htmlContent: string;
  fromName: string;
  scheduledAt?: string | null;
  onScheduled: (scheduledAt: string, campaignId: string) => void;
  onCancelled: () => void;
}

// Get the user's local timezone abbreviation, e.g. "IST" or "GMT+5:30"
function getTimezoneLabel(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

// Format ISO string back to datetime-local value
function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Minimum value: 5 minutes from now
function minDatetimeLocal(): string {
  return toDatetimeLocal(new Date(Date.now() + 5 * 60 * 1000).toISOString());
}

export function ScheduleSendPicker({
  campaignId,
  subject,
  previewText,
  htmlContent,
  fromName,
  scheduledAt,
  onScheduled,
  onCancelled,
}: ScheduleSendPickerProps) {
  const [datetime, setDatetime] = useState<string>(
    scheduledAt ? toDatetimeLocal(scheduledAt) : ""
  );
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  const handleSchedule = useCallback(async () => {
    if (!datetime) {
      setError("Please choose a date and time.");
      return;
    }
    const selectedDate = new Date(datetime);
    if (selectedDate <= new Date()) {
      setError("Scheduled time must be in the future.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/campaigns/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId,
          subjectLine: subject,
          previewText,
          htmlContent,
          fromName,
          scheduledAt: selectedDate.toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to schedule");
      onScheduled(data.scheduledAt, data.campaign.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to schedule campaign");
    } finally {
      setLoading(false);
    }
  }, [datetime, campaignId, subject, previewText, htmlContent, fromName, onScheduled]);

  const handleCancel = useCallback(async () => {
    if (!campaignId) return;
    setCancelling(true);
    setError("");
    try {
      const res = await fetch("/api/campaigns/schedule", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to cancel");
      onCancelled();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel schedule");
    } finally {
      setCancelling(false);
    }
  }, [campaignId, onCancelled]);

  const isScheduled = Boolean(scheduledAt);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Calendar className="h-4 w-4 text-muted-foreground" />
        Schedule send
      </div>

      {isScheduled && (
        <div className="flex items-center gap-2 rounded-md bg-blue-50 border border-blue-200 px-3 py-2 text-sm text-blue-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Scheduled for{" "}
            <span className="font-medium">
              {new Date(scheduledAt!).toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="schedule-datetime" className="text-xs text-muted-foreground flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Date &amp; time ({getTimezoneLabel()})
        </Label>
        <input
          id="schedule-datetime"
          type="datetime-local"
          min={minDatetimeLocal()}
          value={datetime}
          onChange={(e) => setDatetime(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={handleSchedule}
          disabled={loading || !datetime}
          className="flex-1"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Calendar className="h-4 w-4 mr-2" />
          )}
          {isScheduled ? "Reschedule" : "Schedule"}
        </Button>

        {isScheduled && campaignId && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleCancel}
            disabled={cancelling}
            className="text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
          >
            {cancelling ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <X className="h-4 w-4" />
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
