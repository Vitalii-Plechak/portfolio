import { cacheTag } from "next/cache";

import { getPayloadClient } from "@/lib/payload-client";

async function countMarks() {
  "use cache";
  cacheTag("visitor-count");

  const payload = await getPayloadClient();
  const { totalDocs } = await payload.count({ collection: "visitor-marks" });
  return totalDocs;
}

export async function getVisitorCount() {
  try {
    return await countMarks();
  } catch (error) {
    console.error("The visitor count read failed.", error);
  }
}
