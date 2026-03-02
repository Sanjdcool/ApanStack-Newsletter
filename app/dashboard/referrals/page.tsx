import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import ReferralDashboard from "@/components/referral-dashboard";

export const metadata = {
  title: "Referrals | Letterstack",
  description: "Track referral links and subscriber growth from word-of-mouth.",
};

export default async function ReferralsPage() {
  const session = await getSession();
  if (!session) redirect("/auth/signin");

  const publication = await prisma.publication.findFirst({
    where: { userId: session.user!.id },
    select: { id: true },
  });

  if (!publication) redirect("/onboarding");

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col">
        <DashboardHeader />
        <main className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Referrals</h1>
            <p className="text-muted-foreground">
              Share referral links and track how your audience grows through word-of-mouth.
            </p>
          </div>
          <ReferralDashboard publicationId={publication.id} />
        </main>
      </div>
    </div>
  );
}
