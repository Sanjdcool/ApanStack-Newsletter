"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FileText,
  Users,
  Mail,
  Palette,
  DollarSign,
  User,
  MessageSquare,
  Settings,
} from "lucide-react";

export default function CollapsedSidebar() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;
  const isActivePrefix = (prefix: string) => pathname.startsWith(prefix);

  const navItems = [
    { href: "/dashboard", icon: BarChart3, label: "Home", exact: true },
    { href: "/dashboard/posts", icon: FileText, label: "Posts", exact: false },
    { href: "/dashboard/subscribers", icon: Users, label: "Subscribers", exact: false },
    { href: "/dashboard/campaigns", icon: Mail, label: "Campaigns", exact: false },
    { href: "/dashboard/branding", icon: Palette, label: "Branding", exact: true },
    { href: "/dashboard/monetize", icon: DollarSign, label: "Monetize", exact: false },
    { href: "/dashboard/profile", icon: User, label: "Profile", exact: true },
    { href: "/dashboard/chat", icon: MessageSquare, label: "Chat", exact: true },
    { href: "/dashboard/settings", icon: Settings, label: "Settings", exact: true },
  ];

  return (
    <aside className="w-14 bg-gray-900 border-r border-gray-800 flex flex-col items-center py-4 flex-shrink-0">
      {/* Logo/Dashboard Header */}
      <Link href="/dashboard" className="mb-6 flex flex-col items-center">
        <Mail className="h-6 w-6 text-blue-400" />
      </Link>

      {/* Navigation Icons */}
      <nav className="flex-1 flex flex-col items-center space-y-1 w-full px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.exact 
            ? isActive(item.href) 
            : isActivePrefix(item.href);
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors group relative ${
                active
                  ? "bg-blue-600/20 text-blue-400"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
              title={item.label}
            >
              <Icon className="h-5 w-5" />
              {/* Tooltip */}
              <span className="absolute left-14 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 border border-gray-700">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

