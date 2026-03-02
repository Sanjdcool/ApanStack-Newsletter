import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PaywallGate from "@/components/paywall-gate";

describe("PaywallGate", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    fetchMock.mockReset();
  });

  it("sends reader checkout request for logged-in users with a paid product id", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "You must be an active subscriber to upgrade to a paid plan. Please subscribe first." }), {
        status: 422,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(
      <PaywallGate
        contentHtml="<p>This is a premium post body.</p>"
        isPaidContent={true}
        postId="post_123"
        postSlug="premium-post"
        publicationName="Creator Weekly"
        publicationId="pub_123"
        paidProductId="prod_sub_123"
        isLoggedIn={true}
        initialCanAccess={false}
      />,
    );

    const button = screen.getByRole("button", { name: /subscribe to unlock/i });
    fireEvent.click(button);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/reader/checkout",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }),
    );

    const [, init] = fetchMock.mock.calls[0] as [string, { body: string }];
    expect(JSON.parse(init.body)).toEqual({
      publicationId: "pub_123",
      productId: "prod_sub_123",
    });

    await waitFor(() =>
      expect(
        screen.getByText(
          "You must be an active subscriber to upgrade to a paid plan. Please subscribe first.",
        ),
      ).toBeInTheDocument(),
    );
  });

  it("uses post slug (not post id) in sign-in callback for logged-out users", () => {
    render(
      <PaywallGate
        contentHtml="<p>This is a premium post body.</p>"
        isPaidContent={true}
        postId="post_internal_id"
        postSlug="public-slug"
        publicationName="Creator Weekly"
        publicationId="pub_123"
        paidProductId="prod_sub_123"
        isLoggedIn={false}
        initialCanAccess={false}
      />,
    );

    const link = screen.getByRole("link", { name: /sign in to subscribe/i });
    expect(link).toHaveAttribute(
      "href",
      "/auth/signin?callbackUrl=/posts/public-slug",
    );
  });
});
