import { cacheTag } from "next/cache";

import { getPayloadClient } from "./payload-client";

export async function getSiteSettings() {
  "use cache";
  cacheTag("site-settings", "media");

  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "site-settings", depth: 1 });
}
