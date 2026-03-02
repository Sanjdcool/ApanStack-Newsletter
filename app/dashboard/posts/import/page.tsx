import { getSession } from "@/lib/session-cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import PostImportClient from "@/components/post-import-client";
import prisma from "@/lib/prisma";

export default async function PostImportPage() {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  // Fetch user's publication
  const publication = await prisma.publication.findFirst({
    where: { userId: session.user!.id },
  });

  if (!publication) {
    redirect("/dashboard");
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
          <div className="max-w-3xl mx-auto">
            <div className="mb-6">
              <Button variant="ghost" size="sm" asChild className="mb-4">
                <Link href="/dashboard/posts">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Posts
                </Link>
              </Button>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Import Posts</h1>
              <p className="text-muted-foreground">
                Import your content by uploading Word documents, text files, or via RSS feed
              </p>
            </div>

            <PostImportClient publicationId={publication.id} />
          </div>
        </main>
      </div>
    </div>
  );
}

