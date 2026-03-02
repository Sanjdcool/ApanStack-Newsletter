import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { Discount } from "@prisma/client";

// Rate limiter: 60 requests per minute
const apiRateLimit = rateLimit({ windowMs: 60000, max: 60 });

// GET - Fetch all discounts for the user's publication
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
      return NextResponse.json({ discounts: [] });
    }

    const discounts = await prisma.discount.findMany({
      where: { publicationId: publication.id },
      orderBy: { createdAt: "desc" },
    });

    const formattedDiscounts = discounts.map((discount: Discount) => ({
      id: discount.id,
      name: discount.name,
      code: discount.code,
      type: discount.type,
      value: discount.value,
      status: discount.status,
      usedCount: discount.usedCount,
      maxUses: discount.maxUses,
      expiresAt: discount.expiresAt?.toISOString() || null,
      createdAt: discount.createdAt.toISOString(),
    }));

    return NextResponse.json({ discounts: formattedDiscounts });
  } catch (error) {
    console.error("Error fetching discounts:", error);
    return NextResponse.json({ error: "Failed to fetch discounts" }, { status: 500 });
  }
}

// POST - Create a new discount
export async function POST(req: NextRequest) {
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
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    const body = await req.json();
    const { name, code, type, value, firstTimeOnly, productId, expiresAt, maxUses } = body;

    if (!name || !code) {
      return NextResponse.json({ error: "Name and code are required" }, { status: 400 });
    }

    if (!value || value <= 0) {
      return NextResponse.json({ error: "Invalid discount value" }, { status: 400 });
    }

    if (type === "PERCENTAGE" && value > 100) {
      return NextResponse.json({ error: "Percentage cannot exceed 100" }, { status: 400 });
    }

    // Check if code already exists for this publication
    const existingDiscount = await prisma.discount.findUnique({
      where: {
        publicationId_code: {
          publicationId: publication.id,
          code: code.toUpperCase(),
        },
      },
    });

    if (existingDiscount) {
      return NextResponse.json({ error: "Discount code already exists" }, { status: 400 });
    }

    const discount = await prisma.discount.create({
      data: {
        publicationId: publication.id,
        name,
        code: code.toUpperCase(),
        type: type || "PERCENTAGE",
        value: type === "FIXED" ? Math.round(value * 100) : value, // Fixed amounts in cents
        firstTimeOnly: firstTimeOnly || false,
        productId: productId || null,
        maxUses: maxUses || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ discount });
  } catch (error) {
    console.error("Error creating discount:", error);
    return NextResponse.json({ error: "Failed to create discount" }, { status: 500 });
  }
}
