"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type CampaignStat = {
  id: string;
  subjectLine: string;
  sentAt: string;
  totalSent: number;
  openRate: number;
  clickRate: number;
  bounceRate: number;
};

export function CampaignStatsChart() {
  const [data, setData] = useState<CampaignStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/campaign-stats?limit=10")
      .then((res) => (res.ok ? res.json() : { data: [] }))
      .then((json) => setData(json.data))
      .finally(() => setLoading(false));
  }, []);

  const formatted = data
    .slice()
    .reverse()
    .map((c) => ({
      name:
        c.subjectLine.length > 20
          ? c.subjectLine.slice(0, 20) + "…"
          : c.subjectLine,
      "Open %": c.openRate,
      "Click %": c.clickRate,
      "Bounce %": c.bounceRate,
    }));

  return (
    <div className="rounded-xl border bg-card p-6">
      <h3 className="font-semibold text-lg mb-4">Campaign Performance</h3>

      {loading ? (
        <div className="h-[300px] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      ) : formatted.length === 0 ? (
        <div className="h-[300px] flex items-center justify-center text-muted-foreground">
          No campaigns sent yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={formatted}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" className="text-xs" angle={-15} textAnchor="end" height={60} />
            <YAxis className="text-xs" unit="%" />
            <Tooltip />
            <Legend />
            <Bar dataKey="Open %" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Click %" fill="hsl(210 80% 60%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Bounce %" fill="hsl(0 70% 60%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
