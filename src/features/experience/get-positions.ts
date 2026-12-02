import { cacheTag } from "next/cache";

import { getPayloadClient } from "@/lib/payload-client";

import { toTimelineStops } from "./timeline-stops";

export async function getPositions() {
  "use cache";
  cacheTag("positions");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "positions",
    sort: "startDate",
    depth: 0,
    pagination: false,
    select: { company: true, role: true, summary: true, startDate: true, endDate: true },
  });

  return toTimelineStops(docs);
}
