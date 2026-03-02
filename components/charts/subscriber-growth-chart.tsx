"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Snapshot = {
  date: string;
  activeCount: number;
  totalCount: number;
  newToday: number;
  churnedToday: number;
};

const RANGE_OPTIONS = [
  { label: "7d", value: 7 },
  { label: "30d", value: 30 },
  { label: "90d", value: 90 },
] as const;

export function SubscriberGrowthChart() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchData = async (range: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/subscriber-growth?days=${range}`);
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    } finally {
      setLoading(false);
      setFetched(true);
    }
  };

  // Fetch on first render
  if (!fetched && !loading) {
    fetchData(days);
  }

  const handleRangeChange = (range: number) => {
    setDays(range);
    fetchData(range);
  };

  const formatted = data.map((d) => ({
    ...d,
    date: new Date(d.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  }));

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Subscriber Growth</h3>
        <div className="flex gap-1">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleRangeChange(opt.value)}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                days === opt.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-[300px] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      ) : formatted.length === 0 ? (
        <div className="h-[300px] flex items-center justify-center text-muted-foreground">
          No data yet. Snapshots are recorded daily.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={formatted}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" className="text-xs" />
            <YAxis className="text-xs" />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="activeCount"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              name="Active"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="totalCount"
              stroke="hsl(var(--muted-foreground))"
              strokeWidth={1}
              strokeDasharray="4 4"
              name="Total"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
