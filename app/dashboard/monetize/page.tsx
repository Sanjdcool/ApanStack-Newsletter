import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";
import RevenueOverview from "@/components/revenue-overview";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Receipt, CreditCard, Tag, Megaphone, ChevronRight } from "lucide-react";

export const metadata = { title: "Monetize — Letterstack" };

const NAV_ITEMS = [
  {
    href: "/dashboard/monetize/subscriptions",
    icon: CreditCard,
    title: "Paid Subscriptions",
    description: "Charge readers for premium content",
  },
  {
    href: "/dashboard/monetize/products",
    icon: Package,
    title: "Products",
    description: "Sell digital downloads and one-time offers",
  },
  {
    href: "/dashboard/monetize/sponsorships",
    icon: Megaphone,
    title: "Sponsorships",
    description: "Open dates for brand sponsorships",
  },
  {
    href: "/dashboard/monetize/orders",
    icon: Receipt,
    title: "Orders",
    description: "View and manage all transactions",
  },
  {
    href: "/dashboard/monetize/discounts",
    icon: Tag,
    title: "Discounts",
    description: "Create promo codes and coupon campaigns",
  },
];

export default async function MonetizePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const publication = await prisma.publication.findFirst({
    where: { userId: session.user.id },
    select: { id: true, name: true },
  });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <DashboardHeader />

      <div className="flex flex-1">
        <DashboardSidebar />

        <main className="flex-1 p-4 md:p-8 space-y-8">
          {/* Page header */}
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Monetize</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Revenue dashboard for{" "}
              <span className="font-medium">{publication?.name ?? "your publication"}</span>
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Set up your first paid post</CardTitle>
              <CardDescription>
                Follow the in-app launch checklist for paid subscriptions and gated content.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/quick-start#paid-post-checklist">Open paid-post checklist</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Revenue overview */}
          {publication ? (
            <RevenueOverview publicationId={publication.id} />
          ) : (
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">
                  Create a publication to start tracking revenue.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Section nav */}
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Manage
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {NAV_ITEMS.map(({ href, icon: Icon, title, description }) => (
                <Link key={href} href={href} className="group">
                  <Card className="h-full transition-colors group-hover:border-primary/60">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 pt-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-md bg-muted p-2">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div>
                          <CardTitle className="text-sm">{title}</CardTitle>
                          <CardDescription className="text-xs mt-0.5">
                            {description}
                          </CardDescription>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
