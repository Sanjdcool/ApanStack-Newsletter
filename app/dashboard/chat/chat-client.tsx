'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns';
import { 
  MessageSquare, Search, MoreHorizontal, 
  ChevronRight, Loader2, Smile, ArrowLeft, Send
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import CollapsedSidebar from '@/components/collapsed-sidebar';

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

type ActiveTab = 'all' | 'direct' | 'unread';

// Available reactions
const AVAILABLE_REACTIONS = ['👍', '👆', '❤️', '🔥', '👏', '😂'];

// Format date like Substack
function formatChatDate(dateString: string): string {
  const date = new Date(dateString);
  if (isToday(date)) {
    return `Today ${format(date, 'h:mm a')}`;
  } else if (isYesterday(date)) {
    return `Yesterday ${format(date, 'h:mm a')}`;
  }
  return format(date, 'MMM d h:mm a');
}

interface ChatClientProps {
  userSubscriptions: Publication[];
  ownPublication: Publication | null;
}

export default function ChatClient({ userSubscriptions, ownPublication }: ChatClientProps) {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [selectedPublication, setSelectedPublication] = useState<Publication | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<DirectConversation | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileThreadView, setIsMobileThreadView] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [directConversations, setDirectConversations] = useState<DirectConversation[]>([]);
  const [unreadPublications, setUnreadPublications] = useState<Set<string>>(new Set());
  const [loadingDirect, setLoadingDirect] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Filter out any null/undefined and ensure chatEnabled exists
  const validSubscriptions = (userSubscriptions || []).filter(
    (p): p is Publication => p != null && typeof p.chatEnabled === 'boolean'
  );

  // Combine own publication with subscriptions
  const allPublications = ownPublication 
    ? [{ ...ownPublication, isOwn: true }, ...validSubscriptions.map(p => ({ ...p, isOwn: false }))]
    : validSubscriptions.map(p => ({ ...p, isOwn: false }));

  // Fetch direct conversations
  const fetchDirectConversations = useCallback(async () => {
    if (!session?.user?.id) return;
    setLoadingDirect(true);
    try {
      const res = await fetch('/api/chat/direct');
      if (res.ok) {
        const data = await res.json();
        setDirectConversations(data.conversations || []);
        return data.conversations || [];
      }
    } catch (error) {
      console.error('Error fetching direct conversations:', error);
    } finally {
      setLoadingDirect(false);
    }
    return [];
  }, [session?.user?.id]);

  // Handle URL parameters for tab and conversation selection
  useEffect(() => {
    if (hasInitialized) return;
    
    const tabParam = searchParams.get('tab');
    const conversationParam = searchParams.get('conversation');
    
    if (tabParam === 'direct') {
      setActiveTab('direct');
      
      // If there's a conversation ID, we need to fetch conversations and select it
      if (conversationParam) {
        const selectConversation = async () => {
          const conversations = await fetchDirectConversations();
          const targetConv = conversations.find((c: DirectConversation) => c.id === conversationParam);
          if (targetConv) {
            setSelectedConversation(targetConv);
            setIsMobileThreadView(true);
          }
        };
        selectConversation();
      }
      
      // Clear the URL params after handling
      router.replace('/dashboard/chat', { scroll: false });
    }
    
    setHasInitialized(true);
  }, [searchParams, hasInitialized, fetchDirectConversations, router]);

  // Fetch unread status for publications
  const checkUnreadStatus = useCallback(async () => {
    if (!session?.user?.id) return;
    
    const unreadSet = new Set<string>();
    
    // Check each publication for unread threads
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
    if (activeTab === 'direct') {
      fetchDirectConversations();
    }
  }, [activeTab, fetchDirectConversations]);

  useEffect(() => {
    if (activeTab === 'unread') {
      checkUnreadStatus();
    }
  }, [activeTab, checkUnreadStatus]);

  // Filter publications by search and tab
  const getFilteredItems = () => {
    if (activeTab === 'direct') {
      return directConversations.filter(conv =>
        conv.otherUser?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.otherUser?.email?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    let pubs = allPublications.filter(pub =>
      pub.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    if (activeTab === 'unread') {
      pubs = pubs.filter(pub => unreadPublications.has(pub.id));
    }
    
    return pubs;
  };

  const filteredItems = getFilteredItems();

  // Auto-select first publication if none selected
  useEffect(() => {
    if (!selectedPublication && !selectedConversation && allPublications.length > 0 && activeTab !== 'direct') {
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
    if (tab !== 'direct' && allPublications.length > 0) {
      setSelectedPublication(allPublications[0]);
    }
  };

  const totalUnreadDirect = directConversations.reduce((sum, c) => sum + c.unreadCount, 0);

  if (allPublications.length === 0 && directConversations.length === 0) {
    return (
      <div className="flex h-screen bg-gray-900">
        <CollapsedSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <MessageSquare className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No chats yet
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Subscribe to newsletters to join their subscriber chats, or enable chat for your own publication.
            </p>
            <Link href="/posts">
              <Button>Discover Newsletters</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Collapsed Navigation Sidebar */}
      <CollapsedSidebar />

      {/* Main Chat Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Publication/Conversation List */}
        <div className={`w-80 border-r border-gray-700 flex flex-col bg-gray-900 ${
          isMobileThreadView ? 'hidden md:flex' : 'flex'
        }`}>
        {/* Search Header */}
        <div className="p-3 border-b border-gray-700">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search chats"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-sm text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700">
          <button 
            onClick={() => handleTabChange('all')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              activeTab === 'all' 
                ? 'text-white border-b-2 border-white' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            All
          </button>
          <button 
            onClick={() => handleTabChange('direct')}
            className={`flex-1 py-2 text-sm font-medium transition-colors relative ${
              activeTab === 'direct' 
                ? 'text-white border-b-2 border-white' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Direct
            {totalUnreadDirect > 0 && (
              <span className="absolute -top-1 right-2 bg-orange-500 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">
                {totalUnreadDirect}
              </span>
            )}
          </button>
          <button 
            onClick={() => handleTabChange('unread')}
            className={`flex-1 py-2 text-sm font-medium transition-colors relative ${
              activeTab === 'unread' 
                ? 'text-white border-b-2 border-white' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Unread
            {unreadPublications.size > 0 && (
              <span className="absolute -top-1 right-2 bg-orange-500 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">
                {unreadPublications.size}
              </span>
            )}
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'direct' ? (
            // Direct Conversations List
            loadingDirect ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
              </div>
            ) : (filteredItems as DirectConversation[]).length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="h-10 w-10 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No direct messages yet</p>
                <p className="text-gray-500 text-xs mt-1">
                  Click &quot;Message&quot; on someone&apos;s profile to start
                </p>
              </div>
            ) : (
              (filteredItems as DirectConversation[]).map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConversation(conv)}
                  className={`w-full p-3 flex items-start gap-3 hover:bg-gray-800 transition-colors text-left ${
                    selectedConversation?.id === conv.id ? 'bg-gray-800' : ''
                  }`}
                >
                  {conv.otherUser?.image ? (
                    <img
                      src={conv.otherUser.image}
                      alt={conv.otherUser.name || ''}
                      className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-lg">
                        {(conv.otherUser?.name || conv.otherUser?.email || '?').charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-white truncate">
                        {conv.otherUser?.name || conv.otherUser?.email || 'Unknown'}
                      </h3>
                      {conv.unreadCount > 0 && (
                        <span className="bg-orange-500 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400 truncate mt-0.5">
                      {conv.lastMessagePreview || 'No messages yet'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formatChatDate(conv.lastMessageAt)}
                    </p>
                  </div>
                </button>
              ))
            )
          ) : (
            // Publication List
            (filteredItems as Publication[]).length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">
                  {activeTab === 'unread' ? 'No unread messages' : 'No chats found'}
                </p>
              </div>
            ) : (
              (filteredItems as Publication[]).map((pub) => (
                <button
                  key={pub.id}
                  onClick={() => handleSelectPublication(pub)}
                  className={`w-full p-3 flex items-start gap-3 hover:bg-gray-800 transition-colors text-left ${
                    selectedPublication?.id === pub.id ? 'bg-gray-800' : ''
                  }`}
                >
                  {pub.logo ? (
                    <img
                      src={pub.logo}
                      alt={pub.name}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-lg">
                        {pub.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-white truncate">
                        {pub.name}
                        {pub.isOwn && (
                          <span className="ml-2 text-xs text-orange-400">(Your Chat)</span>
                        )}
                      </h3>
                      {unreadPublications.has(pub.id) && (
                        <span className="w-2 h-2 bg-orange-500 rounded-full" />
                      )}
                    </div>
                    <p className="text-sm text-gray-400 truncate mt-0.5">
                      {pub.chatEnabled 
                        ? 'Click here to view subscriber chat'
                        : 'Chat is disabled'}
                    </p>
                  </div>
                </button>
              ))
            )
          )}
        </div>
      </div>

      {/* Right Panel - Thread View or Direct Message View */}
      <div className={`flex-1 flex flex-col bg-gray-900 ${
        !isMobileThreadView ? 'hidden md:flex' : 'flex'
      }`}>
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
              <MessageSquare className="h-12 w-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">Select a chat to start</p>
            </div>
          </div>
        )}
      </div>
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

function DirectMessageView({ conversation, onBack, onRefresh }: DirectMessageViewProps) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/chat/direct/${conversation.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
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
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newMessage.trim() }),
      });

      if (res.ok) {
        setNewMessage('');
        fetchMessages();
        onRefresh();
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700 flex items-center gap-3">
        <button
          onClick={onBack}
          className="md:hidden p-1 text-gray-400 hover:text-white"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        {conversation.otherUser?.image ? (
          <img
            src={conversation.otherUser.image}
            alt={conversation.otherUser.name || ''}
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
            <span className="text-white font-bold">
              {(conversation.otherUser?.name || conversation.otherUser?.email || '?').charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <h2 className="font-semibold text-white">
          {conversation.otherUser?.name || conversation.otherUser?.email || 'Unknown'}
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
            <p className="text-gray-400">No messages yet. Say hello!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.senderId === session?.user?.id;
            return (
              <div
                key={msg.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                    isOwn
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-700 text-white'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  <p className={`text-xs mt-1 ${isOwn ? 'text-orange-200' : 'text-gray-400'}`}>
                    {formatChatDate(msg.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 bg-gray-800 border border-gray-600 rounded-full text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
          <Button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-4"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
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
  const [newThreadContent, setNewThreadContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [expandedThread, setExpandedThread] = useState<string | null>(null);

  const fetchThreads = useCallback(async () => {
    try {
      const res = await fetch(`/api/chat/threads?publicationId=${publication.id}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to load chat');
        return;
      }

      setThreads(data.threads);
      setPermissions(data.permissions);
      setError(null);
    } catch (err) {
      setError('Failed to load chat');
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
      const res = await fetch('/api/chat/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicationId: publication.id,
          content: newThreadContent.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      setNewThreadContent('');
      fetchThreads();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create thread';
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
      <div className="p-4 border-b border-gray-700 flex items-center gap-3">
        <button
          onClick={onBack}
          className="md:hidden p-1 text-gray-400 hover:text-white"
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
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center">
            <span className="text-white font-bold">
              {publication.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <h2 className="font-semibold text-white">{publication.name}</h2>
        <div className="ml-auto flex items-center gap-2">
          <button className="p-2 text-gray-400 hover:text-white">
            <Search className="h-5 w-5" />
          </button>
          <button className="p-2 text-gray-400 hover:text-white">
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Threads List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {error ? (
          <div className="text-center py-12">
            <p className="text-gray-400">{error}</p>
          </div>
        ) : threads.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          threads.map((thread) => (
            <ThreadCard
              key={thread.id}
              thread={thread}
              isExpanded={expandedThread === thread.id}
              onToggleExpand={() => setExpandedThread(
                expandedThread === thread.id ? null : thread.id
              )}
              onUpdate={fetchThreads}
              permissions={permissions}
              currentUserId={session?.user?.id}
              currentUserEmail={session?.user?.email}
            />
          ))
        )}
      </div>

      {/* New Thread Button */}
      {permissions?.canPost && session?.user && (
        <div className="p-4 border-t border-gray-700">
          {newThreadContent ? (
            <form onSubmit={handleCreateThread} className="space-y-3">
              <textarea
                value={newThreadContent}
                onChange={(e) => setNewThreadContent(e.target.value)}
                placeholder="Start a new thread..."
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-white placeholder-gray-400"
                rows={3}
                maxLength={5000}
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setNewThreadContent('')}
                  className="border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!newThreadContent.trim() || submitting}
                  className="bg-orange-500 hover:bg-orange-600 text-white"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Post'}
                </Button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setNewThreadContent(' ')}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <MessageSquare className="h-5 w-5" />
              Start a new thread
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// Thread Card Component
interface ThreadCardProps {
  thread: ChatThread;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: () => void;
  permissions: ChatPermissions | null;
  currentUserId?: string;
  currentUserEmail?: string | null;
}

function ThreadCard({ 
  thread, 
  isExpanded, 
  onToggleExpand, 
  onUpdate, 
  permissions,
  currentUserId,
  currentUserEmail
}: ThreadCardProps) {
  const { data: session } = useSession();
  const [replies, setReplies] = useState<ChatReply[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const loadReplies = useCallback(async () => {
    if (!isExpanded) return;
    
    setLoadingReplies(true);
    try {
      const res = await fetch(`/api/chat/threads/${thread.id}`);
      const data = await res.json();
      if (res.ok) {
        setReplies(data.thread.replies || []);
      }
    } catch (err) {
      console.error('Failed to load replies:', err);
    } finally {
      setLoadingReplies(false);
    }
  }, [thread.id, isExpanded]);

  useEffect(() => {
    if (isExpanded) {
      loadReplies();
    }
  }, [isExpanded, loadReplies]);

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || submittingReply) return;

    setSubmittingReply(true);
    try {
      const res = await fetch('/api/chat/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threadId: thread.id,
          content: replyContent.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      setReplyContent('');
      loadReplies();
      onUpdate();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reply';
      alert(errorMessage);
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleReaction = async (emoji: string) => {
    if (!session?.user) return;
    
    try {
      await fetch('/api/chat/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threadId: thread.id,
          emoji,
        }),
      });
      onUpdate();
    } catch (err) {
      console.error('Failed to add reaction:', err);
    }
    setShowReactionPicker(false);
  };

  const authorName = thread.author?.name || thread.authorEmail?.split('@')[0] || 'Anonymous';

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden">
      {/* Thread Content */}
      <div className="p-4">
        {/* Author Name */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">{authorName}</span>
          <div className="flex items-center gap-2">
            {/* Reaction Button */}
            <div className="relative">
              <button
                onClick={() => setShowReactionPicker(!showReactionPicker)}
                className="p-1 text-gray-500 hover:text-white transition-colors"
              >
                <Smile className="h-4 w-4" />
              </button>
              {showReactionPicker && (
                <div className="absolute right-0 top-8 bg-gray-700 rounded-lg shadow-lg p-2 flex gap-1 z-10">
                  {AVAILABLE_REACTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleReaction(emoji)}
                      className="p-1 hover:bg-gray-600 rounded text-lg"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Message Content */}
        <div className="text-white whitespace-pre-wrap break-words">
          {thread.content}
        </div>

        {/* Reactions Display */}
        {thread.reactions && thread.reactions.length > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {thread.reactions.map((reaction) => (
              <span
                key={reaction.emoji}
                className={`px-2 py-0.5 rounded-full text-sm ${
                  reaction.hasReacted
                    ? 'bg-orange-500/20 text-orange-400'
                    : 'bg-gray-700 text-gray-300'
                }`}
              >
                {reaction.emoji} {reaction.count}
              </span>
            ))}
          </div>
        )}

        {/* Reply Button */}
        <button
          onClick={onToggleExpand}
          className="mt-3 flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          {/* Avatar Stack for Reply Authors */}
          {thread.replyCount > 0 && thread.replyAuthors && thread.replyAuthors.length > 0 && (
            <div className="flex -space-x-2">
              {thread.replyAuthors.slice(0, 3).map((author, i) => (
                author.image ? (
                  <img
                    key={i}
                    src={author.image}
                    alt=""
                    className="w-6 h-6 rounded-full border-2 border-gray-800"
                  />
                ) : (
                  <div
                    key={i}
                    className="w-6 h-6 rounded-full bg-gray-600 border-2 border-gray-800 flex items-center justify-center text-xs text-white"
                  >
                    {author.name?.[0] || '?'}
                  </div>
                )
              ))}
            </div>
          )}
          <span>
            {thread.replyCount > 0 
              ? `${thread.replyCount} repl${thread.replyCount === 1 ? 'y' : 'ies'}`
              : 'Leave a reply'
            }
          </span>
          <ChevronRight className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
        </button>

        {/* Timestamp */}
        <div className="mt-2 text-xs text-gray-500">
          {formatChatDate(thread.createdAt)}
        </div>
      </div>

      {/* Expanded Replies */}
      {isExpanded && (
        <div className="border-t border-gray-700">
          {loadingReplies ? (
            <div className="p-4 flex justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
            </div>
          ) : (
            <>
              {/* Reply List */}
              {replies.length > 0 && (
                <div className="divide-y divide-gray-700">
                  {replies.map((reply) => (
                    <ReplyCard key={reply.id} reply={reply} />
                  ))}
                </div>
              )}

              {/* Reply Input */}
              {permissions?.canReply !== false && session?.user && !thread.isLocked && (
                <form onSubmit={handleSubmitReply} className="p-4 flex items-center gap-3">
                  {session.user.image ? (
                    <img
                      src={session.user.image}
                      alt=""
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white text-sm">
                      {session.user.name?.[0] || '?'}
                    </div>
                  )}
                  <div className="flex-1 flex items-center gap-2 bg-gray-700 rounded-full px-4 py-2">
                    <input
                      type="text"
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Leave a reply"
                      className="flex-1 bg-transparent text-white placeholder-gray-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!replyContent.trim() || submittingReply}
                      className="text-orange-500 hover:text-orange-400 disabled:opacity-50"
                    >
                      {submittingReply ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <ChevronRight className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Reply Card Component
function ReplyCard({ reply }: { reply: ChatReply }) {
  const authorName = reply.author?.name || reply.authorEmail?.split('@')[0] || 'Anonymous';

  return (
    <div className="p-4">
      <div className="flex items-start gap-3">
        {reply.author?.image ? (
          <img
            src={reply.author.image}
            alt=""
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white text-sm">
            {authorName[0]}
          </div>
        )}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-white">{authorName}</span>
            <span className="text-xs text-gray-500">
              {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
            </span>
          </div>
          <p className="text-gray-300 text-sm whitespace-pre-wrap">{reply.content}</p>
        </div>
      </div>
    </div>
  );
}
