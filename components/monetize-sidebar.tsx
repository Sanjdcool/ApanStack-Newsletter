"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, BarChart3, FileText, Mail, Settings, Users, Palette, DollarSign,
  CreditCard, ShoppingCart, ChevronDown, ChevronRight
} from "lucide-react";

type ActivePage = "subscriptions" | "products" | "orders" | "discounts";

interface MonetizeSidebarProps {
  activePage: ActivePage;
}

export default function MonetizeSidebar({ activePage }: MonetizeSidebarProps) {
  const [isMonetizeExpanded, setIsMonetizeExpanded] = useState(true);
  const [isProductsExpanded, setIsProductsExpanded] = useState(
    activePage === "products" || activePage === "orders" || activePage === "discounts"
  );

  const isProductsPage = ["products", "orders", "discounts"].includes(activePage);

  return (
    <aside className="hidden md:block w-64 border-r bg-muted/30 dark:bg-muted/10 flex-shrink-0">
      <nav className="p-4 space-y-1">
        {isProductsPage ? (
          // Products sub-navigation
          <>
            <Link href="/dashboard/monetize/products" className="flex items-center space-x-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              <span>Products</span>
            </Link>
            
            <div className="pt-4 border-t mt-4">
              <p className="px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Product catalog</p>
              <Link
                href="/dashboard/monetize/products"
                className={`block px-3 py-2 rounded-md text-sm ${
                  activePage === "products" ? "bg-muted dark:bg-muted/80 text-foreground font-medium" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Overview
              </Link>
              <Link
                href="/dashboard/monetize/orders"
                className={`block px-3 py-2 rounded-md text-sm ${
                  activePage === "orders" ? "bg-muted dark:bg-muted/80 text-foreground font-medium" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Orders
              </Link>
            </div>
            
            <div className="pt-4">
              <p className="px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Insights & growth</p>
              <Link
                href="/dashboard/monetize/discounts"
                className={`block px-3 py-2 rounded-md text-sm ${
                  activePage === "discounts" ? "bg-muted dark:bg-muted/80 text-foreground font-medium" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Discounts
              </Link>
            </div>
          </>
        ) : (
          // Main navigation
          <>
            <Link href="/dashboard" className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-muted dark:hover:bg-muted/80 text-foreground">
              <BarChart3 className="h-4 w-4" />
              <span className="text-sm">Home</span>
            </Link>
            <Link href="/dashboard/posts" className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-muted dark:hover:bg-muted/80 text-foreground">
              <FileText className="h-4 w-4" />
              <span className="text-sm">Posts</span>
            </Link>
            <Link href="/dashboard/subscribers" className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-muted dark:hover:bg-muted/80 text-foreground">
              <Users className="h-4 w-4" />
              <span className="text-sm">Subscribers</span>
            </Link>
            <Link href="/dashboard/campaigns" className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-muted dark:hover:bg-muted/80 text-foreground">
              <Mail className="h-4 w-4" />
              <span className="text-sm">Campaigns</span>
            </Link>
            <Link href="/dashboard/branding" className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-muted dark:hover:bg-muted/80 text-foreground">
              <Palette className="h-4 w-4" />
              <span className="text-sm">Branding</span>
            </Link>

            {/* Monetize Section */}
            <div>
              <button
                onClick={() => setIsMonetizeExpanded(!isMonetizeExpanded)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                  activePage === "subscriptions" ? "bg-muted dark:bg-muted/80" : "hover:bg-muted dark:hover:bg-muted/80"
                } text-foreground`}
              >
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4" />
                  <span className="font-medium">Monetize</span>
                </div>
                {isMonetizeExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              
              {isMonetizeExpanded && (
                <div className="ml-4 mt-1 space-y-1">
                  <Link
                    href="/dashboard/monetize/subscriptions"
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-sm ${
                      activePage === "subscriptions" ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>Paid subscriptions</span>
                  </Link>
                  
                  <div>
                    <button
                      onClick={() => setIsProductsExpanded(!isProductsExpanded)}
                      className="w-full flex items-center justify-between px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground"
                    >
                      <div className="flex items-center space-x-2">
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span>Products</span>
                      </div>
                      <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-1.5 py-0.5 rounded">New</span>
                    </button>
                    
                    {isProductsExpanded && (
                      <div className="ml-5 mt-1 space-y-1 border-l border-muted pl-2">
                        <Link href="/dashboard/monetize/products" className="block px-3 py-1 text-sm text-muted-foreground hover:text-foreground">Overview</Link>
                        <Link href="/dashboard/monetize/orders" className="block px-3 py-1 text-sm text-muted-foreground hover:text-foreground">Orders</Link>
                        <Link href="/dashboard/monetize/discounts" className="block px-3 py-1 text-sm text-muted-foreground hover:text-foreground">Discounts</Link>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link href="/dashboard/settings" className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-muted dark:hover:bg-muted/80 text-foreground">
              <Settings className="h-4 w-4" />
              <span className="text-sm">Settings</span>
            </Link>
          </>
        )}
      </nav>
    </aside>
  );
}
