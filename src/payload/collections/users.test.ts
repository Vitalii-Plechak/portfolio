import config from "@payload-config";
import { getPayload, type Payload } from "payload";
import { afterAll, beforeAll, describe, expect, it, onTestFinished } from "vitest";

describe("users collection", () => {
  let payload: Payload;

  beforeAll(async () => {
    payload = await getPayload({ config });
  });

  afterAll(async () => {
    await payload.destroy();
  });

  it("returns a created user by email", async () => {
    const email = `smoke-test-${crypto.randomUUID()}@example.com`;
    const user = await payload.create({
      collection: "users",
      data: { email, password: crypto.randomUUID() },
    });
    onTestFinished(async () => {
      await payload.delete({ collection: "users", id: user.id });
    });

    const { docs } = await payload.find({
      collection: "users",
      where: { email: { equals: email } },
    });

    expect(docs[0]?.email).toBe(email);
  });
});
