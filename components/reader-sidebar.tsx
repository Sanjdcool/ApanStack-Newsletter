"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Home,
    Bookmark,
    User,
    FileText,
    BarChart3,
    MessageCircle,
    Compass,
    Briefcase,
    GraduationCap,
    FolderKanban,
    LayoutDashboard,
} from "lucide-react";

interface Subscription {
    id: string;
    publication: {
        id: string;
        name: string;
    };
}

interface ReaderSidebarProps {
    subscriptions?: Subscription[];
}

export default function ReaderSidebar({ subscriptions = [] }: ReaderSidebarProps) {
    const pathname = usePathname();

    const browseItems = [
        { icon: Home, label: "Home", href: "/home" },
        { icon: Compass, label: "Explore", href: "/explore" },
        { icon: Bookmark, label: "Library", href: "/library" },
    ];

    const createItems = [
        { icon: FileText, label: "Stories", href: "/user-posts" },
        { icon: User, label: "Profile", href: "/profile" },
        { icon: BarChart3, label: "Stats", href: "/stats" },
    ];

    const communityItems = [
        { icon: MessageCircle, label: "Chat", href: "/chat" },
        { icon: Briefcase, label: "Jobs", href: "/jobs" },
        { icon: GraduationCap, label: "Mentorship", href: "/mentorship" },
        { icon: FolderKanban, label: "Projects", href: "/challenges" },
    ];

    const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

    const renderItem = (item: { icon: typeof Home; label: string; href: string }) => (
        <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive(item.href)
                ? "bg-muted text-foreground font-medium"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
        >
            <item.icon className="h-5 w-5" />
            <span>{item.label}</span>
        </Link>
    );

    return (
        <aside className="hidden lg:block w-52 flex-shrink-0 border-r border-border min-h-screen bg-background">
            <div className="sticky top-14 pt-6 px-4">

                {/* Browse */}
                <nav className="space-y-1">
                    {browseItems.map(renderItem)}
                </nav>

                {/* Create & Insights */}
                <div className="border-t border-border my-3" />
                <nav className="space-y-1">
                    {createItems.map(renderItem)}
                </nav>

                {/* Community */}
                <div className="border-t border-border my-3" />
                <nav className="space-y-1">
                    {communityItems.map(renderItem)}
                </nav>

                {/* Following Section */}
                {subscriptions.length > 0 && (
                    <>
                        <div className="border-t border-border my-3" />
                        <div className="px-1">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-3">
                                Following
                            </h3>
                            <div className="space-y-1">
                                {subscriptions.slice(0, 10).map((sub) => (
                                    <Link
                                        key={sub.id}
                                        href={`/publications/${sub.publication.id}`}
                                        className="flex items-center gap-2 py-1.5 px-2 text-sm text-muted-foreground hover:bg-muted/50 rounded transition-colors"
                                    >
                                        <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-purple-500 rounded flex items-center justify-center flex-shrink-0">
                                            <span className="text-[8px] font-bold text-white">
                                                {sub.publication.name[0]}
                                            </span>
                                        </div>
                                        <span className="truncate">{sub.publication.name}</span>
                                        <span className="text-green-500 ml-auto text-xs">•</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {/* Dashboard Link */}
                <div className="border-t border-border my-3" />
                <Link
                    href="/dashboard"
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive("/dashboard")
                        ? "bg-muted text-foreground font-medium"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                        }`}
                >
                    <LayoutDashboard className="h-5 w-5" />
                    <span>Dashboard</span>
                </Link>
            </div>
        </aside>
    );
}
