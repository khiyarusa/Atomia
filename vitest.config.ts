import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["packages/*/src/**/*.test.ts", "packages/*/test/**/*.test.ts", "apps/*/src/**/*.test.ts"],
    reporters: ["default"],
    coverage: {
      provider: "v8",
      include: ["packages/chem/src/**/*.ts"],
      thresholds: { lines: 90, functions: 90, branches: 80, statements: 90 }
    }
  }
});
