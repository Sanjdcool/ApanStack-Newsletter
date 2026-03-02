"use client";

import { useMemo } from "react";

type SponsorshipStatus = "AVAILABLE" | "PENDING" | "CONFIRMED" | "DELIVERED" | "CANCELLED";

interface Slot {
  id: string;
  slotDate: string;
  price: string;
  description: string | null;
  status: SponsorshipStatus;
  sponsorship: unknown;
}

interface SponsorshipCalendarProps {
  slots: Slot[];
  onSlotClick?: (slot: Slot) => void;
}

const STATUS_COLORS: Record<SponsorshipStatus, string> = {
  AVAILABLE: "bg-green-100 border-green-300 text-green-800",
  PENDING: "bg-yellow-100 border-yellow-300 text-yellow-800",
  CONFIRMED: "bg-blue-100 border-blue-300 text-blue-800",
  DELIVERED: "bg-purple-100 border-purple-300 text-purple-800",
  CANCELLED: "bg-gray-100 border-gray-300 text-gray-500 line-through",
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function groupSlotsByMonth(slots: Slot[]) {
  const map = new Map<string, Slot[]>();
  for (const slot of slots) {
    const d = new Date(slot.slotDate);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(slot);
  }
  return map;
}

export function SponsorshipCalendar({ slots, onSlotClick }: SponsorshipCalendarProps) {
  const grouped = useMemo(() => groupSlotsByMonth(slots), [slots]);

  if (slots.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">No sponsorship slots yet.</p>
      </div>
    );
  }

  const sortedKeys = Array.from(grouped.keys()).sort();

  return (
    <div className="space-y-6">
      {sortedKeys.map((key) => {
        const [year, monthIdx] = key.split("-").map(Number);
        const monthSlots = grouped.get(key)!.sort(
          (a, b) => new Date(a.slotDate).getTime() - new Date(b.slotDate).getTime()
        );

        return (
          <div key={key}>
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">
              {MONTH_NAMES[monthIdx]} {year}
            </h3>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {monthSlots.map((slot) => {
                const date = new Date(slot.slotDate);
                return (
                  <button
                    key={slot.id}
                    onClick={() => onSlotClick?.(slot)}
                    disabled={!onSlotClick}
                    className={`text-left rounded-lg border px-3 py-2.5 text-xs transition-opacity ${
                      STATUS_COLORS[slot.status]
                    } ${onSlotClick ? "hover:opacity-80 cursor-pointer" : "cursor-default"}`}
                  >
                    <div className="font-semibold">
                      {date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                    </div>
                    <div className="mt-0.5 font-medium">${parseFloat(slot.price).toFixed(2)}</div>
                    {slot.description && (
                      <div className="mt-1 text-xs opacity-80 line-clamp-2">{slot.description}</div>
                    )}
                    <div className="mt-1.5 capitalize opacity-70 font-medium">{slot.status.toLowerCase()}</div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Legend */}
      <div className="flex flex-wrap gap-3 pt-2">
        {(Object.entries(STATUS_COLORS) as [SponsorshipStatus, string][]).map(([status, cls]) => (
          <div key={status} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded border ${cls}`} />
            <span className="text-xs text-muted-foreground capitalize">{status.toLowerCase()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
