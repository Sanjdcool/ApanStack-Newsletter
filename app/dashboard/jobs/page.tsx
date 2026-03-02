import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import JobsClient from "./jobs-client";

export default async function JobsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  // Get user's hiring mode status
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isHiring: true },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader userEmail={session.user.email} />
      <div className="flex flex-1">
        <DashboardSidebar />
        <main className="flex-1 p-4 md:p-8 bg-background">
          <JobsClient isHiring={user?.isHiring || false} />
        </main>
      </div>
    </div>
  );
}
