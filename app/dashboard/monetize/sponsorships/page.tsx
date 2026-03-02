import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { SponsorshipManager } from "@/components/sponsorship-manager";

export const metadata = { title: "Sponsorships — Letterstack" };

export default async function SponsorshipsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const publication = await prisma.publication.findFirst({
    where: { userId: session.user.id },
    select: { id: true, name: true, slug: true },
  });

  if (!publication) {
    redirect("/onboarding");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <DashboardHeader />

      <div className="flex flex-1">
        <DashboardSidebar />

        <main className="flex-1 p-4 md:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Sponsorships</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage sponsorship slots for{" "}
              <span className="font-medium">{publication.name}</span>
            </p>
          </div>

          <div className="text-sm text-muted-foreground bg-muted/50 rounded-md px-4 py-3">
            Sponsors can discover and book slots at{" "}
            <span className="font-mono font-medium">/{publication.slug}/sponsor</span>
          </div>

          <SponsorshipManager publicationId={publication.id} />
        </main>
      </div>
    </div>
  );
}
