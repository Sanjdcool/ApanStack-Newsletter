import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { type, data } = body;

    if (type === "profile") {
      // Update user profile
      const updatedUser = await prisma.user.update({
        where: { id: session.user.id },
        data: {
          name: data.name
        }
      });

      return NextResponse.json({
        message: "Profile updated successfully",
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email
        }
      });
    }

    if (type === "publication") {
      // Update or create publication
      const existingPublication = await prisma.publication.findFirst({
        where: { userId: session.user.id }
      });

      let publication;

      if (existingPublication) {
        publication = await prisma.publication.update({
          where: { id: existingPublication.id },
          data: {
            name: data.name,
            description: data.description,
            fromEmail: data.fromEmail
          }
        });
      } else {
        publication = await prisma.publication.create({
          data: {
            userId: session.user.id,
            name: data.name,
            slug: data.name.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now(),
            description: data.description,
            fromEmail: data.fromEmail
          }
        });
      }

      return NextResponse.json({
        message: "Newsletter settings updated successfully",
        publication
      });
    }

    return NextResponse.json(
      { error: "Invalid update type" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user.id }
    });

    return NextResponse.json({
      user: session.user,
      publication
    });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

