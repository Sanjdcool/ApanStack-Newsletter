"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { formatDistanceToNow, format, isToday, isYesterday } from "date-fns";
import {
    MessageSquare,
    Search,
    MoreHorizontal,
    Loader2,
    ArrowLeft,
    Send,
    FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import UserSettingsMenu from "@/components/user-settings-menu";
import NotificationBell from "@/components/notification-bell";
import ReaderSidebar from "@/components/reader-sidebar";

// Types
interface Publication {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
    description: string | null;
    chatEnabled: boolean;
    isOwn?: boolean;
    hasUnread?: boolean;
}

interface Author {
    id: string;
    name: string | null;
    image: string | null;
}

interface ReactionCount {
    emoji: string;
    count: number;
    hasReacted: boolean;
}

interface ChatReply {
    id: string;
    content: string;
    authorId: string | null;
    authorEmail: string;
    author: Author | null;
    depth: number;
    createdAt: string;
    reactions?: ReactionCount[];
}

interface ChatThread {
    id: string;
    content: string;
    authorId: string | null;
    authorEmail: string;
    author: Author | null;
    isPinned: boolean;
    isLocked: boolean;
    replyCount: number;
    createdAt: string;
    updatedAt: string;
    hasUnread?: boolean;
    replies?: ChatReply[];
    reactions?: ReactionCount[];
    replyAuthors?: Author[];
}

interface ChatPermissions {
    canPost: boolean;
    canReply?: boolean;
    isPaidSubscriber: boolean;
    isOwner: boolean;
}

interface DirectConversation {
    id: string;
    otherUser: {
        id: string;
        name: string | null;
        email: string;
        image: string | null;
    } | null;
    lastMessageAt: string;
    lastMessagePreview: string | null;
    unreadCount: number;
}

interface DirectMessage {
    id: string;
    senderId: string;
    senderEmail: string;
    content: string;
    isRead: boolean;
    createdAt: string;
}

interface Subscription {
    id: string;
    publication: {
        id: string;
        name: string;
    };
}

type ActiveTab = "all" | "direct" | "unread";

// Format date like Substack
function formatChatDate(dateString: string): string {
    const date = new Date(dateString);
    if (isToday(date)) {
        return `Today ${format(date, "h:mm a")}`;
    } else if (isYesterday(date)) {
        return `Yesterday ${format(date, "h:mm a")}`;
    }
    return format(date, "MMM d h:mm a");
}

interface ChatPageClientProps {
    userSubscriptions: Publication[];
    ownPublication: Publication | null;
    sidebarSubscriptions: Subscription[];
    userName: string;
    userEmail: string;
    userImage: string | null;
}

export default function ChatPageClient({
    userSubscriptions,
    ownPublication,
    sidebarSubscriptions,
    userName,
    userEmail,
    userImage,
}: ChatPageClientProps) {
    const { data: session } = useSession();
    const [selectedPublication, setSelectedPublication] =
        useState<Publication | null>(null);
    const [selectedConversation, setSelectedConversation] =
        useState<DirectConversation | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [isMobileThreadView, setIsMobileThreadView] = useState(false);
    const [activeTab, setActiveTab] = useState<ActiveTab>("all");
    const [directConversations, setDirectConversations] = useState<
        DirectConversation[]
    >([]);
    const [unreadPublications, setUnreadPublications] = useState<Set<string>>(
        new Set()
    );
    const [loadingDirect, setLoadingDirect] = useState(false);

    // Filter out any null/undefined and ensure chatEnabled exists
    const validSubscriptions = (userSubscriptions || []).filter(
        (p): p is Publication => p != null && typeof p.chatEnabled === "boolean"
    );

    // Combine own publication with subscriptions
    const allPublications = ownPublication
        ? [
            { ...ownPublication, isOwn: true },
            ...validSubscriptions.map((p) => ({ ...p, isOwn: false })),
        ]
        : validSubscriptions.map((p) => ({ ...p, isOwn: false }));

    // Fetch direct conversations
    const fetchDirectConversations = useCallback(async () => {
        if (!session?.user?.id) return;
        setLoadingDirect(true);
        try {
            const res = await fetch("/api/chat/direct");
            if (res.ok) {
                const data = await res.json();
                setDirectConversations(data.conversations || []);
                return data.conversations || [];
            }
        } catch (error) {
            console.error("Error fetching direct conversations:", error);
        } finally {
            setLoadingDirect(false);
        }
        return [];
    }, [session?.user?.id]);

    // Fetch unread status for publications
    const checkUnreadStatus = useCallback(async () => {
        if (!session?.user?.id) return;

        const unreadSet = new Set<string>();

        for (const pub of allPublications) {
            try {
                const res = await fetch(`/api/chat/threads?publicationId=${pub.id}`);
                if (res.ok) {
                    const data = await res.json();
                    const hasUnread = data.threads?.some((t: ChatThread) => t.hasUnread);
                    if (hasUnread) {
                        unreadSet.add(pub.id);
                    }
                }
            } catch {
                // Ignore errors
            }
        }

        setUnreadPublications(unreadSet);
    }, [session?.user?.id, allPublications]);

    useEffect(() => {
        if (activeTab === "direct") {
            fetchDirectConversations();
        }
    }, [activeTab, fetchDirectConversations]);

    useEffect(() => {
        if (activeTab === "unread") {
            checkUnreadStatus();
        }
    }, [activeTab, checkUnreadStatus]);

    // Filter publications by search and tab
    const getFilteredItems = () => {
        if (activeTab === "direct") {
            return directConversations.filter(
                (conv) =>
                    conv.otherUser?.name
                        ?.toLowerCase()
                        .includes(searchQuery.toLowerCase()) ||
                    conv.otherUser?.email
                        ?.toLowerCase()
                        .includes(searchQuery.toLowerCase())
            );
        }

        let pubs = allPublications.filter((pub) =>
            pub.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

        if (activeTab === "unread") {
            pubs = pubs.filter((pub) => unreadPublications.has(pub.id));
        }

        return pubs;
    };

    const filteredItems = getFilteredItems();

    // Auto-select first publication if none selected
    useEffect(() => {
        if (
            !selectedPublication &&
            !selectedConversation &&
            allPublications.length > 0 &&
            activeTab !== "direct"
        ) {
            setSelectedPublication(allPublications[0]);
        }
    }, [allPublications, selectedPublication, selectedConversation, activeTab]);

    const handleSelectPublication = (pub: Publication) => {
        setSelectedPublication(pub);
        setSelectedConversation(null);
        setIsMobileThreadView(true);
    };

    const handleSelectConversation = (conv: DirectConversation) => {
        setSelectedConversation(conv);
        setSelectedPublication(null);
        setIsMobileThreadView(true);
    };

    const handleBackToList = () => {
        setIsMobileThreadView(false);
    };

    const handleTabChange = (tab: ActiveTab) => {
        setActiveTab(tab);
        setSelectedPublication(null);
        setSelectedConversation(null);
        if (tab !== "direct" && allPublications.length > 0) {
            setSelectedPublication(allPublications[0]);
        }
    };

    const totalUnreadDirect = directConversations.reduce(
        (sum, c) => sum + c.unreadCount,
        0
    );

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
                            <NotificationBell userId={userEmail} />
                            <UserSettingsMenu
                                userName={userName}
                                userEmail={userEmail}
                                userImage={userImage}
                            />
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Left Sidebar - Navigation */}
                <ReaderSidebar subscriptions={sidebarSubscriptions} />

                {/* Main Content */}
                <main className="flex-1 flex flex-col h-[calc(100vh-56px)]">
                    <div className="flex flex-1 overflow-hidden">
                        {/* Chat List Panel */}
                        <div
                            className={`w-80 border-r border-gray-200 flex flex-col bg-white ${isMobileThreadView ? "hidden md:flex" : "flex"
                                }`}
                        >
                            {/* Search Header */}
                            <div className="p-3 border-b border-gray-200">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search chats"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="flex border-b border-gray-200">
                                <button
                                    onClick={() => handleTabChange("all")}
                                    className={`flex-1 py-2 text-sm font-medium transition-colors ${activeTab === "all"
                                            ? "text-gray-900 border-b-2 border-gray-900"
                                            : "text-gray-500 hover:text-gray-700"
                                        }`}
                                >
                                    All
                                </button>
                                <button
                                    onClick={() => handleTabChange("direct")}
                                    className={`flex-1 py-2 text-sm font-medium transition-colors relative ${activeTab === "direct"
                                            ? "text-gray-900 border-b-2 border-gray-900"
                                            : "text-gray-500 hover:text-gray-700"
                                        }`}
                                >
                                    Direct
                                    {totalUnreadDirect > 0 && (
                                        <span className="absolute -top-1 right-2 bg-green-500 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">
                                            {totalUnreadDirect}
                                        </span>
                                    )}
                                </button>
                                <button
                                    onClick={() => handleTabChange("unread")}
                                    className={`flex-1 py-2 text-sm font-medium transition-colors relative ${activeTab === "unread"
                                            ? "text-gray-900 border-b-2 border-gray-900"
                                            : "text-gray-500 hover:text-gray-700"
                                        }`}
                                >
                                    Unread
                                    {unreadPublications.size > 0 && (
                                        <span className="absolute -top-1 right-2 bg-green-500 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">
                                            {unreadPublications.size}
                                        </span>
                                    )}
                                </button>
                            </div>

                            {/* List */}
                            <div className="flex-1 overflow-y-auto">
                                {activeTab === "direct" ? (
                                    // Direct Conversations List
                                    loadingDirect ? (
                                        <div className="flex items-center justify-center py-8">
                                            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                                        </div>
                                    ) : (filteredItems as DirectConversation[]).length === 0 ? (
                                        <div className="text-center py-8">
                                            <MessageSquare className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                                            <p className="text-gray-500 text-sm">
                                                No direct messages yet
                                            </p>
                                            <p className="text-gray-400 text-xs mt-1">
                                                Click &quot;Message&quot; on someone&apos;s profile to start
                                            </p>
                                        </div>
                                    ) : (
                                        (filteredItems as DirectConversation[]).map((conv) => (
                                            <button
                                                key={conv.id}
                                                onClick={() => handleSelectConversation(conv)}
                                                className={`w-full p-3 flex items-start gap-3 hover:bg-gray-50 transition-colors text-left ${selectedConversation?.id === conv.id ? "bg-gray-100" : ""
                                                    }`}
                                            >
                                                {conv.otherUser?.image ? (
                                                    <img
                                                        src={conv.otherUser.image}
                                                        alt={conv.otherUser.name || ""}
                                                        className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                                                        <span className="text-white font-bold text-lg">
                                                            {(
                                                                conv.otherUser?.name ||
                                                                conv.otherUser?.email ||
                                                                "?"
                                                            )
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between">
                                                        <h3 className="font-medium text-gray-900 truncate">
                                                            {conv.otherUser?.name ||
                                                                conv.otherUser?.email ||
                                                                "Unknown"}
                                                        </h3>
                                                        {conv.unreadCount > 0 && (
                                                            <span className="bg-green-500 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">
                                                                {conv.unreadCount}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-500 truncate mt-0.5">
                                                        {conv.lastMessagePreview || "No messages yet"}
                                                    </p>
                                                    <p className="text-xs text-gray-400 mt-0.5">
                                                        {formatChatDate(conv.lastMessageAt)}
                                                    </p>
                                                </div>
                                            </button>
                                        ))
                                    )
                                ) : // Publication List
                                    (filteredItems as Publication[]).length === 0 ? (
                                        <div className="text-center py-8">
                                            <p className="text-gray-500 text-sm">
                                                {activeTab === "unread"
                                                    ? "No unread messages"
                                                    : "No chats found"}
                                            </p>
                                        </div>
                                    ) : (
                                        (filteredItems as Publication[]).map((pub) => (
                                            <button
                                                key={pub.id}
                                                onClick={() => handleSelectPublication(pub)}
                                                className={`w-full p-3 flex items-start gap-3 hover:bg-gray-50 transition-colors text-left ${selectedPublication?.id === pub.id ? "bg-gray-100" : ""
                                                    }`}
                                            >
                                                {pub.logo ? (
                                                    <img
                                                        src={pub.logo}
                                                        alt={pub.name}
                                                        className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center flex-shrink-0">
                                                        <span className="text-white font-bold text-lg">
                                                            {pub.name.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between">
                                                        <h3 className="font-medium text-gray-900 truncate">
                                                            {pub.name}
                                                            {pub.isOwn && (
                                                                <span className="ml-2 text-xs text-green-600">
                                                                    (Your Chat)
                                                                </span>
                                                            )}
                                                        </h3>
                                                        {unreadPublications.has(pub.id) && (
                                                            <span className="w-2 h-2 bg-green-500 rounded-full" />
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-500 truncate mt-0.5">
                                                        {pub.chatEnabled
                                                            ? "Click here to view subscriber chat"
                                                            : "Chat is disabled"}
                                                    </p>
                                                </div>
                                            </button>
                                        ))
                                    )}
                            </div>
                        </div>

                        {/* Right Panel - Thread View or Direct Message View */}
                        <div
                            className={`flex-1 flex flex-col bg-gray-50 ${!isMobileThreadView ? "hidden md:flex" : "flex"
                                }`}
                        >
                            {selectedConversation ? (
                                <DirectMessageView
                                    conversation={selectedConversation}
                                    onBack={handleBackToList}
                                    onRefresh={fetchDirectConversations}
                                />
                            ) : selectedPublication ? (
                                <ThreadView
                                    publication={selectedPublication}
                                    onBack={handleBackToList}
                                />
                            ) : (
                                <div className="flex-1 flex items-center justify-center">
                                    <div className="text-center">
                                        <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                        <p className="text-gray-500">Select a chat to start</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

// Direct Message View Component
interface DirectMessageViewProps {
    conversation: DirectConversation;
    onBack: () => void;
    onRefresh: () => void;
}

function DirectMessageView({
    conversation,
    onBack,
    onRefresh,
}: DirectMessageViewProps) {
    const { data: session } = useSession();
    const [messages, setMessages] = useState<DirectMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [newMessage, setNewMessage] = useState("");
    const [sending, setSending] = useState(false);

    const fetchMessages = useCallback(async () => {
        try {
            const res = await fetch(`/api/chat/direct/${conversation.id}`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages || []);
            }
        } catch (error) {
            console.error("Error fetching messages:", error);
        } finally {
            setLoading(false);
        }
    }, [conversation.id]);

    useEffect(() => {
        setLoading(true);
        fetchMessages();

        // Poll for new messages
        const interval = setInterval(fetchMessages, 5000);
        return () => clearInterval(interval);
    }, [fetchMessages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || sending) return;

        setSending(true);
        try {
            const res = await fetch(`/api/chat/direct/${conversation.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: newMessage.trim() }),
            });

            if (res.ok) {
                setNewMessage("");
                fetchMessages();
                onRefresh();
            }
        } catch (error) {
            console.error("Error sending message:", error);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 flex items-center gap-3 bg-white">
                <button
                    onClick={onBack}
                    className="md:hidden p-1 text-gray-500 hover:text-gray-900"
                >
                    <ArrowLeft className="h-5 w-5" />
                </button>
                {conversation.otherUser?.image ? (
                    <img
                        src={conversation.otherUser.image}
                        alt={conversation.otherUser.name || ""}
                        className="w-8 h-8 rounded-full object-cover"
                    />
                ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                        <span className="text-white font-bold">
                            {(
                                conversation.otherUser?.name ||
                                conversation.otherUser?.email ||
                                "?"
                            )
                                .charAt(0)
                                .toUpperCase()}
                        </span>
                    </div>
                )}
                <h2 className="font-semibold text-gray-900">
                    {conversation.otherUser?.name ||
                        conversation.otherUser?.email ||
                        "Unknown"}
                </h2>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading ? (
                    <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500">No messages yet. Say hello!</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isOwn = msg.senderId === session?.user?.id;
                        return (
                            <div
                                key={msg.id}
                                className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[70%] px-4 py-2 rounded-2xl ${isOwn
                                            ? "bg-green-500 text-white"
                                            : "bg-white text-gray-900 border border-gray-200"
                                        }`}
                                >
                                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                    <p
                                        className={`text-xs mt-1 ${isOwn ? "text-green-200" : "text-gray-400"
                                            }`}
                                    >
                                        {formatChatDate(msg.createdAt)}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Message Input */}
            <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-gray-200 bg-white"
            >
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2 bg-gray-100 border border-gray-200 rounded-full text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                    <Button
                        type="submit"
                        disabled={!newMessage.trim() || sending}
                        className="bg-green-500 hover:bg-green-600 text-white rounded-full px-4"
                    >
                        {sending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="h-4 w-4" />
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}

// Thread View Component
interface ThreadViewProps {
    publication: Publication;
    onBack: () => void;
}

function ThreadView({ publication, onBack }: ThreadViewProps) {
    const { data: session } = useSession();
    const [threads, setThreads] = useState<ChatThread[]>([]);
    const [permissions, setPermissions] = useState<ChatPermissions | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [newThreadContent, setNewThreadContent] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchThreads = useCallback(async () => {
        try {
            const res = await fetch(
                `/api/chat/threads?publicationId=${publication.id}`
            );
            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Failed to load chat");
                return;
            }

            setThreads(data.threads);
            setPermissions(data.permissions);
            setError(null);
        } catch (err) {
            setError("Failed to load chat");
        } finally {
            setLoading(false);
        }
    }, [publication.id]);

    useEffect(() => {
        setLoading(true);
        fetchThreads();

        // Poll for new messages every 10 seconds
        const interval = setInterval(fetchThreads, 10000);
        return () => clearInterval(interval);
    }, [fetchThreads]);

    const handleCreateThread = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newThreadContent.trim() || submitting) return;

        setSubmitting(true);
        try {
            const res = await fetch("/api/chat/threads", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    publicationId: publication.id,
                    content: newThreadContent.trim(),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error);
            }

            setNewThreadContent("");
            fetchThreads();
        } catch (err: unknown) {
            const errorMessage =
                err instanceof Error ? err.message : "Failed to create thread";
            alert(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 flex items-center gap-3 bg-white">
                <button
                    onClick={onBack}
                    className="md:hidden p-1 text-gray-500 hover:text-gray-900"
                >
                    <ArrowLeft className="h-5 w-5" />
                </button>
                {publication.logo ? (
                    <img
                        src={publication.logo}
                        alt={publication.name}
                        className="w-8 h-8 rounded-lg object-cover"
                    />
                ) : (
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                        <span className="text-white font-bold">
                            {publication.name.charAt(0).toUpperCase()}
                        </span>
                    </div>
                )}
                <h2 className="font-semibold text-gray-900">{publication.name}</h2>
                <div className="ml-auto flex items-center gap-2">
                    <button className="p-2 text-gray-500 hover:text-gray-900">
                        <Search className="h-5 w-5" />
                    </button>
                    <button className="p-2 text-gray-500 hover:text-gray-900">
                        <MoreHorizontal className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Threads List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {error ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500">{error}</p>
                    </div>
                ) : threads.length === 0 ? (
                    <div className="text-center py-12">
                        <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">
                            No messages yet. Start the conversation!
                        </p>
                    </div>
                ) : (
                    threads.map((thread) => (
                        <div
                            key={thread.id}
                            className="bg-white rounded-lg p-4 border border-gray-200"
                        >
                            <div className="flex items-start gap-3">
                                {thread.author?.image ? (
                                    <img
                                        src={thread.author.image}
                                        alt={thread.author.name || ""}
                                        className="w-10 h-10 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center">
                                        <span className="text-white font-bold">
                                            {(thread.author?.name || thread.authorEmail || "?")
                                                .charAt(0)
                                                .toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-medium text-gray-900">
                                            {thread.author?.name || thread.authorEmail}
                                        </span>
                                        <span className="text-xs text-gray-400">
                                            {formatChatDate(thread.createdAt)}
                                        </span>
                                    </div>
                                    <p className="text-gray-700 whitespace-pre-wrap">
                                        {thread.content}
                                    </p>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                        <span>{thread.replyCount} replies</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* New Thread Input */}
            {permissions?.canPost && (
                <form
                    onSubmit={handleCreateThread}
                    className="p-4 border-t border-gray-200 bg-white"
                >
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newThreadContent}
                            onChange={(e) => setNewThreadContent(e.target.value)}
                            placeholder="Start a new thread..."
                            className="flex-1 px-4 py-2 bg-gray-100 border border-gray-200 rounded-full text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                        <Button
                            type="submit"
                            disabled={!newThreadContent.trim() || submitting}
                            className="bg-green-500 hover:bg-green-600 text-white rounded-full px-4"
                        >
                            {submitting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                </form>
            )}
        </div>
    );
}
