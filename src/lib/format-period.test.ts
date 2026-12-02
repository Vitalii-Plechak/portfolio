import { describe, expect, it, vi } from "vitest";

import { formatPeriod } from "./format-period";

// A zone behind UTC shifts a UTC-midnight date into the previous month, so a missing UTC format fails on any machine.
vi.hoisted(() => {
  process.env.TZ = "America/Edmonton";
});

describe("formatPeriod", () => {
  it("gives a finished period as start and end month with the year", () => {
    expect(formatPeriod("2019-06-01T00:00:00.000Z", "2019-12-01T00:00:00.000Z")).toBe("Jun 2019 – Dec 2019");
  });

  it("ends a current period with present", () => {
    expect(formatPeriod("2022-01-01T00:00:00.000Z", null)).toBe("Jan 2022 – Present");
    expect(formatPeriod("2022-01-01T00:00:00.000Z")).toBe("Jan 2022 – Present");
  });

  it("keeps the month of a date stored at utc midnight", () => {
    expect(formatPeriod("2021-01-01T00:00:00.000Z", "2021-12-01T00:00:00.000Z")).toBe("Jan 2021 – Dec 2021");
  });
});
