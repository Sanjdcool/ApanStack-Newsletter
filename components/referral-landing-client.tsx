"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Users } from "lucide-react";

interface Props {
  code: string;
  publication: {
    id: string;
    name: string;
    description: string | null;
    logo: string | null;
    slug: string;
    subscriberCount: number;
  };
}

export default function ReferralLandingClient({ code, publication }: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { setError("Email is required"); return; }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          publicationId: publication.id,
          refCode: code,
          gdprConsent: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to subscribe");
      setSuccess(true);
      setEmail("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to subscribe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center">
          <Link href="/" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
            Letterstack
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          {/* Publication info card */}
          <div className="bg-card border rounded-2xl p-8 shadow-sm">
            {/* Logo + name */}
            <div className="flex flex-col items-center text-center mb-6">
              {publication.logo ? (
                <Image
                  src={publication.logo}
                  alt={publication.name}
                  width={72}
                  height={72}
                  className="rounded-full mb-4 object-cover"
                />
              ) : (
                <div className="w-18 h-18 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-3xl font-bold text-primary w-[72px] h-[72px]">
                  {publication.name.charAt(0).toUpperCase()}
                </div>
              )}
              <h1 className="text-2xl font-bold">{publication.name}</h1>
              {publication.description && (
                <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
                  {publication.description}
                </p>
              )}
              <div className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>
                  {publication.subscriberCount.toLocaleString()} subscriber
                  {publication.subscriberCount !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            <hr className="mb-6" />

            {/* Subscribe form */}
            {success ? (
              <div className="text-center py-4">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-green-100 rounded-full mb-3">
                  <CheckCircle2 className="h-7 w-7 text-green-600" />
                </div>
                <h3 className="text-lg font-bold mb-1">You&apos;re in! 🎉</h3>
                <p className="text-sm text-muted-foreground">
                  Check your inbox to confirm your subscription.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <p className="text-sm font-medium text-center text-muted-foreground mb-4">
                  You were invited to join. Enter your email to subscribe:
                </p>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11"
                  disabled={loading}
                  required
                />
                {error && (
                  <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded">{error}</p>
                )}
                <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
                  {loading ? "Subscribing..." : "Subscribe for free"}
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  No spam. Unsubscribe at any time.
                </p>
              </form>
            )}
          </div>

          {/* Powered by */}
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Powered by{" "}
            <Link href="/" className="hover:underline font-medium">
              Letterstack
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
