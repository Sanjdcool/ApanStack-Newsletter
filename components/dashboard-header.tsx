"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Mail, Moon, Sun, Search, MessageCircle } from "lucide-react";
import ActivityPanel from "./activity-panel";
import DashboardFeedbackFab from "./dashboard-feedback-fab";
import { useTheme } from "./theme-provider";

interface DashboardHeaderProps {
  userEmail?: string | null;
}

export default function DashboardHeader({ userEmail }: DashboardHeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Mail className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            <span className="text-lg md:text-xl font-bold">Dashboard</span>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-muted dark:hover:bg-muted/80 rounded-lg transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "light" ? (
                <Moon className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Sun className="h-5 w-5 text-muted-foreground" />
              )}
            </button>

            {/* Search */}
            <button
              className="p-2 hover:bg-muted dark:hover:bg-muted/80 rounded-lg transition-colors hidden sm:flex"
              aria-label="Search"
            >
              <Search className="h-5 w-5 text-muted-foreground" />
            </button>

            {/* Comments/Chat */}
            <button
              className="p-2 hover:bg-muted dark:hover:bg-muted/80 rounded-lg transition-colors hidden sm:flex"
              aria-label="Messages"
            >
              <MessageCircle className="h-5 w-5 text-muted-foreground" />
            </button>

            {/* Activity Notifications */}
            <ActivityPanel />

            {/* User Email & Sign Out */}
            <span className="text-xs md:text-sm text-muted-foreground hidden md:inline ml-2">
              {userEmail}
            </span>
            <Button variant="outline" size="sm" asChild>
              <Link href="/api/auth/signout">Sign Out</Link>
            </Button>
          </div>
        </div>
      </header>
      <DashboardFeedbackFab />
    </>
  );
}

