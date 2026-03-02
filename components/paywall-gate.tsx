"use client";

import React, { useEffect, useState } from "react";
import { Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaywallGateProps {
  /** Full HTML content of the post */
  contentHtml: string;
  /** First ~100 words shown as a teaser above the paywall blur */
  previewWordCount?: number;
  /** post.isPaidContent — if false the gate is invisible */
  isPaidContent: boolean;
  /** Post ID used to check access via API */
  postId: string;
  /** Post slug used in auth callback URL */
  postSlug: string;
  /** Publication name shown in the subscribe CTA */
  publicationName: string;
  /** Publication ID for the subscribe button */
  publicationId: string;
  /** Live subscription product ID used to start paid checkout */
  paidProductId?: string | null;
  /** Whether the viewer is logged in */
  isLoggedIn: boolean;
  /** If known server-side, skip the client fetch */
  initialCanAccess?: boolean;
}

/**
 * Wraps post content with a paywall blur + subscribe CTA when:
 *  1. The post has `isPaidContent = true`
 *  2. The viewer does not have an active paid subscription
 *
 * Free posts render content as-is with zero overhead.
 */
export default function PaywallGate({
  contentHtml,
  previewWordCount = 100,
  isPaidContent,
  postId,
  postSlug,
  publicationName,
  publicationId,
  paidProductId,
  isLoggedIn,
  initialCanAccess,
}: PaywallGateProps) {
  const [canAccess, setCanAccess] = useState<boolean | null>(initialCanAccess ?? null);
  const [loading, setLoading] = useState(initialCanAccess === undefined && isPaidContent);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    // If we already know the answer (server-side prop or free post), skip the fetch.
    if (!isPaidContent || initialCanAccess !== undefined) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/posts/${postId}/access`);
        if (!res.ok) {
          setCanAccess(false);
          return;
        }
        const data = await res.json();
        if (!cancelled) setCanAccess(data.canAccess);
      } catch {
        if (!cancelled) setCanAccess(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isPaidContent, postId, initialCanAccess]);

  // Free post — no gate
  if (!isPaidContent) {
    return <div dangerouslySetInnerHTML={{ __html: contentHtml }} />;
  }

  // Still loading access check
  if (loading) {
    return (
      <div className="animate-pulse space-y-3">
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-4 bg-muted rounded w-full" />
        <div className="h-4 bg-muted rounded w-5/6" />
      </div>
    );
  }

  // Paid post, user has access — show full content
  if (canAccess) {
    return <div dangerouslySetInnerHTML={{ __html: contentHtml }} />;
  }

  // --- Paywall: show teaser + blur + subscribe CTA ---
  const teaser = extractTeaser(contentHtml, previewWordCount);

  const handlePaidCheckout = async () => {
    if (!paidProductId) {
      setCheckoutError("Paid subscription is not available right now.");
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/reader/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicationId,
          productId: paidProductId,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setCheckoutError(data.error ?? "Unable to start checkout. Please try again.");
        return;
      }

      window.location.assign(data.url);
    } catch {
      setCheckoutError("Unable to start checkout. Please try again.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="relative">
      {/* Teaser preview */}
      <div
        className="prose prose-lg prose-gray max-w-none"
        dangerouslySetInnerHTML={{ __html: teaser }}
      />

      {/* Gradient fade */}
      <div className="relative h-48 -mt-32 bg-gradient-to-b from-transparent to-white dark:to-background pointer-events-none" />

      {/* Paywall CTA card */}
      <div className="relative -mt-16 mx-auto max-w-md rounded-xl border bg-card shadow-lg p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <Lock className="h-6 w-6" />
        </div>

        <h3 className="text-lg font-semibold mb-2">
          This post is for paid subscribers
        </h3>
        <p className="text-sm text-muted-foreground mb-6">
          Subscribe to <span className="font-medium text-foreground">{publicationName}</span> to
          unlock this article and all paid content.
        </p>

        {isLoggedIn ? (
          <>
            <Button
              type="button"
              className="w-full"
              onClick={handlePaidCheckout}
              disabled={checkoutLoading || !paidProductId}
            >
              <Mail className="h-4 w-4 mr-2" />
              {checkoutLoading ? "Redirecting..." : "Subscribe to unlock"}
            </Button>
            {checkoutError && (
              <p className="mt-3 text-xs text-destructive">{checkoutError}</p>
            )}
          </>
        ) : (
          <Button asChild className="w-full">
            <a href={`/auth/signin?callbackUrl=/posts/${postSlug}`}>
              Sign in to subscribe
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * Strip HTML to plain text, take `wordCount` words, then wrap them back in
 * a simple <p> tag. This avoids rendering a broken DOM from slicing raw HTML.
 */
function extractTeaser(html: string, wordCount: number): string {
  const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const words = text.split(" ");
  if (words.length <= wordCount) return html; // short enough — show all
  const preview = words.slice(0, wordCount).join(" ");
  return `<p>${preview}…</p>`;
}
