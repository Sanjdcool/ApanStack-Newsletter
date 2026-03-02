import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

// Rate limiter: 60 requests per minute
const apiRateLimit = rateLimit({ windowMs: 60000, max: 60 });

// GET - Fetch all products for the user's publication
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
      return NextResponse.json({ products: [] });
    }

    const products = await prisma.product.findMany({
      where: { publicationId: publication.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

// POST - Create a new product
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
    const { name, description, price, currency, type } = body;

    if (!name || !price) {
      return NextResponse.json({ error: "Name and price are required" }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        publicationId: publication.id,
        name,
        description: description || null,
        price: Math.round(price * 100), // Convert to cents
        currency: currency || "USD",
        type: type || "SUBSCRIPTION",
        status: "DRAFT",
      },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
