"use client";

import { useState } from "react";
import { SponsorshipCalendar } from "@/components/sponsorship-calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type SponsorshipStatus = "AVAILABLE" | "PENDING" | "CONFIRMED" | "DELIVERED" | "CANCELLED";

interface Slot {
  id: string;
  slotDate: string;
  price: string;
  description: string | null;
  status: SponsorshipStatus;
  sponsorship: unknown;
}

interface PublicSponsorClientProps {
  publicationId: string;
  publicationName: string;
  slots: Slot[];
}

export function PublicSponsorClient({
  publicationName,
  slots,
}: PublicSponsorClientProps) {
  const availableSlots = slots.filter((s) => s.status === "AVAILABLE");
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form fields
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorEmail, setSponsorEmail] = useState("");
  const [adCopy, setAdCopy] = useState("");
  const [adUrl, setAdUrl] = useState("");

  const handleSlotClick = (slot: Slot) => {
    if (slot.status === "AVAILABLE") {
      setSelectedSlot(slot);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/sponsorships/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotId: selectedSlot.id,
          sponsorName,
          sponsorEmail,
          adCopy,
          adUrl: adUrl || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card className="max-w-lg mx-auto">
        <CardContent className="pt-8 pb-8 text-center space-y-3">
          <div className="text-4xl">🎉</div>
          <h2 className="text-lg font-semibold">Inquiry Submitted!</h2>
          <p className="text-sm text-muted-foreground">
            Your sponsorship inquiry for{" "}
            <strong>{publicationName}</strong> has been received. The creator will
            review your details and get back to you at <strong>{sponsorEmail}</strong>.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {/* Available slot count */}
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{availableSlots.length}</span> slot
        {availableSlots.length !== 1 ? "s" : ""} available
      </p>

      {/* Calendar */}
      <SponsorshipCalendar slots={slots} onSlotClick={handleSlotClick} />

      {/* Inquiry form */}
      {selectedSlot && (
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle className="text-base">Book This Slot</CardTitle>
            <CardDescription>
              {new Date(selectedSlot.slotDate).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}{" "}
              · ${parseFloat(selectedSlot.price).toFixed(2)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="sponsorName">Your Name / Company</Label>
                <Input
                  id="sponsorName"
                  value={sponsorName}
                  onChange={(e) => setSponsorName(e.target.value)}
                  placeholder="Acme Corp"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sponsorEmail">Email</Label>
                <Input
                  id="sponsorEmail"
                  type="email"
                  value={sponsorEmail}
                  onChange={(e) => setSponsorEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="adCopy">Ad Copy</Label>
                <Textarea
                  id="adCopy"
                  rows={4}
                  value={adCopy}
                  onChange={(e) => setAdCopy(e.target.value)}
                  placeholder="Write your sponsorship message here…"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  The creator will review this before confirming.
                </p>
              </div>
              <div className="space-y-1">
                <Label htmlFor="adUrl">Link URL (optional)</Label>
                <Input
                  id="adUrl"
                  type="url"
                  value={adUrl}
                  onChange={(e) => setAdUrl(e.target.value)}
                  placeholder="https://yourproduct.com"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 rounded px-3 py-2">{error}</p>
              )}

              <div className="flex gap-3">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Submitting…" : "Submit Inquiry"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setSelectedSlot(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {availableSlots.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">
          No slots are currently available. Check back soon!
        </p>
      )}
    </div>
  );
}
