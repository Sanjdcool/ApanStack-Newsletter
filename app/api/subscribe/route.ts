import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { subscribeRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateVerificationToken } from "@/lib/verification";
import { generateUnsubscribeToken } from "@/lib/tokens";
import { renderVerificationEmail } from "@/lib/render-email";
import { getSession } from "@/lib/session-cache";
import { emailSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIp = getClientIp(request);
    const rateLimitResult = subscribeRateLimit(clientIp);

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          error: "Too many subscription attempts. Please try again later.",
          retryAfter: Math.ceil((rateLimitResult.reset - Date.now()) / 1000)
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": rateLimitResult.limit.toString(),
            "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
            "X-RateLimit-Reset": new Date(rateLimitResult.reset).toISOString(),
            "Retry-After": Math.ceil((rateLimitResult.reset - Date.now()) / 1000).toString()
          }
        }
      );
    }

    const body = await request.json();
    const { publicationId, gdprConsent, refCode } = body;
    let { email } = body;

    // Check if user is logged in
    const session = await getSession();
    if (session?.user?.email) {
      // Auto-use logged-in user's email
      email = session.user.email;
    } else if (!email) {
      // Not logged in and no email provided
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Validate email format
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }
    email = parsed.data;

    // Get publication - either specified or first one
    let publication;
    if (publicationId) {
      publication = await prisma.publication.findUnique({
        where: { id: publicationId }
      });
    } else {
      publication = await prisma.publication.findFirst();
    }

    if (!publication) {
      return NextResponse.json(
        { error: "No newsletter available" },
        { status: 404 }
      );
    }

    // Check if subscriber already exists (include soft-deleted)
    const existingSubscriber = await prisma.subscriber.findFirst({
      where: {
        email,
        publicationId: publication.id,
      }
    });

    if (existingSubscriber) {
      if (existingSubscriber.status === "ACTIVE") {
        return NextResponse.json(
          { error: "You're already subscribed!" },
          { status: 400 }
        );
      } else if (existingSubscriber.status === "PENDING") {
        // Already pending — resend verification
        return NextResponse.json({
          message: "Please check your email to verify your subscription.",
        });
      } else {
        // Reactivate unsubscribed/bounced user
        const newUnsubToken = generateUnsubscribeToken();
        await prisma.subscriber.update({
          where: { id: existingSubscriber.id },
          data: {
            status: "PENDING",
            unsubscribeToken: newUnsubToken,
          }
        });

        return NextResponse.json({
          message: "Welcome back! Your subscription has been reactivated.",
          subscriber: existingSubscriber
        });
      }
    }

    // Validate referral code if provided
    let referralCodeRecord: { id: string; code: string } | null = null;
    if (refCode && typeof refCode === "string") {
      referralCodeRecord = await prisma.referralCode.findUnique({
        where: { code: refCode.toUpperCase() },
        select: { id: true, code: true },
      });
      // Invalid ref codes are silently ignored (don't block subscription)
    }

    // Create new subscriber with verification token
    const verificationToken = generateVerificationToken();
    const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const unsubscribeToken = generateUnsubscribeToken();

    // Capture GDPR consent
    const clientIpForGdpr = getClientIp(request);

    const subscriber = await prisma.subscriber.create({
      data: {
        publicationId: publication.id,
        email,
        status: "PENDING",
        verificationToken,
        verificationExpiry,
        unsubscribeToken,
        gdprConsent: gdprConsent === true,
        gdprConsentAt: gdprConsent === true ? new Date() : null,
        gdprConsentIp: gdprConsent === true ? clientIpForGdpr : null,
        referralCodeId: referralCodeRecord?.id ?? null,
      },
      include: {
        publication: true
      }
    });

    // Record referral attribution and increment signup counter
    if (referralCodeRecord) {
      await Promise.all([
        prisma.referral.create({
          data: {
            referralCodeId: referralCodeRecord.id,
            referredEmail: email,
            subscriberId: subscriber.id,
            convertedAt: new Date(),
          },
        }),
        prisma.referralCode.update({
          where: { id: referralCodeRecord.id },
          data: { totalSignups: { increment: 1 } },
        }),
      ]);
    }

    // Send verification email
    try {
      const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
      const emailHtml = await renderVerificationEmail({
        publicationName: publication.name,
        verificationUrl,
      });

      await sendEmail({
        to: email,
        subject: `Verify your subscription to ${publication.name}`,
        html: emailHtml
      });
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError);
      // Delete the subscriber if we can't send email
      await prisma.subscriber.delete({ where: { id: subscriber.id } });
      return NextResponse.json(
        { error: "Failed to send verification email. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Please check your email to verify your subscription.",
      subscriber: {
        id: subscriber.id,
        email: subscriber.email
      }
    }, { status: 201 });
  } catch (error) {
    console.error("Error subscribing:", error);
    return NextResponse.json(
      { error: "Failed to subscribe. Please try again." },
      { status: 500 }
    );
  }
}

