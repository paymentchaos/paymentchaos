import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: [
      "tooling/**/*.test.ts",
      "packages/*/src/**/*.test.ts",
      "packages/*/test/**/*.test.ts",
      "packages/*/scripts/**/*.test.ts",
      "apps/site/src/**/*.test.ts",
    ],
    // Many tests spawn the built CLI or shells, and the property suites are CPU-bound.
    // On 3-vCPU macOS runners these take up to 5 s each (vs ~1-2.8 s on Linux), so the 5 s
    // default failed healthy tests in two CI runs on 2026-12-04. Hangs still fail, later.
    testTimeout: 20_000,
  },
});
