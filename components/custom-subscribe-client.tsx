"use client";

import { useState } from "react";
import { Users, CheckCircle, ExternalLink } from "lucide-react";
import Link from "next/link";

interface PublicationData {
  id: string;
  name: string;
  description: string | null;
  logo: string | null;
  slug: string;
  customEnabled: boolean;
  customContent: unknown;
  subscriberCount: number;
}

interface Props {
  publication: PublicationData;
}

export function CustomSubscribeClient({ publication }: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          publicationId: publication.id,
          gdprConsent: true,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Something went wrong. Please try again.");
      } else {
        setStatus("success");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please check your connection and try again.");
    }
  }

  // Render custom content if enabled and content exists
  const customContent =
    publication.customEnabled &&
    publication.customContent &&
    typeof publication.customContent === "object" &&
    publication.customContent !== null &&
    "headline" in publication.customContent
      ? (publication.customContent as { headline?: string; body?: string; ctaText?: string })
      : null;

  const headline = customContent?.headline || `Subscribe to ${publication.name}`;
  const body =
    customContent?.body ||
    publication.description ||
    "Get the latest issues delivered straight to your inbox.";
  const ctaText = customContent?.ctaText || "Subscribe for free";

  if (status === "success") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/30 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-card border rounded-2xl shadow-sm p-10 text-center space-y-4">
          <div className="flex justify-center">
            <CheckCircle className="h-14 w-14 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Check your inbox!</h1>
          <p className="text-muted-foreground">
            We sent a confirmation email to <span className="font-medium text-foreground">{email}</span>.
            Click the link in it to complete your subscription.
          </p>
          <p className="text-sm text-muted-foreground">
            Can&apos;t find it? Check your spam folder.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30 flex items-center justify-center px-4">
      <div className="max-w-lg w-full space-y-6">
        {/* Publication header */}
        <div className="bg-card border rounded-2xl shadow-sm p-8 text-center space-y-4">
          {publication.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={publication.logo}
              alt={publication.name}
              className="h-16 w-16 rounded-full object-cover mx-auto"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold mx-auto">
              {publication.name.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <h1 className="text-2xl font-bold text-foreground">{headline}</h1>
            {body && (
              <p className="mt-2 text-muted-foreground leading-relaxed">{body}</p>
            )}
          </div>

          {publication.subscriberCount > 0 && (
            <div className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>
                {publication.subscriberCount.toLocaleString()} subscriber
                {publication.subscriberCount !== 1 ? "s" : ""}
              </span>
            </div>
          )}
        </div>

        {/* Subscribe form */}
        <div className="bg-card border rounded-2xl shadow-sm p-8 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={status === "loading"}
              className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={status === "loading" || !email.trim()}
              className="w-full py-3 px-4 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {status === "loading" ? "Subscribing…" : ctaText}
            </button>
          </form>

          {status === "error" && (
            <p className="text-sm text-destructive text-center">{errorMsg}</p>
          )}

          <p className="text-xs text-muted-foreground text-center">
            No spam, ever. Unsubscribe anytime.
          </p>
        </div>

        {/* Footer */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Powered by Letterstack
          </Link>
        </div>
      </div>
    </div>
  );
}
