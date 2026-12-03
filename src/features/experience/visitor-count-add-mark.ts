import type { Payload } from "payload";

export async function addMark(payload: Payload) {
  await payload.create({ collection: "visitor-marks", data: {} });
  const { totalDocs } = await payload.count({ collection: "visitor-marks" });
  return totalDocs;
}
