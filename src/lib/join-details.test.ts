import { describe, expect, it } from "vitest";

import { joinDetails } from "./join-details";

describe("joinDetails", () => {
  it("joins the details with a middle dot", () => {
    expect(joinDetails(["Jan 2020 – Present", "Retail", "Developer"])).toBe("Jan 2020 – Present · Retail · Developer");
  });

  it("skips empty details", () => {
    expect(joinDetails([undefined, null, "", "Developer"])).toBe("Developer");
  });
});
