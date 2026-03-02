import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

const createFeedbackSchema = z
  .object({
    type: z.enum(["NPS", "BUG", "FEATURE"]),
    score: z.number().int().min(0).max(10).optional(),
    body: z.string().max(4000).optional().default(""),
    page: z.string().min(1).max(300),
  })
  .superRefine((data, ctx) => {
    const trimmedBody = data.body.trim();

    if (data.type === "NPS" && data.score === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["score"],
        message: "score is required for NPS feedback",
      });
    }

    if (data.type !== "NPS" && data.score !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["score"],
        message: "score is only allowed for NPS feedback",
      });
    }

    if (data.type !== "NPS" && trimmedBody.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["body"],
        message: "body is required for BUG or FEATURE feedback",
      });
    }
  });

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await request.json();
    const parsed = createFeedbackSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const feedback = await prisma.feedback.create({
      data: {
        userId: session.user.id,
        type: parsed.data.type,
        score: parsed.data.type === "NPS" ? parsed.data.score ?? null : null,
        body:
          parsed.data.type === "NPS"
            ? parsed.data.body.trim() || "NPS score submitted without comment."
            : parsed.data.body.trim(),
        page: parsed.data.page,
      },
      select: {
        id: true,
        type: true,
        score: true,
        page: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ feedback }, { status: 201 });
  } catch (error) {
    console.error("Error creating feedback:", error);
    return NextResponse.json(
      { error: "Failed to create feedback" },
      { status: 500 }
    );
  }
}
