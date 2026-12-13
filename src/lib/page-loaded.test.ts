import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const root = { dataset: {} as DOMStringMap };

async function importPageLoaded() {
  vi.resetModules();

  return import("./page-loaded");
}

beforeEach(() => {
  root.dataset = {};
  vi.stubGlobal("document", { documentElement: root });
});

afterEach(() => vi.unstubAllGlobals());

describe("restorePageLoaded", () => {
  it("sets data-loaded again after a clear", async () => {
    const { clearPageLoaded, markPageLoaded, restorePageLoaded } = await importPageLoaded();

    markPageLoaded();
    clearPageLoaded();
    expect(root.dataset).not.toHaveProperty("loaded");

    restorePageLoaded();
    expect(root.dataset).toHaveProperty("loaded");
  });

  it("leaves data-loaded unset before the first load", async () => {
    const { restorePageLoaded } = await importPageLoaded();

    restorePageLoaded();
    expect(root.dataset).not.toHaveProperty("loaded");
  });
});
