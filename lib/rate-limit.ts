import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Simple in-memory rate limiter (use Redis in production)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  max: number; // Max requests per window
}

export function rateLimit(config: RateLimitConfig = { windowMs: 60000, max: 10 }) {
  return (identifier: string): { success: boolean; limit: number; remaining: number; reset: number } => {
    const now = Date.now();
    const windowStart = now - config.windowMs;

    // Clean up old entries
    for (const [key, value] of rateLimitMap.entries()) {
      if (value.resetTime < now) {
        rateLimitMap.delete(key);
      }
    }

    const record = rateLimitMap.get(identifier);

    if (!record || record.resetTime < now) {
      // New window
      rateLimitMap.set(identifier, {
        count: 1,
        resetTime: now + config.windowMs
      });
      
      return {
        success: true,
        limit: config.max,
        remaining: config.max - 1,
        reset: now + config.windowMs
      };
    }

    if (record.count >= config.max) {
      return {
        success: false,
        limit: config.max,
        remaining: 0,
        reset: record.resetTime
      };
    }

    record.count++;
    
    return {
      success: true,
      limit: config.max,
      remaining: config.max - record.count,
      reset: record.resetTime
    };
  };
}

// Helper to get client IP
export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const real = request.headers.get("x-real-ip");
  
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  
  if (real) {
    return real;
  }
  
  return "unknown";
}

// Rate limit for public subscription endpoint (stricter)
export const subscribeRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3 // 3 requests per minute
});

// Rate limit for search endpoint
export const searchRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30 // 30 requests per minute
});

// Rate limit for general public API
export const publicApiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60 // 60 requests per minute
});

