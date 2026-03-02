import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { resolveAdminAccess } from "@/lib/admin-auth";

function buildInviteCode(prefix: string, length: number) {
  const token = randomBytes(Math.ceil(length / 2)).toString("hex").toUpperCase().slice(0, length);
  return `${prefix}-${token}`;
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminAccess = resolveAdminAccess({
    sessionEmail: session.user.email,
    providedSecret: req.headers.get("x-admin-secret"),
  });
  if (!adminAccess.authorized) {
    return NextResponse.json(
      {
        error: adminAccess.configured
          ? "Forbidden"
          : "Admin access is not configured",
      },
      { status: 403 }
    );
  }

  let body: { count?: number; prefix?: string; length?: number } = {};
  try {
    body = await req.json();
  } catch {
    // Empty JSON body is valid; defaults will be used.
  }

  const count = Math.min(Math.max(Number(body.count ?? 10), 1), 100);
  const length = Math.min(Math.max(Number(body.length ?? 8), 6), 16);
  const prefix = (body.prefix ?? "BETA")
    .toString()
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 12) || "BETA";

  const createdCodes: string[] = [];
  const maxAttempts = count * 12;
  let attempts = 0;

  while (createdCodes.length < count && attempts < maxAttempts) {
    attempts += 1;
    const code = buildInviteCode(prefix, length);

    try {
      await prisma.inviteCode.create({ data: { code } });
      createdCodes.push(code);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        continue;
      }
      throw error;
    }
  }

  if (createdCodes.length < count) {
    return NextResponse.json(
      {
        error: "Could not generate the requested number of unique invite codes",
        generated: createdCodes.length,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    count: createdCodes.length,
    codes: createdCodes,
  });
}
