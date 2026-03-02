/**
 * Safe Prisma select configs — prevent leaking sensitive fields.
 * Import these in API routes instead of returning full models.
 */

export const publicUserSelect = {
  id: true,
  name: true,
  image: true,
  // NEVER: email, password, stripeCustomerId, stripeAccountId
} as const;

export const publicPostSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  publishedAt: true,
  viewCount: true,
  likeCount: true,
  status: true,
  ogImage: true,
  createdAt: true,
  updatedAt: true,
  // NEVER: full contentHtml in list views (only in detail)
} as const;

export const publicSubscriberSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  status: true,
  subscriptionType: true,
  subscribedAt: true,
  tags: true,
  // NEVER: verificationToken, unsubscribeToken, verificationExpiry
} as const;

export const publicPublicationSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  logo: true,
  coverImage: true,
  primaryColor: true,
  accentColor: true,
  fontFamily: true,
  customDomain: true,
  // NEVER: stripeAccountId, stripeConnected (internal)
} as const;

export const publicCampaignSelect = {
  id: true,
  subjectLine: true,
  previewText: true,
  status: true,
  totalSent: true,
  totalOpened: true,
  totalClicked: true,
  totalBounced: true,
  totalUnsubscribed: true,
  scheduledAt: true,
  sentAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const publicProductSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  currency: true,
  type: true,
  status: true,
  createdAt: true,
  // NEVER: stripePriceId, stripeProductId
} as const;
