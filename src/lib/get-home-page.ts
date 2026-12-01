import { cacheTag } from "next/cache";

import { getPayloadClient } from "./payload-client";

export async function getHomePage() {
  "use cache";
  cacheTag("home-page", "stack-tools");

  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "home-page", depth: 1 });
}
