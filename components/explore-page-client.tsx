"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import {
    Heart,
    MessageCircle,
    Bookmark,
    UserPlus,
    Briefcase,
    FolderOpen,
    Users,
    ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Post {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    publishedAt: Date | null;
    coverImage: string | null;
    likeCount: number;
    commentCount: number;
    tags: string[];
    publication: {
        id: string;
        name: string;
        slug: string;
        logo: string | null;
    };
}

interface User {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
}

interface Mentor {
    id: string;
    user: {
        id: string;
        name: string | null;
        image: string | null;
    };
    expertise: string | null;
    yearsOfExperience: number | null;
}

interface Project {
    id: string;
    title: string;
    description: string | null;
    status: string;
    creator: {
        id: string;
        name: string | null;
    };
}

interface JobListing {
    id: string;
    title: string;
    company: string;
    location: string | null;
    type: string;
}

interface ExplorePageClientProps {
    posts: Post[];
    recommendedUsers: User[];
    mentors: Mentor[];
    projects: Project[];
    jobs: JobListing[];
}

// Primary categories shown directly
const primaryCategories = ["For You", "Following", "Trending", "Staff Picks"];

// Additional categories in dropdown
const moreCategories = [
    "Technology",
    "Business",
    "Culture",
    "Arts & Illustration",
    "World Politics",
    "Finance",
    "Food & Drink",
    "Sports",
    "Health & Fitness",
    "Music",
];

// Map category names to tag values (case-insensitive matching)
const categoryToTagMap: Record<string, string[]> = {
    "Technology": ["technology", "tech", "programming", "software", "ai", "coding"],
    "Business": ["business", "startup", "entrepreneurship", "marketing"],
    "Culture": ["culture", "society", "lifestyle"],
    "Arts & Illustration": ["art", "arts", "illustration", "design", "creative"],
    "World Politics": ["politics", "world", "government", "international"],
    "Finance": ["finance", "money", "investing", "crypto", "stocks"],
    "Food & Drink": ["food", "drink", "cooking", "recipes", "restaurant"],
    "Sports": ["sports", "fitness", "athletics", "games"],
    "Health & Fitness": ["health", "fitness", "wellness", "mental-health", "nutrition"],
    "Music": ["music", "audio", "podcast", "sound"],
};

