import { getSession } from "@/lib/session-cache";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UserPlus, Upload, Users } from "lucide-react";
import prisma from "@/lib/prisma";
import DashboardLayout from "@/components/dashboard-layout";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

export default async function SubscribersPage() {
  // Session already verified by middleware
  const session = await getSession();

  // Middleware guarantees session exists
  if (!session) return null;

  // Fetch user's publication and subscribers (optimized - single query)
  const publication = await prisma.publication.findFirst({
    where: { userId: session.user!.id },
    select: {
      id: true,
      name: true,
      subscribers: {
        orderBy: { subscribedAt: "desc" },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          status: true,
          subscribedAt: true,
        },
      },
    },
  });

  const subscribers = publication?.subscribers || [];

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <DashboardHeader userEmail={session?.user?.email || undefined} />

      <div className="flex flex-1">
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 bg-background">
          <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Subscribers</h1>
              <p className="text-muted-foreground">Manage your newsletter subscribers</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild>
                <Link href="/dashboard/subscribers/add">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Subscriber
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard/subscribers/import">
                  <Upload className="mr-2 h-4 w-4" />
                  Import from CSV
                </Link>
              </Button>
            </div>
          </div>

          {subscribers.length === 0 ? (
            /* Empty State */
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Users className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No subscribers yet</h3>
                <p className="text-muted-foreground mb-6 text-center max-w-md">
                  Start building your audience. Add subscribers manually or import them from a CSV file.
                </p>
                <div className="flex gap-3">
                  <Button asChild>
                    <Link href="/dashboard/subscribers/add">
                      <UserPlus className="mr-2 h-4 w-4" />
                      Add Subscriber
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/dashboard/subscribers/import">
                      <Upload className="mr-2 h-4 w-4" />
                      Import from CSV
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Subscribers List */
            <Card>
              <CardContent className="p-0">
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b bg-muted">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          Subscribed
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-background divide-y divide-border">
                      {subscribers.map((subscriber) => (
                        <tr key={subscriber.id} className="hover:bg-muted/50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                            {subscriber.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                            {subscriber.firstName || subscriber.lastName
                              ? `${subscriber.firstName || ""} ${subscriber.lastName || ""}`.trim()
                              : "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                subscriber.status === "ACTIVE"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {subscriber.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                            {new Date(subscriber.subscribedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-border">
                  {subscribers.map((subscriber) => (
                    <div key={subscriber.id} className="p-4 hover:bg-muted/50">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {subscriber.email}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {subscriber.firstName || subscriber.lastName
                              ? `${subscriber.firstName || ""} ${subscriber.lastName || ""}`.trim()
                              : "No name"}
                          </p>
                        </div>
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ml-2 flex-shrink-0 ${
                            subscriber.status === "ACTIVE"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {subscriber.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Subscribed {new Date(subscriber.subscribedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}

