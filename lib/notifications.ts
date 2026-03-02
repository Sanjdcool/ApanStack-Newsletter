import prisma from "@/lib/prisma";

type NotificationType =
  | "NEW_POST"
  | "NEW_SUBSCRIBER"
  | "NEW_COMMENT"
  | "NEW_LIKE"
  | "NEW_REPLY"
  | "PAYMENT_SUCCESS"
  | "SYSTEM";

interface CreateNotificationParams {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  postId?: string;
  actorId?: string;
}

/**
 * Create a notification for a user.
 * Never throws — notification failures should never break primary flows.
 */
export async function createNotification(params: CreateNotificationParams): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        title: params.title,
        body: params.body,
        postId: params.postId ?? null,
        actorId: params.actorId ?? null,
      },
    });
  } catch (error) {
    console.error("[notifications] Failed to create notification:", error);
  }
}

/**
 * Notify a publication owner when a new subscriber joins.
 */
export async function notifyNewSubscriber(
  publicationOwnerId: string,
  subscriberEmail: string,
  publicationName: string
): Promise<void> {
  await createNotification({
    userId: publicationOwnerId,
    type: "NEW_SUBSCRIBER",
    title: "New subscriber!",
    body: `${subscriberEmail} just subscribed to ${publicationName}.`,
  });
}

/**
 * Notify post author when someone likes their post.
 */
export async function notifyNewLike(
  authorId: string,
  actorId: string,
  postId: string,
  postTitle: string
): Promise<void> {
  if (authorId === actorId) return; // Don't notify self-likes
  await createNotification({
    userId: authorId,
    type: "NEW_LIKE",
    title: "Someone liked your post",
    body: `Your post "${postTitle}" received a new like.`,
    postId,
    actorId,
  });
}

/**
 * Notify post author when someone comments on their post.
 */
export async function notifyNewComment(
  authorId: string,
  actorId: string,
  postId: string,
  postTitle: string
): Promise<void> {
  if (authorId === actorId) return;
  await createNotification({
    userId: authorId,
    type: "NEW_COMMENT",
    title: "New comment on your post",
    body: `Someone commented on "${postTitle}".`,
    postId,
    actorId,
  });
}

interface PaymentNotificationParams {
  payerEmail?: string | null;
  amountCents?: number | null;
  currency?: string | null;
  context?: string;
}

function formatPaymentAmount(amountCents: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amountCents / 100);
  } catch {
    return `${currency.toUpperCase()} ${(amountCents / 100).toFixed(2)}`;
  }
}

/**
 * Notify publication owner when a payment succeeds.
 */
export async function notifyPaymentSuccess(
  publicationOwnerId: string,
  params: PaymentNotificationParams = {}
): Promise<void> {
  const payer = params.payerEmail ?? "A subscriber";
  const paymentContext = params.context ?? "a payment";
  const hasAmount =
    typeof params.amountCents === "number" &&
    Number.isFinite(params.amountCents) &&
    params.amountCents > 0;
  const amountText =
    hasAmount && params.currency
      ? ` of ${formatPaymentAmount(params.amountCents!, params.currency)}`
      : "";

  await createNotification({
    userId: publicationOwnerId,
    type: "PAYMENT_SUCCESS",
    title: "New payment received",
    body: `${payer} completed ${paymentContext}${amountText}.`,
  });
}
