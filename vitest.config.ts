import { loadEnv } from "payload/node";
import { defineConfig } from "vitest/config";

loadEnv();

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

if (!testDatabaseUrl) {
  throw new Error("TEST_DATABASE_URL is not set. Tests never use DATABASE_URL.");
}

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    fileParallelism: false,
    env: { DATABASE_URL: testDatabaseUrl },
  },
});
