import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import SettingsClient from "@/components/settings-client";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import prisma from "@/lib/prisma";

export default async function SettingsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  // Fetch user's job mode settings
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isJobSeeker: true, isHiring: true },
  });

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <DashboardHeader userEmail={session.user?.email || undefined} />

      <div className="flex flex-1">
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 bg-background">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Settings</h1>
            <p className="text-muted-foreground">Manage your account and newsletter settings</p>
          </div>

          <SettingsClient 
            userEmail={session.user.email || ""}
            userName={session.user.name || null}
            isJobSeeker={user?.isJobSeeker || false}
            isHiring={user?.isHiring || false}
          />
        </main>
      </div>
    </div>
  );
}

