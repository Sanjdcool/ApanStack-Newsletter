import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { processAIRequest, getAIConfig, type AITextAction, type AIWritingOptions } from "@/lib/ai";
import { checkFeature, denyUpgradeRequired } from "@/lib/authz";

// Rate limiting - simple in-memory store (use Redis in production)
const requestCounts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 30; // requests per minute
const RATE_WINDOW = 60 * 1000; // 1 minute

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const userLimit = requestCounts.get(userId);

  if (!userLimit || now > userLimit.resetTime) {
    requestCounts.set(userId, { count: 1, resetTime: now + RATE_WINDOW });
    return true;
  }

  if (userLimit.count >= RATE_LIMIT) {
    return false;
  }

  userLimit.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // --- Tier enforcement: AI features require PRO or higher ---
    const featureCheck = await checkFeature(session.user.id, "canUseAI");
    if (!featureCheck.allowed) {
      denyUpgradeRequired("canUseAI", featureCheck.tier, featureCheck.requiredTier!);
    }

    // Check if AI is configured
    const config = getAIConfig();
    if (!config) {
      return NextResponse.json(
        { 
          error: "AI features not configured", 
          hint: "Set AI_PROVIDER and OPENAI_API_KEY or GEMINI_API_KEY in your environment variables" 
        },
        { status: 503 }
      );
    }

    // Rate limiting
    if (!checkRateLimit(session.user.id)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment before trying again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { action, text, context, options } = body as {
      action: AITextAction['action'];
      text: string;
      context?: string;
      options?: AIWritingOptions;
    };

    // Validation
    if (!action) {
      return NextResponse.json({ error: "Action is required" }, { status: 400 });
    }

    const validActions = ['improve', 'fix_grammar', 'shorten', 'expand', 'simplify', 'rephrase', 'complete', 'generate'];
    if (!validActions.includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    if (!text?.trim()) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    // Limit text length (prevent abuse)
    if (text.length > 10000) {
      return NextResponse.json({ error: "Text is too long. Maximum 10,000 characters." }, { status: 400 });
    }

    // Process the AI request
    const result = await processAIRequest({
      action,
      text,
      context,
      options,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "AI processing failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      text: result.text,
      provider: config.provider,
    });

  } catch (error) {
    console.error("AI API error:", error);
    return NextResponse.json(
      { error: "AI service temporarily unavailable" },
      { status: 500 }
    );
  }
}

// GET - Check AI configuration status
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const config = getAIConfig();
    
    return NextResponse.json({
      configured: !!config,
      provider: config?.provider || null,
    });

  } catch (error) {
    return NextResponse.json(
      { error: "Failed to check AI configuration" },
      { status: 500 }
    );
  }
}

