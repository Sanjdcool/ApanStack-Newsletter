"use client";

import { useEffect, useState } from "react";
import ContextualCard, { type CardData } from "@/components/contextual-card";

interface ContextualCardsSidebarProps {
  /** The author's username (User.name) */
  authorUsername: string;
  /** Whether the current reader is already subscribed to this publication */
  isSubscribed?: boolean;
  /** Publication ID for the subscribe flow */
  publicationId?: string;
}

export default function ContextualCardsSidebar({
  authorUsername,
}: ContextualCardsSidebarProps) {
  const [cards, setCards] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authorUsername) {
      setLoading(false);
      return;
    }
    fetch(`/api/users/${encodeURIComponent(authorUsername)}/cards`)
      .then((res) => res.json())
      .then((data) => {
        setCards(data.cards ?? []);
      })
      .catch(() => {
        /* silently fail — sidebar is non-critical */
      })
      .finally(() => setLoading(false));
  }, [authorUsername]);

  const trackClick = async (cardId: string) => {
    try {
      await fetch(`/api/cards/${cardId}/click`, { method: "POST" });
    } catch {
      /* non-critical */
    }
  };

  if (loading) {
    return (
      <aside className="w-full space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="h-28 rounded-lg bg-gray-100 animate-pulse" />
        ))}
      </aside>
    );
  }

  if (cards.length === 0) {
    return null; // Don't show anything if no active cards
  }

  return (
    <aside className="w-full space-y-3">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        From the Author
      </h3>
      {cards.map((card) => (
        <ContextualCard
          key={card.id}
          card={card}
          onClickTrack={trackClick}
        />
      ))}
    </aside>
  );
}
