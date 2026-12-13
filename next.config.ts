import { withPayload } from "@payloadcms/next/withPayload";
import { withBotId } from "botid/next/config";
import { withCn } from "cn/next";
import type { NextConfig } from "next";

const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7;
const ONE_DAY_IN_SECONDS = 60 * 60 * 24;

const MARKDOWN_ACCEPT_HEADER = [{ type: "header" as const, key: "accept", value: ".*text/markdown.*" }];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
  experimental: { globalNotFound: true, agentUpgrade: false },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/index.md", destination: "/markdown" },
        { source: "/companies/:slug.md", destination: "/markdown/companies/:slug" },
        { source: "/case-studies/:slug.md", destination: "/markdown/case-studies/:slug" },
        { source: "/", has: MARKDOWN_ACCEPT_HEADER, destination: "/markdown" },
        { source: "/companies/:slug", has: MARKDOWN_ACCEPT_HEADER, destination: "/markdown/companies/:slug" },
        { source: "/case-studies/:slug", has: MARKDOWN_ACCEPT_HEADER, destination: "/markdown/case-studies/:slug" },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/((?!(?:admin|api)(?:/|$)).*)",
        headers: [{ key: "X-Frame-Options", value: "DENY" }],
      },
      {
        source: "/character/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${ONE_WEEK_IN_SECONDS}, stale-while-revalidate=${ONE_DAY_IN_SECONDS}`,
          },
        ],
      },
    ];
  },
};

const payloadConfig = withPayload(nextConfig);
const payloadHeaders = payloadConfig.headers;

const withoutCriticalClientHints: NextConfig = {
  ...payloadConfig,
  async headers() {
    const rules = (await payloadHeaders?.()) ?? [];
    return rules.map((rule) => ({
      ...rule,
      headers: rule.headers.filter(({ key }) => key !== "Critical-CH"),
    }));
  },
};

// Payload sends Critical-CH for the admin theme. Chrome repeats the first request after it, and Lighthouse counts the repeat as a redirect.
export default withCn(withBotId(withoutCriticalClientHints), {
  content: ["src/**/*.{ts,tsx}"],
  out: "src/lib/cn-tables.ts",
});
