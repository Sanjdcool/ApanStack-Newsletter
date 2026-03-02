import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import SubscriberImportForm from "@/components/subscriber-import-form";

export default async function ImportSubscribersPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader userEmail={session.user?.email || undefined} />

      <div className="flex flex-1">
        <DashboardSidebar />

        <main className="flex-1 p-4 md:p-8 bg-background">
          <div className="mb-8">
            <Button variant="ghost" size="sm" asChild className="mb-4">
              <Link href="/dashboard/subscribers">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Subscribers
              </Link>
            </Button>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Import Subscribers</h1>
            <p className="text-muted-foreground">Upload a CSV file to bulk import subscribers</p>
          </div>

          <SubscriberImportForm />
        </main>
      </div>
    </div>
  );
}

