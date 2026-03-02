import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import NewJobClient from "./new-job-client";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

export default async function NewJobPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  // Check if user has hiring mode enabled
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isHiring: true },
  });

  if (!user?.isHiring) {
    redirect("/dashboard/jobs");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader userEmail={session?.user?.email} />
      <div className="flex flex-1">
        <DashboardSidebar />
        <main className="flex-1 p-4 md:p-8 bg-background">
          <NewJobClient />
        </main>
      </div>
    </div>
  );
}
