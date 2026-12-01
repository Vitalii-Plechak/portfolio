import config from "@payload-config";
import { getPayload, type Payload } from "payload";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { seed } from "./seed";

describe("seed", () => {
  let payload: Payload;

  beforeAll(async () => {
    payload = await getPayload({ config });
  });

  afterAll(async () => {
    await payload.destroy();
  });

  it("hero tab content of the home page", async () => {
    await seed(payload);

    const { hero } = await payload.findGlobal({ slug: "home-page" });

    expect(hero).toEqual({
      firstName: expect.any(String),
      lastName: expect.any(String),
      role: expect.objectContaining({ root: expect.any(Object) }),
      statement: expect.objectContaining({ root: expect.any(Object) }),
    });
  });

  it("fills the skills tab with standards and tool groups", async () => {
    await seed(payload);

    const { skills } = await payload.findGlobal({ slug: "home-page", depth: 1 });

    expect(skills.standards.length).toBeGreaterThan(0);
    expect(skills.toolGroups.length).toBeGreaterThan(0);

    for (const { stackTools } of skills.toolGroups) {
      expect(stackTools).not.toHaveLength(0);
      expect(stackTools).toEqual(expect.arrayContaining([expect.objectContaining({ name: expect.any(String) })]));
    }
  });

  it("keeps the stack tool count on a second run", async () => {
    await seed(payload);
    const { totalDocs: afterFirstRun } = await payload.count({ collection: "stack-tools" });

    await seed(payload);
    const { totalDocs: afterSecondRun } = await payload.count({ collection: "stack-tools" });

    expect(afterSecondRun).toBe(afterFirstRun);
  });
});
