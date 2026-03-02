"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UpgradeModal } from "@/components/upgrade-modal";

interface UpgradeCTAProps {
  /** Human-readable feature name shown in the lock card */
  feature: string;
  currentTier: "FREE" | "PRO" | "BUSINESS";
  requiredTier: "PRO" | "BUSINESS";
  /** Optional description shown under the feature name */
  description?: string;
  /** If true, renders only the upgrade button (no lock card wrapper) */
  inline?: boolean;
}

export function UpgradeCTA({
  feature,
  currentTier,
  requiredTier,
  description,
  inline = false,
}: UpgradeCTAProps) {
  const [showModal, setShowModal] = useState(false);

  if (inline) {
    return (
      <>
        <Button size="sm" onClick={() => setShowModal(true)}>
          <Lock className="h-3.5 w-3.5 mr-1.5" />
          Upgrade to {requiredTier}
        </Button>
        {showModal && (
          <UpgradeModal
            defaultTier={requiredTier}
            onClose={() => setShowModal(false)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className="relative rounded-xl border border-dashed border-muted-foreground/30 bg-muted/20 p-6 text-center select-none">
        <div className="flex flex-col items-center gap-3">
          <div className="rounded-full bg-muted p-3">
            <Lock className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold text-foreground">{feature}</p>
            {description && (
              <p className="text-sm text-muted-foreground mt-1 max-w-xs mx-auto">
                {description}
              </p>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Available on{" "}
            <span className="font-semibold text-foreground">{requiredTier}</span>{" "}
            and above — you&apos;re on <span className="font-medium">{currentTier}</span>
          </p>
          <Button onClick={() => setShowModal(true)} className="mt-1">
            <Lock className="h-4 w-4 mr-2" />
            Upgrade to {requiredTier}
          </Button>
        </div>
      </div>

      {showModal && (
        <UpgradeModal
          defaultTier={requiredTier}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
