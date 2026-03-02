import { defineConfig } from "vitest/config";
import path from "path";
import fs from "fs";

// Parse .env.test manually — no dotenv dependency needed
const envFile = fs.readFileSync(path.resolve(__dirname, ".env.test"), "utf-8");
const testEnv: Record<string, string> = {};
for (const line of envFile.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eqIdx = trimmed.indexOf("=");
  if (eqIdx === -1) continue;
  const key = trimmed.slice(0, eqIdx).trim();
  const val = trimmed.slice(eqIdx + 1).trim().replace(/^"|"$/g, "");
  testEnv[key] = val;
}

export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    env: testEnv,
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    exclude: ["tests/e2e/**", "node_modules"],
    // Integration tests share a single Postgres test DB — prevent concurrent
    // file execution so each file's cleanupDatabase() doesn't race with another.
    fileParallelism: false,
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      include: ["lib/**/*.ts", "app/api/**/*.ts"],
      exclude: [
        "lib/prisma.ts",
        "lib/auth.ts",
        "**/*.d.ts",
        "**/*.test.ts",
      ],
      thresholds: {
        "lib/features.ts": { statements: 90 },
        "lib/authz.ts": { statements: 85 },
        "lib/validators.ts": { statements: 90 },
        "lib/spam-score.ts": { statements: 90 },
      },
    },
    testTimeout: 15000,
    hookTimeout: 15000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
