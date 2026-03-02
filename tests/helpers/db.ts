import { PrismaClient } from "@prisma/client";

const TEST_DATABASE_URL =
  process.env.DATABASE_URL_TEST ??
  "postgresql://postgres:aadya@localhost:5432/letterstack_test";

/**
 * Prisma client connected to the **test** database.
 * Import this in integration tests instead of the production singleton.
 */
export const testPrisma = new PrismaClient({
  datasources: { db: { url: TEST_DATABASE_URL } },
  log: ["error"],
});

/**
 * Delete ALL rows in reverse FK order.
 * Call in `afterEach` or `afterAll` to reset state between tests.
 */
export async function cleanupDatabase() {
  // Order: children → parents (reverse FK)
  await testPrisma.$transaction([
    testPrisma.sponsorship.deleteMany(),
    testPrisma.sponsorshipSlot.deleteMany(),
    testPrisma.webhookEvent.deleteMany(),
    testPrisma.subscriberEngagement.deleteMany(),
    testPrisma.emailCampaign.deleteMany(),
    testPrisma.postComment.deleteMany(),
    testPrisma.postLike.deleteMany(),
    testPrisma.postRestack.deleteMany(),
    testPrisma.postView.deleteMany(),
    testPrisma.order.deleteMany(),
    testPrisma.discount.deleteMany(),
    testPrisma.product.deleteMany(),
    testPrisma.subscriber.deleteMany(),
    testPrisma.post.deleteMany(),
    testPrisma.publication.deleteMany(),
    testPrisma.session.deleteMany(),
    testPrisma.account.deleteMany(),
    testPrisma.user.deleteMany(),
  ]);
}

/**
 * Disconnect the test client — call in globalTeardown or afterAll of root suite.
 */
export async function disconnectTestDb() {
  await testPrisma.$disconnect();
}
