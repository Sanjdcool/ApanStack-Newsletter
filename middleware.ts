import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { subscribeRateLimit, getClientIp } from "@/lib/rate-limit";

export default auth((request) => {
  const session = request.auth;
  const { pathname } = request.nextUrl;

  // Inject X-Request-Id for distributed tracing
  const requestId = crypto.randomUUID();
  const response = NextResponse.next();
  response.headers.set("X-Request-Id", requestId);

  // Edge rate limiting for auth + subscribe endpoints (defense in depth).
  const shouldRateLimit =
    pathname === "/api/subscribe" ||
    pathname === "/api/auth/signin" ||
    pathname === "/api/auth/signup";

  if (shouldRateLimit) {
    const clientIp = getClientIp(request);
    const rateLimitResult = subscribeRateLimit(clientIp);

    if (!rateLimitResult.success) {
      const retryAfter = Math.ceil((rateLimitResult.reset - Date.now()) / 1000);
      const limited = NextResponse.json(
        {
          error: "Too many requests. Please try again later.",
          retryAfter,
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": rateLimitResult.limit.toString(),
            "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
            "X-RateLimit-Reset": new Date(rateLimitResult.reset).toISOString(),
            "Retry-After": retryAfter.toString(),
          },
        }
      );
      limited.headers.set("X-Request-Id", requestId);
      return limited;
    }

    response.headers.set("X-RateLimit-Limit", rateLimitResult.limit.toString());
    response.headers.set("X-RateLimit-Remaining", rateLimitResult.remaining.toString());
    response.headers.set("X-RateLimit-Reset", new Date(rateLimitResult.reset).toISOString());
  }

  // Protect dashboard routes
  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      return NextResponse.redirect(new URL("/auth/signin", request.url));
    }
  }

  // Protect home route
  if (pathname.startsWith("/home")) {
    if (!session) {
      return NextResponse.redirect(new URL("/auth/signin", request.url));
    }
  }

  // Protect onboarding route
  if (pathname.startsWith("/onboarding")) {
    if (!session) {
      return NextResponse.redirect(new URL("/auth/signin", request.url));
    }
  }

  // Protect profile, chat, stats, library, posts, jobs routes
  if (
    pathname.startsWith("/profile") ||
    pathname.startsWith("/chat") ||
    pathname.startsWith("/stats") ||
    pathname.startsWith("/library") ||
    pathname.startsWith("/user-posts") ||
    pathname.startsWith("/jobs") ||
    pathname.startsWith("/mentorship")
  ) {
    if (!session) {
      return NextResponse.redirect(new URL("/auth/signin", request.url));
    }
  }

  // Only redirect authenticated users away from auth pages
  // if they have the onboarding_complete cookie set
  if (pathname.startsWith("/auth")) {
    if (session) {
      const onboardingComplete = request.cookies.get("onboarding_complete");
      if (onboardingComplete) {
        return NextResponse.redirect(new URL("/home", request.url));
      }
    }
  }

  return response;
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/auth/:path*",
    "/onboarding/:path*",
    "/home/:path*",
    "/home",
    "/profile/:path*",
    "/chat/:path*",
    "/stats/:path*",
    "/library/:path*",
    "/user-posts/:path*",
    "/jobs/:path*",
    "/mentorship/:path*",
    "/api/subscribe",
    "/api/auth/signin",
    "/api/auth/signup",
  ],
};
