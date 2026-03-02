import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { stripe, createCheckoutSession } from "@/lib/stripe";
import prisma from "@/lib/prisma";

// Price ID map — configure these in your Stripe dashboard and set env vars
const PRICE_IDS: Record<"PRO" | "BUSINESS", Record<"monthly" | "yearly", string>> = {
  PRO: {
    monthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID ?? "",
    yearly: process.env.STRIPE_PRO_YEARLY_PRICE_ID ?? "",
  },
  BUSINESS: {
    monthly: process.env.STRIPE_BUSINESS_MONTHLY_PRICE_ID ?? "",
    yearly: process.env.STRIPE_BUSINESS_YEARLY_PRICE_ID ?? "",
  },
};

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tier, interval = "monthly" } = await req.json() as {
      tier: "PRO" | "BUSINESS";
      interval?: "monthly" | "yearly";
    };

    if (!tier || !["PRO", "BUSINESS"].includes(tier)) {
      return NextResponse.json({ error: "Invalid tier" }, { status: 400 });
    }
    if (!["monthly", "yearly"].includes(interval)) {
      return NextResponse.json({ error: "Invalid interval" }, { status: 400 });
    }

    const priceId = PRICE_IDS[tier][interval];
    if (!priceId) {
      return NextResponse.json(
        { error: `Stripe price ID for ${tier} (${interval}) is not configured` },
        { status: 503 }
      );
    }

    // Fetch user — get or create Stripe customer
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, name: true, stripeCustomerId: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name ?? undefined,
        metadata: { userId: user.id },
      });
      customerId = customer.id;
      await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId: customerId },
      });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3002";

    const checkoutSession = await createCheckoutSession(
      customerId,
      priceId,
      `${baseUrl}/dashboard/billing?success=1&tier=${tier}`,
      `${baseUrl}/dashboard/billing?cancelled=1`
    );

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
