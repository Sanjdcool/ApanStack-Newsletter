import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { BillingClient } from "@/components/billing-client";
import { CheckCircle2, XCircle } from "lucide-react";

interface BillingPageProps {
  searchParams: Promise<{ success?: string; cancelled?: string; tier?: string }>;
}

export default async function BillingPage({ searchParams }: BillingPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const params = await searchParams;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      email: true,
      subscriptionTier: true,
      stripeCustomerId: true,
    },
  });

  if (!user) {
    redirect("/auth/signin");
  }

  // Fetch usage stats from the user's publication
  const publication = await prisma.publication.findFirst({
    where: { userId: session.user.id },
    select: { id: true },
  });

  let subscriberCount = 0;
  let campaignsSentThisMonth = 0;

  if (publication) {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    [subscriberCount, campaignsSentThisMonth] = await Promise.all([
      prisma.subscriber.count({
        where: {
          publicationId: publication.id,
          status: "ACTIVE",
        },
      }),
      prisma.emailCampaign.count({
        where: {
          publicationId: publication.id,
          status: "SENT",
          sentAt: { gte: startOfMonth },
        },
      }),
    ]);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader userEmail={session.user?.email || undefined} />

      <div className="flex flex-1">
        <DashboardSidebar />

        <main className="flex-1 p-4 md:p-8 bg-background">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Billing</h1>
            <p className="text-muted-foreground">
              Manage your subscription and billing information
            </p>
          </div>

          {/* Success/cancel banners */}
          {params.success === "1" && (
            <div className="mb-6 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">
                  You&apos;re now on the{" "}
                  {params.tier
                    ? params.tier.charAt(0).toUpperCase() + params.tier.slice(1).toLowerCase()
                    : "new"}{" "}
                  plan
                </p>
                <p className="text-sm opacity-80">
                  Your subscription is active. Enjoy your new features!
                </p>
              </div>
            </div>
          )}

          {params.cancelled === "1" && (
            <div className="mb-6 flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <XCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm">
                Checkout was cancelled — no charge was made. You&apos;re still on the{" "}
                <strong>{user.subscriptionTier}</strong> plan.
              </p>
            </div>
          )}

          <BillingClient
            currentTier={user.subscriptionTier as "FREE" | "PRO" | "BUSINESS"}
            email={user.email ?? ""}
            hasStripeAccount={!!user.stripeCustomerId}
            subscriberCount={subscriberCount}
            campaignsSentThisMonth={campaignsSentThisMonth}
          />
        </main>
      </div>
    </div>
  );
}
