'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Send, Pin, Lock, Trash2, MoreHorizontal, Reply, ChevronDown, ChevronUp, Loader2, SmilePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const REACTION_EMOJIS = ['👍', '❤️', '😂', '🎉', '🔥', '👀'];

interface ReactionGroup {
  emoji: string;
  count: number;
  hasReacted: boolean;
}

function ReactionBar({ threadId, replyId }: { threadId?: string; replyId?: string }) {
  const [reactions, setReactions] = useState<ReactionGroup[]>([]);
  const [showPicker, setShowPicker] = useState(false);

  const fetchReactions = useCallback(async () => {
    const param = threadId ? `threadId=${threadId}` : `replyId=${replyId}`;
    try {
      const res = await fetch(`/api/chat/reactions?${param}`);
      if (res.ok) {
        const data = await res.json();
        setReactions(data.reactions || []);
      }
    } catch { /* ignore */ }
  }, [threadId, replyId]);

  useEffect(() => { fetchReactions(); }, [fetchReactions]);

  const toggleReaction = async (emoji: string) => {
    try {
      await fetch('/api/chat/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId: threadId || null, replyId: replyId || null, emoji }),
      });
      fetchReactions();
    } catch { /* ignore */ }
    setShowPicker(false);
  };

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {reactions.map((r) => (
        <button
          key={r.emoji}
          onClick={() => toggleReaction(r.emoji)}
          className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border transition ${
            r.hasReacted
              ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-600 text-indigo-700 dark:text-indigo-300'
              : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300'
          }`}
        >
          <span>{r.emoji}</span>
          <span>{r.count}</span>
        </button>
      ))}
      <div className="relative">
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition"
          title="Add reaction"
        >
          <SmilePlus className="h-4 w-4" />
        </button>
        {showPicker && (
          <div className="absolute left-0 bottom-full mb-1 flex items-center gap-1 bg-white dark:bg-gray-800 border rounded-lg shadow-lg px-2 py-1.5 z-20">
            {REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => toggleReaction(emoji)}
                className="text-lg hover:scale-125 transition-transform px-0.5"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface Author {
  id: string;
  name: string | null;
  image: string | null;
}

interface ChatReply {
  id: string;
  content: string;
  authorId: string | null;
  authorEmail: string;
  author: Author | null;
  depth: number;
  createdAt: string;
  children?: ChatReply[];
  _count?: {
    childReplies: number;
  };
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
  _count?: {
    replies: number;
  };
}

interface ChatPermissions {
  canPost: boolean;
  canReply?: boolean;
  canPin?: boolean;
  canLock?: boolean;
  canDelete?: boolean;
  isPaidSubscriber: boolean;
  isOwner: boolean;
}

interface ChatSpaceProps {
  publicationId: string;
  publicationName?: string;
}

export function ChatSpace({ publicationId, publicationName }: ChatSpaceProps) {
  const { data: session } = useSession();
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [permissions, setPermissions] = useState<ChatPermissions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newThreadContent, setNewThreadContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedThread, setSelectedThread] = useState<string | null>(null);

  const fetchThreads = useCallback(async () => {
    try {
      const res = await fetch(`/api/chat/threads?publicationId=${publicationId}`);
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
  }, [publicationId]);

  useEffect(() => {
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
          publicationId,
          content: newThreadContent.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      setNewThreadContent('');
      setThreads(prev => [data.thread, ...prev]);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create thread';
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">{error}</p>
        {error.includes('Subscribe') && (
          <Button className="mt-4" variant="outline">
            Subscribe to join the conversation
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <MessageSquare className="h-6 w-6" />
          Chat
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Join the conversation with {publicationName || 'the community'}
        </p>
      </div>

      {/* New Thread Form */}
      {permissions?.canPost && session?.user && (
        <form onSubmit={handleCreateThread} className="mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-start gap-3">
              {session.user.image ? (
                <img
                  src={session.user.image}
                  alt={session.user.name || 'User'}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <span className="text-gray-600 dark:text-gray-400 font-medium">
                    {session.user.name?.[0] || 'U'}
                  </span>
                </div>
              )}
              <div className="flex-1">
                <textarea
                  value={newThreadContent}
                  onChange={(e) => setNewThreadContent(e.target.value)}
                  placeholder="Start a new conversation..."
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 dark:text-white"
                  rows={3}
                  maxLength={5000}
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">
                    {newThreadContent.length}/5000
                  </span>
                  <Button
                    type="submit"
                    disabled={!newThreadContent.trim() || submitting}
                    size="sm"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Send className="h-4 w-4 mr-2" />
                    )}
                    Post
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Threads List */}
      <div className="space-y-4">
        {threads.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              No conversations yet. Be the first to start one!
            </p>
          </div>
        ) : (
          threads.map((thread) => (
            <ThreadCard
              key={thread.id}
              thread={thread}
              isExpanded={selectedThread === thread.id}
              onToggle={() => setSelectedThread(
                selectedThread === thread.id ? null : thread.id
              )}
              onUpdate={fetchThreads}
              isOwner={permissions?.isOwner || false}
              currentUserId={session?.user?.id}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface ThreadCardProps {
  thread: ChatThread;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: () => void;
  isOwner: boolean;
  currentUserId?: string;
}

function ThreadCard({ thread, isExpanded, onToggle, onUpdate, isOwner, currentUserId }: ThreadCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replies, setReplies] = useState<ChatReply[]>([]);
  const [permissions, setPermissions] = useState<ChatPermissions | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const { data: session } = useSession();

  const loadFullThread = useCallback(async () => {
    setLoadingReplies(true);
    try {
      const res = await fetch(`/api/chat/threads/${thread.id}`);
      const data = await res.json();

      if (res.ok) {
        setReplies(data.thread.replies || []);
        setPermissions(data.permissions);
      }
    } catch (err) {
      console.error('Failed to load thread:', err);
    } finally {
      setLoadingReplies(false);
    }
  }, [thread.id]);

  useEffect(() => {
    if (isExpanded && replies.length === 0) {
      loadFullThread();
    }
  }, [isExpanded, replies.length, loadFullThread]);

  const handlePin = async () => {
    try {
      await fetch(`/api/chat/threads/${thread.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPinned: !thread.isPinned }),
      });
      onUpdate();
    } catch (err) {
      console.error('Failed to pin thread:', err);
    }
    setShowMenu(false);
  };

  const handleLock = async () => {
    try {
      await fetch(`/api/chat/threads/${thread.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isLocked: !thread.isLocked }),
      });
      onUpdate();
    } catch (err) {
      console.error('Failed to lock thread:', err);
    }
    setShowMenu(false);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this thread?')) return;
    try {
      await fetch(`/api/chat/threads/${thread.id}`, {
        method: 'DELETE',
      });
      onUpdate();
    } catch (err) {
      console.error('Failed to delete thread:', err);
    }
    setShowMenu(false);
  };

  const handleSubmitReply = async (e: React.FormEvent, parentReplyId?: string | null) => {
    e.preventDefault();
    if (!replyContent.trim() || submittingReply) return;

    setSubmittingReply(true);
    try {
      const res = await fetch('/api/chat/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threadId: thread.id,
          parentReplyId: parentReplyId || null,
          content: replyContent.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      setReplyContent('');
      setReplyingTo(null);
      loadFullThread();
      onUpdate();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reply';
      alert(errorMessage);
    } finally {
      setSubmittingReply(false);
    }
  };

  const canModify = isOwner || thread.authorId === currentUserId;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border ${
      thread.hasUnread 
        ? 'border-indigo-300 dark:border-indigo-600' 
        : 'border-gray-200 dark:border-gray-700'
    } overflow-hidden`}>
      {/* Thread Header */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Author Avatar */}
          {thread.author?.image ? (
            <Link href={`/u/${thread.authorId}`}>
              <img
                src={thread.author.image}
                alt={thread.author.name || 'User'}
                className="w-10 h-10 rounded-full object-cover hover:opacity-80 transition"
              />
            </Link>
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <span className="text-gray-600 dark:text-gray-400 font-medium">
                {thread.author?.name?.[0] || thread.authorEmail?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
          )}

          <div className="flex-1 min-w-0">
            {/* Author Info */}
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href={thread.authorId ? `/u/${thread.authorId}` : '#'}
                className="font-medium text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                {thread.author?.name || thread.authorEmail.split('@')[0]}
              </Link>
              <span className="text-gray-500 dark:text-gray-400 text-sm">
                {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
              </span>
              {thread.isPinned && (
                <span className="inline-flex items-center gap-1 text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full">
                  <Pin className="h-3 w-3" />
                  Pinned
                </span>
              )}
              {thread.isLocked && (
                <span className="inline-flex items-center gap-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">
                  <Lock className="h-3 w-3" />
                  Locked
                </span>
              )}
            </div>

            {/* Content */}
            <p className="mt-2 text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
              {thread.content}
            </p>

            {/* Actions */}
            <div className="flex items-center gap-4 mt-3">
              <button
                onClick={onToggle}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition"
              >
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
                <span>{thread._count?.replies || thread.replyCount || 0} replies</span>
              </button>

              {!thread.isLocked && (
                <button
                  onClick={() => {
                    onToggle();
                    setReplyingTo(null);
                  }}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition"
                >
                  <Reply className="h-4 w-4" />
                  Reply
                </button>
              )}

              <ReactionBar threadId={thread.id} />

              {/* Menu for owner/author */}
              {canModify && (
                <div className="relative ml-auto">
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                  {showMenu && (
                    <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10">
                      {isOwner && (
                        <>
                          <button
                            onClick={handlePin}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                          >
                            <Pin className="h-4 w-4" />
                            {thread.isPinned ? 'Unpin' : 'Pin'}
                          </button>
                          <button
                            onClick={handleLock}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                          >
                            <Lock className="h-4 w-4" />
                            {thread.isLocked ? 'Unlock' : 'Lock'}
                          </button>
                        </>
                      )}
                      <button
                        onClick={handleDelete}
                        className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Replies */}
      {isExpanded && (
        <div className="border-t border-gray-100 dark:border-gray-700">
          {loadingReplies ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <>
              {/* Reply Form (to thread) */}
              {!thread.isLocked && permissions?.canReply && session?.user && replyingTo === null && (
                <form onSubmit={(e) => handleSubmitReply(e)} className="p-4 bg-gray-50 dark:bg-gray-900/50">
                  <div className="flex items-start gap-3">
                    {session.user.image ? (
                      <img
                        src={session.user.image}
                        alt={session.user.name || 'User'}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <span className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                          {session.user.name?.[0] || 'U'}
                        </span>
                      </div>
                    )}
                    <div className="flex-1">
                      <textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Write a reply..."
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm text-gray-900 dark:text-white"
                        rows={2}
                        maxLength={3000}
                      />
                      <div className="flex justify-end mt-2">
                        <Button
                          type="submit"
                          size="sm"
                          disabled={!replyContent.trim() || submittingReply}
                        >
                          {submittingReply ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            'Reply'
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </form>
              )}

              {/* Replies */}
              {replies.length > 0 && (
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                  {replies.map((reply) => (
                    <ReplyItem
                      key={reply.id}
                      reply={reply}
                      threadId={thread.id}
                      isLocked={thread.isLocked}
                      canReply={permissions?.canReply || false}
                      isOwner={isOwner}
                      currentUserId={currentUserId}
                      onReplySubmit={loadFullThread}
                      replyingTo={replyingTo}
                      setReplyingTo={setReplyingTo}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

interface ReplyItemProps {
  reply: ChatReply;
  threadId: string;
  isLocked: boolean;
  canReply: boolean;
  isOwner: boolean;
  currentUserId?: string;
  onReplySubmit: () => void;
  replyingTo: string | null;
  setReplyingTo: (id: string | null) => void;
  depth?: number;
}

function ReplyItem({ 
  reply, 
  threadId, 
  isLocked, 
  canReply, 
  isOwner, 
  currentUserId, 
  onReplySubmit,
  replyingTo,
  setReplyingTo,
  depth = 1
}: ReplyItemProps) {
  const { data: session } = useSession();
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const canModify = isOwner || reply.authorId === currentUserId;
  const canNestReply = depth < 3;

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/chat/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          threadId,
          parentReplyId: reply.id,
          content: replyContent.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      setReplyContent('');
      setReplyingTo(null);
      onReplySubmit();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reply';
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this reply?')) return;
    try {
      await fetch(`/api/chat/replies/${reply.id}`, {
        method: 'DELETE',
      });
      onReplySubmit();
    } catch (err) {
      console.error('Failed to delete reply:', err);
    }
    setShowMenu(false);
  };

  return (
    <div className={`${depth > 1 ? 'ml-8 border-l-2 border-gray-100 dark:border-gray-700' : ''}`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Author Avatar */}
          {reply.author?.image ? (
            <Link href={`/u/${reply.authorId}`}>
              <img
                src={reply.author.image}
                alt={reply.author.name || 'User'}
                className="w-8 h-8 rounded-full object-cover hover:opacity-80 transition"
              />
            </Link>
          ) : (
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <span className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                {reply.author?.name?.[0] || reply.authorEmail?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
          )}

          <div className="flex-1 min-w-0">
            {/* Author Info */}
            <div className="flex items-center gap-2">
              <Link
                href={reply.authorId ? `/u/${reply.authorId}` : '#'}
                className="font-medium text-gray-900 dark:text-white text-sm hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                {reply.author?.name || reply.authorEmail.split('@')[0]}
              </Link>
              <span className="text-gray-500 dark:text-gray-400 text-xs">
                {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
              </span>
            </div>

            {/* Content */}
            <p className="mt-1 text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap break-words">
              {reply.content}
            </p>

            {/* Actions */}
            <div className="flex items-center gap-3 mt-2">
              {!isLocked && canReply && canNestReply && (
                <button
                  onClick={() => setReplyingTo(replyingTo === reply.id ? null : reply.id)}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400"
                >
                  <Reply className="h-3 w-3" />
                  Reply
                </button>
              )}

              <ReactionBar replyId={reply.id} />

              {canModify && (
                <div className="relative ml-auto">
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                  {showMenu && (
                    <div className="absolute right-0 mt-1 w-28 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10">
                      <button
                        onClick={handleDelete}
                        className="w-full px-3 py-1.5 text-left text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Nested Reply Form */}
            {replyingTo === reply.id && session?.user && (
              <form onSubmit={handleSubmitReply} className="mt-3">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder={`Reply to ${reply.author?.name || reply.authorEmail.split('@')[0]}...`}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm text-gray-900 dark:text-white"
                  rows={2}
                  maxLength={3000}
                  autoFocus
                />
                <div className="flex justify-end gap-2 mt-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setReplyingTo(null);
                      setReplyContent('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!replyContent.trim() || submitting}
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Reply'
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Nested Replies */}
      {reply.children && reply.children.length > 0 && (
        <div>
          {reply.children.map((childReply) => (
            <ReplyItem
              key={childReply.id}
              reply={childReply}
              threadId={threadId}
              isLocked={isLocked}
              canReply={canReply}
              isOwner={isOwner}
              currentUserId={currentUserId}
              onReplySubmit={onReplySubmit}
              replyingTo={replyingTo}
              setReplyingTo={setReplyingTo}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
