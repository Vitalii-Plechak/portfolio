import { describe, expect, it, vi } from "vitest";

import { toTimelineStops } from "./timeline-stops";

// A zone behind UTC shifts a UTC-midnight date into the previous month, so a missing UTC format fails on any machine.
vi.hoisted(() => {
  process.env.TZ = "America/Edmonton";
});

function createPosition(id: number, startDate: string, endDate?: string | null) {
  return { id, company: `Company ${id}`, role: `Role ${id}`, summary: `Summary ${id}`, startDate, endDate };
}

describe("toTimelineStops", () => {
  it("gives a finished period as start and end month with the year", () => {
    const [stop] = toTimelineStops([createPosition(1, "2019-06-01T00:00:00.000Z", "2019-12-01T00:00:00.000Z")]);

    expect(stop.period).toBe("Jun 2019 – Dec 2019");
  });

  it("ends the period of a current position with present", () => {
    const [stop] = toTimelineStops([createPosition(1, "2022-01-01T00:00:00.000Z", null)]);

    expect(stop.period).toBe("Jan 2022 – Present");
  });

  it("keeps the month of a date stored at utc midnight", () => {
    const [stop] = toTimelineStops([createPosition(1, "2021-01-01T00:00:00.000Z", "2021-12-01T00:00:00.000Z")]);

    expect(stop.period).toBe("Jan 2021 – Dec 2021");
    expect(stop.startYear).toBe(2021);
  });

  it("sorts the stops by start date", () => {
    const stops = toTimelineStops([
      createPosition(1, "2023-09-01T00:00:00.000Z"),
      createPosition(2, "2016-05-01T00:00:00.000Z", "2018-02-01T00:00:00.000Z"),
      createPosition(3, "2018-03-01T00:00:00.000Z", "2021-06-01T00:00:00.000Z"),
    ]);

    expect(stops.map(({ id }) => id)).toEqual([2, 3, 1]);
  });

  it("gives the start year of each stop", () => {
    const stops = toTimelineStops([
      createPosition(1, "2016-05-01T00:00:00.000Z", "2018-02-01T00:00:00.000Z"),
      createPosition(2, "2021-07-01T00:00:00.000Z"),
    ]);

    expect(stops.map(({ startYear }) => startYear)).toEqual([2016, 2021]);
  });

  it("marks a position without an end date as current", () => {
    const stops = toTimelineStops([
      createPosition(1, "2016-05-01T00:00:00.000Z", "2018-02-01T00:00:00.000Z"),
      createPosition(2, "2021-07-01T00:00:00.000Z", null),
      createPosition(3, "2023-09-01T00:00:00.000Z"),
    ]);

    expect(stops.map(({ isCurrent }) => isCurrent)).toEqual([false, true, true]);
  });
});
