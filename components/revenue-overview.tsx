"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Users, DollarSign, RefreshCw } from "lucide-react";
import { format, parseISO } from "date-fns";

// ── Types ──────────────────────────────────────────────────────────────────

interface RevenueData {
  totalRevenue: number;
  mrr: number;
  activeSubscribers: number;
  revenueByType: Record<string, number>;
  monthlyRevenue: { month: string; revenue: number }[];
}

interface Props {
  publicationId: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function formatCurrency(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function labelForType(type: string): string {
  const labels: Record<string, string> = {
    SUBSCRIPTION: "Subscriptions",
    ONE_TIME: "One-time",
    DIGITAL_DOWNLOAD: "Downloads",
  };
  return labels[type] ?? type;
}

// ── Component ──────────────────────────────────────────────────────────────

export default function RevenueOverview({ publicationId }: Props) {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRevenue = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/monetize/revenue?publicationId=${encodeURIComponent(publicationId)}`,
      );
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? "Failed to load revenue data");
      }
      setData((await res.json()) as RevenueData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [publicationId]);

  useEffect(() => {
    fetchRevenue();
  }, [fetchRevenue]);

  // ── Loading state ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <div className="h-20 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────────
  if (error || !data) {
    return (
      <Card>
        <CardContent className="flex items-center justify-between pt-6">
          <p className="text-sm text-muted-foreground">
            {error ?? "Could not load revenue data."}
          </p>
          <Button variant="outline" size="sm" onClick={fetchRevenue}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  // ── Chart data: format month labels ─────────────────────────────────
  const chartData = data.monthlyRevenue.map((m) => ({
    month: format(parseISO(m.month + "-01"), "MMM yy"),
    revenue: m.revenue / 100, // display in dollars
  }));

  return (
    <div className="space-y-6">
      {/* ── Metric Cards ────────────────────────────────────────────── */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Total Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(data.totalRevenue)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        {/* MRR */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              MRR
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(data.mrr)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Monthly recurring revenue
            </p>
          </CardContent>
        </Card>

        {/* Active Paid Subscribers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Paid Subscribers
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {data.activeSubscribers.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>
      </div>

      {/* ── Revenue by Type ──────────────────────────────────────────── */}
      {Object.keys(data.revenueByType).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Revenue by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Object.entries(data.revenueByType).map(([type, amount]) => (
                <div
                  key={type}
                  className="flex items-center gap-2 rounded-lg border px-3 py-2"
                >
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                    {labelForType(type)}
                  </span>
                  <span className="text-sm font-medium">
                    {formatCurrency(amount)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Monthly Revenue Chart ────────────────────────────────────── */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium">
            Revenue — Last 12 Months
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={fetchRevenue}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tickFormatter={(v) => `$${v}`}
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={48}
              />
              <Tooltip
                formatter={(value: number) => [`$${value.toFixed(0)}`, "Revenue"]}
                labelStyle={{ fontSize: 12 }}
                contentStyle={{ fontSize: 12 }}
              />
              <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
