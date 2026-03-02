"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  FileText,
  Mail,
  TrendingUp,
  Plus,
  Edit,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { format } from "date-fns";

interface DashboardHomeProps {
  userName: string | null;
  stats: {
    subscribers: number;
    activeSubscribers: number;
    posts: number;
    publishedPosts: number;
    draftPosts: number;
  };
  latestPost: {
    id: string;
    title: string;
    slug: string;
    publishedAt: Date | null;
  } | null;
  recentDrafts: Array<{
    id: string;
    title: string;
    slug: string;
    updatedAt: Date;
  }>;
  publicationName: string;
  onboardingChecklist: {
    publicationSetupComplete: boolean;
    hasFirstPost: boolean;
    hasFirstSubscriber: boolean;
    hasFirstCampaign: boolean;
    hasProfileDetails: boolean;
  };
}

export default function DashboardHome({
  userName,
  stats,
  latestPost,
  recentDrafts,
  publicationName,
  onboardingChecklist,
}: DashboardHomeProps) {
  const checklistItems = [
    {
      key: "publication",
      label: "Set up publication",
      done: onboardingChecklist.publicationSetupComplete,
      href: "/dashboard/profile",
    },
    {
      key: "post",
      label: "Create your first post",
      done: onboardingChecklist.hasFirstPost,
      href: "/dashboard/posts/new",
    },
    {
      key: "subscriber",
      label: "Add your first subscriber",
      done: onboardingChecklist.hasFirstSubscriber,
      href: "/dashboard/subscribers/add",
    },
    {
      key: "campaign",
      label: "Send your first campaign",
      done: onboardingChecklist.hasFirstCampaign,
      href: "/dashboard/campaigns/new",
    },
    {
      key: "profile",
      label: "Complete About/Profile",
      done: onboardingChecklist.hasProfileDetails,
      href: "/dashboard/profile",
    },
  ];

  const completedCount = checklistItems.filter((item) => item.done).length;

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          Welcome back{userName ? `, ${userName}` : ""}!
        </h2>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening with {publicationName}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>5 Steps To Your First Send</CardTitle>
          <CardDescription>{completedCount}/5 complete</CardDescription>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/quick-start">Open quick-start guide</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/quick-start#paid-post-checklist">Paid post checklist</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {checklistItems.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground" />
                )}
                <span className={item.done ? "text-foreground" : "text-muted-foreground"}>
                  {item.label}
                </span>
              </div>
              {!item.done && (
                <Button asChild size="sm" variant="outline">
                  <Link href={item.href}>Do it</Link>
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.subscribers}</div>
            <p className="text-xs text-muted-foreground">{stats.activeSubscribers} active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.posts}</div>
            <p className="text-xs text-muted-foreground">{stats.publishedPosts} published</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft Posts</CardTitle>
            <Edit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.draftPosts}</div>
            <p className="text-xs text-muted-foreground">Ready to publish</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.subscribers > 0
                ? Math.round((stats.activeSubscribers / stats.subscribers) * 100)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Active rate</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Get started with your newsletter</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button asChild variant="outline" className="h-auto flex-col items-start p-4">
            <Link href="/dashboard/posts/new">
              <FileText className="h-5 w-5 mb-2" />
              <span className="font-semibold">Create New Post</span>
              <span className="text-xs text-muted-foreground mt-1">Write and publish content</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-auto flex-col items-start p-4">
            <Link href="/dashboard/campaigns/new">
              <Mail className="h-5 w-5 mb-2" />
              <span className="font-semibold">Send Campaign</span>
              <span className="text-xs text-muted-foreground mt-1">Email your subscribers</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-auto flex-col items-start p-4">
            <Link href="/dashboard/subscribers/add">
              <Users className="h-5 w-5 mb-2" />
              <span className="font-semibold">Add Subscribers</span>
              <span className="text-xs text-muted-foreground mt-1">Grow your audience</span>
            </Link>
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Latest Published Post</CardTitle>
            <CardDescription>Your most recent publication</CardDescription>
          </CardHeader>
          <CardContent>
            {latestPost ? (
              <div>
                <h3 className="font-semibold mb-2 line-clamp-2">{latestPost.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Published {latestPost.publishedAt ? format(new Date(latestPost.publishedAt), "MMM d, yyyy") : "Recently"}
                </p>
                <div className="flex gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/posts/${latestPost.slug}`}>View Post</Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/dashboard/posts/edit/${latestPost.id}`}>Edit Post</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">No published posts yet</p>
                <Button asChild size="sm">
                  <Link href="/dashboard/posts/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Post
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Drafts</CardTitle>
            <CardDescription>Continue working on these posts</CardDescription>
          </CardHeader>
          <CardContent>
            {recentDrafts.length > 0 ? (
              <div className="space-y-3">
                {recentDrafts.map((draft) => (
                  <Link
                    key={draft.id}
                    href={`/dashboard/posts/edit/${draft.id}`}
                    className="block p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <h4 className="font-medium mb-1 line-clamp-1">{draft.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      Updated {format(new Date(draft.updatedAt), "MMM d, yyyy")}
                    </p>
                  </Link>
                ))}
                <Button asChild variant="outline" size="sm" className="w-full mt-2">
                  <Link href="/dashboard/posts?filter=draft">View All Drafts</Link>
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <Edit className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">No drafts yet</p>
                <Button asChild size="sm">
                  <Link href="/dashboard/posts/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Start Writing
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
