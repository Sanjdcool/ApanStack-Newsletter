import { NextRequest } from "next/server";

interface RouteHandlerOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  searchParams?: Record<string, string>;
  params?: Record<string, string>;
}

/**
 * Build a NextRequest + params for calling a Next.js App Router route handler.
 *
 * @example
 * ```ts
 * import { buildRequest } from "@/tests/helpers/request";
 * import { GET } from "@/app/api/monetize/revenue/route";
 *
 * const { req, params } = buildRequest("/api/monetize/revenue", { method: "GET" });
 * const res = await GET(req, { params });
 * expect(res.status).toBe(200);
 * ```
 */
export function buildRequest(
  path: string,
  options: RouteHandlerOptions = {}
) {
  const {
    method = "GET",
    body,
    headers: customHeaders = {},
    searchParams = {},
    params = {},
  } = options;

  const url = new URL(path, "http://localhost:3000");
  for (const [key, value] of Object.entries(searchParams)) {
    url.searchParams.set(key, value);
  }

  const init: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...customHeaders,
    },
  };

  if (body && method !== "GET" && method !== "HEAD") {
    init.body = JSON.stringify(body);
  }

  const req = new NextRequest(url, init as never);

  return { req, params: Promise.resolve(params) };
}

/**
 * Shorthand for building a FormData request (file uploads).
 */
export function buildFormDataRequest(
  path: string,
  formData: FormData,
  options: Omit<RouteHandlerOptions, "body"> = {}
) {
  const { method = "POST", headers: customHeaders = {}, params = {} } = options;

  const url = new URL(path, "http://localhost:3000");
  const req = new NextRequest(url, {
    method,
    body: formData,
    headers: customHeaders,
  });

  return { req, params: Promise.resolve(params) };
}
