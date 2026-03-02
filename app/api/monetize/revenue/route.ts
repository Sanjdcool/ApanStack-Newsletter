import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET /api/monetize/revenue?publicationId=xxx
//
// Returns revenue metrics for a creator's publication:
//  - totalRevenue: sum of all paid orders (cents)
//  - mrr: monthly recurring revenue from active SUBSCRIPTION orders (cents)
//  - activeSubscribers: count of paid active subscribers
//  - revenueByType: breakdown by product type
//  - monthlyRevenue: last 12 months revenue for chart

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const publicationId = searchParams.get("publicationId");

  if (!publicationId) {
    return NextResponse.json({ error: "publicationId is required" }, { status: 400 });
  }

  // Verify ownership
  const publication = await prisma.publication.findFirst({
    where: { id: publicationId, userId: session.user.id },
    select: { id: true },
  });
  if (!publication) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setFullYear(twelveMonthsAgo.getFullYear() - 1);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  // ── Run all queries in parallel ────────────────────────────────────────
  const [
    totalResult,
    paidOrders,
    activeSubscribers,
    monthlyOrders,
  ] = await Promise.all([
    // Total revenue (all time)
    prisma.order.aggregate({
      where: { publicationId, status: "PAID" },
      _sum: { amount: true },
    }),

    // Revenue by product type
    prisma.order.findMany({
      where: { publicationId, status: "PAID" },
      select: {
        amount: true,
        product: { select: { type: true } },
      },
    }),

    // Active paid subscribers
    prisma.subscriber.count({
      where: {
        publicationId,
        status: "ACTIVE",
        subscriptionType: "PAID",
      },
    }),

    // Last 12 months of completed orders (for chart)
    prisma.order.findMany({
      where: {
        publicationId,
        status: "PAID",
        paidAt: { gte: twelveMonthsAgo },
      },
      select: { amount: true, paidAt: true },
      orderBy: { paidAt: "asc" },
    }),
  ]);

  // ── Total revenue ──────────────────────────────────────────────────────
  const totalRevenue = totalResult._sum.amount ?? 0;

  // ── Revenue by type ────────────────────────────────────────────────────
  const byTypeMap: Record<string, number> = {};
  for (const order of paidOrders) {
    const type = order.product.type;
    byTypeMap[type] = (byTypeMap[type] ?? 0) + order.amount;
  }

  // ── MRR — subscription orders in the last 30 days × 1 ─────────────────
  // Approximation: count paid SUBSCRIPTION orders in last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const mrrResult = await prisma.order.aggregate({
    where: {
      publicationId,
      status: "PAID",
      paidAt: { gte: thirtyDaysAgo },
      product: { type: "SUBSCRIPTION" },
    },
    _sum: { amount: true },
  });
  const mrr = mrrResult._sum.amount ?? 0;

  // ── Monthly revenue chart (last 12 months) ─────────────────────────────
  const monthlyMap: Record<string, number> = {};
  for (const order of monthlyOrders) {
    if (!order.paidAt) continue;
    const key = `${order.paidAt.getFullYear()}-${String(order.paidAt.getMonth() + 1).padStart(2, "0")}`;
    monthlyMap[key] = (monthlyMap[key] ?? 0) + order.amount;
  }

  // Ensure all 12 months are present in the array (fill gaps with 0)
  const monthlyRevenue: { month: string; revenue: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyRevenue.push({ month: key, revenue: monthlyMap[key] ?? 0 });
  }

  return NextResponse.json({
    totalRevenue,
    mrr,
    activeSubscribers,
    revenueByType: byTypeMap,
    monthlyRevenue,
  });
}
