import { cacheTag } from "next/cache";

import { getPayloadClient } from "@/lib/payload-client";

import { TIMELINE_POSITION_FIELDS, toTimelineStops } from "./timeline-stops";

export async function getPositions() {
  "use cache";
  cacheTag("positions", "projects", "case-studies");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "positions",
    sort: "startDate",
    depth: 0,
    joins: { projects: { limit: 1 }, caseStudies: { limit: 1 } },
    pagination: false,
    select: TIMELINE_POSITION_FIELDS,
  });

  return toTimelineStops(docs);
}
