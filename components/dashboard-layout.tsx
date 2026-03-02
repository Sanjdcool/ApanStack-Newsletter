import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Mail, FileText, Users, BarChart3, Settings } from "lucide-react";
import { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
  userEmail?: string;
  activePage: "overview" | "posts" | "subscribers" | "campaigns" | "settings";
}

export default function DashboardLayout({ children, userEmail, activePage }: DashboardLayoutProps) {
  const navItems = [
    { href: "/dashboard", label: "Overview", icon: BarChart3, page: "overview" },
    { href: "/dashboard/posts", label: "Posts", icon: FileText, page: "posts" },
    { href: "/dashboard/subscribers", label: "Subscribers", icon: Users, page: "subscribers" },
    { href: "/dashboard/campaigns", label: "Campaigns", icon: Mail, page: "campaigns" },
    { href: "/dashboard/settings", label: "Settings", icon: Settings, page: "settings" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Mail className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Dashboard</span>
          </div>
          <div className="flex items-center space-x-4">
            {userEmail && (
              <span className="text-sm text-muted-foreground hidden sm:inline">{userEmail}</span>
            )}
            <Button variant="outline" size="sm" asChild>
              <Link href="/api/auth/signout">Sign Out</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden md:block w-64 border-r bg-muted/30 dark:bg-muted/10">
          <nav className="p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.page === activePage;
              return (
                <Link
                  key={item.page}
                  href={item.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted dark:hover:bg-muted/80"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}

