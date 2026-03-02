"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Loader2 } from "lucide-react";

interface SubscribeButtonProps {
    publicationId: string;
    publicationName: string;
    isSubscribed: boolean;
    isLoggedIn: boolean;
}

export default function SubscribeButton({
    publicationId,
    publicationName,
    isSubscribed: initialIsSubscribed,
    isLoggedIn
}: SubscribeButtonProps) {
    const [isSubscribed, setIsSubscribed] = useState(initialIsSubscribed);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubscribe = async () => {
        if (!isLoggedIn) {
            // Redirect to subscribe form
            window.location.href = "/#subscribe";
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const response = await fetch("/api/subscribe", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ publicationId }),
            });

            const data = await response.json();

            if (response.ok) {
                setIsSubscribed(true);
                // Show success message briefly
                setTimeout(() => {
                    window.location.reload();
                }, 500);
            } else {
                setError(data.error || "Failed to subscribe");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isSubscribed) {
        return (
            <Button
                size="sm"
                variant="outline"
                disabled
                className="bg-muted text-muted-foreground border-transparent"
            >
                Subscribed
            </Button>
        );
    }

    return (
        <>
            <Button
                size="sm"
                onClick={handleSubscribe}
                disabled={isLoading}
            >
                {isLoading ? (
                    <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Subscribing...
                    </>
                ) : (
                    "Subscribe"
                )}
            </Button>
            {error && (
                <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
        </>
    );
}
