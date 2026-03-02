"use client";

import { useState, useEffect, useCallback } from "react";
import CardEditor from "@/components/card-editor";
import ContextualCard, { type CardData } from "@/components/contextual-card";
import { Plus, GripVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CardManagerProps {
  /** Current user's subscription tier */
  subscriptionTier: "FREE" | "PRO" | "BUSINESS";
}

const TIER_MAX: Record<"FREE" | "PRO" | "BUSINESS", number> = {
  FREE: 2,
  PRO: 4,
  BUSINESS: 4,
};

export default function CardManager({ subscriptionTier }: CardManagerProps) {
  const [cards, setCards] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CardData | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const maxCards = TIER_MAX[subscriptionTier] ?? 2;
  const activeCount = cards.filter((c) => (c as any).isActive !== false).length;
  const atLimit = activeCount >= maxCards;

  const fetchCards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cards");
      const data = await res.json();
      setCards(data.cards ?? []);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  const handleCreate = () => {
    if (atLimit) {
      alert(
        `You've reached the ${maxCards}-card limit for the ${subscriptionTier} plan. Upgrade to PRO for more.`
      );
      return;
    }
    setEditingCard(null);
    setEditorOpen(true);
  };

  const handleEdit = (card: CardData) => {
    setEditingCard(card);
    setEditorOpen(true);
  };

  const handleDelete = async (cardId: string) => {
    if (!confirm("Delete this card? This cannot be undone.")) return;
    setDeleting(cardId);
    try {
      await fetch(`/api/cards/${cardId}`, { method: "DELETE" });
      setCards((prev) => prev.filter((c) => c.id !== cardId));
    } catch {
      alert("Failed to delete card. Please try again.");
    } finally {
      setDeleting(null);
    }
  };

  const handleSaved = () => {
    setEditorOpen(false);
    setEditingCard(null);
    fetchCards();
  };

  // Simple drag-based reorder (mouse only — touch not needed for MVP)
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData("text/plain", String(index));
  };

  const handleDrop = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const dragIndex = Number(e.dataTransfer.getData("text/plain"));
    if (dragIndex === dropIndex) return;

    const reordered = [...cards];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(dropIndex, 0, moved);
    setCards(reordered);

    try {
      await fetch("/api/cards/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: reordered.map((c) => c.id) }),
      });
    } catch {
      /* reorder is best-effort */
    }
  };

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {activeCount}/{maxCards} active cards
          {subscriptionTier === "FREE" && activeCount >= 2 && (
            <span className="text-amber-600 ml-2 font-medium">
              — Upgrade to PRO for up to 4 cards
            </span>
          )}
        </p>
        <Button onClick={handleCreate} size="sm" className="gap-1">
          <Plus className="h-4 w-4" />
          Add Card
        </Button>
      </div>

      {/* Card list */}
      {loading && (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {!loading && cards.length === 0 && (
        <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
          <p className="text-muted-foreground text-sm">
            No cards yet. Add your first card to let readers know how to work with you.
          </p>
        </div>
      )}

      {!loading && cards.length > 0 && (
        <div className="space-y-2">
          {cards.map((card, idx) => (
            <div
              key={card.id}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, idx)}
              className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3 group cursor-grab active:cursor-grabbing"
            >
              {/* Drag handle */}
              <GripVertical className="h-5 w-5 text-gray-400 mt-1 flex-shrink-0" />

              {/* Card preview */}
              <div className="flex-1 min-w-0">
                <ContextualCard card={card} className="pointer-events-none" />
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-1 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => handleEdit(card)}
                  title="Edit card"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive"
                  onClick={() => handleDelete(card.id)}
                  disabled={deleting === card.id}
                  title="Delete card"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor modal */}
      {editorOpen && (
        <CardEditor
          card={editingCard}
          onSaved={handleSaved}
          onClose={() => setEditorOpen(false)}
        />
      )}
    </div>
  );
}
