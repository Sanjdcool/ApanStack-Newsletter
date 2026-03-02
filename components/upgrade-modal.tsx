"use client";

import { useState, useCallback } from "react";
import { X, Check, Loader2, Zap, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UpgradeModalProps {
  defaultTier?: "PRO" | "BUSINESS";
  onClose: () => void;
}

const PLANS = {
  PRO: {
    name: "Pro",
    icon: Zap,
    monthly: 29,
    yearly: 290,
    color: "border-primary",
    badge: "Most Popular",
    features: [
      "Up to 10,000 subscribers",
      "30 campaigns/month",
      "Drip sequences & automation",
      "AI writing assistant",
      "Paid content & paywalls",
      "Custom domain",
      "Referral program",
      "Priority support",
    ],
  },
  BUSINESS: {
    name: "Business",
    icon: Building2,
    monthly: 99,
    yearly: 990,
    color: "border-purple-500",
    badge: "Unlimited",
    features: [
      "Unlimited subscribers",
      "Unlimited campaigns",
      "Everything in Pro",
      "Team members (coming soon)",
      "White-label emails",
      "Advanced analytics",
      "API access",
      "Dedicated support",
    ],
  },
} as const;

export function UpgradeModal({ defaultTier = "PRO", onClose }: UpgradeModalProps) {
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState<"PRO" | "BUSINESS" | null>(null);
  const [error, setError] = useState("");

  const handleUpgrade = useCallback(
    async (tier: "PRO" | "BUSINESS") => {
      setLoading(tier);
      setError("");
      try {
        const res = await fetch("/api/billing/create-checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tier, interval }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to start checkout");
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
        setLoading(null);
      }
    },
    [interval]
  );

  const yearlySaving = (tier: keyof typeof PLANS) => {
    const p = PLANS[tier];
    const monthlyTotal = p.monthly * 12;
    const saved = monthlyTotal - p.yearly;
    return Math.round((saved / monthlyTotal) * 100);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-background rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <div>
            <h2 className="text-2xl font-bold">Upgrade your plan</h2>
            <p className="text-muted-foreground text-sm mt-0.5">
              Unlock more power for your newsletter
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Billing interval toggle */}
        <div className="flex justify-center py-4">
          <div className="flex rounded-full border p-1 bg-muted/40 gap-1">
            {(["monthly", "yearly"] as const).map((i) => (
              <button
                key={i}
                onClick={() => setInterval(i)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors capitalize ${
                  interval === i
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {i}
                {i === "yearly" && (
                  <span className="ml-1.5 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                    Save {yearlySaving("PRO")}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Plan cards */}
        <div className="grid sm:grid-cols-2 gap-4 px-6 pb-6">
          {(["PRO", "BUSINESS"] as const).map((tier) => {
            const plan = PLANS[tier];
            const Icon = plan.icon;
            const price = interval === "monthly" ? plan.monthly : Math.round(plan.yearly / 12);
            const isDefault = tier === defaultTier;

            return (
              <div
                key={tier}
                className={`rounded-xl border-2 p-5 flex flex-col gap-4 relative ${plan.color} ${
                  isDefault ? "shadow-md" : ""
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-0.5 rounded-full">
                    {plan.badge}
                  </span>
                )}

                <div className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="font-bold text-lg">{plan.name}</span>
                </div>

                <div className="flex items-end gap-1">
                  <span className="text-3xl font-bold">${price}</span>
                  <span className="text-muted-foreground text-sm pb-1">/month</span>
                </div>
                {interval === "yearly" && (
                  <p className="text-xs text-green-600 -mt-2">
                    Billed ${plan.yearly}/year — save {yearlySaving(tier)}%
                  </p>
                )}

                <ul className="space-y-2 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Button
                  className="w-full"
                  variant={isDefault ? "default" : "outline"}
                  onClick={() => handleUpgrade(tier)}
                  disabled={loading !== null}
                >
                  {loading === tier ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : null}
                  {loading === tier ? "Redirecting..." : `Upgrade to ${plan.name}`}
                </Button>
              </div>
            );
          })}
        </div>

        {error && (
          <p className="text-center text-sm text-red-500 pb-4 px-6">{error}</p>
        )}

        <p className="text-center text-xs text-muted-foreground pb-5">
          Secure payment via Stripe · Cancel anytime · Instant access
        </p>
      </div>
    </div>
  );
}
