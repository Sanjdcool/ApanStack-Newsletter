/**
 * Daily subscriber snapshot job.
 * Run via: npx tsx scripts/snapshot-subscribers.ts
 * Schedule with cron or a BullMQ repeatable job.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  // Get all publications
  const publications = await prisma.publication.findMany({
    select: { id: true },
  });

  for (const pub of publications) {
    const [activeCount, totalCount] = await Promise.all([
      prisma.subscriber.count({
        where: {
          publicationId: pub.id,
          status: "ACTIVE",
          deletedAt: null,
        },
      }),
      prisma.subscriber.count({
        where: {
          publicationId: pub.id,
          deletedAt: null,
        },
      }),
    ]);

    // New subscribers today (subscribed between yesterday and today)
    const newToday = await prisma.subscriber.count({
      where: {
        publicationId: pub.id,
        subscribedAt: { gte: yesterday, lt: today },
        deletedAt: null,
      },
    });

    // Churned today (unsubscribed between yesterday and today)
    const churnedToday = await prisma.subscriber.count({
      where: {
        publicationId: pub.id,
        status: "UNSUBSCRIBED",
        updatedAt: { gte: yesterday, lt: today },
        deletedAt: null,
      },
    });

    await prisma.subscriberSnapshot.upsert({
      where: {
        publicationId_date: {
          publicationId: pub.id,
          date: today,
        },
      },
      update: { activeCount, totalCount, newToday, churnedToday },
      create: {
        publicationId: pub.id,
        date: today,
        activeCount,
        totalCount,
        newToday,
        churnedToday,
      },
    });
  }

  console.log(`Snapshot complete for ${publications.length} publications.`);
}

main()
  .catch((e) => {
    console.error("Snapshot failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
