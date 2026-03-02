"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { CardType } from "@prisma/client";

// Card type colors and icons (Tailwind classes)
const CARD_CONFIG: Record<CardType, { borderColor: string; icon: string; defaultCta: string }> = {
  MENTORSHIP: {
    borderColor: "border-l-blue-500",
    icon: "👥",
    defaultCta: "Book Session",
  },
  PROJECT: {
    borderColor: "border-l-green-500",
    icon: "🚀",
    defaultCta: "View Project",
  },
  OPEN_TO_WORK: {
    borderColor: "border-l-purple-500",
    icon: "💼",
    defaultCta: "Connect",
  },
  PRODUCT: {
    borderColor: "border-l-orange-500",
    icon: "🛍️",
    defaultCta: "Get It",
  },
  COMMUNITY: {
    borderColor: "border-l-pink-500",
    icon: "🌐",
    defaultCta: "Join",
  },
  CUSTOM: {
    borderColor: "border-l-gray-500",
    icon: "⭐",
    defaultCta: "Learn More",
  },
};

export interface CardData {
  id: string;
  type: CardType;
  title: string;
  description?: string | null;
  ctaLabel: string;
  ctaUrl: string;
  price?: string | null;
  sortOrder?: number;
}

interface ContextualCardProps {
  card: CardData;
  /** Called after a CTA click (fires the click-tracking API) */
  onClickTrack?: (cardId: string) => void;
  className?: string;
}

export default function ContextualCard({
  card,
  onClickTrack,
  className = "",
}: ContextualCardProps) {
  const config = CARD_CONFIG[card.type] ?? CARD_CONFIG.CUSTOM;

  const handleClick = () => {
    if (onClickTrack) onClickTrack(card.id);
  };

  return (
    <div
      className={`rounded-lg border border-gray-200 border-l-4 ${config.borderColor} bg-white p-4 shadow-sm hover:shadow-md transition-shadow ${className}`}
    >
      {/* Header */}
      <div className="flex items-start gap-2 mb-2">
        <span className="text-lg leading-none mt-0.5" aria-hidden>
          {config.icon}
        </span>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 leading-snug">{card.title}</h4>
          {card.price && (
            <p className="text-xs font-medium text-primary mt-0.5">{card.price}</p>
          )}
        </div>
      </div>

      {/* Description */}
      {card.description && (
        <p className="text-xs text-gray-600 mb-3 leading-relaxed line-clamp-2">
          {card.description}
        </p>
      )}

      {/* CTA Button */}
      <Link
        href={card.ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className="flex items-center justify-center gap-1 w-full py-1.5 px-3 text-xs font-medium text-white bg-gray-900 rounded-md hover:bg-gray-700 transition-colors"
      >
        {card.ctaLabel || config.defaultCta}
        <ExternalLink className="h-3 w-3 flex-shrink-0" />
      </Link>
    </div>
  );
}
