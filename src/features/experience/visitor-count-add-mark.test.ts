import config from "@payload-config";
import { getPayload, type Payload } from "payload";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { addMark } from "./visitor-count-add-mark";

describe("addMark", () => {
  let payload: Payload;

  async function countStoredMarks() {
    const { totalDocs } = await payload.count({ collection: "visitor-marks" });
    return totalDocs;
  }

  beforeAll(async () => {
    payload = await getPayload({ config });
  });

  beforeEach(async () => {
    await payload.delete({ collection: "visitor-marks", where: { id: { exists: true } } });
  });

  afterAll(async () => {
    await payload.destroy();
  });

  it("adds one to the total for each mark", async () => {
    expect(await addMark(payload)).toBe(1);
    expect(await addMark(payload)).toBe(2);
    expect(await countStoredMarks()).toBe(2);
  });

  it("keeps every mark under parallel requests", async () => {
    await Promise.all(Array.from({ length: 20 }, () => addMark(payload)));

    expect(await countStoredMarks()).toBe(20);
  });
});
