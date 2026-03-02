import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { subscribeRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";
import { renderCreatorWelcomeEmail } from "@/lib/render-email";

export async function POST(req: NextRequest) {
  try {
    // Rate limiting - prevent spam signups
    const clientIp = getClientIp(req);
    const rateLimitResult = subscribeRateLimit(clientIp);

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          error: "Too many signup attempts. Please try again later.",
          retryAfter: Math.ceil((rateLimitResult.reset - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": rateLimitResult.limit.toString(),
            "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
            "Retry-After": Math.ceil(
              (rateLimitResult.reset - Date.now()) / 1000
            ).toString(),
          },
        }
      );
    }

    const { name, email, password, inviteCode } = await req.json();
    const inviteOnlyEnabled = process.env.BETA_INVITE_ONLY !== "false";
    const normalizedInviteCode =
      typeof inviteCode === "string" ? inviteCode.trim().toUpperCase() : "";

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    if (inviteOnlyEnabled && !normalizedInviteCode) {
      return NextResponse.json(
        { error: "Invite code is required during beta access" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    let user;
    try {
      user = await prisma.$transaction(async (tx) => {
        if (inviteOnlyEnabled) {
          const invite = await tx.inviteCode.findUnique({
            where: { code: normalizedInviteCode },
            select: { id: true, usedAt: true, usedBy: true },
          });

          if (!invite) {
            throw new Error("INVITE_CODE_INVALID");
          }

          if (invite.usedAt || invite.usedBy) {
            throw new Error("INVITE_CODE_USED");
          }

          const createdUser = await tx.user.create({
            data: {
              name,
              email,
              password: hashedPassword,
            },
          });

          const claimResult = await tx.inviteCode.updateMany({
            where: {
              id: invite.id,
              usedAt: null,
              usedBy: null,
            },
            data: {
              usedBy: createdUser.id,
              usedAt: new Date(),
            },
          });

          if (claimResult.count !== 1) {
            throw new Error("INVITE_CODE_USED");
          }

          return createdUser;
        }

        return tx.user.create({
          data: {
            name,
            email,
            password: hashedPassword,
          },
        });
      });
    } catch (inviteError) {
      if (inviteError instanceof Error) {
        if (inviteError.message === "INVITE_CODE_INVALID") {
          return NextResponse.json({ error: "Invalid invite code" }, { status: 400 });
        }

        if (inviteError.message === "INVITE_CODE_USED") {
          return NextResponse.json({ error: "Invite code has already been used" }, { status: 400 });
        }
      }

      throw inviteError;
    }

    // B01 T1.4: send a creator welcome email after signup.
    try {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const emailHtml = await renderCreatorWelcomeEmail({
        creatorName: user.name || "Creator",
        onboardingUrl: `${baseUrl}/onboarding`,
        dashboardUrl: `${baseUrl}/dashboard`,
        quickStartUrl: `${baseUrl}/dashboard/quick-start`,
      });

      const emailResult = await sendEmail({
        to: user.email,
        subject: "Welcome to Letterstack - launch your first newsletter",
        html: emailHtml,
      });

      if (!emailResult.success) {
        console.error("Failed to send creator welcome email:", emailResult.error);
      }
    } catch (emailError) {
      console.error("Unexpected creator welcome email error:", emailError);
      // Do not block signup if email send fails.
    }

    return NextResponse.json(
      { message: "User created successfully", userId: user.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
