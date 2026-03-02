"use client";

import { useState } from "react";
import { Zap, Building2, CheckCircle2, Loader2, ExternalLink, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UpgradeModal } from "@/components/upgrade-modal";

interface BillingClientProps {
  currentTier: "FREE" | "PRO" | "BUSINESS";
  email: string;
  hasStripeAccount: boolean;
  subscriberCount: number;
  campaignsSentThisMonth: number;
}

const TIER_META = {
  FREE: {
    label: "Free",
    description: "Get started with the basics",
    color: "text-muted-foreground",
    icon: null,
    limits: { subscribers: 500, campaigns: 2 },
  },
  PRO: {
    label: "Pro",
    description: "For growing newsletters",
    color: "text-primary",
    icon: Zap,
    limits: { subscribers: 10000, campaigns: 30 },
  },
  BUSINESS: {
    label: "Business",
    description: "Unlimited scale",
    color: "text-purple-600",
    icon: Building2,
    limits: { subscribers: Infinity, campaigns: Infinity },
  },
} as const;

const FEATURES_BY_TIER: Record<
  "FREE" | "PRO" | "BUSINESS",
  { label: string; included: boolean }[]
> = {
  FREE: [
    { label: "Up to 500 subscribers", included: true },
    { label: "2 campaigns per month", included: true },
    { label: "Drip sequences", included: false },
    { label: "AI writing assistant", included: false },
    { label: "Paid content & paywalls", included: false },
    { label: "Custom domain", included: false },
  ],
  PRO: [
    { label: "Up to 10,000 subscribers", included: true },
    { label: "30 campaigns per month", included: true },
    { label: "Drip sequences", included: true },
    { label: "AI writing assistant", included: true },
    { label: "Paid content & paywalls", included: true },
    { label: "Custom domain", included: true },
  ],
  BUSINESS: [
    { label: "Unlimited subscribers", included: true },
    { label: "Unlimited campaigns", included: true },
    { label: "Drip sequences", included: true },
    { label: "AI writing assistant", included: true },
    { label: "Paid content & paywalls", included: true },
    { label: "Custom domain", included: true },
  ],
};

export function BillingClient({
  currentTier,
  email,
  hasStripeAccount,
  subscriberCount,
  campaignsSentThisMonth,
}: BillingClientProps) {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [portalError, setPortalError] = useState("");

  const meta = TIER_META[currentTier];
  const Icon = meta.icon;
  const limits = meta.limits;

  const subPct =
    limits.subscribers === Infinity
      ? 0
      : Math.min((subscriberCount / limits.subscribers) * 100, 100);
  const campPct =
    limits.campaigns === Infinity
      ? 0
      : Math.min((campaignsSentThisMonth / limits.campaigns) * 100, 100);

  const handleManageBilling = async () => {
    setOpeningPortal(true);
    setPortalError("");
    try {
      const res = await fetch("/api/billing/portal");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to open portal");
      window.location.href = data.url;
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setOpeningPortal(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Current plan card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {Icon && <Icon className={`h-5 w-5 ${meta.color}`} />}
              <CardTitle className={meta.color}>{meta.label} Plan</CardTitle>
            </div>
            {currentTier !== "FREE" && (
              <span className="text-xs bg-green-100 text-green-700 font-medium px-2 py-0.5 rounded-full">
                Active
              </span>
            )}
          </div>
          <CardDescription>{meta.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Features */}
          <ul className="space-y-1.5">
            {FEATURES_BY_TIER[currentTier].map((f) => (
              <li key={f.label} className="flex items-center gap-2 text-sm">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    f.included ? "text-green-500" : "text-muted-foreground/40"
                  }`}
                />
                <span className={f.included ? "text-foreground" : "text-muted-foreground line-through"}>
                  {f.label}
                </span>
              </li>
            ))}
          </ul>

          {/* Usage bars */}
          <div className="space-y-3 pt-2 border-t">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Usage this period
            </p>

            {limits.subscribers !== Infinity && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Subscribers</span>
                  <span className="text-muted-foreground">
                    {subscriberCount.toLocaleString()} / {limits.subscribers.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      subPct > 85 ? "bg-red-500" : subPct > 60 ? "bg-amber-400" : "bg-primary"
                    }`}
                    style={{ width: `${subPct}%` }}
                  />
                </div>
              </div>
            )}

            {limits.campaigns !== Infinity && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Campaigns (this month)</span>
                  <span className="text-muted-foreground">
                    {campaignsSentThisMonth} / {limits.campaigns}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      campPct > 85 ? "bg-red-500" : campPct > 60 ? "bg-amber-400" : "bg-primary"
                    }`}
                    style={{ width: `${campPct}%` }}
                  />
                </div>
              </div>
            )}

            {limits.subscribers === Infinity && limits.campaigns === Infinity && (
              <p className="text-sm text-muted-foreground">No limits on your plan.</p>
            )}
          </div>

          {/* Billing account */}
          <div className="border-t pt-3 text-xs text-muted-foreground">
            <span className="font-medium">Billing email:</span> {email}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        {currentTier !== "BUSINESS" && (
          <Button onClick={() => setShowUpgradeModal(true)}>
            <Zap className="h-4 w-4 mr-2" />
            {currentTier === "FREE" ? "Upgrade to Pro" : "Upgrade to Business"}
          </Button>
        )}

        {hasStripeAccount && (
          <Button variant="outline" onClick={handleManageBilling} disabled={openingPortal}>
            {openingPortal ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <CreditCard className="h-4 w-4 mr-2" />
            )}
            Manage billing
            <ExternalLink className="h-3 w-3 ml-1.5 text-muted-foreground" />
          </Button>
        )}
      </div>

      {portalError && (
        <p className="text-sm text-red-500">{portalError}</p>
      )}

      {showUpgradeModal && (
        <UpgradeModal
          defaultTier={currentTier === "FREE" ? "PRO" : "BUSINESS"}
          onClose={() => setShowUpgradeModal(false)}
        />
      )}
    </div>
  );
}
