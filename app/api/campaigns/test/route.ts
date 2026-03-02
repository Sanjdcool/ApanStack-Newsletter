import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { sendEmail } from "@/lib/email";

// POST - Send a test email to the logged-in user
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { subjectLine, previewText, htmlContent, fromName } = await req.json();

    // Validation
    if (!subjectLine?.trim()) {
      return NextResponse.json(
        { error: "Subject line is required" },
        { status: 400 }
      );
    }

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user!.id },
    });

    if (!publication) {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    // Build the email HTML with preheader
    const preheaderHtml = previewText 
      ? `<div style="display:none;font-size:1px;color:#ffffff;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">${previewText}</div>`
      : "";
    
    const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${subjectLine}</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          ${preheaderHtml}
          ${htmlContent || "<p>No content</p>"}
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="font-size: 12px; color: #999;">
            This is a test email from ${publication.name || "your newsletter"}.
          </p>
        </body>
      </html>
    `;

    // Send test email to the logged-in user
    const result = await sendEmail({
      to: session.user!.email!,
      subject: `[TEST] ${subjectLine}`,
      html: fullHtml,
      from: publication.fromEmail || undefined,
    });

    if (result.success) {
      return NextResponse.json(
        { message: `Test email sent to ${session.user!.email}` },
        { status: 200 }
      );
    } else {
      console.error("Test email failed:", result.error);
      return NextResponse.json(
        { error: "Failed to send test email. Please check your email configuration." },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error sending test email:", error);
    return NextResponse.json(
      { error: "Failed to send test email" },
      { status: 500 }
    );
  }
}

