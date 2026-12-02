import { withPayload } from "@payloadcms/next/withPayload";
import { withBotId } from "botid/next/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
};

export default withBotId(withPayload(nextConfig));
