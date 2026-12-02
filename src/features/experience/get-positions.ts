import { cacheTag } from "next/cache";

import { getPayloadClient } from "@/lib/payload-client";

import { TIMELINE_POSITION_FIELDS, toTimelineStops } from "./timeline-stops";

export async function getPositions() {
  "use cache";
  cacheTag("positions");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "positions",
    sort: "startDate",
    depth: 0,
    pagination: false,
    select: TIMELINE_POSITION_FIELDS,
  });

  return toTimelineStops(docs);
}
