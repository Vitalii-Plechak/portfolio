import { describe, expect, it } from "vitest";

import { slugify } from "./slug-field";

describe("slugify", () => {
  it.each([
    ["Northwind Systems", "northwind-systems"],
    ["  Contoso & Labs, Inc.  ", "contoso-labs-inc"],
    ["Café Münster", "cafe-munster"],
    ["Case study #2", "case-study-2"],
  ])("turns %s into %s", (text, slug) => {
    expect(slugify(text)).toBe(slug);
  });
});
