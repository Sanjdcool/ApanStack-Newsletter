import { getSession } from "@/lib/session-cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, Calendar, Eye, MousePointerClick, Edit, Clock, X } from "lucide-react";
import prisma from "@/lib/prisma";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

// Helper to format relative time
function formatTimeUntil(date: Date): string {
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  
  if (diffMs < 0) return "Sending soon...";
  
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffMins < 60) return `in ${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
  if (diffHours < 24) return `in ${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
  return `in ${diffDays} day${diffDays !== 1 ? 's' : ''}`;
}

export default async function CampaignsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/auth/signin");
  }

  const publication = await prisma.publication.findFirst({
    where: { userId: session.user!.id },
    select: {
      id: true,
      campaigns: {
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          subjectLine: true,
          previewText: true,
          status: true,
          scheduledAt: true,
          sentAt: true,
          totalSent: true,
          totalOpened: true,
          totalClicked: true,
          totalBounced: true,
          totalUnsubscribed: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });

  const campaigns = publication?.campaigns || [];

  const draftCampaigns = campaigns.filter((c) => c.status === "DRAFT");
  const scheduledCampaigns = campaigns.filter((c) => c.status === "QUEUED" && c.scheduledAt);
  const sentCampaigns = campaigns.filter((c) => c.status === "SENT");

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <DashboardHeader userEmail={session?.user?.email || undefined} />

      <div className="flex flex-1">
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 p-8 bg-background">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Campaigns</h1>
              <p className="text-muted-foreground">Track your email campaigns and analytics</p>
            </div>
            <Button asChild>
              <Link href="/dashboard/campaigns/new">
                <Send className="mr-2 h-4 w-4" />
                Create Campaign
              </Link>
            </Button>
          </div>

          {/* Drafts Section */}
          {draftCampaigns.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Drafts</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {draftCampaigns.map((campaign) => (
                  <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate">{campaign.subjectLine}</CardTitle>
                          <p className="text-xs text-muted-foreground mt-1">
                            {campaign.previewText?.slice(0, 60)}
                            {campaign.previewText && campaign.previewText.length > 60 ? "..." : ""}
                          </p>
                        </div>
                        <span className="ml-2 px-2 py-1 text-xs rounded-full bg-amber-100 text-amber-700 font-medium whitespace-nowrap">
                          Draft
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                        <span>Last edited</span>
                        <span>{new Date(campaign.updatedAt).toLocaleDateString()}</span>
                      </div>
                      <Button asChild variant="outline" className="w-full">
                        <Link href={`/dashboard/campaigns/new?id=${campaign.id}`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Continue Editing
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Scheduled Campaigns Section */}
          {scheduledCampaigns.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-600" />
                Scheduled
              </h2>
              <div className="space-y-4">
                {scheduledCampaigns.map((campaign) => (
                  <Card key={campaign.id} className="border-blue-200 bg-blue-50/30">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold mb-1">{campaign.subjectLine}</h3>
                          <p className="text-sm text-muted-foreground">
                            {campaign.previewText}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Calendar className="h-4 w-4 text-blue-600" />
                            <span className="text-sm text-blue-700 font-medium">
                              {campaign.scheduledAt && new Date(campaign.scheduledAt).toLocaleString(undefined, {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true
                              })}
                            </span>
                            <span className="text-xs text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                              {campaign.scheduledAt && formatTimeUntil(new Date(campaign.scheduledAt))}
                            </span>
                          </div>
                        </div>
                        <span className="ml-4 px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-medium flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Scheduled
                        </span>
                      </div>
                      
                      <div className="flex gap-2 pt-4 border-t border-blue-200">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/dashboard/campaigns/new?id=${campaign.id}`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </Button>
                        <Button asChild variant="ghost" size="sm" className="text-blue-700 hover:text-blue-800 hover:bg-blue-100">
                          <Link href={`/dashboard/campaigns/new?id=${campaign.id}`}>
                            <Clock className="mr-2 h-4 w-4" />
                            Reschedule
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Sent Campaigns Section */}
          {sentCampaigns.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Sent Campaigns</h2>
              <div className="space-y-4">
                {sentCampaigns.map((campaign) => (
                  <Card key={campaign.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold mb-1">{campaign.subjectLine}</h3>
                          <p className="text-sm text-muted-foreground">
                            {campaign.previewText}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            Sent {campaign.sentAt ? new Date(campaign.sentAt).toLocaleString() : "N/A"}
                          </p>
                        </div>
                        <span className="ml-4 px-2 py-1 text-xs rounded-full bg-green-100 text-green-700 font-medium">
                          Sent
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 pt-4 border-t">
                        <div className="text-center">
                          <div className="flex items-center justify-center mb-1">
                            <Send className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <p className="text-2xl font-bold">{campaign.totalSent}</p>
                          <p className="text-xs text-muted-foreground">Sent</p>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center justify-center mb-1">
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <p className="text-2xl font-bold">{campaign.totalOpened}</p>
                          <p className="text-xs text-muted-foreground">
                            Opens ({campaign.totalSent > 0 ? Math.round((campaign.totalOpened / campaign.totalSent) * 100) : 0}%)
                          </p>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center justify-center mb-1">
                            <MousePointerClick className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <p className="text-2xl font-bold">{campaign.totalClicked}</p>
                          <p className="text-xs text-muted-foreground">
                            Clicks ({campaign.totalSent > 0 ? Math.round((campaign.totalClicked / campaign.totalSent) * 100) : 0}%)
                          </p>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center justify-center mb-1">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <p className="text-2xl font-bold">{campaign.totalUnsubscribed}</p>
                          <p className="text-xs text-muted-foreground">Unsubs</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {campaigns.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Send className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No campaigns yet</h3>
                <p className="text-muted-foreground mb-6 text-center max-w-md">
                  Create and send email campaigns to your subscribers. Track opens, clicks, and engagement.
                </p>
                <Button asChild>
                  <Link href="/dashboard/campaigns/new">
                    <Send className="mr-2 h-4 w-4" />
                    Create Your First Campaign
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}

