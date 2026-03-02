"use client";

import { useEffect, useState } from "react";
import { Users, Mail, MousePointerClick, Eye } from "lucide-react";
import { SubscriberGrowthChart } from "@/components/charts/subscriber-growth-chart";
import { CampaignStatsChart } from "@/components/charts/campaign-stats-chart";
import { OpenRateGauge } from "@/components/charts/open-rate-gauge";
import { TopPostsTable } from "@/components/charts/top-posts-table";

type EngagementOverview = {
  totalSubscribers: number;
  activeSubscribers: number;
  totalCampaigns: number;
  totalSent: number;
  totalOpened: number;
  totalClicked: number;
  totalBounced: number;
  avgOpenRate: number;
  avgClickRate: number;
  topPosts: {
    id: string;
    title: string;
    slug: string;
    viewCount: number;
    likeCount: number;
    publishedAt: string | null;
  }[];
};

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
      <div className="rounded-lg bg-primary/10 p-3">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold tabular-nums">{value}</p>
      </div>
    </div>
  );
}

export function AnalyticsDashboard() {
  const [overview, setOverview] = useState<EngagementOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/engagement-overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data) setOverview(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="rounded-xl border bg-card p-4 h-[88px] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border bg-card p-6 h-[360px] animate-pulse" />
          <div className="rounded-xl border bg-card p-6 h-[360px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Unable to load analytics. Make sure you have a publication set up.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Subscribers"
          value={overview.activeSubscribers.toLocaleString()}
          icon={Users}
        />
        <StatCard
          label="Emails Sent"
          value={overview.totalSent.toLocaleString()}
          icon={Mail}
        />
        <StatCard
          label="Avg Open Rate"
          value={`${overview.avgOpenRate}%`}
          icon={Eye}
        />
        <StatCard
          label="Avg Click Rate"
          value={`${overview.avgClickRate}%`}
          icon={MousePointerClick}
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SubscriberGrowthChart />
        </div>
        <OpenRateGauge rate={overview.avgOpenRate} />
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CampaignStatsChart />
        <TopPostsTable posts={overview.topPosts} />
      </div>
    </div>
  );
}
