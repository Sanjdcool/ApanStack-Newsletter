"use client";

import { useState, useEffect } from "react";
import { SponsorshipCalendar } from "@/components/sponsorship-calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type SponsorshipStatus = "AVAILABLE" | "PENDING" | "CONFIRMED" | "DELIVERED" | "CANCELLED";

interface Sponsorship {
  id: string;
  sponsorName: string;
  sponsorEmail: string;
  adCopy: string;
  adUrl: string | null;
  status: SponsorshipStatus;
  price: string;
  paidAt: string | null;
  createdAt: string;
}

interface Slot {
  id: string;
  slotDate: string;
  price: string;
  description: string | null;
  status: SponsorshipStatus;
  sponsorship: Sponsorship | null;
}

interface SponsorshipManagerProps {
  publicationId: string;
}

const STATUS_LABELS: Record<SponsorshipStatus, string> = {
  AVAILABLE: "Available",
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const STATUS_COLORS: Record<SponsorshipStatus, string> = {
  AVAILABLE: "bg-green-100 text-green-800",
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  DELIVERED: "bg-purple-100 text-purple-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export function SponsorshipManager({ publicationId }: SponsorshipManagerProps) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // New slot form
  const [slotDate, setSlotDate] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const fetchSlots = async () => {
    const res = await fetch(`/api/sponsorships/slots?publicationId=${publicationId}`);
    if (res.ok) {
      const data = await res.json();
      setSlots(data.slots);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicationId]);

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/sponsorships/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicationId,
          slotDate: new Date(slotDate).toISOString(),
          price: parseFloat(price),
          description: description || undefined,
        }),
      });
      if (res.ok) {
        setSlotDate("");
        setPrice("");
        setDescription("");
        await fetchSlots();
      }
    } finally {
      setCreating(false);
    }
  };

  const handleConfirm = async (sponsorshipId: string) => {
    setActionLoading(sponsorshipId);
    try {
      await fetch(`/api/sponsorships/${sponsorshipId}/confirm`, { method: "PATCH" });
      await fetchSlots();
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeliver = async (sponsorshipId: string) => {
    setActionLoading(sponsorshipId);
    try {
      await fetch(`/api/sponsorships/${sponsorshipId}/deliver`, { method: "PATCH" });
      await fetchSlots();
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading slots…</p>;
  }

  return (
    <div className="space-y-8">
      {/* Calendar overview */}
      <SponsorshipCalendar slots={slots} />

      {/* Create new slot */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Sponsorship Slot</CardTitle>
          <CardDescription>Open a date for sponsors to book</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateSlot} className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="slotDate">Date</Label>
              <Input
                id="slotDate"
                type="date"
                value={slotDate}
                onChange={(e) => setSlotDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="slotPrice">Price (USD)</Label>
              <Input
                id="slotPrice"
                type="number"
                min="1"
                step="0.01"
                placeholder="299.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1 sm:col-span-3">
              <Label htmlFor="slotDescription">Description (optional)</Label>
              <Textarea
                id="slotDescription"
                rows={2}
                placeholder="e.g. Dedicated newsletter mention to 12,000 readers"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" disabled={creating}>
                {creating ? "Adding…" : "Add Slot"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Slot list */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          All Slots ({slots.length})
        </h3>
        {slots.length === 0 && (
          <p className="text-sm text-muted-foreground">No slots yet — add one above.</p>
        )}
        {slots.map((slot) => (
          <Card key={slot.id}>
            <CardContent className="pt-4 pb-4 px-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">
                      {new Date(slot.slotDate).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[slot.status]}`}
                    >
                      {STATUS_LABELS[slot.status]}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    ${parseFloat(slot.price).toFixed(2)}
                    {slot.description && ` · ${slot.description}`}
                  </p>
                  {slot.sponsorship && (
                    <div className="mt-2 border-l-2 border-muted pl-3 space-y-0.5">
                      <p className="text-xs font-medium">{slot.sponsorship.sponsorName}</p>
                      <p className="text-xs text-muted-foreground">{slot.sponsorship.sponsorEmail}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{slot.sponsorship.adCopy}</p>
                      {slot.sponsorship.adUrl && (
                        <p className="text-xs text-blue-600 truncate">{slot.sponsorship.adUrl}</p>
                      )}
                    </div>
                  )}
                </div>

                {slot.sponsorship && (
                  <div className="flex gap-2 shrink-0">
                    {slot.sponsorship.status === "PENDING" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleConfirm(slot.sponsorship!.id)}
                        disabled={actionLoading === slot.sponsorship.id}
                      >
                        Confirm
                      </Button>
                    )}
                    {slot.sponsorship.status === "CONFIRMED" && (
                      <Button
                        size="sm"
                        onClick={() => handleDeliver(slot.sponsorship!.id)}
                        disabled={actionLoading === slot.sponsorship.id}
                      >
                        Mark Delivered
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
