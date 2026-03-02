import { getSession } from "@/lib/session-cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import ExplorePageClient from "@/components/explore-page-client";
import ReaderSidebar from "@/components/reader-sidebar";
import UserSettingsMenu from "@/components/user-settings-menu";
import NotificationBell from "@/components/notification-bell";
import { Search, FileText } from "lucide-react";
import Link from "next/link";

export default async function ExplorePage() {
    const session = await getSession();

    if (!session?.user) {
        redirect("/auth/signin");
    }

    // Fetch all published posts
    const posts = await prisma.post.findMany({
        where: {
            status: "PUBLISHED"
        },
        select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            publishedAt: true,
            ogImage: true,
            likeCount: true,
            commentCount: true,
            tags: true,
            publication: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    logo: true
                }
            }
        },
        orderBy: {
            publishedAt: "desc"
        },
        take: 20
    });

    // Fetch user's subscriptions for sidebar
    const subscriptions = await prisma.subscriber.findMany({
        where: {
            email: session.user.email || "",
            status: "ACTIVE"
        },
        include: {
            publication: true
        }
    });

    // Fetch recommended users (users who are not the current user)
    const recommendedUsers = await prisma.user.findMany({
        where: {
            id: { not: session.user.id }
        },
        select: {
            id: true,
            name: true,
            email: true,
            image: true
        },
        take: 10,
        orderBy: {
            createdAt: "desc"
        }
    });

    // Fetch featured mentors
    const mentors = await prisma.mentorProfile.findMany({
        select: {
            id: true,
            expertise: true,
            yearsExperience: true,
            user: {
                select: {
                    id: true,
                    name: true,
                    image: true
                }
            }
        },
        take: 5,
        orderBy: {
            createdAt: "desc"
        }
    });

    // Format mentors with yearsOfExperience
    const formattedMentors = mentors.map(m => ({
        id: m.id,
        expertise: Array.isArray(m.expertise) ? m.expertise[0] : m.expertise, // Take first expertise if array
        yearsOfExperience: m.yearsExperience,
        user: m.user
    }));

    // Fetch active mentorship sessions as projects (since MentorshipPlan isn't what we thought) or adjust query
    // Based on schema, MentorshipPlan doesn't exist? Checking schema...
    // Actually, let's check schema first. If MentorshipPlan missing, valid.
    // Assuming 'Challenge' or similar might be better suited if 'Project' conceptual.
    // But error said 'MentorshipPlanWhereInput', so it exists.
    // Error "isActive does not exist".
    const projects = await prisma.challenge.findMany({
        where: {
            status: "OPEN"
        },
        select: {
            id: true,
            title: true,
            description: true,
            status: true,
            creator: {
                select: {
                    id: true,
                    name: true
                }
            }
        },
        take: 5,
        orderBy: {
            createdAt: "desc"
        }
    });

    // Format projects
    const formattedProjects = projects.map(p => ({
        id: p.id,
        title: p.title,
        description: p.description,
        status: p.status,
        creator: p.creator
    }));

    // Fetch recent job listings
    const jobs = await prisma.jobListing.findMany({
        where: {
            status: "PUBLISHED"
        },
        select: {
            id: true,
            title: true,
            companyName: true,
            location: true,
            jobType: true
        },
        take: 5,
        orderBy: {
            publishedAt: "desc"
        }
    });

    // Format jobs
    const formattedJobs = jobs.map(j => ({
        id: j.id,
        title: j.title,
        company: j.companyName,
        location: j.location,
        type: j.jobType
    }));

    return (
        <div className="min-h-screen bg-white text-gray-900">
            {/* Top Navigation Bar */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
                <div className="px-4">
                    <div className="flex items-center justify-between h-14">
                        {/* Left - Logo */}
                        <Link href="/home" className="flex items-center gap-2">
                            <div className="w-8 h-8 flex items-center justify-center">
                                <span className="text-2xl font-serif font-bold">M</span>
                            </div>
                            <span className="font-semibold text-gray-900 hidden sm:inline">
                                Letterstack
                            </span>
                        </Link>

                        {/* Center - Search */}
                        <div className="flex-1 max-w-md mx-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search"
                                    className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
                                />
                            </div>
                        </div>

                        {/* Right - Icons */}
                        <div className="flex items-center gap-3">
                            <Link
                                href="/dashboard/posts/new"
                                className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <FileText className="h-4 w-4" />
                                <span>Write</span>
                            </Link>
                            <NotificationBell userId={session.user.id} />
                            <UserSettingsMenu
                                userName={session.user.name || null}
                                userEmail={session.user.email || null}
                                userImage={session.user.image || null}
                            />
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Left Sidebar */}
                <ReaderSidebar subscriptions={subscriptions} />

                {/* Main Content + Right Sidebar */}
                <ExplorePageClient
                    posts={posts.map(post => ({
                        ...post,
                        coverImage: post.ogImage
                    }))}
                    recommendedUsers={recommendedUsers}
                    mentors={formattedMentors}
                    projects={formattedProjects}
                    jobs={formattedJobs}
                />
            </div>
        </div>
    );
}
