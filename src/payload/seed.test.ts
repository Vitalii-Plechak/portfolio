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
});
