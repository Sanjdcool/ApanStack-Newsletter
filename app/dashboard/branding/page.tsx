import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import BrandingClient from "@/components/branding-client";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

export default async function BrandingPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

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
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Branding</h1>
            <p className="text-muted-foreground">
              Customize your publication's visual identity and branding
            </p>
          </div>

          <BrandingClient />
        </main>
      </div>
    </div>
  );
}


