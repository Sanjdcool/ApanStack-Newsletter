"use client";

import Link from "next/link";

interface UserLinkProps {
  name: string;
  handle?: string | null;
  logoUrl?: string | null;
  showAvatar?: boolean;
  avatarSize?: "sm" | "md" | "lg";
  className?: string;
  subtitle?: string;
}

/**
 * Reusable component for clickable user/publication names
 * Links to the public profile page /u/handle
 */
export default function UserLink({
  name,
  handle,
  logoUrl,
  showAvatar = false,
  avatarSize = "md",
  className = "",
  subtitle,
}: UserLinkProps) {
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-lg",
  };

  const linkHref = handle ? `/u/${handle}` : "#";
  const isClickable = !!handle;

  const content = (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {showAvatar && (
        <span
          className={`${sizeClasses[avatarSize]} rounded-full bg-muted flex items-center justify-center overflow-hidden flex-shrink-0`}
        >
          {logoUrl ? (
            <img src={logoUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            <span className="font-bold text-muted-foreground">
              {name.charAt(0).toUpperCase()}
            </span>
          )}
        </span>
      )}
      <span className="flex flex-col">
        <span className={`font-semibold ${isClickable ? "hover:underline" : ""}`}>
          {name}
        </span>
        {subtitle && (
          <span className="text-xs text-muted-foreground">{subtitle}</span>
        )}
      </span>
    </span>
  );

  if (!isClickable) {
    return content;
  }

  return (
    <Link href={linkHref} className="hover:opacity-80 transition-opacity">
      {content}
    </Link>
  );
}

/**
 * Inline version for use within text
 */
export function InlineUserLink({
  name,
  handle,
  className = "",
}: {
  name: string;
  handle?: string | null;
  className?: string;
}) {
  if (!handle) {
    return <span className={`font-semibold ${className}`}>{name}</span>;
  }

  return (
    <Link
      href={`/u/${handle}`}
      className={`font-semibold text-foreground hover:underline cursor-pointer ${className}`}
    >
      {name}
    </Link>
  );
}
