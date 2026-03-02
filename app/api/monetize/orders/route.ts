import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { Order, Product } from "@prisma/client";

// Rate limiter: 60 requests per minute
const apiRateLimit = rateLimit({ windowMs: 60000, max: 60 });

// Define order with product type
type OrderWithProduct = Order & { product: Pick<Product, "name"> };

// GET - Fetch all orders for the user's publication
export async function GET(req: NextRequest) {
  try {
    // Apply rate limiting
    const ip = getClientIp(req);
    const rateLimitResult = apiRateLimit(ip);
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user.id },
    });

    if (!publication) {
      return NextResponse.json({ orders: [] });
    }

    const orders = await prisma.order.findMany({
      where: { publicationId: publication.id },
      include: {
        product: {
          select: { name: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedOrders = orders.map((order: OrderWithProduct) => ({
      id: order.id,
      customerEmail: order.customerEmail,
      customerName: order.customerName,
      amount: order.amount,
      currency: order.currency,
      status: order.status,
      productName: order.product.name,
      paidAt: order.paidAt?.toISOString() || null,
      createdAt: order.createdAt.toISOString(),
    }));

    return NextResponse.json({ orders: formattedOrders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
