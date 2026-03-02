"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";

// Common subject-line spam trigger words (lightweight list for inline highlighting)
const SPAM_WORDS = [
  "free", "urgent", "click now", "act now", "limited time", "winner", "won",
  "prize", "cash", "guaranteed", "buy now", "order now", "congratulations",
  "risk-free", "no obligation", "special promotion", "discount", "offer",
];

function highlightSpamWords(text: string): React.ReactNode[] {
  if (!text) return [];
  // Build a regex from all spam words, case-insensitive
  const pattern = new RegExp(`(${SPAM_WORDS.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  const parts = text.split(pattern);
  return parts.map((part, i) =>
    pattern.test(part) ? (
      <mark key={i} className="bg-amber-200 text-amber-900 rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function charCountColor(len: number): string {
  if (len <= 50) return "text-green-600";
  if (len <= 70) return "text-amber-500";
  return "text-red-500";
}

function charCountLabel(len: number): string {
  if (len === 0) return "0 — start typing";
  if (len <= 50) return `${len} — great length`;
  if (len <= 70) return `${len} — a bit long`;
  if (len <= 100) return `${len} — too long`;
  return `${len} — very long`;
}

interface SubjectLineEditorProps {
  value: string;
  onChange: (value: string) => void;
  fromName?: string;
}

export function SubjectLineEditor({ value, onChange, fromName = "Your Newsletter" }: SubjectLineEditorProps) {
  const inputId = useId();
  const len = value.length;
  const highlighted = highlightSpamWords(value);

  const handleEmojiInsert = () => {
    // Place a smiling emoji at the end as a quick shortcut
    onChange(value + "😊");
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={inputId} className="text-sm font-medium">
          Subject line
        </Label>
        <span className={`text-xs font-mono ${charCountColor(len)}`}>
          {charCountLabel(len)}
        </span>
      </div>

      {/* Input with inline emoji shortcut button */}
      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Your subject line..."
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="button"
          onClick={handleEmojiInsert}
          title="Insert emoji"
          className="rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-muted transition-colors"
        >
          😊
        </button>
      </div>

      {/* Character bar */}
      <div className="relative h-1 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-200 ${
            len <= 50 ? "bg-green-500" : len <= 70 ? "bg-amber-400" : "bg-red-500"
          }`}
          style={{ width: `${Math.min((len / 100) * 100, 100)}%` }}
        />
      </div>

      {/* Gmail preview panes */}
      <div className="space-y-1.5 pt-1">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Gmail preview</p>

        {/* Desktop */}
        <div className="rounded-md border bg-white px-3 py-2 text-sm font-sans">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="font-semibold text-gray-800 shrink-0 truncate max-w-[120px]">{fromName}</span>
            <span className="text-gray-700 truncate flex-1">
              {highlighted.length > 0 ? highlighted : <span className="italic text-gray-400">No subject</span>}
            </span>
            <span className="text-gray-400 text-xs shrink-0 ml-auto hidden md:block">9:41 AM</span>
          </div>
        </div>

        {/* Mobile */}
        <div className="rounded-md border bg-white px-3 py-2 text-sm font-sans" style={{ maxWidth: 320 }}>
          <div className="font-semibold text-gray-800 text-xs truncate">{fromName}</div>
          <div className="text-gray-700 text-xs truncate mt-0.5">
            {highlighted.length > 0 ? highlighted : <span className="italic text-gray-400">No subject</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
