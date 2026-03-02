"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type State = "loading" | "success" | "already" | "invalid" | "error";

export default function UnsubscribePage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [state, setState] = useState<State>("loading");

  useEffect(() => {
    if (!token) {
      setState("invalid");
      return;
    }

    fetch(`/api/unsubscribe?token=${encodeURIComponent(token)}`, {
      method: "POST",
    })
      .then(async (res) => {
        if (res.ok) {
          setState("success");
        } else {
          const data = await res.json().catch(() => ({}));
          if (res.status === 409) {
            setState("already");
          } else if (res.status === 400 || res.status === 404) {
            setState("invalid");
          } else {
            console.error("[unsubscribe]", data);
            setState("error");
          }
        }
      })
      .catch(() => setState("error"));
  }, [token]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 max-w-md w-full p-10 text-center">
        {state === "loading" && (
          <>
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
            <p className="text-gray-500">Processing your request…</p>
          </>
        )}

        {state === "success" && (
          <>
            <div className="text-5xl mb-4">✓</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Unsubscribed
            </h1>
            <p className="text-gray-500 mb-8">
              You&apos;ve been removed from the mailing list. You won&apos;t
              receive any more emails from this publication.
            </p>
            <Link
              href="/"
              className="text-blue-600 text-sm hover:underline"
            >
              Back to Letterstack
            </Link>
          </>
        )}

        {state === "already" && (
          <>
            <div className="text-5xl mb-4">ℹ️</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Already unsubscribed
            </h1>
            <p className="text-gray-500 mb-8">
              This email address is already unsubscribed from this publication.
            </p>
            <Link href="/" className="text-blue-600 text-sm hover:underline">
              Back to Letterstack
            </Link>
          </>
        )}

        {state === "invalid" && (
          <>
            <div className="text-5xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Invalid link
            </h1>
            <p className="text-gray-500 mb-8">
              This unsubscribe link is invalid or has expired. Please use the
              link from your most recent email.
            </p>
            <Link href="/" className="text-blue-600 text-sm hover:underline">
              Back to Letterstack
            </Link>
          </>
        )}

        {state === "error" && (
          <>
            <div className="text-5xl mb-4">✕</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Something went wrong
            </h1>
            <p className="text-gray-500 mb-8">
              We couldn&apos;t process your request. Please try again or contact
              support.
            </p>
            <Link href="/" className="text-blue-600 text-sm hover:underline">
              Back to Letterstack
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
