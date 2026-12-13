import { describe, expect, it, vi } from "vitest";

import { markVisitor } from "./visitor-count-mark-action";
import { markVisitOnce } from "./visitor-count-store";

vi.mock("./visitor-count-mark-action", () => ({ markVisitor: vi.fn() }));

describe("markVisitOnce", () => {
  it("resolves without the visit flag when the request fails", async () => {
    const storage = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
    vi.mocked(markVisitor).mockRejectedValue(new Error("Invalid Server Actions request."));

    await expect(markVisitOnce()).resolves.toBeUndefined();
    expect(storage.size).toBe(0);
  });
});
