import { loadEnv } from "payload/node";
import { defineConfig } from "vitest/config";

loadEnv();

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
  },
});
