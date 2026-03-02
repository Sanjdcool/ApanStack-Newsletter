"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { Copy, Check, Plus, TrendingUp, Users, MousePointer, ChevronRight, ArrowLeft } from "lucide-react";

interface ReferralCodeStats {
  id: string;
  code: string;
  totalClicks: number;
  totalSignups: number;
  conversionRate: number;
  referralCount: number;
  createdAt: string;
  shareUrl: string;
}

interface ReferralDetail {
  id: string;
  referredEmail: string;
  convertedAt: string | null;
  createdAt: string;
}

interface CodeDetailStats {
  code: string;
  totalClicks: number;
  totalSignups: number;
  conversionRate: number;
  recentReferrals: ReferralDetail[];
  shareUrl: string;
}

interface Props {
  publicationId: string;
}

export default function ReferralDashboard({ publicationId }: Props) {
  const [codes, setCodes] = useState<ReferralCodeStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [codeDetail, setCodeDetail] = useState<CodeDetailStats | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const showNotification = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const fetchCodes = useCallback(async () => {
    try {
      const res = await fetch(`/api/referrals/codes?publicationId=${publicationId}`);
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setCodes(data.codes);
    } catch {
      showNotification("Failed to load referral codes");
    } finally {
      setLoading(false);
    }
  }, [publicationId]);

  useEffect(() => { fetchCodes(); }, [fetchCodes]);

  const createCode = async () => {
    setCreating(true);
    try {
      const res = await fetch("/api/referrals/codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicationId }),
      });
      if (!res.ok) throw new Error("Failed to create");
      showNotification("Referral code created!");
      fetchCodes();
    } catch {
      showNotification("Failed to create referral code");
    } finally {
      setCreating(false);
    }
  };

  const copyLink = async (code: ReferralCodeStats) => {
    await navigator.clipboard.writeText(code.shareUrl);
    setCopiedId(code.id);
    showNotification("Link copied!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const viewCodeDetail = async (code: string) => {
    setSelectedCode(code);
    setLoadingDetail(true);
    try {
      const res = await fetch(`/api/referrals/${encodeURIComponent(code)}/stats`);
      if (!res.ok) throw new Error("Failed to load stats");
      const data = await res.json();
      setCodeDetail(data.stats);
    } catch {
      showNotification("Failed to load referral details");
      setSelectedCode(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Aggregate totals
  const totalClicks = codes.reduce((s, c) => s + c.totalClicks, 0);
  const totalSignups = codes.reduce((s, c) => s + c.totalSignups, 0);
  const overallConversion = totalClicks > 0 ? Math.round((totalSignups / totalClicks) * 100) : 0;

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 bg-muted rounded-xl" />
        <div className="h-32 bg-muted rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Toast message={toastMsg} show={showToast} onClose={() => setShowToast(false)} />
      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <MousePointer className="h-4 w-4" />
            Total Clicks
          </div>
          <p className="text-2xl font-bold">{totalClicks.toLocaleString()}</p>
        </div>
        <div className="bg-card border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <Users className="h-4 w-4" />
            New Subscribers
          </div>
          <p className="text-2xl font-bold">{totalSignups.toLocaleString()}</p>
        </div>
        <div className="bg-card border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <TrendingUp className="h-4 w-4" />
            Conversion Rate
          </div>
          <p className="text-2xl font-bold">{overallConversion}%</p>
        </div>
      </div>

      {/* Code detail view */}
      {selectedCode && (
        <div className="bg-card border rounded-xl">
          <div className="flex items-center gap-3 p-4 border-b">
            <button
              onClick={() => { setSelectedCode(null); setCodeDetail(null); }}
              className="p-1 hover:bg-muted rounded"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h3 className="font-semibold">Referral Code: <span className="font-mono">{selectedCode}</span></h3>
          </div>
          {loadingDetail ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : codeDetail ? (
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Clicks</p>
                  <p className="text-xl font-bold">{codeDetail.totalClicks.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Signups</p>
                  <p className="text-xl font-bold">{codeDetail.totalSignups.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Conversion</p>
                  <p className="text-xl font-bold">{codeDetail.conversionRate}%</p>
                </div>
              </div>
              {codeDetail.recentReferrals.length > 0 ? (
                <div>
                  <h4 className="font-medium text-sm mb-2">Recent Referrals</h4>
                  <div className="divide-y text-sm">
                    {codeDetail.recentReferrals.map((ref) => (
                      <div key={ref.id} className="py-2 flex items-center justify-between">
                        <span className="text-muted-foreground">{ref.referredEmail}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(ref.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No referrals recorded yet for this code.</p>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* Codes list */}
      <div className="bg-card border rounded-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Your Referral Links</h3>
          <Button size="sm" onClick={createCode} disabled={creating}>
            <Plus className="h-4 w-4 mr-1.5" />
            {creating ? "Creating..." : "New link"}
          </Button>
        </div>

        {codes.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <TrendingUp className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium mb-1">No referral links yet</p>
            <p className="text-sm">Create your first referral link to start tracking growth.</p>
            <Button className="mt-4" onClick={createCode} disabled={creating}>
              <Plus className="h-4 w-4 mr-1.5" />
              Create referral link
            </Button>
          </div>
        ) : (
          <div className="divide-y">
            {codes.map((code) => (
              <div key={code.id} className="p-4 flex items-center gap-4">
                {/* Code badge */}
                <div className="flex-shrink-0">
                  <span className="inline-flex items-center px-3 py-1 rounded-md bg-muted font-mono text-sm font-semibold tracking-widest">
                    {code.code}
                  </span>
                </div>

                {/* Stats */}
                <div className="flex-1 grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Clicks</p>
                    <p className="font-semibold">{code.totalClicks.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Signups</p>
                    <p className="font-semibold">{code.totalSignups.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Conversion</p>
                    <p className="font-semibold">{code.conversionRate}%</p>
                  </div>
                </div>

                {/* Share URL + copy + detail */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs text-muted-foreground font-mono truncate max-w-[180px]">
                    {code.shareUrl}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => copyLink(code)}
                    title="Copy referral link"
                  >
                    {copiedId === code.id ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => viewCodeDetail(code.code)}
                    title="View detailed stats"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* How it works */}
      <div className="bg-muted/40 rounded-xl p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground mb-2">How referral links work</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Share your referral link with readers or on social media.</li>
          <li>When someone visits the link, a click is recorded.</li>
          <li>When they subscribe via the link, a signup is attributed to your code.</li>
        </ol>
      </div>
    </div>
  );
}
