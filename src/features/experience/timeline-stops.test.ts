import { describe, expect, it } from "vitest";

import type { Position } from "@/payload-types";

import { toTimelineStops } from "./timeline-stops";

function createPosition(
  id: number,
  startDate: string,
  endDate?: string | null,
  projectIds: number[] = [],
  content: Position["content"] = null,
) {
  return {
    id,
    company: `Company ${id}`,
    slug: `company-${id}`,
    role: `Role ${id}`,
    excerpt: `Excerpt ${id}`,
    content,
    startDate,
    endDate,
    projects: { docs: projectIds },
  };
}

describe("toTimelineStops", () => {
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

  it("gives the company slug only for a position with projects or content", () => {
    const content = {
      root: { type: "root", children: [], direction: null, format: "" as const, indent: 0, version: 1 },
    };
    const stops = toTimelineStops([
      createPosition(1, "2016-05-01T00:00:00.000Z", null, [7]),
      createPosition(2, "2021-07-01T00:00:00.000Z"),
      createPosition(3, "2023-09-01T00:00:00.000Z", null, [], content),
    ]);

    expect(stops.map(({ companySlug }) => companySlug)).toEqual(["company-1", undefined, "company-3"]);
  });
});
