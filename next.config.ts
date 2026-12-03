import { withPayload } from "@payloadcms/next/withPayload";
import { withBotId } from "botid/next/config";
import type { NextConfig } from "next";

const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7;
const ONE_DAY_IN_SECONDS = 60 * 60 * 24;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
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

export default withBotId(withPayload(nextConfig));
