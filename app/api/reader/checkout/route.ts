import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { stripe } from "@/lib/stripe";
import prisma from "@/lib/prisma";

// POST /api/reader/checkout
// Creates a Stripe Checkout session so a reader can subscribe to a
// publication's paid tier via a connected Stripe account.
//
// Body: { publicationId: string, productId: string, discountCode?: string }
//
// The publication must have stripeEnabled + stripeAccountId configured.
// The product must have a stripePriceId and be LIVE status.
//
// On success the webhook (checkout.session.completed):
//   - subscription mode: upgrades Subscriber.subscriptionType to "PAID"
//   - payment mode: marks the pre-created Order as PAID

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { publicationId, productId, discountCode } = (await req.json()) as {
      publicationId?: string;
      productId?: string;
      discountCode?: string;
    };

    if (!publicationId || !productId) {
      return NextResponse.json(
        { error: "publicationId and productId are required" },
        { status: 400 }
      );
    }

    // ── 1. Look up publication + payment settings ────────────────────────
    const [publication, paymentSettings] = await Promise.all([
      prisma.publication.findUnique({
        where: { id: publicationId },
        select: { id: true, slug: true, name: true },
      }),
      prisma.paymentSettings.findUnique({
        where: { publicationId },
        select: {
          stripeEnabled: true,
          stripeConnected: true,
          stripeAccountId: true,
        },
      }),
    ]);

    if (!publication) {
      return NextResponse.json(
        { error: "Publication not found" },
        { status: 404 }
      );
    }

    if (
      !paymentSettings?.stripeEnabled ||
      !paymentSettings.stripeConnected ||
      !paymentSettings.stripeAccountId
    ) {
      return NextResponse.json(
        { error: "This publication has not enabled Stripe payments" },
        { status: 422 }
      );
    }

    const connectedAccountId = paymentSettings.stripeAccountId;

    // ── 2. Look up product ───────────────────────────────────────────────
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        price: true,
        currency: true,
        stripePriceId: true,
        status: true,
        type: true,
        publicationId: true,
      },
    });

    if (!product || product.publicationId !== publicationId) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (product.status !== "LIVE") {
      return NextResponse.json(
        { error: "This product is not available for purchase" },
        { status: 422 }
      );
    }

    if (!product.stripePriceId) {
      return NextResponse.json(
        { error: "Product does not have a Stripe price configured" },
        { status: 422 }
      );
    }

    // ── 3. Ensure subscriber record exists ───────────────────────────────
    const subscriber = await prisma.subscriber.findUnique({
      where: {
        publicationId_email: {
          publicationId,
          email: session.user.email,
        },
      },
      select: { id: true, status: true },
    });

    if (!subscriber || subscriber.status !== "ACTIVE") {
      return NextResponse.json(
        {
          error:
            "You must be an active subscriber to upgrade to a paid plan. Please subscribe first.",
        },
        { status: 422 }
      );
    }

    // ── 4. Get or create Stripe customer on the connected account ─────────
    // Search for existing customer by email on the connected account
    const existingCustomers = await stripe.customers.list(
      { email: session.user.email, limit: 1 },
      { stripeAccount: connectedAccountId }
    );

    let customerId: string;

    if (existingCustomers.data.length > 0) {
      customerId = existingCustomers.data[0].id;
    } else {
      const newCustomer = await stripe.customers.create(
        {
          email: session.user.email,
          name: session.user.name ?? undefined,
          metadata: {
            userId: session.user.id,
            publicationId,
            subscriberId: subscriber.id,
          },
        },
        { stripeAccount: connectedAccountId }
      );
      customerId = newCustomer.id;
    }

    // ── 5. Build success/cancel URLs ─────────────────────────────────────
    const checkoutMode = product.type === "SUBSCRIPTION" ? "subscription" : "payment";

    let pendingOrderId: string | null = null;
    let discountedAmount = product.price;
    let appliedDiscountId: string | null = null;
    let appliedDiscountAmount: number | null = null;

    if (discountCode?.trim()) {
      if (checkoutMode !== "payment") {
        return NextResponse.json(
          { error: "Discount codes are only supported for one-time purchases" },
          { status: 422 }
        );
      }

      const code = discountCode.trim().toUpperCase();
      const discount = await prisma.discount.findUnique({
        where: {
          publicationId_code: {
            publicationId,
            code,
          },
        },
      });

      const now = new Date();
      const isUnavailable =
        !discount ||
        discount.status !== "ACTIVE" ||
        (discount.expiresAt !== null && discount.expiresAt <= now) ||
        (discount.maxUses !== null && discount.usedCount >= discount.maxUses) ||
        (discount.productId !== null && discount.productId !== product.id);

      if (isUnavailable) {
        return NextResponse.json(
          { error: "Invalid or expired discount code" },
          { status: 422 }
        );
      }

      if (discount.firstTimeOnly) {
        const existingPaidOrder = await prisma.order.findFirst({
          where: {
            publicationId,
            customerEmail: session.user.email.toLowerCase(),
            status: "PAID",
          },
          select: { id: true },
        });

        if (existingPaidOrder) {
          return NextResponse.json(
            { error: "This discount is only valid for first-time purchases" },
            { status: 422 }
          );
        }
      }

      const computedDiscountAmount =
        discount.type === "PERCENTAGE"
          ? Math.round((product.price * discount.value) / 100)
          : discount.value;

      const safeDiscountAmount = Math.min(product.price, Math.max(0, computedDiscountAmount));
      const nextAmount = product.price - safeDiscountAmount;

      if (nextAmount <= 0) {
        return NextResponse.json(
          { error: "Discount cannot reduce checkout amount to zero" },
          { status: 422 }
        );
      }

      discountedAmount = nextAmount;
      appliedDiscountId = discount.id;
      appliedDiscountAmount = safeDiscountAmount;
    }

    if (checkoutMode === "payment") {
      const pendingOrder = await prisma.order.create({
        data: {
          publicationId,
          productId: product.id,
          customerEmail: session.user.email.toLowerCase(),
          customerName: session.user.name ?? null,
          amount: discountedAmount,
          currency: product.currency,
          paymentProvider: "stripe",
          status: "PENDING",
          ...(appliedDiscountId ? { discountId: appliedDiscountId } : {}),
          ...(appliedDiscountAmount ? { discountAmount: appliedDiscountAmount } : {}),
        },
      });
      pendingOrderId = pendingOrder.id;
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const successUrl =
      checkoutMode === "payment" && pendingOrderId
        ? `${baseUrl}/${publication.slug}/subscribe?checkout=success&order_id=${pendingOrderId}&session_id={CHECKOUT_SESSION_ID}`
        : `${baseUrl}/${publication.slug}/subscribe?checkout=success&session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${baseUrl}/${publication.slug}/subscribe?checkout=cancelled`;

    // ── 6. Create checkout session on connected account ──────────────────
    const lineItems =
      checkoutMode === "payment" && discountedAmount !== product.price
        ? [
            {
              price_data: {
                currency: product.currency.toLowerCase(),
                unit_amount: discountedAmount,
                product_data: {
                  name: product.name,
                },
              },
              quantity: 1,
            },
          ]
        : [{ price: product.stripePriceId, quantity: 1 }];

    const checkoutSession = await stripe.checkout.sessions.create(
      {
        customer: customerId,
        line_items: lineItems,
        mode: checkoutMode,
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          publicationId,
          subscriberId: subscriber.id,
          productId,
          userId: session.user.id,
          ...(checkoutMode === "subscription" ? { upgradeToType: "PAID" } : {}),
          ...(pendingOrderId ? { orderId: pendingOrderId } : {}),
          ...(appliedDiscountId ? { discountId: appliedDiscountId } : {}),
        },
      },
      { stripeAccount: connectedAccountId }
    );

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error("[reader/checkout] Error creating checkout session:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
