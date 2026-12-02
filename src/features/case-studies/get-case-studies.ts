import { cacheTag } from "next/cache";

import { getPayloadClient } from "@/lib/payload-client";

export async function getCaseStudies() {
  "use cache";
  cacheTag("case-studies");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "case-studies",
    sort: "_order",
    depth: 0,
    pagination: false,
    select: { title: true, titleHighlight: true, slug: true, excerpt: true },
  });

  return docs;
}