export default function ExplorePageClient({
    posts,
    recommendedUsers,
    mentors,
    projects,
    jobs,
}: ExplorePageClientProps) {
    const [activeCategory, setActiveCategory] = useState("For You");
    const [followedUsers, setFollowedUsers] = useState<Set<string>>(new Set());
    const [showMoreDropdown, setShowMoreDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowMoreDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleFollow = (userId: string) => {
        setFollowedUsers((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(userId)) {
                newSet.delete(userId);
            } else {
                newSet.add(userId);
            }
            return newSet;
        });
    };

    const formatTimeAgo = (date: Date | null) => {
        if (!date) return "";
        const now = new Date();
        const diffInMs = now.getTime() - new Date(date).getTime();
        const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));

        if (diffInHours < 24) {
            return `${diffInHours}h ago`;
        }
        const diffInDays = Math.floor(diffInHours / 24);
        return `${diffInDays}d ago`;
    };

    // Filter posts based on active category
    const filteredPosts = useMemo(() => {
        switch (activeCategory) {
            case "For You":
                // Show all posts (personalized feed would require ML)
                return posts;
            case "Following":
                // Would filter by followed publications - for now show all
                return posts;
            case "Trending":
                // Sort by engagement (likes + comments)
                return [...posts].sort((a, b) =>
                    (b.likeCount + b.commentCount) - (a.likeCount + a.commentCount)
                );
            case "Staff Picks":
                // Would need a 'staffPick' flag - for now show top liked
                return [...posts].sort((a, b) => b.likeCount - a.likeCount).slice(0, 10);
            default:
                // Filter by category tags
                const tagKeywords = categoryToTagMap[activeCategory] || [];
                if (tagKeywords.length === 0) return posts;

                return posts.filter(post => {
                    const postTags = post.tags.map(t => t.toLowerCase());
                    return tagKeywords.some(keyword =>
                        postTags.some(tag => tag.includes(keyword))
                    );
                });
        }
    }, [posts, activeCategory]);

    const isMoreCategoryActive = moreCategories.includes(activeCategory);

    return (
        <div className="flex-1 flex">
            {/* Main Content */}
            <main className="flex-1 border-r border-gray-200">
                {/* Category Filter - Hybrid Design */}
                <div className="sticky top-14 bg-white border-b border-gray-200 z-40">
                    <div className="flex items-center gap-2 px-6 py-2.5">
                        {/* Primary Categories */}
                        {primaryCategories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`
                                    whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-colors
                                    ${activeCategory === category
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-600 hover:bg-gray-100"
                                    }
                                `}
                            >
                                {category}
                            </button>
                        ))}

                        {/* More Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setShowMoreDropdown(!showMoreDropdown)}
                                className={`
                                    flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors
                                    ${isMoreCategoryActive
                                        ? "bg-gray-900 text-white"
                                        : "text-gray-600 hover:bg-gray-100"
                                    }
                                `}
                            >
                                {isMoreCategoryActive ? activeCategory : "More"}
                                <ChevronDown className={`h-4 w-4 transition-transform ${showMoreDropdown ? "rotate-180" : ""}`} />
                            </button>

                            {/* Dropdown Menu */}
                            {showMoreDropdown && (
                                <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[180px] z-50">
                                    {moreCategories.map((category) => (
                                        <button
                                            key={category}
                                            onClick={() => {
                                                setActiveCategory(category);
                                                setShowMoreDropdown(false);
                                            }}
                                            className={`
                                                w-full text-left px-4 py-2 text-sm transition-colors
                                                ${activeCategory === category
                                                    ? "bg-gray-100 text-gray-900 font-medium"
                                                    : "text-gray-700 hover:bg-gray-50"
                                                }
                                            `}
                                        >
                                            {category}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Posts Feed */}
                <div className="px-6 py-6">
                    {filteredPosts.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <p>No posts found in this category</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filteredPosts.map((post) => (
                                <article key={post.id} className="pb-6 border-b border-gray-200 last:border-0">
                                    {/* Author Info */}
                                    <div className="flex items-center gap-2 mb-3">
                                        <Link href={`/u/${post.publication.slug}`}>
                                            <div className="w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center overflow-hidden">
                                                {post.publication.logo ? (
                                                    <img src={post.publication.logo} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-white text-xs font-bold">
                                                        {post.publication.name.charAt(0)}
                                                    </span>
                                                )}
                                            </div>
                                        </Link>
                                        <Link href={`/u/${post.publication.slug}`} className="text-sm font-medium text-gray-900 hover:underline">
                                            {post.publication.name}
                                        </Link>
                                    </div>

                                    {/* Post Content */}
                                    <Link href={`/posts/${post.slug}`} className="block group">
                                        <div className="flex gap-4">
                                            <div className="flex-1">
                                                <h2 className="text-xl font-bold text-gray-900 mb-2 group-hover:underline line-clamp-2">
                                                    {post.title}
                                                </h2>
                                                {post.excerpt && (
                                                    <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                                                        {post.excerpt}
                                                    </p>
                                                )}
                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <span>{formatTimeAgo(post.publishedAt)}</span>
                                                    <span className="flex items-center gap-1">
                                                        <Heart className="h-4 w-4" />
                                                        {post.likeCount}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <MessageCircle className="h-4 w-4" />
                                                        {post.commentCount}
                                                    </span>
                                                </div>
                                            </div>
                                            {post.coverImage && (
                                                <img
                                                    src={post.coverImage}
                                                    alt=""
                                                    className="w-32 h-32 object-cover rounded"
                                                />
                                            )}
                                        </div>
                                    </Link>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* Right Sidebar */}
            <aside className="w-80 p-6 bg-white overflow-y-auto">
                {/* Recommended Users */}
                <section className="mb-8">
                    <h3 className="text-sm font-bold text-gray-900 mb-4">Recommended</h3>
                    <div className="space-y-3">
                        {recommendedUsers.map((user, index) => (
                            <div key={user.id} className="flex items-center gap-3">
                                <span className="text-sm text-gray-500 w-4">{index + 1}</span>
                                <Link href={`/profile/${user.id}`} className="flex items-center gap-2 flex-1 min-w-0">
                                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                                        {user.image ? (
                                            <img src={user.image} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-white text-xs font-bold">
                                                {user.name?.charAt(0) || "U"}
                                            </span>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-gray-900 truncate">{user.name || "User"}</p>
                                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                    </div>
                                </Link>
                                <button
                                    onClick={() => toggleFollow(user.id)}
                                    className="p-1.5 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
                                >
                                    {followedUsers.has(user.id) ? (
                                        <span className="text-green-600 text-sm font-medium">✓</span>
                                    ) : (
                                        <UserPlus className="h-4 w-4 text-gray-600" />
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Mentors */}
                <section className="mb-8 pb-8 border-b border-gray-200">
                    <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Mentors
                    </h3>
                    <div className="space-y-3">
                        {mentors.map((mentor) => (
                            <Link
                                key={mentor.id}
                                href={`/mentors/${mentor.id}`}
                                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                                    {mentor.user.image ? (
                                        <img src={mentor.user.image} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-white text-sm font-bold">
                                            {mentor.user.name?.charAt(0) || "M"}
                                        </span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900">{mentor.user.name || "Mentor"}</p>
                                    <p className="text-xs text-gray-600 line-clamp-1">{mentor.expertise || "Expert"}</p>
                                    {mentor.yearsOfExperience && (
                                        <p className="text-xs text-gray-500">{mentor.yearsOfExperience} years exp.</p>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Projects */}
                <section className="mb-8 pb-8 border-b border-gray-200">
                    <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <FolderOpen className="h-4 w-4" />
                        Projects
                    </h3>
                    <div className="space-y-3">
                        {projects.map((project) => (
                            <Link
                                key={project.id}
                                href={`/dashboard/projecthub/${project.id}`}
                                className="block p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-start justify-between mb-1">
                                    <h4 className="text-sm font-medium text-gray-900 line-clamp-1">{project.title}</h4>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${project.status === "ACTIVE" ? "bg-green-100 text-green-700" :
                                        project.status === "COMPLETED" ? "bg-blue-100 text-blue-700" :
                                            "bg-gray-100 text-gray-700"
                                        }`}>
                                        {project.status}
                                    </span>
                                </div>
                                {project.description && (
                                    <p className="text-xs text-gray-600 line-clamp-2 mb-1">{project.description}</p>
                                )}
                                <p className="text-xs text-gray-500">by {project.creator.name || "Unknown"}</p>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Job Feed */}
                <section>
                    <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        Job Feed
                    </h3>
                    <div className="space-y-3">
                        {jobs.map((job) => (
                            <Link
                                key={job.id}
                                href={`/jobs/${job.id}`}
                                className="block p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                            >
                                <h4 className="text-sm font-medium text-gray-900 mb-1">{job.title}</h4>
                                <p className="text-xs text-gray-700 mb-1">{job.company}</p>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    {job.location && <span>{job.location}</span>}
                                    <span>•</span>
                                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded">{job.type}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </aside>
        </div>
    );
}
