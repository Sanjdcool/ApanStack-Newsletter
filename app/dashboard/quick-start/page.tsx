import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Circle, Clock3, Mail, Users, FileText, Send, CreditCard, Lock } from "lucide-react";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Creator Quick Start | Letterstack",
  description: "Launch your first newsletter in under 30 minutes.",
};

const steps = [
  {
    title: "Complete publication profile",
    description: "Set your publication name, description, and branding basics.",
    href: "/dashboard/profile",
    cta: "Open profile",
    icon: Mail,
    estimate: "5 min",
  },
  {
    title: "Write your first post",
    description: "Create one helpful post that introduces your publication.",
    href: "/dashboard/posts/new",
    cta: "Create post",
    icon: FileText,
    estimate: "10 min",
  },
  {
    title: "Add initial subscribers",
    description: "Import or add at least 10 subscribers you already know.",
    href: "/dashboard/subscribers/add",
    cta: "Add subscribers",
    icon: Users,
    estimate: "5 min",
  },
  {
    title: "Create your first campaign",
    description: "Pick your post, set subject line, and preview your email.",
    href: "/dashboard/campaigns/new",
    cta: "Create campaign",
    icon: Send,
    estimate: "5 min",
  },
  {
    title: "Send and review results",
    description: "Send the campaign and check delivery/open stats in analytics.",
    href: "/dashboard/analytics",
    cta: "View analytics",
    icon: CheckCircle2,
    estimate: "5 min",
  },
];

export default async function CreatorQuickStartPage() {
  const session = await getSession();
  if (!session) redirect("/auth/signin");

  const publication = await prisma.publication.findFirst({
    where: { userId: session.user!.id },
    select: { id: true, name: true },
  });

  if (!publication) redirect("/onboarding");

  const [
    liveSubscriptionProduct,
    paidPostCount,
    activeSubscribers,
    launchCampaignCount,
    paidSubscriberCount,
  ] = await Promise.all([
    prisma.product.findFirst({
      where: {
        publicationId: publication.id,
        type: "SUBSCRIPTION",
        status: "LIVE",
        stripePriceId: { not: null },
      },
      select: { id: true },
    }),
    prisma.post.count({
      where: {
        publicationId: publication.id,
        status: "PUBLISHED",
        isPaidContent: true,
      },
    }),
    prisma.subscriber.count({
      where: {
        publicationId: publication.id,
        status: "ACTIVE",
      },
    }),
    prisma.emailCampaign.count({
      where: {
        publicationId: publication.id,
        status: { in: ["QUEUED", "SENDING", "SENT"] },
      },
    }),
    prisma.subscriber.count({
      where: {
        publicationId: publication.id,
        status: "ACTIVE",
        subscriptionType: "PAID",
      },
    }),
  ]);

  const paidChecklistItems = [
    {
      key: "offer",
      title: "Create a live paid subscription offer",
      description: "Set pricing and make one subscription product LIVE.",
      href: "/dashboard/monetize/subscriptions",
      cta: "Set offer",
      done: Boolean(liveSubscriptionProduct),
      icon: CreditCard,
    },
    {
      key: "paid-post",
      title: "Publish your first paid post",
      description: "Create and publish one post marked as paid content.",
      href: "/dashboard/posts",
      cta: "Manage posts",
      done: paidPostCount > 0,
      icon: Lock,
    },
    {
      key: "audience",
      title: "Have at least one active subscriber",
      description: "You need active recipients before your launch send.",
      href: "/dashboard/subscribers/add",
      cta: "Add subscribers",
      done: activeSubscribers > 0,
      icon: Users,
    },
    {
      key: "campaign",
      title: "Send your paid-post launch campaign",
      description: "Queue or send a campaign that announces the paid post.",
      href: "/dashboard/campaigns/new",
      cta: "Send campaign",
      done: launchCampaignCount > 0,
      icon: Send,
    },
    {
      key: "checkout",
      title: "Confirm first paid checkout",
      description: "Verify at least one subscriber upgraded to PAID.",
      href: "/dashboard/monetize/orders",
      cta: "View orders",
      done: paidSubscriberCount > 0,
      icon: CheckCircle2,
    },
  ];

  const paidCompletedCount = paidChecklistItems.filter((item) => item.done).length;

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col">
        <DashboardHeader userEmail={session.user?.email} />
        <main className="flex-1 p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Creator Quick Start</h1>
            <p className="text-muted-foreground">
              Launch <strong>{publication.name}</strong> in one focused session.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>30-minute launch plan</CardTitle>
              <CardDescription>Follow these 5 steps in order.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex gap-3">
                      <div className="mt-0.5 rounded-md bg-primary/10 p-2 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {index + 1}. {step.title}
                        </p>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock3 className="h-3.5 w-3.5" />
                          {step.estimate}
                        </p>
                      </div>
                    </div>
                    <Button asChild variant="outline" size="sm">
                      <Link href={step.href}>{step.cta}</Link>
                    </Button>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card id="paid-post-checklist">
            <CardHeader>
              <CardTitle>Set up your first paid post</CardTitle>
              <CardDescription>{paidCompletedCount}/5 complete</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {paidChecklistItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex gap-3">
                      <div className="mt-0.5 rounded-md bg-primary/10 p-2 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {index + 1}. {item.title}
                        </p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.done ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Done
                        </span>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Circle className="h-3.5 w-3.5" />
                            Pending
                          </span>
                          <Button asChild variant="outline" size="sm">
                            <Link href={item.href}>{item.cta}</Link>
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
