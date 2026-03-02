"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3, FileText, Users, Mail, Settings, Palette, DollarSign,
  CreditCard, ShoppingCart, ChevronDown, ChevronRight, TrendingUp, Share2, LayoutGrid, Home, PenSquare, Compass
} from "lucide-react";

export default function DashboardSidebar() {
  const pathname = usePathname();
  const [isMonetizeExpanded, setIsMonetizeExpanded] = useState(
    pathname.startsWith("/dashboard/monetize")
  );
  const [isProductsExpanded, setIsProductsExpanded] = useState(
    pathname.startsWith("/dashboard/monetize/products") ||
    pathname.startsWith("/dashboard/monetize/orders") ||
    pathname.startsWith("/dashboard/monetize/discounts")
  );

  const isActive = (path: string) => pathname === path;
  const isActivePrefix = (prefix: string) => pathname.startsWith(prefix);

  const linkClass = (active: boolean) =>
    `flex items-center space-x-2 px-3 py-2 rounded-md text-sm ${
      active
        ? "bg-primary text-primary-foreground"
        : "hover:bg-muted dark:hover:bg-muted/80 text-foreground"
    }`;

  return (
    <aside className="hidden md:block w-64 border-r bg-muted/30 dark:bg-muted/10 flex-shrink-0">
      <nav className="p-4 space-y-1">

        {/* ── CORE ── */}
        <div className="px-3 pt-2 pb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Core</span>
        </div>

        {/* Home */}
        <Link href="/dashboard" className={linkClass(isActive("/dashboard"))}>
          <BarChart3 className="h-4 w-4" />
          <span>Home</span>
        </Link>

        {/* Posts */}
        <Link href="/dashboard/posts" className={linkClass(isActivePrefix("/dashboard/posts"))}>
          <FileText className="h-4 w-4" />
          <span>Posts</span>
        </Link>

        {/* Subscribers */}
        <Link href="/dashboard/subscribers" className={linkClass(isActivePrefix("/dashboard/subscribers"))}>
          <Users className="h-4 w-4" />
          <span>Subscribers</span>
        </Link>

        {/* Campaigns */}
        <Link href="/dashboard/campaigns" className={linkClass(isActivePrefix("/dashboard/campaigns"))}>
          <Mail className="h-4 w-4" />
          <span>Campaigns</span>
        </Link>

        {/* New Post - quick action */}
        <Link
          href="/dashboard/posts/new"
          className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm text-primary hover:bg-primary/10 transition-colors"
        >
          <PenSquare className="h-4 w-4" />
          <span className="font-medium">New post</span>
        </Link>

        {/* Quick Start Guide */}
        <Link href="/dashboard/quick-start" className={linkClass(isActive("/dashboard/quick-start"))}>
          <Compass className="h-4 w-4" />
          <span>Quick Start</span>
        </Link>

        {/* ── GROW ── */}
        <div className="px-3 pt-4 pb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Grow</span>
        </div>

        {/* Analytics */}
        <Link href="/dashboard/analytics" className={linkClass(isActivePrefix("/dashboard/analytics"))}>
          <TrendingUp className="h-4 w-4" />
          <span>Analytics</span>
        </Link>

        {/* Referrals */}
        <Link href="/dashboard/referrals" className={linkClass(isActivePrefix("/dashboard/referrals"))}>
          <Share2 className="h-4 w-4" />
          <span>Referrals</span>
        </Link>

        {/* Branding */}
        <Link href="/dashboard/branding" className={linkClass(isActive("/dashboard/branding"))}>
          <Palette className="h-4 w-4" />
          <span>Branding</span>
        </Link>

        {/* Cards */}
        <Link href="/dashboard/cards" className={linkClass(isActive("/dashboard/cards"))}>
          <LayoutGrid className="h-4 w-4" />
          <span>Cards</span>
        </Link>

        {/* ── MONETIZE ── */}
        <div className="px-3 pt-4 pb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Monetize</span>
        </div>

        {/* Monetize Section with Submenu */}
        <div>
          <button
            onClick={() => setIsMonetizeExpanded(!isMonetizeExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
              isActivePrefix("/dashboard/monetize")
                ? "bg-muted dark:bg-muted/80 text-foreground"
                : "hover:bg-muted dark:hover:bg-muted/80 text-foreground"
            }`}
          >
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4" />
              <span className="font-medium">Revenue</span>
            </div>
            {isMonetizeExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          {isMonetizeExpanded && (
            <div className="ml-4 mt-1 space-y-1">
              <Link
                href="/dashboard/monetize/subscriptions"
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-sm ${
                  isActive("/dashboard/monetize/subscriptions")
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground"
                } transition-colors`}
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>Paid subscriptions</span>
              </Link>

              {/* Products Subsection */}
              <div>
                <button
                  onClick={() => setIsProductsExpanded(!isProductsExpanded)}
                  className="w-full flex items-center justify-between px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <ShoppingCart className="h-3.5 w-3.5" />
                    <span>Products</span>
                  </div>
                  <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-1.5 py-0.5 rounded">New</span>
                </button>

                {isProductsExpanded && (
                  <div className="ml-5 mt-1 space-y-1 border-l border-muted pl-2">
                    <Link
                      href="/dashboard/monetize/products"
                      className={`block px-3 py-1 text-sm ${
                        isActive("/dashboard/monetize/products")
                          ? "text-foreground font-medium"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Overview
                    </Link>
                    <Link
                      href="/dashboard/monetize/orders"
                      className={`block px-3 py-1 text-sm ${
                        isActive("/dashboard/monetize/orders")
                          ? "text-foreground font-medium"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Orders
                    </Link>
                    <Link
                      href="/dashboard/monetize/discounts"
                      className={`block px-3 py-1 text-sm ${
                        isActive("/dashboard/monetize/discounts")
                          ? "text-foreground font-medium"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Discounts
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── ACCOUNT ── */}
        <div className="px-3 pt-4 pb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Account</span>
        </div>

        {/* Billing */}
        <Link href="/dashboard/billing" className={linkClass(isActive("/dashboard/billing"))}>
          <CreditCard className="h-4 w-4" />
          <span>Billing</span>
        </Link>

        {/* Settings */}
        <Link href="/dashboard/settings" className={linkClass(isActive("/dashboard/settings"))}>
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </Link>

        {/* ── SWITCH CONTEXT ── */}
        <div className="border-t border-border mt-4 pt-4">
          <Link
            href="/home"
            className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-muted/80 transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>Reader Home</span>
          </Link>
        </div>
      </nav>
    </aside>
  );
}
