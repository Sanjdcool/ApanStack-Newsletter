import type { Prisma } from "@prisma/client";

let counter = 0;

function uid() {
  counter++;
  return `test_${counter}_${Date.now()}`;
}

// ---------- User ----------
export function createTestUser(
  overrides: Partial<Prisma.UserCreateInput> = {}
): Prisma.UserCreateInput {
  const id = uid();
  return {
    id,
    email: `${id}@test.letterstack`,
    name: "Test User",
    password: "$2a$10$fakehashfortest000000000000000000000000000000",
    subscriptionTier: "FREE",
    onboardingCompleted: true,
    ...overrides,
  };
}

// ---------- Publication ----------
export function createTestPublication(
  userId: string,
  overrides: Partial<Prisma.PublicationUncheckedCreateInput> = {}
): Prisma.PublicationUncheckedCreateInput {
  const id = uid();
  return {
    id,
    userId,
    name: "Test Publication",
    slug: `test-pub-${id}`,
    description: "A test publication",
    ...overrides,
  };
}

// ---------- Post ----------
export function createTestPost(
  publicationId: string,
  overrides: Partial<Prisma.PostUncheckedCreateInput> = {}
): Prisma.PostUncheckedCreateInput {
  const id = uid();
  return {
    id,
    publicationId,
    title: "Test Post",
    slug: `test-post-${id}`,
    status: "DRAFT",
    contentHtml: "<p>Hello world</p>",
    ...overrides,
  };
}

// ---------- Subscriber ----------
export function createTestSubscriber(
  publicationId: string,
  overrides: Partial<Prisma.SubscriberUncheckedCreateInput> = {}
): Prisma.SubscriberUncheckedCreateInput {
  const id = uid();
  return {
    id,
    publicationId,
    email: `sub-${id}@test.letterstack`,
    status: "ACTIVE",
    subscriptionType: "FREE",
    ...overrides,
  };
}

// ---------- EmailCampaign ----------
export function createTestCampaign(
  publicationId: string,
  overrides: Partial<Prisma.EmailCampaignUncheckedCreateInput> = {}
): Prisma.EmailCampaignUncheckedCreateInput {
  const id = uid();
  return {
    id,
    publicationId,
    subjectLine: "Test Campaign",
    htmlContent: "<p>Campaign content</p>",
    status: "DRAFT",
    ...overrides,
  };
}

// ---------- Product ----------
export function createTestProduct(
  publicationId: string,
  overrides: Partial<Prisma.ProductUncheckedCreateInput> = {}
): Prisma.ProductUncheckedCreateInput {
  const id = uid();
  return {
    id,
    publicationId,
    name: "Test Product",
    price: 999,
    currency: "USD",
    type: "DIGITAL_DOWNLOAD",
    status: "LIVE",
    ...overrides,
  };
}

// ---------- Order ----------
export function createTestOrder(
  publicationId: string,
  productId: string,
  overrides: Partial<Prisma.OrderUncheckedCreateInput> = {}
): Prisma.OrderUncheckedCreateInput {
  const id = uid();
  return {
    id,
    publicationId,
    productId,
    customerEmail: `buyer-${id}@test.letterstack`,
    amount: 999,
    currency: "USD",
    paymentProvider: "stripe",
    status: "PAID",
    paidAt: new Date(),
    downloadCount: 0,
    maxDownloads: 3,
    downloadExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    ...overrides,
  };
}

// ---------- SponsorshipSlot ----------
export function createTestSponsorshipSlot(
  publicationId: string,
  overrides: Partial<Prisma.SponsorshipSlotUncheckedCreateInput> = {}
): Prisma.SponsorshipSlotUncheckedCreateInput {
  const id = uid();
  return {
    id,
    publicationId,
    slotDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    price: 100.0,
    description: "Test sponsorship slot",
    status: "AVAILABLE",
    ...overrides,
  };
}

// ---------- Sponsorship ----------
export function createTestSponsorship(
  slotId: string,
  overrides: Partial<Prisma.SponsorshipUncheckedCreateInput> = {}
): Prisma.SponsorshipUncheckedCreateInput {
  const id = uid();
  return {
    id,
    slotId,
    sponsorName: "Test Sponsor",
    sponsorEmail: `sponsor-${id}@test.letterstack`,
    adCopy: "Check out our product!",
    adUrl: "https://example.com",
    status: "PENDING",
    price: 100.0,
    ...overrides,
  };
}

// ---------- WebhookEvent ----------
export function createTestWebhookEvent(
  overrides: Partial<Prisma.WebhookEventUncheckedCreateInput> = {}
): Prisma.WebhookEventUncheckedCreateInput {
  const id = uid();
  return {
    id,
    provider: "stripe",
    externalEventId: `evt_${id}`,
    type: "checkout.session.completed",
    ...overrides,
  };
}

/**
 * Reset the counter — useful between test suites to keep IDs short.
 */
export function resetFixtureCounter() {
  counter = 0;
}
