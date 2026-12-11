import { describe, expect, it } from "vitest";

import type { Position } from "@/payload-types";

import { toTimelineStops } from "./timeline-stops";

function createPosition({
  id,
  startDate,
  endDate,
  projectIds = [],
  caseStudyIds = [],
  content = null,
}: {
  id: number;
  startDate: string;
  endDate?: string | null;
  projectIds?: number[];
  caseStudyIds?: number[];
  content?: Position["content"];
}) {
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
    caseStudies: { docs: caseStudyIds },
  };
}

describe("toTimelineStops", () => {
  it("sorts the stops by start date", () => {
    const stops = toTimelineStops([
      createPosition({ id: 1, startDate: "2023-09-01T00:00:00.000Z" }),
      createPosition({ id: 2, startDate: "2016-05-01T00:00:00.000Z", endDate: "2018-02-01T00:00:00.000Z" }),
      createPosition({ id: 3, startDate: "2018-03-01T00:00:00.000Z", endDate: "2021-06-01T00:00:00.000Z" }),
    ]);

    expect(stops.map(({ id }) => id)).toEqual([2, 3, 1]);
  });

  it("gives the start year of each stop", () => {
    const stops = toTimelineStops([
      createPosition({ id: 1, startDate: "2016-05-01T00:00:00.000Z", endDate: "2018-02-01T00:00:00.000Z" }),
      createPosition({ id: 2, startDate: "2021-07-01T00:00:00.000Z" }),
    ]);

    expect(stops.map(({ startYear }) => startYear)).toEqual([2016, 2021]);
  });

  it("marks a position without an end date as current", () => {
    const stops = toTimelineStops([
      createPosition({ id: 1, startDate: "2016-05-01T00:00:00.000Z", endDate: "2018-02-01T00:00:00.000Z" }),
      createPosition({ id: 2, startDate: "2021-07-01T00:00:00.000Z", endDate: null }),
      createPosition({ id: 3, startDate: "2023-09-01T00:00:00.000Z" }),
    ]);

    expect(stops.map(({ isCurrent }) => isCurrent)).toEqual([false, true, true]);
  });

  it("gives the company slug only for a position with projects, case studies, or content", () => {
    const content = {
      root: { type: "root", children: [], direction: null, format: "" as const, indent: 0, version: 1 },
    };
    const stops = toTimelineStops([
      createPosition({ id: 1, startDate: "2016-05-01T00:00:00.000Z", projectIds: [7] }),
      createPosition({ id: 2, startDate: "2021-07-01T00:00:00.000Z" }),
      createPosition({ id: 3, startDate: "2023-09-01T00:00:00.000Z", content }),
      createPosition({ id: 4, startDate: "2024-02-01T00:00:00.000Z", caseStudyIds: [9] }),
    ]);

    expect(stops.map(({ companySlug }) => companySlug)).toEqual(["company-1", undefined, "company-3", "company-4"]);
  });
});
