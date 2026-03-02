import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import CardManager from "@/components/card-manager";
import prisma from "@/lib/prisma";

export default async function CardsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { subscriptionTier: true },
  });

  const tier = (user?.subscriptionTier ?? "FREE") as "FREE" | "PRO" | "BUSINESS";

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader userEmail={session.user?.email || undefined} />

      <div className="flex flex-1">
        <DashboardSidebar />

        <main className="flex-1 p-4 md:p-8 bg-background">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Contextual Cards</h1>
            <p className="text-muted-foreground">
              These cards appear next to your posts — let readers book a call, explore your
              project, or find your product.
            </p>
          </div>

          <div className="max-w-2xl">
            <CardManager subscriptionTier={tier} />
          </div>
        </main>
      </div>
    </div>
  );
}
