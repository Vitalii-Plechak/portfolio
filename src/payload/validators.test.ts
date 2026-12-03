import { describe, expect, it } from "vitest";

import { validateEndMonthNotBeforeStart, validateHttpsUrl } from "./validators";

describe("validateEndMonthNotBeforeStart", () => {
  it("accepts an empty end month", () => {
    expect(validateEndMonthNotBeforeStart(undefined, { siblingData: { startDate: "2020-05-01T00:00:00.000Z" } })).toBe(
      true,
    );
  });

  it("accepts an end month equal to the start month", () => {
    expect(
      validateEndMonthNotBeforeStart("2020-05-01T00:00:00.000Z", {
        siblingData: { startDate: "2020-05-01T00:00:00.000Z" },
      }),
    ).toBe(true);
  });

  it("accepts an end month after the start month", () => {
    expect(
      validateEndMonthNotBeforeStart("2021-01-01T00:00:00.000Z", {
        siblingData: { startDate: "2020-05-01T00:00:00.000Z" },
      }),
    ).toBe(true);
  });

  it("rejects an end month before the start month", () => {
    expect(
      validateEndMonthNotBeforeStart("2020-04-01T00:00:00.000Z", {
        siblingData: { startDate: "2020-05-01T00:00:00.000Z" },
      }),
    ).toEqual(expect.any(String));
  });

  it("accepts an end later in the same month as the start", () => {
    expect(
      validateEndMonthNotBeforeStart("2020-05-01T00:00:00.000Z", {
        siblingData: { startDate: "2020-05-20T00:00:00.000Z" },
      }),
    ).toBe(true);
  });

  it("accepts an end month when the start month is empty", () => {
    expect(validateEndMonthNotBeforeStart("2020-04-01T00:00:00.000Z", { siblingData: {} })).toBe(true);
  });
});

describe("validateHttpsUrl", () => {
  it("accepts an https url", () => {
    expect(validateHttpsUrl("https://example.com/path")).toBe(true);
  });

  it("accepts an empty value", () => {
    expect(validateHttpsUrl(undefined)).toBe(true);
  });

  it.each(["http://example.com", "javascript:alert(1)", "example.com", "https://"])("rejects %s", (value) => {
    expect(validateHttpsUrl(value)).toEqual(expect.any(String));
  });
});
