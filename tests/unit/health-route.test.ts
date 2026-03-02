import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { queryRawMock } = vi.hoisted(() => ({
  queryRawMock: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  default: {
    $queryRaw: queryRawMock,
  },
}));

import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

  beforeEach(() => {
    queryRawMock.mockReset();
  });

  afterEach(() => {
    consoleErrorSpy.mockClear();
  });

  it("returns 200 healthy when DB check succeeds", async () => {
    queryRawMock.mockResolvedValueOnce([{ "?column?": 1 }]);

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.status).toBe("healthy");
    expect(body.services.database).toBe("connected");
    expect(body.services.app).toBe("running");
  });

  it("returns 503 unhealthy when DB check fails", async () => {
    queryRawMock.mockRejectedValueOnce(new Error("db down"));

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(503);
    expect(body.status).toBe("unhealthy");
    expect(body.error).toBe("Database connection failed");
    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});
