"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import ContextualCard, { type CardData } from "@/components/contextual-card";

type CardType =
  | "MENTORSHIP"
  | "PROJECT"
  | "OPEN_TO_WORK"
  | "PRODUCT"
  | "COMMUNITY"
  | "CUSTOM";

interface CardEditorProps {
  card?: CardData | null;
  onSaved: () => void;
  onClose: () => void;
}

const CARD_TYPES: {
  type: CardType;
  emoji: string;
  label: string;
  hint?: string;
}[] = [
  { type: "MENTORSHIP", emoji: "👥", label: "Mentorship", hint: "e.g. topmate.io/yourname" },
  { type: "PROJECT", emoji: "🚀", label: "Project", hint: "" },
  { type: "OPEN_TO_WORK", emoji: "💼", label: "Open to Work", hint: "" },
  { type: "PRODUCT", emoji: "🛍️", label: "Product", hint: "" },
  { type: "COMMUNITY", emoji: "🌐", label: "Community", hint: "" },
  { type: "CUSTOM", emoji: "⭐", label: "Custom", hint: "" },
];

function isSafeUrl(raw: string) {
  try {
    const u = new URL(raw);
    return ["http:", "https:"].includes(u.protocol);
  } catch {
    return false;
  }
}

export default function CardEditor({ card, onSaved, onClose }: CardEditorProps) {
  const isEdit = !!card;

  const [type, setType] = useState<CardType>(
    (card?.type as CardType | undefined) ?? "MENTORSHIP"
  );
  const [title, setTitle] = useState(card?.title ?? "");
  const [description, setDescription] = useState(card?.description ?? "");
  const [ctaLabel, setCtaLabel] = useState(card?.ctaLabel ?? "");
  const [ctaUrl, setCtaUrl] = useState(card?.ctaUrl ?? "");
  const [price, setPrice] = useState((card as any)?.price ?? "");
  const [isActive, setIsActive] = useState((card as any)?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Build a live-preview CardData from current field values
  const previewCard: CardData = {
    id: card?.id ?? "preview",
    type: type as any,
    title: title || "Card title preview",
    description: description || undefined,
    ctaLabel: ctaLabel || "Click here",
    ctaUrl: ctaUrl || "#",
  };

  const validate = useCallback(() => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "Title is required.";
    else if (title.trim().length > 60) e.title = "Max 60 characters.";
    if (description && description.length > 120)
      e.description = "Max 120 characters.";
    if (!ctaLabel.trim()) e.ctaLabel = "Button label is required.";
    else if (ctaLabel.trim().length > 25) e.ctaLabel = "Max 25 characters.";
    if (!ctaUrl.trim()) e.ctaUrl = "URL is required.";
    else if (!isSafeUrl(ctaUrl.trim()))
      e.ctaUrl = "Enter a full URL starting with https://";
    return e;
  }, [title, description, ctaLabel, ctaUrl]);

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type,
        title: title.trim(),
        description: description.trim() || undefined,
        ctaLabel: ctaLabel.trim(),
        ctaUrl: ctaUrl.trim(),
        price: price.trim() || undefined,
        isActive,
      };

      const url = isEdit ? `/api/cards/${card!.id}` : "/api/cards";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 402) {
        alert("Card limit reached for your plan. Upgrade to PRO to add more.");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to save card.");
      }

      onSaved();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const typeHint = CARD_TYPES.find((t) => t.type === type)?.hint;

  return (
    /* Modal overlay */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">{isEdit ? "Edit Card" : "Add New Card"}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
          {/* ── Left: Form ──────────────────────────────────── */}
          <div className="space-y-4">
            {/* Card type selector */}
            <div>
              <label className="block text-sm font-medium mb-1">Card Type</label>
              <div className="grid grid-cols-3 gap-1.5">
                {CARD_TYPES.map(({ type: t, emoji, label }) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`flex flex-col items-center gap-0.5 rounded-lg border px-2 py-2 text-xs transition-colors ${
                      type === t
                        ? "border-violet-500 bg-violet-50 text-violet-700"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-lg">{emoji}</span>
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Title <span className="text-muted-foreground font-normal">({title.length}/60)</span>
              </label>
              <input
                value={title}
                onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: "" })); }}
                placeholder="e.g. Book a 1:1 with me"
                maxLength={60}
                className={`w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-400 ${errors.title ? "border-red-500" : "border-gray-300"}`}
              />
              {errors.title && <p className="text-xs text-red-500 mt-0.5">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Description <span className="text-muted-foreground font-normal">optional, {description.length}/120</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => { setDescription(e.target.value); setErrors((p) => ({ ...p, description: "" })); }}
                placeholder="Short tagline for the card"
                maxLength={120}
                rows={2}
                className={`w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-400 resize-none ${errors.description ? "border-red-500" : "border-gray-300"}`}
              />
              {errors.description && <p className="text-xs text-red-500 mt-0.5">{errors.description}</p>}
            </div>

            {/* CTA label */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Button Label <span className="text-muted-foreground font-normal">({ctaLabel.length}/25)</span>
              </label>
              <input
                value={ctaLabel}
                onChange={(e) => { setCtaLabel(e.target.value); setErrors((p) => ({ ...p, ctaLabel: "" })); }}
                placeholder="e.g. Book Now"
                maxLength={25}
                className={`w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-400 ${errors.ctaLabel ? "border-red-500" : "border-gray-300"}`}
              />
              {errors.ctaLabel && <p className="text-xs text-red-500 mt-0.5">{errors.ctaLabel}</p>}
            </div>

            {/* CTA URL */}
            <div>
              <label className="block text-sm font-medium mb-1">Link URL</label>
              <input
                value={ctaUrl}
                onChange={(e) => { setCtaUrl(e.target.value); setErrors((p) => ({ ...p, ctaUrl: "" })); }}
                placeholder={
                  type === "MENTORSHIP" ? "https://topmate.io/yourname" : "https://"
                }
                type="url"
                className={`w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-400 ${errors.ctaUrl ? "border-red-500" : "border-gray-300"}`}
              />
              {typeHint && !errors.ctaUrl && (
                <p className="text-xs text-muted-foreground mt-0.5">{typeHint}</p>
              )}
              {errors.ctaUrl && <p className="text-xs text-red-500 mt-0.5">{errors.ctaUrl}</p>}
            </div>

            {/* Price (optional) */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Price <span className="text-muted-foreground font-normal">optional</span>
              </label>
              <input
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. ₹999 / Free"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>

            {/* Active toggle */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                onClick={() => setIsActive((v: boolean) => !v)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${isActive ? "bg-violet-500" : "bg-gray-300"}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${isActive ? "translate-x-4" : "translate-x-0.5"}`}
                />
              </button>
              <span className="text-sm">{isActive ? "Active — visible to readers" : "Inactive — hidden"}</span>
            </div>
          </div>

          {/* ── Right: Live Preview ──────────────────────────── */}
          <div>
            <p className="text-sm font-medium mb-2">Preview</p>
            <div className="rounded-lg bg-gray-50 p-3">
              <ContextualCard card={previewCard} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save Changes" : "Add Card"}
          </Button>
        </div>
      </div>
    </div>
  );
}
