import { cache } from "react";
import { auth } from "@/lib/auth";

/**
 * Request-scoped cached session getter
 * Uses React's cache() to memoize auth() calls within a single request
 * Prevents redundant JWT verification across multiple components/API routes
 */
export const getSession = cache(async () => {
  return await auth();
});

