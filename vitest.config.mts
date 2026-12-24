import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@test": fileURLToPath(new URL("./tests", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: [
      "src/**/__tests__/*.test.mts",
      "src/**/__tests__/*.test.ts",
      "src/**/__tests__/*.test.tsx",
    ],
    setupFiles: ["./tests/vitest.setup.ts"],
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx,mts}"],
      exclude: [
        "src/**/__tests__/**",
        "src/**/*.test.{ts,tsx,mts}",
        "src/**/*.spec.{ts,tsx,mts}",
        "src/**/*.d.ts",
      ],
      reporter: ["text", "html", "json-summary", "lcov"],
      reportsDirectory: "./coverage",
    },
  },
});
